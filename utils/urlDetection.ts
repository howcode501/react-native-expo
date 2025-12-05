export interface DetectedURL {
  url: string;
  originalText: string;
  startIndex: number;
  endIndex: number;
}

/**
 * Detects URLs in text content using regex patterns
 * Supports http/https protocols and common URL formats
 */
export function detectURLs(text: string): DetectedURL[] {
  if (!text || typeof text !== 'string') {
    return [];
  }

  // Comprehensive URL regex that matches http/https URLs
  const urlRegex = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/gi;
  
  const detectedURLs: DetectedURL[] = [];
  let match;

  // Reset regex index to ensure we find all matches
  urlRegex.lastIndex = 0;

  while ((match = urlRegex.exec(text)) !== null) {
    detectedURLs.push({
      url: match[0],
      originalText: match[0],
      startIndex: match.index,
      endIndex: match.index + match[0].length
    });
  }

  return detectedURLs;
}

/**
 * Extracts the first URL from text content
 * Useful for preview functionality where only one preview is needed
 */
export function getFirstURL(text: string): string | null {
  const urls = detectURLs(text);
  return urls.length > 0 ? urls[0].url : null;
}

/**
 * Checks if text content contains any URLs
 */
export function containsURL(text: string): boolean {
  return detectURLs(text).length > 0;
}

/**
 * Removes URLs from text and returns clean text
 * Useful for displaying text content without URLs
 */
export function removeURLs(text: string): string {
  if (!text || typeof text !== 'string') {
    return text;
  }

  const urlRegex = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/gi;
  return text.replace(urlRegex, '').trim();
}

/**
 * Replaces URLs in text with clickable placeholders
 * Returns array of text segments and URL objects for rendering
 */
export interface TextSegment {
  type: 'text' | 'url';
  content: string;
  url?: string;
}

export function parseTextWithURLs(text: string): TextSegment[] {
  if (!text || typeof text !== 'string') {
    return [{ type: 'text', content: text || '' }];
  }

  const urls = detectURLs(text);
  
  if (urls.length === 0) {
    return [{ type: 'text', content: text }];
  }

  const segments: TextSegment[] = [];
  let lastIndex = 0;

  urls.forEach((detectedURL) => {
    // Add text before URL
    if (detectedURL.startIndex > lastIndex) {
      const textBefore = text.substring(lastIndex, detectedURL.startIndex);
      if (textBefore) {
        segments.push({ type: 'text', content: textBefore });
      }
    }

    // Add URL segment
    segments.push({
      type: 'url',
      content: detectedURL.originalText,
      url: detectedURL.url
    });

    lastIndex = detectedURL.endIndex;
  });

  // Add remaining text after last URL
  if (lastIndex < text.length) {
    const textAfter = text.substring(lastIndex);
    if (textAfter) {
      segments.push({ type: 'text', content: textAfter });
    }
  }

  return segments;
}

/**
 * Validates if a string is a valid URL
 */
export function isValidURL(urlString: string): boolean {
  try {
    const url = new URL(urlString);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Normalizes URL by ensuring it has proper protocol
 */
export function normalizeURL(url: string): string {
  if (!url) return url;
  
  // If URL doesn't start with http/https, assume https
  if (!url.match(/^https?:\/\//i)) {
    return `https://${url}`;
  }
  
  return url;
}