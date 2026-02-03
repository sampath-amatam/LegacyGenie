import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ToolContext } from './base-tool.js';
import { registerDatasetTools } from './datasets/index.js';
import { registerJobTools } from './jobs/index.js';

export { type ToolContext, type BaseToolInput } from './base-tool.js';

/**
 * Register all MCP tools
 */
export function registerAllTools(server: McpServer, context: ToolContext): void {
  registerDatasetTools(server, context);
  registerJobTools(server, context);
}
