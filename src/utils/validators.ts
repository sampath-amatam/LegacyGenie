/**
 * Maximum length for a dataset name (44 characters)
 */
export const MAX_DATASET_NAME_LENGTH = 44;

/**
 * Maximum length for a dataset qualifier (8 characters)
 */
export const MAX_QUALIFIER_LENGTH = 8;

/**
 * Validate a dataset name format
 */
export function isValidDatasetName(name: string): boolean {
  if (!name || name.length > MAX_DATASET_NAME_LENGTH) {
    return false;
  }

  // Dataset name pattern: qualifiers separated by dots
  // Each qualifier: 1-8 alphanumeric chars, starting with letter or @#$
  const qualifierPattern = /^[A-Z@#$][A-Z0-9@#$]{0,7}$/i;
  const qualifiers = name.split('.');

  if (qualifiers.length === 0) {
    return false;
  }

  return qualifiers.every((q) => qualifierPattern.test(q));
}

/**
 * Validate a dataset pattern (allows wildcards)
 */
export function isValidDatasetPattern(pattern: string): boolean {
  if (!pattern) {
    return false;
  }

  // Allow wildcards: * and %
  const patternWithoutWildcards = pattern.replace(/[*%]/g, 'X');

  // Check each qualifier
  const qualifiers = patternWithoutWildcards.split('.');
  const qualifierPattern = /^[A-Z@#$X][A-Z0-9@#$X]{0,7}$/i;

  return qualifiers.every((q) => q === '' || qualifierPattern.test(q));
}

/**
 * Validate a job ID format (JOBnnnnn or similar)
 */
export function isValidJobId(jobId: string): boolean {
  if (!jobId) {
    return false;
  }

  // Job IDs are typically 3-8 characters
  return /^[A-Z0-9]{3,8}$/i.test(jobId);
}

/**
 * Validate a job name format
 */
export function isValidJobName(jobName: string): boolean {
  if (!jobName || jobName.length > 8) {
    return false;
  }

  return /^[A-Z@#$][A-Z0-9@#$]{0,7}$/i.test(jobName);
}

/**
 * Check if a pattern matches against deny patterns
 */
export function matchesDenyPattern(value: string, denyPatterns: string[]): boolean {
  return denyPatterns.some((pattern) => {
    const regex = new RegExp(
      '^' + pattern.replace(/\./g, '\\.').replace(/\*/g, '.*').replace(/%/g, '.') + '$',
      'i'
    );
    return regex.test(value);
  });
}
