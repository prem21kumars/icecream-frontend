import { Customer } from '../types';
import { apiRequest } from './apiClient';

export const customerService = {
  async getAll(): Promise<Customer[]> {
    const data = await apiRequest<Customer[]>('/customers');
    return Array.isArray(data) ? data : [];
  },

  async getCustomers(): Promise<Customer[]> {
    return this.getAll();
  },

  async getById(id: string): Promise<Customer | null> {
    try {
      const data = await apiRequest<Customer>(`/customers/${id}`);
      return data || null;
    } catch (err: any) {
      if (err?.status === 404) return null;
      throw err;
    }
  },

  async create(customer: Omit<Customer, 'id'>): Promise<Customer> {
    return apiRequest<Customer>('/customers', {
      method: 'POST',
      data: customer,
    });
  },

  async update(id: string, updates: Partial<Customer>): Promise<Customer> {
    return apiRequest<Customer>(`/customers/${id}`, {
      method: 'PUT',
      data: updates,
    });
  },

  async delete(id: string): Promise<void> {
    await apiRequest(`/customers/${id}`, { method: 'DELETE' });
  },
};
