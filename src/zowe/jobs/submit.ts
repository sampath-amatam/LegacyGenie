import { SubmitJobs } from '@zowe/zos-jobs-for-zowe-sdk';
import type { Session } from '@zowe/imperative';

/**
 * Job submit source - flexible to handle various AI-generated formats
 */
export interface JobSource {
  type?: 'dataset' | 'inline';
  datasetName?: string;
  jcl?: string;
  content?: string;
  inline?: string;  // AI sometimes sends JCL directly in 'inline' field
}

/**
 * Options for submitting a job
 */
export interface SubmitJobOptions {
  source: JobSource | string;  // Can be object or direct JCL string
}

/**
 * Job submit result
 */
export interface JobSubmitResult {
  jobId: string;
  jobName: string;
  owner: string;
  status: string;
  retCode?: string;
  class?: string;
}

/**
 * Submit a job for execution
 * Handles multiple input formats from AI:
 * - source.type='dataset' + source.datasetName
 * - source.type='inline' + source.jcl/content
 * - source.inline (JCL directly)
 * - source.datasetName (dataset directly)
 * - source as string (JCL directly)
 */
export async function submitJob(
  session: Session,
  options: SubmitJobOptions
): Promise<JobSubmitResult> {
  let response;

  // Handle direct JCL string
  if (typeof options.source === 'string') {
    response = await SubmitJobs.submitJcl(session, options.source);
  }
  // Handle dataset submission
  else if (options.source.type === 'dataset' || options.source.datasetName) {
    const dsName = options.source.datasetName;
    if (!dsName) {
      throw new Error('Dataset name is required for dataset submission');
    }
    response = await SubmitJobs.submitJob(session, dsName);
  }
  // Handle inline JCL - check all possible field names
  else {
    const jclContent = options.source.jcl || options.source.content || options.source.inline;
    if (!jclContent) {
      throw new Error('You must provide a JCL string to submit. Use "jcl", "content", or "inline" field.');
    }
    response = await SubmitJobs.submitJcl(session, jclContent);
  }

  return {
    jobId: response.jobid,
    jobName: response.jobname,
    owner: response.owner || '',
    status: response.status || 'UNKNOWN',
    retCode: response.retcode || undefined,
    class: response.class || undefined,
  };
}
