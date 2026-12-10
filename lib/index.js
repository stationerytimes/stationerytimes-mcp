// Stationery Times SDK: a small, dependency-free client for the free, read-only Stationery Times API.
// /ask (NLWeb search), the MCP servers at /mcp (facts) and /mcp/docs (docs), and the Markdown twin of any page.
// Docs: https://stationerytimes.com/developers/
export const BASE_URL = 'https://stationerytimes.com';
export const VERSION = '1.0.1';
const UA = `stationerytimes-mcp/${VERSION} (+https://stationerytimes.com/developers/)`;

const base = (o = {}) => (o.baseUrl || BASE_URL).replace(/\/$/, '');
const doFetch = (o = {}) => o.fetch || globalThis.fetch;

export class StationeryTimesError extends Error {
  constructor(message, { status, code, data } = {}) {
    super(message);
    this.name = 'StationeryTimesError';
    this.status = status; this.code = code; this.data = data;
  }
}

/** Search every guide, story and news item. Returns the NLWeb results array. */
export async function ask(query, opts = {}) {
  if (!query || typeof query !== 'string') throw new StationeryTimesError('query must be a non-empty string', { code: 'INVALID_QUERY' });
  const res = await doFetch(opts)(`${base(opts)}/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': UA },
    body: JSON.stringify({ query: { text: query }, prefer: { streaming: false, max_results: opts.maxResults ?? 10 } }),
  });
  const body = await res.json().catch(() => null);
  if (!body) throw new StationeryTimesError(`/ask returned HTTP ${res.status} without JSON`, { status: res.status });
  if (body._meta?.response_type === 'failure') {
    if (body.error?.code === 'NO_RESULTS') return [];
    throw new StationeryTimesError(body.error?.message || 'search failed', { status: res.status, code: body.error?.code, data: body });
  }
  return body.results || [];
}

/** Read any stationerytimes.com page as Markdown, e.g. readPage('/guides/lamy-safari/'). */
export async function readPage(pathOrUrl, opts = {}) {
  let u = new URL(pathOrUrl, base(opts) + '/');
  if (u.origin !== new URL(base(opts)).origin) throw new StationeryTimesError('only stationerytimes.com pages can be read', { code: 'INVALID_URL' });
  const res = await doFetch(opts)(u.href, { headers: { Accept: 'text/markdown', 'User-Agent': UA } });
  if (!res.ok) throw new StationeryTimesError(`HTTP ${res.status} for ${u.pathname}`, { status: res.status });
  return res.text();
}

// Reads a Streamable HTTP reply: plain JSON, or Server-Sent Events carrying JSON-RPC messages.
async function readRpcReply(res) {
  const type = res.headers.get('content-type') || '';
  const text = await res.text();
  if (!text.trim()) return [];
  if (type.includes('text/event-stream')) {
    const out = [];
    for (const block of text.split(/\r?\n\r?\n/)) {
      const data = block.split(/\r?\n/).filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trimStart()).join('\n');
      if (data) out.push(JSON.parse(data));
    }
    return out;
  }
  const j = JSON.parse(text);
  return Array.isArray(j) ? j : [j];
}

/** Low-level: send one JSON-RPC message to a remote MCP endpoint; returns the reply messages. */
export async function postRpc(message, opts = {}) {
  const url = `${base(opts)}${opts.server === 'docs' ? '/mcp/docs' : '/mcp'}`;
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'User-Agent': UA };
  if (opts.sessionId) headers['mcp-session-id'] = opts.sessionId;
  if (opts.protocolVersion) headers['MCP-Protocol-Version'] = opts.protocolVersion;
  const res = await doFetch(opts)(url, { method: 'POST', headers, body: JSON.stringify(message) });
  if (res.status === 202) return { messages: [], sessionId: res.headers.get('mcp-session-id') };
  if (!res.ok && !(res.headers.get('content-type') || '').includes('json')) throw new StationeryTimesError(`MCP endpoint returned HTTP ${res.status}`, { status: res.status });
  return { messages: await readRpcReply(res), sessionId: res.headers.get('mcp-session-id') };
}

let nextId = 1;
async function rpc(method, params, opts) {
  const id = nextId++;
  const { messages } = await postRpc({ jsonrpc: '2.0', id, method, params }, opts);
  const reply = messages.find((m) => m.id === id) || messages[0];
  if (!reply) throw new StationeryTimesError(`no reply to ${method}`);
  if (reply.error) throw new StationeryTimesError(reply.error.message, { code: reply.error.code, data: reply.error.data });
  return reply.result;
}

/** List the tools of the facts server (default) or the docs server ({ server: 'docs' }). */
export async function listTools(opts = {}) {
  return (await rpc('tools/list', {}, opts)).tools;
}

/** Call an MCP tool. Returns { content, structuredContent, isError }. */
export async function callTool(name, args = {}, opts = {}) {
  return rpc('tools/call', { name, arguments: args }, opts);
}

// Unwraps a tool result: structuredContent when present, else the parsed JSON text, else the text.
export function toolData(result) {
  if (result?.structuredContent) return result.structuredContent;
  const text = (result?.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n');
  try { return JSON.parse(text); } catch { return text; }
}

const tool = (name) => async (args = {}, opts = {}) => {
  const r = await callTool(name, args, opts);
  if (r.isError) throw new StationeryTimesError(toolData(r)?.toString?.() || `${name} failed`, { data: r });
  return toolData(r);
};

/** Facts server tools. Each takes the tool's arguments object (see listTools() for schemas). */
export const searchProducts = tool('search_products');
export const refillLookup = tool('refill_lookup');
export const releaseCalendar = tool('release_calendar');
export const penShows = tool('pen_shows');
export const storesByCity = tool('stores_by_city');
export const priceIndex = tool('price_index');

/** A client with fixed options (baseUrl, fetch). */
export function createClient(opts = {}) {
  return {
    ask: (q, o) => ask(q, { ...opts, ...o }),
    readPage: (p, o) => readPage(p, { ...opts, ...o }),
    listTools: (o) => listTools({ ...opts, ...o }),
    callTool: (n, a, o) => callTool(n, a, { ...opts, ...o }),
    searchProducts: (a, o) => searchProducts(a, { ...opts, ...o }),
    refillLookup: (a, o) => refillLookup(a, { ...opts, ...o }),
    releaseCalendar: (a, o) => releaseCalendar(a, { ...opts, ...o }),
    penShows: (a, o) => penShows(a, { ...opts, ...o }),
    storesByCity: (a, o) => storesByCity(a, { ...opts, ...o }),
    priceIndex: (a, o) => priceIndex(a, { ...opts, ...o }),
  };
}
