import { z } from 'zod';
import { credentialsSchema, type Credentials } from './types.js';

/**
 * Validation result for credentials
 */
export interface CredentialValidationResult {
  valid: boolean;
  credentials?: Credentials;
  error?: string;
}

/**
 * Validate credentials input
 */
export function validateCredentials(input: unknown): CredentialValidationResult {
  try {
    const credentials = credentialsSchema.parse(input);
    return { valid: true, credentials };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
      return { valid: false, error: messages.join('; ') };
    }
    return { valid: false, error: 'Invalid credentials format' };
  }
}

/**
 * Check if credentials have basic auth
 */
export function hasBasicAuth(credentials: Credentials): boolean {
  return Boolean(credentials.user && credentials.password);
}

/**
 * Check if credentials have token auth
 */
export function hasTokenAuth(credentials: Credentials): boolean {
  return Boolean(credentials.tokenType && credentials.tokenValue);
}
