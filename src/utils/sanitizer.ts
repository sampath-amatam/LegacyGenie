/**
 * List of keys that should be redacted from logs
 */
const SENSITIVE_KEYS = [
  'password',
  'pass',
  'token',
  'tokenValue',
  'secret',
  'apiKey',
  'api_key',
  'authorization',
  'auth',
  'credential',
  'credentials',
];

/**
 * Redact sensitive values from an object for safe logging
 */
export function sanitize<T extends Record<string, unknown>>(obj: T): T {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  const sanitized = { ...obj } as Record<string, unknown>;

  for (const key of Object.keys(sanitized)) {
    const lowerKey = key.toLowerCase();

    if (SENSITIVE_KEYS.some((sensitive) => lowerKey.includes(sensitive))) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
      sanitized[key] = sanitize(sanitized[key] as Record<string, unknown>);
    }
  }

  return sanitized as T;
}

/**
 * Create a safe string representation of an object
 */
export function safeStringify(obj: unknown): string {
  if (typeof obj !== 'object' || obj === null) {
    return String(obj);
  }

  return JSON.stringify(sanitize(obj as Record<string, unknown>), null, 2);
}
