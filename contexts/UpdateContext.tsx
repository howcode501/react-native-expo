import React, { createContext, ReactNode, useContext, useState } from 'react';

interface UpdateContextType {
  shouldShowUpdate: boolean;
  strictUpdate: boolean;
  setShouldShowUpdate: (show: boolean) => void;
  setStrictUpdate: (strict: boolean) => void;
  checkForUpdate: (currentVersion: string, strictUpdate: string | boolean) => void;
}

const UpdateContext = createContext<UpdateContextType | undefined>(undefined);

export const useUpdateContext = () => {
  const context = useContext(UpdateContext);
  if (!context) {
    throw new Error('useUpdateContext must be used within UpdateProvider');
  }
  return context;
};

interface UpdateProviderProps {
  children: ReactNode;
}

export const UpdateProvider: React.FC<UpdateProviderProps> = ({ children }) => {
  const [shouldShowUpdate, setShouldShowUpdate] = useState(false);
  const [strictUpdate, setStrictUpdate] = useState(false);

  const checkForUpdate = (currentVersion: string, isStrictUpdate: string | boolean) => {
    // Import version utility here to avoid import issues
    import('@/utils/versionUtils').then(({ shouldUpdateApp, getCurrentAppVersion }) => {
      const needsUpdate = shouldUpdateApp(currentVersion);
      const isStrict = isStrictUpdate === "True" || isStrictUpdate === true;
      
      
      if (needsUpdate) {
        setShouldShowUpdate(true);
        setStrictUpdate(isStrict);
      }
    });
  };

  const value = {
    shouldShowUpdate,
    strictUpdate,
    setShouldShowUpdate,
    setStrictUpdate,
    checkForUpdate,
  };

  return (
    <UpdateContext.Provider value={value}>
      {children}
    </UpdateContext.Provider>
  );
};