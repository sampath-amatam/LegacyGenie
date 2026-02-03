import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ToolContext } from '../base-tool.js';
import { registerListDatasetsTool } from './list.tool.js';
import { registerReadDatasetTool } from './read.tool.js';
import { registerWriteDatasetTool } from './write.tool.js';
import { registerCreateDatasetTool } from './create.tool.js';
import { registerDeleteDatasetTool } from './delete.tool.js';
import { registerListMembersTool } from './members.tool.js';

/**
 * Register all dataset tools
 */
export function registerDatasetTools(server: McpServer, context: ToolContext): void {
  registerListDatasetsTool(server, context);
  registerReadDatasetTool(server, context);
  registerWriteDatasetTool(server, context);
  registerCreateDatasetTool(server, context);
  registerDeleteDatasetTool(server, context);
  registerListMembersTool(server, context);
}
