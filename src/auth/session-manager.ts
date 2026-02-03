import { Session, SessConstants, type ISession } from '@zowe/imperative';
import { AuthError, AuthErrorCode } from '../errors/index.js';
import { logger } from '../utils/index.js';
import { ProfileLoader } from './profile-loader.js';
import type { Credentials, CachedSession } from './types.js';

/**
 * Manages Zowe sessions with caching support
 */
export class SessionManager {
  private sessionCache: Map<string, CachedSession> = new Map();

  constructor(
    private profileLoader: ProfileLoader,
    private sessionTtlMs: number = 30 * 60 * 1000
  ) {}

  /**
   * Get or create a Zowe session
   */
  async getSession(credentials?: Credentials, profileName?: string): Promise<Session> {
    // Priority 1: Per-request credentials
    if (credentials) {
      logger.debug('Creating session from per-request credentials');
      return this.createSessionFromCredentials(credentials);
    }

    // Priority 2: Named profile or default profile
    const effectiveProfile = profileName || this.profileLoader.getDefaultProfileName();
    if (!effectiveProfile) {
      throw new AuthError('No credentials or profile provided', AuthErrorCode.NO_CREDENTIALS);
    }

    // Check cache
    const cached = this.sessionCache.get(effectiveProfile);
    if (cached && Date.now() < cached.expiry) {
      logger.debug('Using cached session', { profile: effectiveProfile });
      return cached.session as Session;
    }

    // Load from profile
    const session = await this.createSessionFromProfile(effectiveProfile);
    this.sessionCache.set(effectiveProfile, {
      session,
      expiry: Date.now() + this.sessionTtlMs,
    });

    return session;
  }

  /**
   * Create session from credentials
   */
  private createSessionFromCredentials(credentials: Credentials): Session {
    const sessionConfig: ISession = {
      hostname: credentials.host,
      port: credentials.port,
      rejectUnauthorized: credentials.rejectUnauthorized ?? true,
      basePath: credentials.basePath,
      protocol: 'https',
      type: SessConstants.AUTH_TYPE_BASIC,
    };

    if (credentials.tokenType && credentials.tokenValue) {
      sessionConfig.tokenType = credentials.tokenType;
      sessionConfig.tokenValue = credentials.tokenValue;
      sessionConfig.type = SessConstants.AUTH_TYPE_TOKEN;
    } else if (credentials.user && credentials.password) {
      sessionConfig.user = credentials.user;
      sessionConfig.password = credentials.password;
      sessionConfig.type = SessConstants.AUTH_TYPE_BASIC;
    }

    logger.debug('Created session', { host: credentials.host, port: credentials.port });
    return new Session(sessionConfig);
  }

  /**
   * Create session from profile
   */
  private async createSessionFromProfile(profileName: string): Promise<Session> {
    const profileData = await this.profileLoader.loadProfile(profileName);

    const sessionConfig: ISession = {
      hostname: profileData.host,
      port: profileData.port || 443,
      user: profileData.user,
      password: profileData.password,
      tokenType: profileData.tokenType,
      tokenValue: profileData.tokenValue,
      rejectUnauthorized: profileData.rejectUnauthorized ?? true,
      basePath: profileData.basePath,
      protocol: 'https',
      type: profileData.tokenValue ? SessConstants.AUTH_TYPE_TOKEN : SessConstants.AUTH_TYPE_BASIC,
    };

    logger.info('Created session from profile', { profile: profileName });
    return new Session(sessionConfig);
  }

  /**
   * Clear session cache
   */
  clearCache(profileName?: string): void {
    if (profileName) {
      this.sessionCache.delete(profileName);
    } else {
      this.sessionCache.clear();
    }
  }
}
