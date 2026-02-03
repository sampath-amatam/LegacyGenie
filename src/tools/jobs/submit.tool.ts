import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { submitJob } from '../../zowe/index.js';
import { submitJobSchema } from './schemas.js';
import { executeTool, type ToolContext } from '../base-tool.js';
import { logger } from '../../utils/index.js';

/**
 * Register the job_submit tool
 */
export function registerSubmitJobTool(server: McpServer, context: ToolContext): void {
  server.tool('job_submit', submitJobSchema, async (input) => {
    logger.debug('job_submit called', {
      sourceType: input.source.type,
      datasetName: input.source.type === 'dataset' ? input.source.datasetName : undefined,
    });

    return executeTool(context, input, async (session, args) => {
      const result = await submitJob(session, {
        source: args.source,
      });

      logger.info('job_submit completed', {
        jobId: result.jobId,
        jobName: result.jobName,
        status: result.status,
      });

      return result;
    });
  });
}
