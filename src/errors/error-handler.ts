import { LegacyGenieError } from './base-error.js';
import { ZoweError, ZoweErrorCode } from './zowe-error.js';
import { logger, sanitize } from '../utils/index.js';

/**
 * MCP tool response format - uses index signature for SDK compatibility
 */
export interface McpToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Map Zowe SDK errors to our error types
 */
function mapZoweError(error: Error): ZoweError {
  const message = error.message || 'Zowe operation failed';

  if (message.includes('ECONNREFUSED') || message.includes('ENOTFOUND')) {
    return new ZoweError(
      'Cannot connect to z/OSMF server',
      ZoweErrorCode.CONNECTION_FAILED,
      undefined,
      503
    );
  }

  if (message.includes('401') || message.includes('Unauthorized')) {
    return new ZoweError('Authentication failed', ZoweErrorCode.AUTH_FAILED, undefined, 401);
  }

  if (message.includes('403') || message.includes('not authorized')) {
    return new ZoweError(
      'Permission denied for this operation',
      ZoweErrorCode.PERMISSION_DENIED,
      undefined,
      403
    );
  }

  if (message.includes('404') || message.includes('not found')) {
    return new ZoweError('Requested resource not found', ZoweErrorCode.NOT_FOUND, undefined, 404);
  }

  if (message.includes('timeout') || message.includes('ETIMEDOUT')) {
    return new ZoweError('Operation timed out', ZoweErrorCode.TIMEOUT, undefined, 504);
  }

  return new ZoweError(message, ZoweErrorCode.UNKNOWN, undefined, 500);
}

/**
 * Sanitize error details for safe output
 */
function sanitizeDetails(details?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!details) return undefined;
  return sanitize(details);
}

/**
 * Handle tool execution errors and return MCP-compliant response
 */
export function handleToolError(error: unknown): McpToolResponse {
  // Log the full error internally
  logger.error('Tool execution error', {
    error: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
  });

  // Handle our custom errors
  if (error instanceof LegacyGenieError) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              error: error.code,
              message: error.message,
              details: sanitizeDetails(error.details),
            },
            null,
            2
          ),
        },
      ],
    };
  }

  // Handle standard errors (likely from Zowe SDK)
  if (error instanceof Error) {
    const zoweError = mapZoweError(error);
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              error: zoweError.code,
              message: zoweError.message,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  // Handle unexpected errors
  return {
    isError: true,
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            error: 'INTERNAL_ERROR',
            message: 'An unexpected error occurred',
          },
          null,
          2
        ),
      },
    ],
  };
}

/**
 * Create a successful MCP tool response
 */
export function createSuccessResponse(data: unknown): McpToolResponse {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}
