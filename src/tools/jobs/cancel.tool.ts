import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { cancelJob } from '../../zowe/index.js';
import { cancelJobSchema } from './schemas.js';
import { executeTool, type ToolContext } from '../base-tool.js';
import { logger } from '../../utils/index.js';

/**
 * Register the job_cancel tool
 */
export function registerCancelJobTool(server: McpServer, context: ToolContext): void {
  server.tool('job_cancel', cancelJobSchema, async (input) => {
    logger.debug('job_cancel called', {
      jobId: input.jobId,
      jobName: input.jobName,
      purge: input.purge,
    });

    return executeTool(context, input, async (session, args) => {
      const result = await cancelJob(session, {
        jobId: args.jobId,
        jobName: args.jobName,
        purge: args.purge,
      });

      logger.info('job_cancel completed', {
        jobId: result.jobId,
        purged: result.purged,
      });

      return result;
    });
  });
}
