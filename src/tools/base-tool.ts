import type { Session } from '@zowe/imperative';
import { SessionManager, type Credentials } from '../auth/index.js';
import { handleToolError, createSuccessResponse, type McpToolResponse } from '../errors/index.js';
import { ValidationError, ValidationErrorCode } from '../errors/index.js';
import { matchesDenyPattern } from '../utils/index.js';
import type { ServerConfig } from '../config/index.js';

/**
 * Base input that all tools share
 */
export interface BaseToolInput {
  credentials?: Credentials;
}

/**
 * Tool execution context
 */
export interface ToolContext {
  sessionManager: SessionManager;
  config: ServerConfig;
}

/**
 * Wrapper for tool execution with common error handling
 */
export async function executeTool<TInput extends BaseToolInput, TResult>(
  context: ToolContext,
  input: TInput,
  handler: (session: Session, input: TInput) => Promise<TResult>
): Promise<McpToolResponse> {
  try {
    const session = await context.sessionManager.getSession(input.credentials);
    const result = await handler(session, input);
    return createSuccessResponse(result);
  } catch (error) {
    return handleToolError(error);
  }
}

/**
 * Check if a dataset pattern is denied by security config
 */
export function checkDenyPattern(pattern: string, config: ServerConfig): void {
  if (matchesDenyPattern(pattern, config.security.denyPatterns)) {
    throw new ValidationError(
      'Access to this dataset pattern is not allowed',
      ValidationErrorCode.PATTERN_DENIED,
      { pattern }
    );
  }
}
