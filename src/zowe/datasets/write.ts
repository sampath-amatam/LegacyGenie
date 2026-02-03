import { Upload } from '@zowe/zos-files-for-zowe-sdk';
import type { Session } from '@zowe/imperative';

/**
 * Options for writing to a dataset
 */
export interface WriteDatasetOptions {
  datasetName: string;
  content: string;
  binary?: boolean;
}

/**
 * Dataset write result
 */
export interface DatasetWriteResult {
  success: boolean;
  datasetName: string;
}

/**
 * Write content to a sequential dataset or PDS member
 */
export async function writeDataset(
  session: Session,
  options: WriteDatasetOptions
): Promise<DatasetWriteResult> {
  const buffer = options.binary
    ? Buffer.from(options.content, 'base64')
    : Buffer.from(options.content, 'utf-8');

  await Upload.bufferToDataSet(session, buffer, options.datasetName, {
    binary: options.binary,
  });

  return {
    success: true,
    datasetName: options.datasetName,
  };
}
