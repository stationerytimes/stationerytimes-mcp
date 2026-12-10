#!/usr/bin/env node
// Official Stationery Times CLI. The commands live in the stationerytimes-mcp package (one code base);
// this package gives them the plain `stationerytimes` command and shows help instead of starting the MCP server.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const root = dirname(require.resolve('stationerytimes-mcp/package.json'));
if (process.argv.length <= 2) process.argv.push('--help');
await import(pathToFileURL(join(root, 'bin', 'stationerytimes-mcp.js')).href);
