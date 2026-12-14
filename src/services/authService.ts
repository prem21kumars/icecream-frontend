import { User, UserRole } from '../types';
import { apiRequest } from './apiClient';
import { emailService } from './emailService';

const AUTH_USER_KEY = 'mountain_current_user';
const AUTH_TOKEN_KEY = 'mountain_auth_token';

export const authService = {
  async getCurrentUser(): Promise<User | null> {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.role === 'ADMIN' || parsed.role === 'MANAGEMENT')) {
        return parsed;
      }
    } catch {
      return null;
    }
    return null;
  },

  async login(usernameOrEmail: string, password: string): Promise<User> {
    const cleanInput = (usernameOrEmail || '').trim();
    const res = await apiRequest<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      data: { username: cleanInput, password },
    });

    if (res && res.user) {
      if (res.token) {
        localStorage.setItem(AUTH_TOKEN_KEY, res.token);
      }
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(res.user));
      return res.user;
    }

    throw new Error('Authentication failed against database.');
  },

  async loginAs(role: UserRole): Promise<User> {
    const users = await apiRequest<User[]>('/settings/users');
    const targetUser = (Array.isArray(users) ? users : []).find((u) => u.role === role);
    if (!targetUser) {
      throw new Error(`No active user found for role ${role}`);
    }
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(targetUser));
    return targetUser;
  },

  async forgotPassword(usernameOrEmail: string): Promise<{ success: boolean; message: string }> {
    return emailService.sendForgotPasswordEmail(usernameOrEmail);
  },

  async logout(): Promise<void> {
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
  },
};
