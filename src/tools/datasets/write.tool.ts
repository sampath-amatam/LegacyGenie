import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { writeDataset } from '../../zowe/index.js';
import { writeDatasetSchema } from './schemas.js';
import { executeTool, checkDenyPattern, type ToolContext } from '../base-tool.js';
import { logger } from '../../utils/index.js';

/**
 * Register the dataset_write tool
 */
export function registerWriteDatasetTool(server: McpServer, context: ToolContext): void {
  server.tool('dataset_write', writeDatasetSchema, async (input) => {
    logger.debug('dataset_write called', { datasetName: input.datasetName });

    const baseName = input.datasetName.split('(')[0] || input.datasetName;
    checkDenyPattern(baseName, context.config);

    return executeTool(context, input, async (session, args) => {
      const result = await writeDataset(session, {
        datasetName: args.datasetName,
        content: args.content,
        binary: args.binary,
      });

      logger.info('dataset_write completed', {
        datasetName: args.datasetName,
        size: args.content.length,
      });

      return result;
    });
  });
}
