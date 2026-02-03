import { GetJobs } from '@zowe/zos-jobs-for-zowe-sdk';
import type { Session } from '@zowe/imperative';

/**
 * Spool file item
 */
export interface SpoolFileItem {
  id: number;
  ddName: string;
  stepName: string;
  procStep?: string;
  content: string;
}

/**
 * Job output result
 */
export interface JobOutputResult {
  jobId: string;
  jobName: string;
  spoolFiles: SpoolFileItem[];
}

/**
 * Options for getting job output
 */
export interface GetJobOutputOptions {
  jobName: string;
  jobId: string;
  spoolFileIds?: number[];
}

/**
 * Get job spool output
 */
export async function getJobOutput(
  session: Session,
  options: GetJobOutputOptions
): Promise<JobOutputResult> {
  // Get spool files list
  const spoolFiles = await GetJobs.getSpoolFiles(session, options.jobName, options.jobId);

  // Filter if specific IDs requested
  const filesToFetch = options.spoolFileIds
    ? spoolFiles.filter((sf) => options.spoolFileIds!.includes(sf.id))
    : spoolFiles;

  // Fetch content for each spool file
  const spoolFileItems: SpoolFileItem[] = await Promise.all(
    filesToFetch.map(async (sf) => {
      const content = await GetJobs.getSpoolContentById(
        session,
        options.jobName,
        options.jobId,
        sf.id
      );

      return {
        id: sf.id,
        ddName: sf.ddname,
        stepName: sf.stepname || '',
        procStep: sf.procstep || undefined,
        content,
      };
    })
  );

  return {
    jobId: options.jobId,
    jobName: options.jobName,
    spoolFiles: spoolFileItems,
  };
}
