import { CompanySettings, User } from '../types';
import { apiRequest } from './apiClient';

export interface DocumentNumberingRecord {
  id: string;
  name: string;
  prefix: string;
  useYear: boolean;
  digits: number;
  currentSeq: number;
  sample: string;
}

export const settingsService = {
  async getSettings(): Promise<CompanySettings> {
    return apiRequest<CompanySettings>('/settings/company');
  },

  async updateSettings(settings: Partial<CompanySettings>): Promise<CompanySettings> {
    return apiRequest<CompanySettings>('/settings/company', {
      method: 'POST',
      data: settings,
    });
  },

  async getUsers(): Promise<User[]> {
    const data = await apiRequest<User[]>('/settings/users');
    return Array.isArray(data) ? data : [];
  },

  async saveUser(user: Partial<User> & { name: string; email: string; role: any }): Promise<User> {
    if (user.id) {
      return apiRequest<User>(`/settings/users/${user.id}`, {
        method: 'PUT',
        data: user,
      });
    }
    return apiRequest<User>('/settings/users', {
      method: 'POST',
      data: user,
    });
  },

  async deleteUser(id: string): Promise<boolean> {
    await apiRequest(`/settings/users/${id}`, { method: 'DELETE' });
    return true;
  },

  async getDocumentNumbering(): Promise<DocumentNumberingRecord[]> {
    const data = await apiRequest<DocumentNumberingRecord[]>('/settings/numbering');
    return Array.isArray(data) ? data : [];
  },

  async saveDocumentNumbering(patterns: DocumentNumberingRecord[]): Promise<DocumentNumberingRecord[]> {
    const data = await apiRequest<DocumentNumberingRecord[]>('/settings/numbering', {
      method: 'POST',
      data: { patterns },
    });
    return Array.isArray(data) ? data : [];
  },

  resetDemo(): void {
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('mountain_bms_') || key.startsWith('mountain_custom_')) {
        localStorage.removeItem(key);
      }
    });
  },

  resetDemoData(): void {
    this.resetDemo();
  },
};
