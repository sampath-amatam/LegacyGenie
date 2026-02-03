import { Delete } from '@zowe/zos-files-for-zowe-sdk';
import type { Session } from '@zowe/imperative';

/**
 * Options for deleting a dataset
 */
export interface DeleteDatasetOptions {
  datasetName: string;
  memberName?: string;
}

/**
 * Dataset delete result
 */
export interface DatasetDeleteResult {
  success: boolean;
  datasetName: string;
  memberName?: string;
}

/**
 * Delete a dataset or PDS member
 */
export async function deleteDataset(
  session: Session,
  options: DeleteDatasetOptions
): Promise<DatasetDeleteResult> {
  if (options.memberName) {
    // Delete a specific member
    const fullName = `${options.datasetName}(${options.memberName})`;
    await Delete.dataSet(session, fullName);

    return {
      success: true,
      datasetName: options.datasetName,
      memberName: options.memberName,
    };
  }

  // Delete the entire dataset
  await Delete.dataSet(session, options.datasetName);

  return {
    success: true,
    datasetName: options.datasetName,
  };
}
