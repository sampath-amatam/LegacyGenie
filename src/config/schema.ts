import { z } from 'zod';
import { defaults } from './defaults.js';

/**
 * Server configuration schema
 */
export const serverConfigSchema = z.object({
  server: z.object({
    name: z.string().default(defaults.server.name),
    version: z.string().default(defaults.server.version),
  }),

  transport: z.object({
    type: z.enum(['stdio', 'http']).default(defaults.transport.type),
    httpPort: z.number().min(1024).max(65535).default(defaults.transport.httpPort),
    httpHost: z.string().default(defaults.transport.httpHost),
  }),

  auth: z.object({
    allowPerRequest: z.boolean().default(defaults.auth.allowPerRequest),
    allowProfile: z.boolean().default(defaults.auth.allowProfile),
    defaultProfile: z.string().optional(),
    profileSearchPaths: z.array(z.string()).optional(),
    sessionTtlMs: z.number().default(defaults.auth.sessionTtlMs),
  }),

  logging: z.object({
    level: z.enum(['error', 'warn', 'info', 'debug']).default(defaults.logging.level),
    format: z.enum(['json', 'simple']).default(defaults.logging.format),
    redactSecrets: z.boolean().default(defaults.logging.redactSecrets),
  }),

  limits: z.object({
    maxDatasetSize: z.number().default(defaults.limits.maxDatasetSize),
    maxJobOutputSize: z.number().default(defaults.limits.maxJobOutputSize),
    operationTimeoutMs: z.number().default(defaults.limits.operationTimeoutMs),
    maxConcurrentOperations: z.number().default(defaults.limits.maxConcurrentOperations),
  }),

  security: z.object({
    allowedHostPatterns: z.array(z.string()).optional(),
    denyPatterns: z.array(z.string()).default(defaults.security.denyPatterns),
  }),
});

export type ServerConfig = z.infer<typeof serverConfigSchema>;
