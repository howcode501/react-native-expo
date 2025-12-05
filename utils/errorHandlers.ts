
/**
 * Handles 403 errors specifically for non-verified users
 * This function can be used to implement custom logic when a user
 * encounters a 403 error due to not being verified
 */
export interface NonVerifiedUserError {
  response: {
    status: 403;
    data: {
      reason: 'non-verified-user';
      [key: string]: any;
    };
  };
}

/**
 * Checks if an error is a 403 non-verified user error
 */
export const isNonVerifiedUserError = (error: any): error is NonVerifiedUserError => {
  
    
  return (
    error?.response?.status === 403 &&
    error?.response?.data?.reason === 'non-verified-user'
  );
};

// Global handler for non-verified user errors
// This will be set by the app's main component
let globalWarningHandler: ((user: any) => void) | null = null;

/**
 * Sets the global warning handler for non-verified user errors
 * This should be called from a React component that has access to the context
 */
export const setGlobalWarningHandler = (handler: ((user: any) => void) | null) => {
  globalWarningHandler = handler;
};

/**
 * Handles the non-verified user error with custom logic
 * This function should be called when a 403 error with reason "non_verified_user" is detected
 * 
 * @param error - The axios error object
 * @param customHandler - Optional custom handler function
 * @returns Promise that resolves when the error is handled
 */
export const handleNonVerifiedUserError = async (
  error: any,
  customHandler?: (error: NonVerifiedUserError) => Promise<void> | void
): Promise<void> => {
  if (!isNonVerifiedUserError(error)) {
    return;
  }

  // If a custom handler is provided, use it
  if (customHandler) {
    await customHandler(error);
    return;
  }

  // Use the global warning handler if available
  if (globalWarningHandler) {
    // We'll pass the user data from the error response or use a default
    const userData = error.response.data.user || { verification_status: 'not_verified' };
    globalWarningHandler(userData);
    return;
  }

  // Fallback to console log if no handler is set
};

/**
 * Creates a wrapper function that handles non-verified user errors for API calls
 * This can be used to wrap service functions to automatically handle 403 errors
 * 
 * @param apiCall - The original API call function
 * @param customHandler - Optional custom error handler
 * @returns Wrapped function that handles non-verified user errors
 */
export const withNonVerifiedUserHandler = <T extends (...args: any[]) => Promise<any>>(
  apiCall: T,
  customHandler?: (error: NonVerifiedUserError) => Promise<void> | void
): T => {
  return (async (...args: Parameters<T>) => {
    try {
      return await apiCall(...args);
    } catch (error) {
      if (isNonVerifiedUserError(error)) {
        await handleNonVerifiedUserError(error, customHandler);
        throw error; // Re-throw so the calling code can still handle it if needed
      }
      throw error; // Re-throw non-403 errors as-is
    }
  }) as T;
};