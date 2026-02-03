import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createDataset } from '../../zowe/index.js';
import { createDatasetSchema } from './schemas.js';
import { executeTool, checkDenyPattern, type ToolContext } from '../base-tool.js';
import { logger } from '../../utils/index.js';

/**
 * Register the dataset_create tool
 */
export function registerCreateDatasetTool(server: McpServer, context: ToolContext): void {
  server.tool('dataset_create', createDatasetSchema, async (input) => {
    logger.debug('dataset_create called', {
      datasetName: input.datasetName,
      type: input.datasetType,
    });

    checkDenyPattern(input.datasetName, context.config);

    return executeTool(context, input, async (session, args) => {
      const result = await createDataset(session, {
        datasetName: args.datasetName,
        datasetType: args.datasetType,
        allocationUnit: args.allocationUnit,
        primary: args.primary,
        secondary: args.secondary,
        recordFormat: args.recordFormat,
        recordLength: args.recordLength,
        blockSize: args.blockSize,
        directoryBlocks: args.directoryBlocks,
      });

      logger.info('dataset_create completed', {
        datasetName: args.datasetName,
        type: args.datasetType,
      });

      return result;
    });
  });
}
