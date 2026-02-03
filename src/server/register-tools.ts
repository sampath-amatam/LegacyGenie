import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerAllTools, type ToolContext } from '../tools/index.js';
import { SessionManager, ProfileLoader } from '../auth/index.js';
import type { ServerConfig } from '../config/index.js';
import { logger } from '../utils/index.js';

/**
 * Initialize authentication and register all tools
 */
export async function initializeAndRegisterTools(
  server: McpServer,
  config: ServerConfig
): Promise<void> {
  // Initialize profile loader
  const profileLoader = new ProfileLoader(config.auth.profileSearchPaths);
  await profileLoader.initialize();

  // Create session manager
  const sessionManager = new SessionManager(profileLoader, config.auth.sessionTtlMs);

  // Create tool context
  const context: ToolContext = {
    sessionManager,
    config,
  };

  // Register all tools
  registerAllTools(server, context);

  logger.info('All tools registered successfully');
}
