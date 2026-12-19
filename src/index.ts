#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createSproklMcpServer, SERVER_NAME, SERVER_VERSION } from './server.js';

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    console.log(
      [
        `${SERVER_NAME} v${SERVER_VERSION} — Local-first MCP server for ecommerce video ad planning`,
        '',
        'Usage:',
        '  npx -y sprokl-creative-mcp          Start MCP server over stdio (for Claude Desktop, Grok Build, Codex, etc.)',
        '  npx -y -p sprokl-creative-mcp sprokl-creative --help   Run standalone CLI commands',
        '',
        'Docs & setup guides: https://getsprokl.com/mcp',
      ].join('\n'),
    );
    return;
  }

  if (args.includes('--version') || args.includes('-v')) {
    console.log(SERVER_VERSION);
    return;
  }

  const server = createSproklMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error(`[${SERVER_NAME}] Fatal error:`, error);
  process.exit(1);
});
