import { Get } from '@zowe/zos-files-for-zowe-sdk';
import type { Session } from '@zowe/imperative';

/**
 * Options for reading a dataset
 */
export interface ReadDatasetOptions {
  datasetName: string;
  binary?: boolean;
}

/**
 * Dataset read result
 */
export interface DatasetReadResult {
  content: string;
  encoding: string;
}

/**
 * Read contents of a sequential dataset or PDS member
 */
export async function readDataset(
  session: Session,
  options: ReadDatasetOptions
): Promise<DatasetReadResult> {
  const buffer = await Get.dataSet(session, options.datasetName, {
    binary: options.binary,
  });

  const content = options.binary ? buffer.toString('base64') : buffer.toString('utf-8');

  return {
    content,
    encoding: options.binary ? 'base64' : 'utf-8',
  };
}
