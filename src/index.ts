import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { loadConfig } from './config/index.js';
import { createMcpServer, initializeAndRegisterTools } from './server/index.js';
import { logger } from './utils/index.js';
import { startHttpServer } from './server/http-server.js';

/**
 * Main entry point for LegacyGenie MCP Server
 */
async function main(): Promise<void> {
  // Load configuration
  const config = loadConfig();

  logger.info('Starting LegacyGenie MCP Server', {
    name: config.server.name,
    version: config.server.version,
    transport: config.transport.type,
  });

  // Create MCP server
  const server = createMcpServer(config);

  // Initialize auth and register tools
  await initializeAndRegisterTools(server, config);

  // Setup transport
  if (config.transport.type === 'stdio') {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    logger.info('Server connected via stdio transport');
  } else if (config.transport.type === 'http') {
    await startHttpServer(config);
    logger.info(`HTTP server started on port ${config.transport.httpPort}`);
  } else {
    throw new Error(`Unknown transport type: ${config.transport.type}`);
  }

  // Graceful shutdown handlers
  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`Received ${signal}, shutting down...`);
    await server.close();
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

// Run the server
main().catch((error) => {
  logger.error('Fatal error during startup', {
    error: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
  });
  process.exit(1);
});
