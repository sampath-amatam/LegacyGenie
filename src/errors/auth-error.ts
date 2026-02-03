import { LegacyGenieError } from './base-error.js';

/**
 * Error codes for authentication errors
 */
export const AuthErrorCode = {
  NO_CREDENTIALS: 'AUTH_NO_CREDENTIALS',
  INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  INVALID_PROFILE: 'AUTH_INVALID_PROFILE',
  PROFILE_NOT_FOUND: 'AUTH_PROFILE_NOT_FOUND',
  NOT_INITIALIZED: 'AUTH_NOT_INITIALIZED',
} as const;

export type AuthErrorCode = (typeof AuthErrorCode)[keyof typeof AuthErrorCode];

/**
 * Authentication-related errors
 */
export class AuthError extends LegacyGenieError {
  readonly httpStatus = 401;

  constructor(
    message: string,
    public readonly code: AuthErrorCode,
    details?: Record<string, unknown>
  ) {
    super(message, details);
  }
}
