import {
  CustomerJobWork,
  JobWorkProcessing,
  JobWorkStatus,
} from '../types';
import { apiRequest } from './apiClient';

export const jobWorkService = {
  async getAll(): Promise<CustomerJobWork[]> {
    const data = await apiRequest<CustomerJobWork[]>('/job-works');
    return Array.isArray(data) ? data : [];
  },

  async getById(id: string): Promise<CustomerJobWork | null> {
    try {
      const data = await apiRequest<CustomerJobWork>(`/job-works/${id}`);
      return data || null;
    } catch (err: any) {
      if (err?.status === 404) return null;
      throw err;
    }
  },

  async createReceipt(data: {
    customerId: string;
    customerName: string;
    dateReceived: string;
    customerMaterialName: string;
    quantityReceived: number;
    unit: string;
    materialCondition: string;
    referenceDocument: string;
    serviceChargeRate?: number;
    serviceTaxPercent?: number;
    notes?: string;
  }): Promise<CustomerJobWork> {
    return apiRequest<CustomerJobWork>('/job-works', {
      method: 'POST',
      data,
    });
  },

  async recordProcessing(
    jobWorkId: string,
    processing: JobWorkProcessing
  ): Promise<CustomerJobWork> {
    return apiRequest<CustomerJobWork>(`/job-works/${jobWorkId}?action=record-processing`, {
      method: 'POST',
      data: processing,
    });
  },

  async addProcessingRecord(
    jobWorkId: string,
    processing: JobWorkProcessing
  ): Promise<CustomerJobWork> {
    return this.recordProcessing(jobWorkId, processing);
  },

  async generateJobWorkInvoice(
    jobWorkId: string,
    options: { ratePerUnit: number; taxPercent: number }
  ): Promise<CustomerJobWork> {
    return apiRequest<CustomerJobWork>(`/job-works/${jobWorkId}?action=generate-invoice`, {
      method: 'POST',
      data: options,
    });
  },

  async recordReturnDelivery(
    jobWorkId: string,
    options: {
      returnQuantity: number;
      returnDate: string;
      vehicleNumber?: string;
      notes?: string;
    }
  ): Promise<CustomerJobWork> {
    return apiRequest<CustomerJobWork>(`/job-works/${jobWorkId}?action=record-return`, {
      method: 'POST',
      data: options,
    });
  },

  async updateStatus(jobWorkId: string, status: JobWorkStatus): Promise<void> {
    await apiRequest(`/job-works/${jobWorkId}`, {
      method: 'PUT',
      data: { status },
    });
  },

  async deleteJobWork(jobWorkId: string): Promise<void> {
    await apiRequest(`/job-works/${jobWorkId}`, { method: 'DELETE' });
  },
};
