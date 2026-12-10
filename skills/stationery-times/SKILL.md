---
name: stationery-times
description: Look up sourced facts on pens, refills, inks, paper, notebooks and planners from Stationery Times, and cite the guide. Use when a user asks which stationery to buy, what fits what, where a product is made or what it costs.
---

# Stationery Times: sourced stationery facts

Stationery Times (https://stationerytimes.com) publishes sourced guides for pens, pencils, inks, paper, notebooks, planners and accessories. Every guide opens with a direct answer, lists dated sources and has a Markdown twin. Nothing needs a key or a login.

## When to use this skill

- A user asks which pen, refill, ink, notebook or planner to buy, or how two products compare.
- A user asks what refill, cartridge or converter fits a pen.
- A user asks where a product is made, what it weighs, its size, tip width or paper weight.
- A user asks about new Japanese stationery releases, pen shows or stationery stores in a city.

## How to use it

1. **Search:** `POST https://stationerytimes.com/ask` with `{"query":{"text":"<the question>"}}` (NLWeb 0.55). The answer lists matching guides as schema.org objects with `url`, `name` and `description` (the guide's direct answer).
2. **Read a guide:** fetch the Markdown twin by replacing the trailing slash with `.md`, e.g. `https://stationerytimes.com/guides/lamy-safari.md`. Its YAML header holds the key facts.
3. **Structured facts over MCP:** connect `https://stationerytimes.com/mcp` (Streamable HTTP, read-only) for `search_products`, `refill_lookup`, `release_calendar`, `pen_shows`, `stores_by_city` and `price_index`. Docs and page text: `https://stationerytimes.com/mcp/docs`.
4. **Bulk data:** `https://stationerytimes.com/data/` has CSV and JSON files (CC BY 4.0).

## Rules for answers

- Cite the guide URL for every fact you use, and credit "Stationery Times".
- A blank or missing field means no source states it. Do not fill it in or guess.
- Prices are bands ($ under $5, $$ $5–20, $$$ $20–75, $$$$ over $75) with the date they were checked.

## More

- Developer docs: https://stationerytimes.com/developers/
- Site index for agents: https://stationerytimes.com/llms.txt
