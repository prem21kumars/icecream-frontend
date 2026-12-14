import {
  Invoice,
  InvoiceType,
} from '../types';
import { apiRequest } from './apiClient';

export const invoiceService = {
  async getInvoices(): Promise<Invoice[]> {
    const data = await apiRequest<Invoice[]>('/invoices');
    return Array.isArray(data) ? data : [];
  },

  async getInvoiceById(id: string): Promise<Invoice | null> {
    try {
      const data = await apiRequest<Invoice>(`/invoices/${id}`);
      return data || null;
    } catch (err: any) {
      if (err?.status === 404) return null;
      throw err;
    }
  },

  async createInvoice(invoiceData: {
    orderId?: string;
    orderNumber?: string;
    challanId?: string;
    challanNumber?: string;
    customerId: string;
    customerName: string;
    customerGstin?: string;
    billingAddress: string;
    shippingAddress: string;
    invoiceType: InvoiceType;
    dueDate?: string;
    items: {
      productId: string;
      description: string;
      flavor?: string;
      hsnCode?: string;
      quantity: number;
      unit: string;
      rate: number;
      discountPercent?: number;
    }[];
    notes?: string;
    termsAndConditions?: string;
  }): Promise<Invoice> {
    return apiRequest<Invoice>('/invoices', {
      method: 'POST',
      data: invoiceData,
    });
  },

  async updateInvoice(id: string, updates: Partial<Invoice>): Promise<Invoice> {
    return apiRequest<Invoice>(`/invoices/${id}`, {
      method: 'PUT',
      data: updates,
    });
  },

  async deleteInvoice(id: string): Promise<void> {
    await apiRequest(`/invoices/${id}`, { method: 'DELETE' });
  },

  async searchInvoices(query: string): Promise<Invoice[]> {
    const invoices = await this.getInvoices();
    const q = query.toLowerCase().trim();
    if (!q) return invoices;
    return invoices.filter(
      (inv) =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        (inv.customerGstin && inv.customerGstin.toLowerCase().includes(q))
    );
  },
};
