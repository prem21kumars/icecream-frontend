import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { authService } from '../services/authService';

interface AuthContextType {
  currentUser: User | null;
  role: UserRole;
  login: (usernameOrEmail: string, password: string) => Promise<User>;
  switchRole: (role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (roles: UserRole[]) => boolean;
  canEdit: boolean; // Management is view-only, Admin can edit
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getInitialSessionUser(): User | null {
  try {
    const raw = localStorage.getItem('mountain_current_user');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.role === 'ADMIN' || parsed.role === 'MANAGEMENT')) {
        return parsed;
      }
    }
  } catch {}
  return null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(getInitialSessionUser);

  useEffect(() => {
    authService.getCurrentUser().then((u) => {
      if (u) setCurrentUser(u);
    });
  }, []);

  const login = async (usernameOrEmail: string, password: string): Promise<User> => {
    const user = await authService.login(usernameOrEmail, password);
    setCurrentUser(user);
    return user;
  };

  const switchRole = async (newRole: UserRole) => {
    const user = await authService.loginAs(newRole);
    setCurrentUser(user);
  };

  const logout = async () => {
    await authService.logout();
    setCurrentUser(null);
  };

  const currentRole: UserRole = currentUser?.role || 'ADMIN';

  const hasRole = (allowedRoles: UserRole[]): boolean => {
    if (!currentUser) return false;
    if (currentUser.role === 'ADMIN') return true; // Super admin has access to all
    return allowedRoles.includes(currentUser.role);
  };

  const canEdit = currentUser?.role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role: currentRole,
        login,
        switchRole,
        logout,
        hasRole,
        canEdit,
        isAuthenticated: !!currentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
