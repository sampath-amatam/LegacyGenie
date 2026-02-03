import { ProfileInfo } from '@zowe/imperative';
import { AuthError, AuthErrorCode } from '../errors/index.js';
import { logger } from '../utils/index.js';
import type { ZoweProfileData } from './types.js';

/**
 * Loads Zowe profiles from disk
 */
export class ProfileLoader {
  private profileInfo: ProfileInfo | null = null;
  private defaultProfileName: string | null = null;
  private initialized = false;

  constructor(private customSearchPaths?: string[]) {}

  /**
   * Initialize the profile loader by reading profiles from disk
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      this.profileInfo = new ProfileInfo('zowe');

      await this.profileInfo.readProfilesFromDisk({
        projectDir: this.customSearchPaths?.[0],
      });

      const defaultProfile = this.profileInfo.getDefaultProfile('zosmf');
      if (defaultProfile) {
        this.defaultProfileName = defaultProfile.profName;
        logger.info('Loaded default zosmf profile', { profile: this.defaultProfileName });
      }

      this.initialized = true;
    } catch (error) {
      logger.warn('Failed to load Zowe profiles, per-request auth required', {
        error: error instanceof Error ? error.message : String(error),
      });
      this.initialized = true;
    }
  }

  /**
   * Get the default profile name
   */
  getDefaultProfileName(): string | null {
    return this.defaultProfileName;
  }

  /**
   * Load a profile by name
   */
  async loadProfile(profileName: string): Promise<ZoweProfileData> {
    if (!this.profileInfo) {
      throw new AuthError('Profile system not initialized', AuthErrorCode.NOT_INITIALIZED);
    }

    try {
      // Get all profiles and find the one we need
      const profiles = this.profileInfo.getAllProfiles('zosmf');
      const profile = profiles.find((p) => p.profName === profileName);

      if (!profile) {
        throw new AuthError(`Profile '${profileName}' not found`, AuthErrorCode.PROFILE_NOT_FOUND);
      }

      const mergedArgs = this.profileInfo.mergeArgsForProfile(profile, { getSecureVals: true });

      const getValue = (name: string): unknown => {
        const arg = mergedArgs.knownArgs.find((a) => a.argName === name);
        return arg?.argValue;
      };

      const host = getValue('host') as string | undefined;
      if (!host) {
        throw new AuthError(
          `Profile '${profileName}' missing required 'host' property`,
          AuthErrorCode.INVALID_PROFILE
        );
      }

      return {
        host,
        port: getValue('port') as number | undefined,
        user: getValue('user') as string | undefined,
        password: getValue('password') as string | undefined,
        tokenType: getValue('tokenType') as string | undefined,
        tokenValue: getValue('tokenValue') as string | undefined,
        rejectUnauthorized: getValue('rejectUnauthorized') as boolean | undefined,
        basePath: getValue('basePath') as string | undefined,
      };
    } catch (error) {
      if (error instanceof AuthError) throw error;

      throw new AuthError(`Failed to load profile '${profileName}'`, AuthErrorCode.PROFILE_NOT_FOUND, {
        originalError: error instanceof Error ? error.message : String(error),
      });
    }
  }

  /**
   * List all available zosmf profiles
   */
  listProfiles(): string[] {
    if (!this.profileInfo) return [];
    return this.profileInfo.getAllProfiles('zosmf').map((p) => p.profName);
  }
}
