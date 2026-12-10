# stationerytimes-cli

The official command-line tool of [Stationery Times](https://stationerytimes.com), the open reference on pens, refills, inks, paper, notebooks and planners. Every answer carries the guide link and the date its facts were checked. Free, read-only, no API key.

```sh
npx stationerytimes-cli ask "best fountain pen for beginners"
npx stationerytimes-cli refill "Zebra Sarasa Clip 0.5"
npx stationerytimes-cli product "LAMY safari"
npx stationerytimes-cli stores Tokyo
npx stationerytimes-cli shows "United States"
npx stationerytimes-cli releases 2026-12
npx stationerytimes-cli read /guides/lamy-safari/
npx stationerytimes-cli tools --json
```

Install it once with `npm install -g stationerytimes-cli`, then run `stationerytimes <command>`. Add `--json` for raw JSON output, which suits scripts and agents.

The commands come from [stationerytimes-mcp](https://www.npmjs.com/package/stationerytimes-mcp), which also holds the MCP server and the SDK. Docs: https://stationerytimes.com/developers/. Data is CC BY 4.0: credit "Stationery Times" and link the guide.
