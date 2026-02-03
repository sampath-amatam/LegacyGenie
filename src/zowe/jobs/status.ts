import { GetJobs } from '@zowe/zos-jobs-for-zowe-sdk';
import type { Session } from '@zowe/imperative';

/**
 * Options for getting job status
 */
export interface GetJobStatusOptions {
  jobName: string;
  jobId: string;
}

/**
 * Job status result
 */
export interface JobStatusResult {
  jobId: string;
  jobName: string;
  owner: string;
  status: string;
  retCode?: string;
  class?: string;
  type?: string;
  subsystem?: string;
}

/**
 * Get the status of a job
 */
export async function getJobStatus(
  session: Session,
  options: GetJobStatusOptions
): Promise<JobStatusResult> {
  const job = await GetJobs.getJob(session, options.jobId);

  return {
    jobId: job.jobid,
    jobName: job.jobname,
    owner: job.owner || '',
    status: job.status || 'UNKNOWN',
    retCode: job.retcode || undefined,
    class: job.class || undefined,
    type: job.type || undefined,
    subsystem: job.subsystem || undefined,
  };
}
