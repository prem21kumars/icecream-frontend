import { Vendor } from '../types';
import { apiRequest } from './apiClient';

export const vendorService = {
  async getAll(): Promise<Vendor[]> {
    const data = await apiRequest<Vendor[]>('/vendors');
    return Array.isArray(data) ? data : [];
  },

  async getVendors(): Promise<Vendor[]> {
    return this.getAll();
  },

  async getById(id: string): Promise<Vendor | null> {
    try {
      const data = await apiRequest<Vendor>(`/vendors/${id}`);
      return data || null;
    } catch (err: any) {
      if (err?.status === 404) return null;
      throw err;
    }
  },

  async create(vendor: Omit<Vendor, 'id'>): Promise<Vendor> {
    return apiRequest<Vendor>('/vendors', {
      method: 'POST',
      data: vendor,
    });
  },

  async update(id: string, updates: Partial<Vendor>): Promise<Vendor> {
    return apiRequest<Vendor>(`/vendors/${id}`, {
      method: 'PUT',
      data: updates,
    });
  },

  async delete(id: string): Promise<void> {
    await apiRequest(`/vendors/${id}`, { method: 'DELETE' });
  },
};
