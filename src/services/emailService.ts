import { EmailSettings } from '../types';
import { apiRequest } from './apiClient';

function normalizeEmailSettings(data: any): EmailSettings {
  return {
    smtpHost: data?.smtpHost || data?.smtp_host || 'smtp.gmail.com',
    smtpPort: Number(data?.smtpPort || data?.smtp_port || 587),
    smtpUsername: data?.smtpUsername || data?.smtp_username || '',
    smtpAppPassword: data?.smtpAppPassword || data?.smtp_app_password || '',
    encryption: (String(data?.encryption || 'TLS').toUpperCase() === 'SSL' ? 'SSL' : 'TLS') as 'TLS' | 'SSL',
    fromName: data?.fromName || data?.from_name || 'Mountain Enterprises - Chillmount',
    fromEmail: data?.fromEmail || data?.from_email || '',
    toAddresses: Array.isArray(data?.toAddresses)
      ? data.toAddresses
      : typeof data?.toAddresses === 'string'
      ? data.toAddresses.split(',').map((s: string) => s.trim()).filter(Boolean)
      : typeof data?.to_addresses === 'string'
      ? data.to_addresses.split(',').map((s: string) => s.trim()).filter(Boolean)
      : [],
    ccAddresses: Array.isArray(data?.ccAddresses)
      ? data.ccAddresses
      : typeof data?.ccAddresses === 'string'
      ? data.ccAddresses.split(',').map((s: string) => s.trim()).filter(Boolean)
      : typeof data?.cc_addresses === 'string'
      ? data.cc_addresses.split(',').map((s: string) => s.trim()).filter(Boolean)
      : [],
  };
}

export const emailService = {
  async getEmailSettings(): Promise<EmailSettings> {
    const data = await apiRequest<any>('/settings/email');
    return normalizeEmailSettings(data);
  },

  async updateEmailSettings(settings: Partial<EmailSettings>): Promise<EmailSettings> {
    const payload: any = { ...settings };
    if (Array.isArray(payload.toAddresses)) {
      payload.toAddresses = payload.toAddresses.join(', ');
    }
    if (Array.isArray(payload.ccAddresses)) {
      payload.ccAddresses = payload.ccAddresses.join(', ');
    }

    const res = await apiRequest<any>('/settings/email', {
      method: 'POST',
      data: payload,
    });
    return normalizeEmailSettings(res);
  },

  async sendTestEmail(toEmail?: string): Promise<{ success: boolean; message: string }> {
    const res = await apiRequest<{ success: boolean; message: string }>('/settings/send-test-email', {
      method: 'POST',
      data: { to: toEmail },
    });
    return {
      success: true,
      message: res.message || `Test email dispatched successfully to ${toEmail || 'configured recipient'}.`,
    };
  },

  async sendForgotPasswordEmail(usernameOrEmail: string): Promise<{ success: boolean; message: string }> {
    const res = await apiRequest<{ success: boolean; message: string }>('/auth/forgot-password', {
      method: 'POST',
      data: { username: usernameOrEmail },
    });
    return {
      success: true,
      message: res.message || 'Password reset link sent to your registered Gmail / Email address.',
    };
  },
};
