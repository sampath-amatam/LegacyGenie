import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { listMembers } from '../../zowe/index.js';
import { listMembersSchema } from './schemas.js';
import { executeTool, checkDenyPattern, type ToolContext } from '../base-tool.js';
import { logger } from '../../utils/index.js';

/**
 * Register the dataset_members_list tool
 */
export function registerListMembersTool(server: McpServer, context: ToolContext): void {
  server.tool('dataset_members_list', listMembersSchema, async (input) => {
    logger.debug('dataset_members_list called', { datasetName: input.datasetName });

    checkDenyPattern(input.datasetName, context.config);

    return executeTool(context, input, async (session, args) => {
      const result = await listMembers(session, {
        datasetName: args.datasetName,
        pattern: args.pattern,
      });

      logger.info('dataset_members_list completed', {
        datasetName: args.datasetName,
        count: result.returnedRows,
      });

      return result;
    });
  });
}
