import { useToast } from './ToastProvider';

// For use outside of React components, we'll need a singleton approach
let globalToastFunction: ((message: string, duration?: number) => void) | null = null;

export function setGlobalToastFunction(toastFunction: (message: string, duration?: number) => void) {
  globalToastFunction = toastFunction;
}

export function showToast(message: string, duration: number = 1000) {
  if (globalToastFunction) {
    globalToastFunction(message, duration);
  } else {
    // Fallback for when toast provider is not available
  }
}

// Hook for use within React components
export { useToast };