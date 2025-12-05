import * as Linking from 'expo-linking';

/**
 * Opens a URL in the system browser with proper validation and error handling
 */
export async function openURLInBrowser(url: string): Promise<boolean> {
  try {
    // Validate URL format
    if (!url || typeof url !== 'string') {
      return false;
    }

    // Normalize URL to ensure it has proper protocol
    const normalizedUrl = normalizeUrl(url);
    
    // Check if the URL can be opened
    const canOpen = await Linking.canOpenURL(normalizedUrl);
    
    if (!canOpen) {
      return false;
    }

    // Open the URL
    await Linking.openURL(normalizedUrl);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Normalizes a URL by ensuring it has proper protocol
 */
function normalizeUrl(url: string): string {
  if (!url) return url;
  
  // Remove whitespace
  url = url.trim();
  
  // If URL doesn't start with http/https, assume https
  if (!url.match(/^https?:\/\//i)) {
    return `https://${url}`;
  }
  
  return url;
}

/**
 * Validates if a string is a valid URL that can be opened
 */
export function isValidUrl(urlString: string): boolean {
  try {
    const url = new URL(normalizeUrl(urlString));
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Extracts domain from URL for display purposes
 */
export function getDomainFromUrl(url: string): string {
  try {
    const urlObj = new URL(normalizeUrl(url));
    return urlObj.hostname.replace('www.', '');
  } catch {
    return url;
  }
}

/**
 * Checks if URL is a known video platform (YouTube, Vimeo, etc.)
 */
export function isVideoUrl(url: string): boolean {
  const videoHostnames = [
    'youtube.com',
    'youtu.be',
    'vimeo.com',
    'dailymotion.com',
    'twitch.tv',
    'tiktok.com',
  ];
  
  try {
    const domain = getDomainFromUrl(url);
    return videoHostnames.some(hostname => 
      domain.includes(hostname) || domain.endsWith(hostname)
    );
  } catch {
    return false;
  }
}

/**
 * Checks if URL is a social media platform
 */
export function isSocialMediaUrl(url: string): boolean {
  const socialHostnames = [
    'twitter.com',
    'x.com',
    'facebook.com',
    'instagram.com',
    'linkedin.com',
    'reddit.com',
    'pinterest.com',
    'snapchat.com',
  ];
  
  try {
    const domain = getDomainFromUrl(url);
    return socialHostnames.some(hostname => 
      domain.includes(hostname) || domain.endsWith(hostname)
    );
  } catch {
    return false;
  }
}

/**
 * Gets a user-friendly description of the URL type
 */
export function getUrlTypeDescription(url: string): string {
  if (isVideoUrl(url)) {
    return 'Video';
  }
  
  if (isSocialMediaUrl(url)) {
    return 'Social Media';
  }
  
  return 'Website';
}