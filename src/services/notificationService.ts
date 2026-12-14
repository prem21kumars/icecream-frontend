import { AppNotification } from '../types';
import { apiRequest } from './apiClient';

export const notificationService = {
  async getNotifications(): Promise<AppNotification[]> {
    const data = await apiRequest<AppNotification[]>('/notifications');
    return Array.isArray(data) ? data : [];
  },

  async markAsRead(id: string): Promise<void> {
    await apiRequest(`/notifications/${id}?action=read`, { method: 'POST' });
  },

  async markAllAsRead(): Promise<void> {
    await apiRequest('/notifications?action=read-all', { method: 'POST' });
  },
};
