import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { deleteDataset } from '../../zowe/index.js';
import { deleteDatasetSchema } from './schemas.js';
import { executeTool, checkDenyPattern, type ToolContext } from '../base-tool.js';
import { logger } from '../../utils/index.js';

/**
 * Register the dataset_delete tool
 */
export function registerDeleteDatasetTool(server: McpServer, context: ToolContext): void {
  server.tool('dataset_delete', deleteDatasetSchema, async (input) => {
    logger.debug('dataset_delete called', {
      datasetName: input.datasetName,
      memberName: input.memberName,
    });

    checkDenyPattern(input.datasetName, context.config);

    return executeTool(context, input, async (session, args) => {
      const result = await deleteDataset(session, {
        datasetName: args.datasetName,
        memberName: args.memberName,
      });

      logger.info('dataset_delete completed', {
        datasetName: args.datasetName,
        memberName: args.memberName,
      });

      return result;
    });
  });
}
