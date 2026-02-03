import { GetJobs } from '@zowe/zos-jobs-for-zowe-sdk';
import type { Session } from '@zowe/imperative';

/**
 * Job list item
 */
export interface JobListItem {
  jobId: string;
  jobName: string;
  owner: string;
  status: string;
  retCode?: string;
  class?: string;
  type?: string;
}

/**
 * Job list result
 */
export interface JobListResult {
  jobs: JobListItem[];
  returnedRows: number;
}

/**
 * Options for listing jobs
 */
export interface ListJobsOptions {
  owner?: string;
  prefix?: string;
  status?: 'ACTIVE' | 'OUTPUT' | 'INPUT' | '*';
  maxJobs?: number;
}

/**
 * List jobs matching criteria
 */
export async function listJobs(
  session: Session,
  options: ListJobsOptions
): Promise<JobListResult> {
  const jobsResponse = await GetJobs.getJobsByParameters(session, {
    owner: options.owner || '*',
    prefix: options.prefix || '*',
    status: options.status,
    maxJobs: options.maxJobs,
  });

  const jobs: JobListItem[] = jobsResponse.map((job) => ({
    jobId: job.jobid,
    jobName: job.jobname,
    owner: job.owner || '',
    status: job.status || 'UNKNOWN',
    retCode: job.retcode || undefined,
    class: job.class || undefined,
    type: job.type || undefined,
  }));

  return {
    jobs,
    returnedRows: jobs.length,
  };
}
