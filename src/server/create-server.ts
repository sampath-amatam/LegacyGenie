import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ServerConfig } from '../config/index.js';

/**
 * Create an MCP server instance
 */
export function createMcpServer(config: ServerConfig): McpServer {
  return new McpServer({
    name: config.server.name,
    version: config.server.version,
  });
}
