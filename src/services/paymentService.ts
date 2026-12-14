import {
  CustomerPayment,
  Invoice,
  PaymentMethod,
} from '../types';
import { apiRequest } from './apiClient';

export interface CustomerStatementRow {
  date: string;
  type: 'OPENING_BALANCE' | 'INVOICE' | 'PAYMENT';
  refNumber: string;
  description: string;
  debit: number;
  credit: number;
  runningBalance: number;
}

export interface OverdueItem {
  id: string;
  invoiceNumber: string;
  customerName: string;
  invoiceDate: string;
  dueDate: string;
  grandTotal: number;
  outstandingAmount: number;
  daysOverdue: number;
  followupStatus?: string;
  nextFollowupDate?: string;
  followupNotes?: string;
}

export const paymentService = {
  async getPayments(): Promise<CustomerPayment[]> {
    const data = await apiRequest<CustomerPayment[]>('/payments');
    return Array.isArray(data) ? data : [];
  },

  async getPaymentsByCustomerId(customerId: string): Promise<CustomerPayment[]> {
    const data = await apiRequest<CustomerPayment[]>(`/payments?customerId=${encodeURIComponent(customerId)}`);
    return Array.isArray(data) ? data : [];
  },

  async getOverdueInvoices(): Promise<OverdueItem[]> {
    const invoices = await apiRequest<Invoice[]>('/invoices');
    if (!Array.isArray(invoices)) return [];
    const today = new Date();

    return invoices
      .filter((inv) => inv.outstandingAmount > 0)
      .map((inv) => {
        const dueDate = new Date(inv.dueDate);
        const diffTime = today.getTime() - dueDate.getTime();
        const daysOverdue = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));

        return {
          id: inv.id,
          invoiceNumber: inv.invoiceNumber,
          customerName: inv.customerName,
          invoiceDate: inv.invoiceDate,
          dueDate: inv.dueDate,
          grandTotal: inv.grandTotal,
          outstandingAmount: inv.outstandingAmount,
          daysOverdue,
        };
      })
      .filter((inv) => inv.daysOverdue > 0)
      .sort((a, b) => b.daysOverdue - a.daysOverdue);
  },

  async recordPayment(paymentData: {
    customerId: string;
    customerName: string;
    paymentDate: string;
    amount: number;
    paymentMethod: PaymentMethod;
    bankReference?: string;
    notes?: string;
    attachmentName?: string;
    allocations: {
      invoiceId: string;
      invoiceNumber: string;
      allocatedAmount: number;
    }[];
  }): Promise<CustomerPayment> {
    return apiRequest<CustomerPayment>('/payments', {
      method: 'POST',
      data: paymentData,
    });
  },

  async getCustomerStatement(
    customerId: string,
    fromDate?: string,
    toDate?: string
  ): Promise<{ rows: CustomerStatementRow[]; closingBalance: number }> {
    const [allInvoices, payments] = await Promise.all([
      apiRequest<Invoice[]>(`/invoices?customerId=${encodeURIComponent(customerId)}`),
      apiRequest<CustomerPayment[]>(`/payments?customerId=${encodeURIComponent(customerId)}`),
    ]);

    const invoices = Array.isArray(allInvoices) ? allInvoices.filter((i) => i.customerId === customerId) : [];
    const custPayments = Array.isArray(payments) ? payments.filter((p) => p.customerId === customerId) : [];

    const events: { date: string; type: 'INVOICE' | 'PAYMENT'; refNumber: string; description: string; debit: number; credit: number }[] = [];

    for (const inv of invoices) {
      events.push({
        date: inv.invoiceDate,
        type: 'INVOICE',
        refNumber: inv.invoiceNumber,
        description: `Tax Invoice - ${inv.items?.length || 0} item(s)`,
        debit: inv.grandTotal,
        credit: 0,
      });
    }

    for (const p of custPayments) {
      events.push({
        date: p.paymentDate,
        type: 'PAYMENT',
        refNumber: p.paymentReference,
        description: `Payment Received via ${p.paymentMethod}${p.bankReference ? ` (${p.bankReference})` : ''}`,
        debit: 0,
        credit: p.amount,
      });
    }

    events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let runningBalance = 0;
    const rows: CustomerStatementRow[] = [];

    for (const ev of events) {
      if (fromDate && ev.date < fromDate) {
        runningBalance += ev.debit - ev.credit;
        continue;
      }
      if (toDate && ev.date > toDate) continue;

      runningBalance += ev.debit - ev.credit;
      rows.push({
        date: ev.date,
        type: ev.type,
        refNumber: ev.refNumber,
        description: ev.description,
        debit: ev.debit,
        credit: ev.credit,
        runningBalance,
      });
    }

    return {
      rows,
      closingBalance: runningBalance,
    };
  },

  async deletePayment(id: string): Promise<boolean> {
    await apiRequest(`/payments/${id}`, { method: 'DELETE' });
    return true;
  },
};
