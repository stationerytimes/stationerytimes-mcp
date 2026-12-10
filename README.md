# stationerytimes-mcp

[![mcptry](https://mcptry.com/badge/com.stationerytimes/server)](https://mcptry.com/servers/com.stationerytimes/server)

<!-- mcp-name: com.stationerytimes/server -->

The official MCP server, SDK and CLI of [Stationery Times](https://stationerytimes.com), the open reference on pens, refills, inks, paper, notebooks and planners. Every answer carries the guide link and the date its facts were checked, so an assistant can cite the page. Free, read-only, no API key, no account.

- Facts server tools: `search_products`, `refill_lookup`, `release_calendar`, `pen_shows`, `stores_by_city`, `price_index`
- Docs server tools (`--docs`): `list_docs`, `search_docs`, `read_page`
- SDK: `ask()` (the /ask search API), `readPage()` (any page as Markdown), and one function per MCP tool
- Zero dependencies, Node 18 or newer

The package is a thin local (stdio) bridge to the remote servers at `https://stationerytimes.com/mcp` and `https://stationerytimes.com/mcp/docs`. Clients that speak Streamable HTTP can connect to those URLs directly instead.

## Use it as an MCP server

Claude Desktop, Cursor, Windsurf, VS Code and other clients (`mcpServers` config):

```json
{
  "mcpServers": {
    "stationery-times": { "command": "npx", "args": ["-y", "stationerytimes-mcp"] }
  }
}
```

Add `"--docs"` to `args` for the docs server. Claude Code:

```sh
claude mcp add stationery-times -- npx -y stationerytimes-mcp
# or remote, no install:
claude mcp add --transport http stationery-times https://stationerytimes.com/mcp
```

## Use it as an agent skill or Claude Code plugin

```sh
# Agent skill (Claude Code, Cursor, Codex and others), via skills.sh
npx skills add stationerytimes/stationerytimes-mcp

# Claude Code plugin (MCP server + skill)
/plugin marketplace add stationerytimes/stationerytimes-mcp
/plugin install stationery-times@stationerytimes
```

Cursor users can copy `.cursor/rules/stationery-times.mdc`. Coding agents working on this repo: read `AGENTS.md`.

## Use it from the command line

The official CLI is also published on its own as [stationerytimes-cli](https://www.npmjs.com/package/stationerytimes-cli) (source in `cli/`): `npm install -g stationerytimes-cli`, then `stationerytimes ask "..."`.

```sh
npx stationerytimes-mcp ask "best fountain pen for beginners"
npx stationerytimes-mcp refill "Zebra Sarasa Clip 0.5"
npx stationerytimes-mcp product "LAMY safari"
npx stationerytimes-mcp stores Tokyo
npx stationerytimes-mcp shows "United States"
npx stationerytimes-mcp read /guides/lamy-safari/
npx stationerytimes-mcp tools --json
```

## Use it as an SDK

```js
import { ask, refillLookup, searchProducts, readPage } from 'stationerytimes-mcp';

const results = await ask('best notebook for fountain pens');
console.log(results[0].name, results[0].url);

const refill = await refillLookup({ pen: 'Zebra Sarasa Clip 0.5' });
const products = await searchProducts({ query: 'LAMY safari', limit: 3 });
const markdown = await readPage('/guides/lamy-safari/');
```

`createClient({ baseUrl, fetch })` returns the same functions bound to your options. TypeScript types are included.

## Rules

- The data and drawings are CC BY 4.0: credit "Stationery Times" and link the guide URL for every fact you use.
- A missing field means no source states it. Do not fill it in.
- Please cache answers and keep to a few requests a second.

## Links

- Source: https://github.com/stationerytimes/stationerytimes-mcp
- Developer docs: https://stationerytimes.com/developers/
- MCP setup page: https://stationerytimes.com/tools/mcp/
- OpenAPI for /ask: https://stationerytimes.com/openapi.json
- MCP Registry name: `com.stationerytimes/server`
- Contact: hello.stationerytimes@gmail.com or https://stationerytimes.com/contact/

The code is MIT licensed.
