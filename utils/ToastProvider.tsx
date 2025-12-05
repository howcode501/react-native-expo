import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ToastContextType {
  showToast: (message: string, duration?: number) => void;
  toastState: {
    message: string;
    visible: boolean;
    duration: number;
  };
  hideToast: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toastMessage, setToastMessage] = useState<string>('');
  const [toastVisible, setToastVisible] = useState<boolean>(false);
  const [toastDuration, setToastDuration] = useState<number>(2000);

  const showToast = (message: string, duration: number = 2000) => {
    setToastMessage(message);
    setToastDuration(duration);
    setToastVisible(true);
  };

  const hideToast = () => {
    setToastVisible(false);
  };

  const toastState = {
    message: toastMessage,
    visible: toastVisible,
    duration: toastDuration,
  };

  return (
    <ToastContext.Provider value={{ showToast, toastState, hideToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}