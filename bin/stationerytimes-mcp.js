#!/usr/bin/env node
// stationerytimes-mcp: run with no arguments to start a local stdio MCP server that relays to the remote,
// read-only Stationery Times MCP server (https://stationerytimes.com/mcp). With a command, it is a small CLI.
import { createInterface } from 'node:readline';
import { ask, readPage, listTools, callTool, toolData, postRpc, VERSION, BASE_URL } from '../lib/index.js';

const HELP = `stationerytimes-mcp ${VERSION}: sourced stationery facts from Stationery Times (${BASE_URL})

MCP server (stdio, for Claude Desktop, Cursor, VS Code and other MCP clients):
  npx -y stationerytimes-mcp                 facts server (search_products, refill_lookup, ...)
  npx -y stationerytimes-mcp --docs          docs server (list_docs, search_docs, read_page)

CLI:
  npx stationerytimes-mcp ask "<question>"   search every guide (the /ask API)
  npx stationerytimes-mcp product "<name>"   product facts with the guide link
  npx stationerytimes-mcp refill "<pen>"     which refill, cartridge or converter a pen takes
  npx stationerytimes-mcp shows [country]    upcoming pen shows
  npx stationerytimes-mcp stores "<city>"    stationery shops in a city
  npx stationerytimes-mcp releases [YYYY-MM] new releases of a month
  npx stationerytimes-mcp read <path|url>    any page as Markdown, e.g. /guides/lamy-safari/
  npx stationerytimes-mcp tools [--docs]     list MCP tools
  npx stationerytimes-mcp call <tool> '<json>' [--docs]

Options: --json (raw JSON output), --base-url <url>, --version, --help
Free, read-only, no API key. Data is CC BY 4.0: credit "Stationery Times" and link the guide.
Docs: https://stationerytimes.com/developers/`;

const argv = process.argv.slice(2);
const flag = (f) => { const i = argv.indexOf(f); if (i < 0) return false; argv.splice(i, 1); return true; };
const opt = (f) => { const i = argv.indexOf(f); if (i < 0) return undefined; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const opts = { baseUrl: opt('--base-url') || process.env.STATIONERYTIMES_BASE_URL || undefined };
const json = flag('--json');
if (flag('--docs')) opts.server = 'docs';
if (flag('--version') || flag('-v')) { console.log(VERSION); process.exit(0); }
if (flag('--help') || flag('-h')) { console.log(HELP); process.exit(0); }

const [cmd, ...rest] = argv;
const arg = rest.join(' ').trim();

function print(data) {
  if (json || typeof data !== 'object') return console.log(typeof data === 'string' && !json ? data : JSON.stringify(data, null, 2));
  console.log(JSON.stringify(data, null, 2));
}

async function runTool(name, args) {
  const r = await callTool(name, args, opts);
  print(toolData(r));
  if (r.isError) process.exitCode = 1;
}

async function cli() {
  switch (cmd) {
    case 'ask': {
      if (!arg) throw new Error('usage: ask "<question>"');
      const results = await ask(arg, opts);
      if (json) return print(results);
      if (!results.length) return console.log('No matching guide.');
      for (const r of results) console.log(`${r.name}\n  ${r.url}\n  ${r.description}\n`);
      return;
    }
    case 'product': case 'products': return runTool('search_products', { query: arg });
    case 'refill': return runTool('refill_lookup', { pen: arg });
    case 'shows': return runTool('pen_shows', arg ? { country: arg } : {});
    case 'stores': return runTool('stores_by_city', { city: arg });
    case 'releases': return runTool('release_calendar', arg ? { month: arg } : {});
    case 'prices': return runTool('price_index', arg ? { query: arg } : {});
    case 'read': if (!arg) throw new Error('usage: read <path|url>'); return console.log(await readPage(arg, opts));
    case 'tools': {
      const tools = await listTools(opts);
      if (json) return print(tools);
      for (const t of tools) console.log(`${t.name}: ${t.description || t.title || ''}`);
      return;
    }
    case 'call': {
      const [name, raw] = rest;
      if (!name) throw new Error("usage: call <tool> '<json arguments>'");
      return runTool(name, raw ? JSON.parse(raw) : {});
    }
    default:
      console.error(`Unknown command: ${cmd}\n\n${HELP}`);
      process.exit(2);
  }
}

// stdio MCP server: newline-delimited JSON-RPC on stdin/stdout, each message relayed to the remote server.
// Messages are relayed in order; logs go to stderr only (stdout carries the protocol).
function serve() {
  let sessionId; let protocolVersion; let chain = Promise.resolve();
  const send = (m) => process.stdout.write(JSON.stringify(m) + '\n');
  const relay = async (msg) => {
    try {
      const r = await postRpc(msg, { ...opts, sessionId, protocolVersion });
      if (r.sessionId) sessionId = r.sessionId;
      for (const m of r.messages) {
        if (msg.method === 'initialize' && m.result?.protocolVersion) protocolVersion = m.result.protocolVersion;
        send(m);
      }
    } catch (e) {
      if (msg.id !== undefined && msg.method) send({ jsonrpc: '2.0', id: msg.id, error: { code: -32603, message: `Stationery Times server unreachable: ${e.message}` } });
      else console.error(`[stationerytimes-mcp] ${e.message}`);
    }
  };
  const rl = createInterface({ input: process.stdin });
  rl.on('line', (line) => {
    if (!line.trim()) return;
    let msg;
    try { msg = JSON.parse(line); } catch { return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }); }
    const batch = Array.isArray(msg) ? msg : [msg];
    for (const m of batch) chain = chain.then(() => relay(m));
  });
  rl.on('close', () => { chain.then(() => process.exit(0)); });
  console.error(`[stationerytimes-mcp] ${VERSION} relaying to ${(opts.baseUrl || BASE_URL)}${opts.server === 'docs' ? '/mcp/docs' : '/mcp'}`);
}

if (!cmd || cmd === 'serve' || cmd === 'mcp') serve();
else cli().catch((e) => { console.error(`Error: ${e.message}`); process.exit(1); });
