/**
 * Default configuration values for LegacyGenie
 */
export const defaults = {
  server: {
    name: 'legacygenie',
    version: '1.0.0',
  },

  transport: {
    type: 'stdio' as const,
    httpPort: 3000,
    httpHost: '127.0.0.1',
  },

  auth: {
    allowPerRequest: true,
    allowProfile: true,
    sessionTtlMs: 30 * 60 * 1000, // 30 minutes
  },

  logging: {
    level: 'info' as const,
    format: 'json' as const,
    redactSecrets: true,
  },

  limits: {
    maxDatasetSize: 10 * 1024 * 1024, // 10MB
    maxJobOutputSize: 50 * 1024 * 1024, // 50MB
    operationTimeoutMs: 60000,
    maxConcurrentOperations: 10,
  },

  security: {
    denyPatterns: ['SYS1.*', '**.PASSWORD'] as string[],
  },
};
