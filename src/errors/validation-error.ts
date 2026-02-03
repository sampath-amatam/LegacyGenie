import { LegacyGenieError } from './base-error.js';

/**
 * Error codes for validation errors
 */
export const ValidationErrorCode = {
  INVALID_DATASET_NAME: 'VALIDATION_INVALID_DATASET_NAME',
  INVALID_DATASET_PATTERN: 'VALIDATION_INVALID_DATASET_PATTERN',
  INVALID_JOB_ID: 'VALIDATION_INVALID_JOB_ID',
  INVALID_JOB_NAME: 'VALIDATION_INVALID_JOB_NAME',
  PATTERN_DENIED: 'VALIDATION_PATTERN_DENIED',
  MISSING_REQUIRED: 'VALIDATION_MISSING_REQUIRED',
  INVALID_FORMAT: 'VALIDATION_INVALID_FORMAT',
} as const;

export type ValidationErrorCode = (typeof ValidationErrorCode)[keyof typeof ValidationErrorCode];

/**
 * Input validation errors
 */
export class ValidationError extends LegacyGenieError {
  readonly httpStatus = 400;

  constructor(
    message: string,
    public readonly code: ValidationErrorCode,
    details?: Record<string, unknown>
  ) {
    super(message, details);
  }
}
