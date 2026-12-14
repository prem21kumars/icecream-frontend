import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { CompanyProvider } from '../context/CompanyContext';
import { NotificationProvider } from '../context/NotificationContext';
import { router } from './router';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <CompanyProvider>
        <NotificationProvider>
          <RouterProvider router={router} />
        </NotificationProvider>
      </CompanyProvider>
    </AuthProvider>
  );
};
export default App;

