/**
 * Alert Context
 * Global alert management system
 */

import React, { createContext, useContext, useState, useCallback } from 'react';
import { CustomAlert, AlertType } from '../components/CustomAlert';

interface AlertButton {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface AlertContextType {
  showAlert: (
    title: string,
    message: string,
    type?: AlertType,
    buttons?: AlertButton[]
  ) => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [alert, setAlert] = useState<{
    visible: boolean;
    type: AlertType;
    title: string;
    message: string;
    buttons?: AlertButton[];
  }>({
    visible: false,
    type: 'info',
    title: '',
    message: '',
  });

  const showAlert = useCallback(
    (
      title: string,
      message: string,
      type: AlertType = 'info',
      buttons: AlertButton[] = [{ text: 'OK' }]
    ) => {
      setAlert({
        visible: true,
        type,
        title,
        message,
        buttons,
      });
    },
    []
  );

  const hideAlert = useCallback(() => {
    setAlert((prev) => ({ ...prev, visible: false }));
  }, []);

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      <CustomAlert
        visible={alert.visible}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        buttons={alert.buttons}
        onClose={hideAlert}
      />
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within AlertProvider');
  }
  return context;
};

