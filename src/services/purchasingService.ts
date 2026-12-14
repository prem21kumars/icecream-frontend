import {
  PurchaseOrder,
  GoodsReceipt,
  VendorQuotation,
  VendorRateHistory,
  POStatus,
} from '../types';
import { apiRequest } from './apiClient';

export const purchasingService = {
  // Quotations
  async getQuotations(): Promise<VendorQuotation[]> {
    const data = await apiRequest<VendorQuotation[]>('/purchases/quotations');
    return Array.isArray(data) ? data : [];
  },

  async saveQuotation(quotation: Partial<VendorQuotation> & { vendorName: string; materialName: string }): Promise<VendorQuotation> {
    if (quotation.id) {
      return apiRequest<VendorQuotation>(`/purchases/quotations/${quotation.id}`, {
        method: 'PUT',
        data: quotation,
      });
    }
    return apiRequest<VendorQuotation>('/purchases/quotations', {
      method: 'POST',
      data: quotation,
    });
  },

  async deleteQuotation(id: string): Promise<void> {
    await apiRequest(`/purchases/quotations/${id}`, { method: 'DELETE' });
  },

  // Rate Histories
  async getRateHistories(): Promise<VendorRateHistory[]> {
    const data = await apiRequest<VendorRateHistory[]>('/purchases/rate-histories');
    return Array.isArray(data) ? data : [];
  },

  async recordRateChange(changeData: any): Promise<VendorRateHistory> {
    return apiRequest<VendorRateHistory>('/purchases/rate-histories', {
      method: 'POST',
      data: changeData,
    });
  },

  async deleteRateHistory(id: string): Promise<void> {
    await apiRequest(`/purchases/rate-histories/${id}`, { method: 'DELETE' });
  },

  // Purchase Orders
  async getPurchaseOrders(): Promise<PurchaseOrder[]> {
    const data = await apiRequest<PurchaseOrder[]>('/purchases/orders');
    return Array.isArray(data) ? data : [];
  },

  async getPoById(id: string): Promise<PurchaseOrder | null> {
    try {
      const data = await apiRequest<PurchaseOrder>(`/purchases/orders/${id}`);
      return data || null;
    } catch (err: any) {
      if (err?.status === 404) return null;
      throw err;
    }
  },

  async createPurchaseOrder(poData: {
    vendorId: string;
    vendorName: string;
    orderDate?: string;
    expectedDeliveryDate: string;
    items: {
      materialId: string;
      materialName: string;
      quantity: number;
      unit: string;
      unitRate: number;
      discountPercent?: number;
      taxPercent?: number;
    }[];
    notes?: string;
    status?: POStatus;
  }): Promise<PurchaseOrder> {
    return apiRequest<PurchaseOrder>('/purchases/orders', {
      method: 'POST',
      data: poData,
    });
  },

  async deletePurchaseOrder(id: string): Promise<boolean> {
    await apiRequest(`/purchases/orders/${id}`, { method: 'DELETE' });
    return true;
  },

  async savePurchaseOrder(poData: any): Promise<PurchaseOrder> {
    return this.createPurchaseOrder(poData);
  },

  async updatePoStatus(poId: string, status: POStatus): Promise<void> {
    await apiRequest(`/purchases/orders/${poId}`, {
      method: 'PUT',
      data: { status },
    });
  },

  async updatePOStatus(poId: string, status: POStatus): Promise<void> {
    return this.updatePoStatus(poId, status);
  },

  // Goods Receipts
  async getGoodsReceipts(): Promise<GoodsReceipt[]> {
    const data = await apiRequest<GoodsReceipt[]>('/purchases/goods-receipts');
    return Array.isArray(data) ? data : [];
  },

  async createGoodsReceipt(grnData: {
    poId: string;
    poNumber: string;
    vendorId: string;
    vendorName: string;
    receiptDate?: string;
    totalAcceptedValue?: number;
    items: {
      materialId: string;
      materialName: string;
      orderedQuantity: number;
      receivedQuantity: number;
      acceptedQuantity: number;
      rejectedQuantity: number;
      unit: string;
      remarks?: string;
    }[];
    remarks?: string;
  }): Promise<GoodsReceipt> {
    return apiRequest<GoodsReceipt>('/purchases/goods-receipts', {
      method: 'POST',
      data: grnData,
    });
  },

  async deleteGoodsReceipt(id: string): Promise<void> {
    await apiRequest(`/purchases/goods-receipts/${id}`, { method: 'DELETE' });
  },
};
