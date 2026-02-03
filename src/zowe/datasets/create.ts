import { Create, CreateDataSetTypeEnum } from '@zowe/zos-files-for-zowe-sdk';
import type { Session } from '@zowe/imperative';

/**
 * Dataset type for creation
 */
export type DatasetType = 'SEQUENTIAL' | 'PARTITIONED' | 'PARTITIONED_EXTENDED';

/**
 * Options for creating a dataset
 */
export interface CreateDatasetOptions {
  datasetName: string;
  datasetType: DatasetType;
  allocationUnit?: 'TRK' | 'CYL' | 'BLK';
  primary?: number;
  secondary?: number;
  recordFormat?: 'FB' | 'VB' | 'U' | 'F' | 'V';
  recordLength?: number;
  blockSize?: number;
  directoryBlocks?: number;
}

/**
 * Dataset create result
 */
export interface DatasetCreateResult {
  success: boolean;
  datasetName: string;
}

/**
 * Map our type to Zowe SDK type
 */
function mapDatasetType(type: DatasetType): CreateDataSetTypeEnum {
  switch (type) {
    case 'SEQUENTIAL':
      return CreateDataSetTypeEnum.DATA_SET_SEQUENTIAL;
    case 'PARTITIONED':
      return CreateDataSetTypeEnum.DATA_SET_PARTITIONED;
    case 'PARTITIONED_EXTENDED':
      return CreateDataSetTypeEnum.DATA_SET_CLASSIC;
    default:
      return CreateDataSetTypeEnum.DATA_SET_SEQUENTIAL;
  }
}

/**
 * Calculate optimal block size for FB/F records
 * BLKSIZE must be a multiple of LRECL for FB/F
 */
function calculateBlockSize(recordFormat: string | undefined, recordLength: number | undefined): number | undefined {
  if (!recordLength) {
    return undefined; // Let Zowe SDK use defaults
  }

  const recfm = recordFormat?.toUpperCase() || 'FB';

  // For FB, F records: BLKSIZE must be multiple of LRECL
  if (recfm === 'FB' || recfm === 'F') {
    const maxBlockSize = 27920; // Common optimal block size
    // Calculate largest multiple of LRECL that fits in maxBlockSize
    const multiplier = Math.floor(maxBlockSize / recordLength);
    return multiplier > 0 ? multiplier * recordLength : recordLength;
  }

  // For VB, V records: BLKSIZE = LRECL + 4 (minimum) or larger
  if (recfm === 'VB' || recfm === 'V') {
    return Math.max(recordLength + 4, 27924);
  }

  return undefined; // Let Zowe SDK use defaults for U format
}

/**
 * Create a new dataset
 */
export async function createDataset(
  session: Session,
  options: CreateDatasetOptions
): Promise<DatasetCreateResult> {
  const dataSetType = mapDatasetType(options.datasetType);

  // Auto-calculate blockSize if not specified
  const blockSize = options.blockSize || calculateBlockSize(options.recordFormat, options.recordLength);

  await Create.dataSet(session, dataSetType, options.datasetName, {
    alcunit: options.allocationUnit,
    primary: options.primary,
    secondary: options.secondary,
    recfm: options.recordFormat,
    lrecl: options.recordLength,
    blksize: blockSize,
    dirblk: options.directoryBlocks,
  });

  return {
    success: true,
    datasetName: options.datasetName,
  };
}
