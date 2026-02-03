import { List } from '@zowe/zos-files-for-zowe-sdk';
import type { Session } from '@zowe/imperative';

/**
 * Dataset list item
 */
export interface DatasetListItem {
  name: string;
  dsorg?: string;
  recfm?: string;
  lrecl?: number;
  blksize?: number;
  volser?: string;
  createdDate?: string;
}

/**
 * Dataset list result
 */
export interface DatasetListResult {
  datasets: DatasetListItem[];
  returnedRows: number;
}

/**
 * Options for listing datasets
 */
export interface ListDatasetsOptions {
  pattern: string;
  attributes?: boolean;
}

/**
 * List datasets matching a pattern
 */
export async function listDatasets(
  session: Session,
  options: ListDatasetsOptions
): Promise<DatasetListResult> {
  const response = await List.dataSet(session, options.pattern, {
    attributes: options.attributes,
  });

  const items = response.apiResponse?.items || [];

  const datasets: DatasetListItem[] = items.map((item: Record<string, unknown>) => ({
    name: item.dsname as string,
    dsorg: item.dsorg as string | undefined,
    recfm: item.recfm as string | undefined,
    lrecl: item.lrecl as number | undefined,
    blksize: options.attributes ? (item.blksz as number | undefined) : undefined,
    volser: options.attributes ? (item.vol as string | undefined) : undefined,
    createdDate: options.attributes ? (item.cdate as string | undefined) : undefined,
  }));

  return {
    datasets,
    returnedRows: response.apiResponse?.returnedRows || datasets.length,
  };
}
