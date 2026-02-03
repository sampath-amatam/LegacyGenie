import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ToolContext } from '../base-tool.js';
import { registerSubmitJobTool } from './submit.tool.js';
import { registerJobStatusTool } from './status.tool.js';
import { registerListJobsTool } from './list.tool.js';
import { registerJobOutputTool } from './output.tool.js';
import { registerCancelJobTool } from './cancel.tool.js';

/**
 * Register all job tools
 */
export function registerJobTools(server: McpServer, context: ToolContext): void {
  registerSubmitJobTool(server, context);
  registerJobStatusTool(server, context);
  registerListJobsTool(server, context);
  registerJobOutputTool(server, context);
  registerCancelJobTool(server, context);
}
