import { LegacyGenieError } from './base-error.js';

/**
 * Error codes for Zowe/mainframe errors
 */
export const ZoweErrorCode = {
  CONNECTION_FAILED: 'ZOWE_CONNECTION_FAILED',
  AUTH_FAILED: 'ZOWE_AUTH_FAILED',
  PERMISSION_DENIED: 'ZOWE_PERMISSION_DENIED',
  NOT_FOUND: 'ZOWE_NOT_FOUND',
  DATASET_NOT_FOUND: 'ZOWE_DATASET_NOT_FOUND',
  DATASET_EXISTS: 'ZOWE_DATASET_EXISTS',
  JOB_NOT_FOUND: 'ZOWE_JOB_NOT_FOUND',
  JOB_SUBMISSION_FAILED: 'ZOWE_JOB_SUBMISSION_FAILED',
  TIMEOUT: 'ZOWE_TIMEOUT',
  INVALID_REQUEST: 'ZOWE_INVALID_REQUEST',
  UNKNOWN: 'ZOWE_UNKNOWN',
} as const;

export type ZoweErrorCode = (typeof ZoweErrorCode)[keyof typeof ZoweErrorCode];

/**
 * Zowe/mainframe operation errors
 */
export class ZoweError extends LegacyGenieError {
  readonly httpStatus: number;

  constructor(
    message: string,
    public readonly code: ZoweErrorCode,
    public readonly zoweErrorCode?: string,
    httpStatus: number = 500,
    details?: Record<string, unknown>
  ) {
    super(message, { ...details, zoweErrorCode });
    this.httpStatus = httpStatus;
  }
}
