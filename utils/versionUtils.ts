import Constants from 'expo-constants';

/**
 * Get the current app version from expo-constants
 */
export const getCurrentAppVersion = (): string => {
  // Try to get version from expo-constants first, fallback to hardcoded version
  const version = Constants.expoConfig?.version || "7.48.2";
  return version;
};

/**
 * Compare two semantic version strings
 * Returns: 
 *   1 if version1 > version2 (version1 is newer)
 *   -1 if version1 < version2 (version2 is newer)  
 *   0 if version1 === version2 (versions are equal)
 */
export const compareVersions = (version1: string, version2: string): number => {
  const normalize = (version: string) => {
    const parts = version.split('.');
    return parts.map(part => parseInt(part, 10) || 0);
  };

  const v1Parts = normalize(version1);
  const v2Parts = normalize(version2);
  
  const maxLength = Math.max(v1Parts.length, v2Parts.length);
  
  for (let i = 0; i < maxLength; i++) {
    const v1Part = v1Parts[i] || 0;
    const v2Part = v2Parts[i] || 0;
    
    if (v1Part > v2Part) return 1;
    if (v1Part < v2Part) return -1;
  }
  
  return 0;
};

/**
 * Check if app needs to be updated
 * @param currentVersion - Current app version from API
 * @returns true if current app version is older than server version
 */
export const shouldUpdateApp = (currentVersion: string): boolean => {
  const appVersion = getCurrentAppVersion();
  const comparison = compareVersions(appVersion, currentVersion);
  return comparison < 0;
};