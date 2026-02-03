import { z } from 'zod';
import { credentialsSchema } from '../../auth/index.js';

/**
 * Schema for dataset_list tool
 */
export const listDatasetsSchema = {
  pattern: z
    .string()
    .min(1)
    .max(44)
    .describe("Dataset name pattern (e.g., 'USER.*' or 'USER.DATA.*')"),
  attributes: z
    .boolean()
    .optional()
    .default(false)
    .describe('Include extended attributes like size, creation date'),
  credentials: credentialsSchema.optional().describe('Optional per-request credentials'),
};

/**
 * Schema for dataset_read tool
 */
export const readDatasetSchema = {
  datasetName: z
    .string()
    .min(1)
    .max(54) // 44 + 10 for member name with parens
    .describe("Fully qualified dataset name (e.g., 'USER.DATA.SET' or 'USER.PDS(MEMBER)')"),
  binary: z
    .boolean()
    .optional()
    .default(false)
    .describe('Read as binary (base64 encoded)'),
  credentials: credentialsSchema.optional().describe('Optional per-request credentials'),
};

/**
 * Schema for dataset_write tool
 */
export const writeDatasetSchema = {
  datasetName: z.string().min(1).max(54).describe('Target dataset name'),
  content: z.string().describe('Content to write'),
  binary: z
    .boolean()
    .optional()
    .default(false)
    .describe('Content is base64 encoded binary'),
  credentials: credentialsSchema.optional().describe('Optional per-request credentials'),
};

/**
 * Schema for dataset_create tool
 */
export const createDatasetSchema = {
  datasetName: z.string().min(1).max(44).describe('Name for the new dataset'),
  datasetType: z
    .enum(['SEQUENTIAL', 'PARTITIONED', 'PARTITIONED_EXTENDED'])
    .describe('Type of dataset to create'),
  allocationUnit: z.enum(['TRK', 'CYL', 'BLK']).optional().default('TRK'),
  primary: z.number().min(1).max(16777215).optional().default(10).describe('Primary space'),
  secondary: z.number().min(0).optional().default(5).describe('Secondary space'),
  recordFormat: z.enum(['FB', 'VB', 'U', 'F', 'V']).optional().default('FB'),
  recordLength: z.number().min(1).max(32760).optional().default(80),
  blockSize: z.number().optional().describe('Block size (calculated if omitted)'),
  directoryBlocks: z.number().optional().describe('Directory blocks (required for PDS)'),
  credentials: credentialsSchema.optional().describe('Optional per-request credentials'),
};

/**
 * Schema for dataset_delete tool
 */
export const deleteDatasetSchema = {
  datasetName: z.string().min(1).max(44).describe('Dataset to delete'),
  memberName: z.string().max(8).optional().describe('Specific member to delete (for PDS)'),
  credentials: credentialsSchema.optional().describe('Optional per-request credentials'),
};

/**
 * Schema for dataset_members_list tool
 */
export const listMembersSchema = {
  datasetName: z.string().min(1).max(44).describe('PDS name to list members from'),
  pattern: z.string().optional().describe('Member name pattern filter'),
  credentials: credentialsSchema.optional().describe('Optional per-request credentials'),
};
