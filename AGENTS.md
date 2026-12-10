# AGENTS.md: Stationery Times

Instructions for AI coding agents working with this repository or with the Stationery Times API.

## What this repository is

The official MCP server, SDK, CLI, agent skill and Claude Code plugin of [Stationery Times](https://stationerytimes.com), the open reference on pens, refills, inks, paper, notebooks and planners.

- `bin/stationerytimes-mcp.js`: local stdio MCP server (relays to `https://stationerytimes.com/mcp`) and CLI.
- `lib/index.js`, `lib/index.d.ts`: zero-dependency SDK (`ask`, `readPage`, `listTools`, `callTool`, one function per MCP tool).
- `skills/stationery-times/SKILL.md`: the agent skill (`npx skills add stationerytimes/stationerytimes-mcp`).
- `.claude-plugin/`, `.mcp.json`: Claude Code plugin and marketplace.
- `.cursor/rules/`: Cursor rule.

## Commands

- Run the stdio server: `node bin/stationerytimes-mcp.js`
- Try the CLI: `node bin/stationerytimes-mcp.js ask "best fountain pen for beginners"`
- Smoke test: `npm test` (prints the version)
- Package check: `npm pack --dry-run`

## Rules

- Node 18+, ES modules, no runtime dependencies. Keep it that way.
- Everything is read-only. Never add tools that write, buy or send anything.
- Never invent or fill in stationery facts. A blank field from the API means no source states it.
- Credit "Stationery Times" and link the guide URL for every fact (data is CC BY 4.0; code is MIT).
- When you bump the version, change `package.json`, `VERSION` in `lib/index.js` and `.claude-plugin/*.json` together.

## API reference

- Docs: https://stationerytimes.com/developers/
- OpenAPI: https://stationerytimes.com/openapi.json
- MCP Registry: `com.stationerytimes/server`
- npm: https://www.npmjs.com/package/stationerytimes-mcp
