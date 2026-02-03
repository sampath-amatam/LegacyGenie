import { CancelJobs, DeleteJobs } from '@zowe/zos-jobs-for-zowe-sdk';
import type { Session } from '@zowe/imperative';

/**
 * Options for canceling a job
 */
export interface CancelJobOptions {
  jobName: string;
  jobId: string;
  purge?: boolean;
}

/**
 * Job cancel result
 */
export interface JobCancelResult {
  success: boolean;
  jobId: string;
  jobName: string;
  purged: boolean;
}

/**
 * Cancel a running job
 */
export async function cancelJob(
  session: Session,
  options: CancelJobOptions
): Promise<JobCancelResult> {
  if (options.purge) {
    // Cancel and purge (delete job output)
    await DeleteJobs.deleteJob(session, options.jobName, options.jobId);
  } else {
    // Just cancel
    await CancelJobs.cancelJob(session, options.jobName, options.jobId);
  }

  return {
    success: true,
    jobId: options.jobId,
    jobName: options.jobName,
    purged: options.purge || false,
  };
}
