import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getJobStatus } from '../../zowe/index.js';
import { jobStatusSchema } from './schemas.js';
import { executeTool, type ToolContext } from '../base-tool.js';
import { logger } from '../../utils/index.js';

/**
 * Register the job_status tool
 */
export function registerJobStatusTool(server: McpServer, context: ToolContext): void {
  server.tool('job_status', jobStatusSchema, async (input) => {
    logger.debug('job_status called', { jobId: input.jobId, jobName: input.jobName });

    return executeTool(context, input, async (session, args) => {
      const result = await getJobStatus(session, {
        jobId: args.jobId,
        jobName: args.jobName,
      });

      logger.info('job_status completed', {
        jobId: result.jobId,
        status: result.status,
        retCode: result.retCode,
      });

      return result;
    });
  });
}
