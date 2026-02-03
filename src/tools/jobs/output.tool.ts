import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getJobOutput } from '../../zowe/index.js';
import { jobOutputSchema } from './schemas.js';
import { executeTool, type ToolContext } from '../base-tool.js';
import { logger } from '../../utils/index.js';

/**
 * Register the job_output tool
 */
export function registerJobOutputTool(server: McpServer, context: ToolContext): void {
  server.tool('job_output', jobOutputSchema, async (input) => {
    logger.debug('job_output called', {
      jobId: input.jobId,
      jobName: input.jobName,
      spoolFileIds: input.spoolFileIds,
    });

    return executeTool(context, input, async (session, args) => {
      const result = await getJobOutput(session, {
        jobId: args.jobId,
        jobName: args.jobName,
        spoolFileIds: args.spoolFileIds,
      });

      logger.info('job_output completed', {
        jobId: result.jobId,
        spoolFileCount: result.spoolFiles.length,
      });

      return result;
    });
  });
}
