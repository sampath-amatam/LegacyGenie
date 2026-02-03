import { z } from 'zod';

/**
 * Schema for per-request credentials
 */
export const credentialsSchema = z
  .object({
    host: z.string().describe('z/OSMF hostname'),
    port: z.number().min(1).max(65535).default(443).describe('z/OSMF port'),
    user: z.string().optional().describe('Username for basic auth'),
    password: z.string().optional().describe('Password for basic auth'),
    tokenType: z
      .enum(['apimlAuthenticationToken', 'jwtToken', 'LtpaToken2'])
      .optional()
      .describe('Token type for token-based auth'),
    tokenValue: z.string().optional().describe('Authentication token value'),
    rejectUnauthorized: z.boolean().default(true).describe('Reject self-signed certificates'),
    basePath: z.string().optional().describe('API Mediation Layer base path'),
  })
  .refine((data) => (data.user && data.password) || (data.tokenType && data.tokenValue), {
    message: 'Either user/password or tokenType/tokenValue must be provided',
  });

export type Credentials = z.infer<typeof credentialsSchema>;

/**
 * Zowe profile data structure
 */
export interface ZoweProfileData {
  host: string;
  port?: number;
  user?: string;
  password?: string;
  tokenType?: string;
  tokenValue?: string;
  rejectUnauthorized?: boolean;
  basePath?: string;
}

/**
 * Session cache entry
 */
export interface CachedSession {
  session: unknown; // Zowe Session type
  expiry: number;
}
