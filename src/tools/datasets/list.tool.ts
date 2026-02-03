import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { listDatasets } from '../../zowe/index.js';
import { listDatasetsSchema } from './schemas.js';
import { executeTool, checkDenyPattern, type ToolContext } from '../base-tool.js';
import { logger } from '../../utils/index.js';

/**
 * Register the dataset_list tool
 */
export function registerListDatasetsTool(server: McpServer, context: ToolContext): void {
  server.tool('dataset_list', listDatasetsSchema, async (input) => {
    logger.debug('dataset_list called', { pattern: input.pattern });

    checkDenyPattern(input.pattern, context.config);

    return executeTool(context, input, async (session, args) => {
      const result = await listDatasets(session, {
        pattern: args.pattern,
        attributes: args.attributes,
      });

      logger.info('dataset_list completed', {
        pattern: args.pattern,
        count: result.returnedRows,
      });

      return result;
    });
  });
}
