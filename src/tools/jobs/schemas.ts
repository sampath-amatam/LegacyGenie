import { z } from 'zod';
import { credentialsSchema } from '../../auth/index.js';

/**
 * Schema for job_submit tool
 */
export const submitJobSchema = {
  source: z
    .discriminatedUnion('type', [
      z.object({
        type: z.literal('dataset'),
        datasetName: z.string().describe("Dataset containing JCL (e.g., 'USER.JCL(MYJOB)')"),
      }),
      z.object({
        type: z.literal('inline'),
        jcl: z.string().describe('Inline JCL content to submit'),
      }),
    ])
    .describe('JCL source - either dataset reference or inline content'),
  credentials: credentialsSchema.optional().describe('Optional per-request credentials'),
};

/**
 * Schema for job_status tool
 */
export const jobStatusSchema = {
  jobId: z.string().min(1).max(8).describe("Job ID (e.g., 'JOB12345')"),
  jobName: z.string().min(1).max(8).describe('Job name'),
  credentials: credentialsSchema.optional().describe('Optional per-request credentials'),
};

/**
 * Schema for job_list tool
 */
export const listJobsSchema = {
  owner: z.string().max(8).optional().describe('Job owner filter (default: current user)'),
  prefix: z.string().max(8).optional().describe('Job name prefix filter'),
  status: z
    .enum(['ACTIVE', 'OUTPUT', 'INPUT', '*'])
    .optional()
    .default('*')
    .describe('Job status filter'),
  maxJobs: z.number().min(1).max(1000).optional().default(100).describe('Maximum jobs to return'),
  credentials: credentialsSchema.optional().describe('Optional per-request credentials'),
};

/**
 * Schema for job_output tool
 */
export const jobOutputSchema = {
  jobId: z.string().min(1).max(8).describe('Job ID'),
  jobName: z.string().min(1).max(8).describe('Job name'),
  spoolFileIds: z
    .array(z.number())
    .optional()
    .describe('Specific spool file IDs to retrieve (all if omitted)'),
  credentials: credentialsSchema.optional().describe('Optional per-request credentials'),
};

/**
 * Schema for job_cancel tool
 */
export const cancelJobSchema = {
  jobId: z.string().min(1).max(8).describe('Job ID to cancel'),
  jobName: z.string().min(1).max(8).describe('Job name'),
  purge: z.boolean().optional().default(false).describe('Also purge job output'),
  credentials: credentialsSchema.optional().describe('Optional per-request credentials'),
};
