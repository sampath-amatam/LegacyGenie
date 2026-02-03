import { List } from '@zowe/zos-files-for-zowe-sdk';
import type { Session } from '@zowe/imperative';

/**
 * PDS member item
 */
export interface MemberListItem {
  name: string;
  changed?: string;
  created?: string;
  user?: string;
}

/**
 * Member list result
 */
export interface MemberListResult {
  members: MemberListItem[];
  datasetName: string;
  returnedRows: number;
}

/**
 * Options for listing members
 */
export interface ListMembersOptions {
  datasetName: string;
  pattern?: string;
}

/**
 * List members of a partitioned dataset
 */
export async function listMembers(
  session: Session,
  options: ListMembersOptions
): Promise<MemberListResult> {
  const response = await List.allMembers(session, options.datasetName, {
    pattern: options.pattern,
  });

  const items = response.apiResponse?.items || [];

  const members: MemberListItem[] = items.map((item: Record<string, unknown>) => ({
    name: item.member as string,
    changed: item.changed as string | undefined,
    created: item.created as string | undefined,
    user: item.user as string | undefined,
  }));

  return {
    members,
    datasetName: options.datasetName,
    returnedRows: response.apiResponse?.returnedRows || members.length,
  };
}
