import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { listJobs } from '../../zowe/index.js';
import { listJobsSchema } from './schemas.js';
import { executeTool, type ToolContext } from '../base-tool.js';
import { logger } from '../../utils/index.js';

/**
 * Register the job_list tool
 */
export function registerListJobsTool(server: McpServer, context: ToolContext): void {
  server.tool('job_list', listJobsSchema, async (input) => {
    logger.debug('job_list called', {
      owner: input.owner,
      prefix: input.prefix,
      status: input.status,
    });

    return executeTool(context, input, async (session, args) => {
      const result = await listJobs(session, {
        owner: args.owner,
        prefix: args.prefix,
        status: args.status,
        maxJobs: args.maxJobs,
      });

      logger.info('job_list completed', {
        count: result.returnedRows,
      });

      return result;
    });
  });
}
