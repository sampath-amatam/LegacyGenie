import { config as loadDotenv } from 'dotenv';
import { serverConfigSchema, type ServerConfig } from './schema.js';

/**
 * Parse a comma-separated string into an array
 */
function parseArray(value: string | undefined): string[] | undefined {
  if (!value) return undefined;
  return value.split(',').map((s) => s.trim()).filter(Boolean);
}

/**
 * Parse an integer from environment variable
 */
function parseNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? undefined : parsed;
}

/**
 * Parse a boolean from environment variable
 */
function parseBoolean(value: string | undefined): boolean | undefined {
  if (value === undefined) return undefined;
  return value.toLowerCase() !== 'false';
}

/**
 * Load configuration from environment variables
 */
export function loadConfig(): ServerConfig {
  // Load .env file if present
  loadDotenv();

  const rawConfig = {
    server: {
      name: process.env.LEGACY_GENIE_NAME,
      version: process.env.LEGACY_GENIE_VERSION,
    },
    transport: {
      type: process.env.LEGACY_GENIE_TRANSPORT,
      httpPort: parseNumber(process.env.LEGACY_GENIE_HTTP_PORT),
      httpHost: process.env.LEGACY_GENIE_HTTP_HOST,
    },
    auth: {
      allowPerRequest: parseBoolean(process.env.LEGACY_GENIE_ALLOW_PER_REQUEST),
      allowProfile: parseBoolean(process.env.LEGACY_GENIE_ALLOW_PROFILE),
      defaultProfile: process.env.LEGACY_GENIE_DEFAULT_PROFILE || undefined,
      sessionTtlMs: parseNumber(process.env.LEGACY_GENIE_SESSION_TTL),
    },
    logging: {
      level: process.env.LEGACY_GENIE_LOG_LEVEL,
      format: process.env.LEGACY_GENIE_LOG_FORMAT,
      redactSecrets: parseBoolean(process.env.LEGACY_GENIE_REDACT_SECRETS),
    },
    limits: {
      maxDatasetSize: parseNumber(process.env.LEGACY_GENIE_MAX_DATASET_SIZE),
      operationTimeoutMs: parseNumber(process.env.LEGACY_GENIE_TIMEOUT),
    },
    security: {
      denyPatterns: parseArray(process.env.LEGACY_GENIE_DENY_PATTERNS),
    },
  };

  // Filter out undefined values to let Zod defaults work
  const cleanedConfig = JSON.parse(JSON.stringify(rawConfig));

  return serverConfigSchema.parse(cleanedConfig);
}
