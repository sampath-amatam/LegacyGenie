import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { readDataset } from '../../zowe/index.js';
import { readDatasetSchema } from './schemas.js';
import { executeTool, checkDenyPattern, type ToolContext } from '../base-tool.js';
import { logger } from '../../utils/index.js';

/**
 * Register the dataset_read tool
 */
export function registerReadDatasetTool(server: McpServer, context: ToolContext): void {
  server.tool('dataset_read', readDatasetSchema, async (input) => {
    logger.debug('dataset_read called', { datasetName: input.datasetName });

    // Extract dataset name without member for deny pattern check
    const baseName = input.datasetName.split('(')[0] || input.datasetName;
    checkDenyPattern(baseName, context.config);

    return executeTool(context, input, async (session, args) => {
      const result = await readDataset(session, {
        datasetName: args.datasetName,
        binary: args.binary,
      });

      logger.info('dataset_read completed', {
        datasetName: args.datasetName,
        size: result.content.length,
      });

      return result;
    });
  });
}
