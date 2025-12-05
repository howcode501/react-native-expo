/**
 * Text validation utilities for posts, confs, and questions
 */

export const TEXT_LIMITS = {
  POST_MAX_CHARACTERS: 2000,
  COMMENT_MAX_CHARACTERS: 500,
  REPOST_MAX_CHARACTERS: 1000,
  MAX_LINES: 70,
  MAX_CONSECUTIVE_EMPTY_LINES: 3,
} as const;

/**
 * Validates and processes text input according to the defined limits
 * @param text - The text to validate
 * @param currentText - The current text in the input (for comparison)
 * @param maxCharacters - Maximum characters allowed (defaults to POST_MAX_CHARACTERS)
 * @returns Processed text that meets the validation criteria
 */
export function validateAndProcessText(text: string, currentText: string = '', maxCharacters: number = TEXT_LIMITS.POST_MAX_CHARACTERS): string {
  // Handle paste operations by limiting to first maxCharacters
  if (text.length > maxCharacters) {
    text = text.substring(0, maxCharacters);
  }
  
  // Split into lines for line-based validation
  const lines = text.split('\n');
  
  // Limit to maximum lines
  if (lines.length > TEXT_LIMITS.MAX_LINES) {
    text = lines.slice(0, TEXT_LIMITS.MAX_LINES).join('\n');
  }
  
  // Check for consecutive empty lines
  const processedLines = [];
  let consecutiveEmptyLines = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isEmptyLine = line.trim() === '';
    
    if (isEmptyLine) {
      consecutiveEmptyLines++;
      // Only allow up to MAX_CONSECUTIVE_EMPTY_LINES consecutive empty lines
      if (consecutiveEmptyLines <= TEXT_LIMITS.MAX_CONSECUTIVE_EMPTY_LINES) {
        processedLines.push(line);
      }
    } else {
      consecutiveEmptyLines = 0;
      processedLines.push(line);
    }
  }
  
  // If user is trying to add a new line after 3 consecutive empty lines, prevent it
  if (text.length > currentText.length) {
    const newChar = text.charAt(text.length - 1);
    if (newChar === '\n') {
      const linesBeforeNewChar = text.substring(0, text.length - 1).split('\n');
      const lastThreeLines = linesBeforeNewChar.slice(-3);
      const areLastThreeEmpty = lastThreeLines.length >= 3 && 
        lastThreeLines.every(line => line.trim() === '');
      
      if (areLastThreeEmpty) {
        // Don't allow the new line
        return currentText;
      }
    }
  }
  
  return processedLines.join('\n');
}

/**
 * Gets the character count for display
 * @param text - The text to count
 * @param maxCharacters - Maximum characters allowed (defaults to POST_MAX_CHARACTERS)
 * @returns Object with current count and remaining count
 */
export function getCharacterCount(text: string, maxCharacters: number = TEXT_LIMITS.POST_MAX_CHARACTERS) {
  const current = text.length;
  const remaining = maxCharacters - current;
  
  return {
    current,
    remaining,
    isAtLimit: current >= maxCharacters,
    isNearLimit: remaining <= 100, // Show warning when less than 100 characters remaining
  };
}

/**
 * Gets the line count for display
 * @param text - The text to count lines for
 * @returns Object with current line count and remaining lines
 */
export function getLineCount(text: string) {
  const lines = text.split('\n');
  const current = lines.length;
  const remaining = TEXT_LIMITS.MAX_LINES - current;
  
  return {
    current,
    remaining,
    isAtLimit: current >= TEXT_LIMITS.MAX_LINES,
    isNearLimit: remaining <= 10, // Show warning when less than 10 lines remaining
  };
}

/**
 * Validates and processes comment text (500 character limit)
 * @param text - The text to validate
 * @param currentText - The current text in the input (for comparison)
 * @returns Processed text that meets the validation criteria
 */
export function validateCommentText(text: string, currentText: string = ''): string {
  return validateAndProcessText(text, currentText, TEXT_LIMITS.COMMENT_MAX_CHARACTERS);
}

/**
 * Validates and processes repost text (1000 character limit)
 * @param text - The text to validate
 * @param currentText - The current text in the input (for comparison)
 * @returns Processed text that meets the validation criteria
 */
export function validateRepostText(text: string, currentText: string = ''): string {
  return validateAndProcessText(text, currentText, TEXT_LIMITS.REPOST_MAX_CHARACTERS);
}