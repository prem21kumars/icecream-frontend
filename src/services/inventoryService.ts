import {
  RawMaterial,
  FinishedProduct,
  StockTransaction,
  StockAdjustment,
} from '../types';
import { apiRequest } from './apiClient';

export interface LowStockAlertItem {
  id: string;
  code: string;
  name: string;
  category: string;
  type: 'RAW_MATERIAL' | 'FINISHED_GOOD';
  currentStock: number;
  minStockLevel: number;
  deficit: number;
  unit: string;
  preferredVendorName?: string;
  suggestedAction: string;
}

export const inventoryService = {
  async getRawMaterialsStock(): Promise<RawMaterial[]> {
    const data = await apiRequest<RawMaterial[]>('/raw-materials');
    return Array.isArray(data) ? data : [];
  },

  async getFinishedGoodsStock(): Promise<FinishedProduct[]> {
    const data = await apiRequest<FinishedProduct[]>('/finished-products');
    return Array.isArray(data) ? data : [];
  },

  async getStockTransactions(): Promise<StockTransaction[]> {
    const data = await apiRequest<StockTransaction[]>('/inventory/transactions');
    return Array.isArray(data) ? data : [];
  },

  async getLowStockAlerts(): Promise<LowStockAlertItem[]> {
    const alerts = await apiRequest<any[]>('/inventory/low-stock');
    if (!Array.isArray(alerts)) return [];
    return alerts.map((item) => {
      const currentStock = Number(item.currentStock) || 0;
      const minStockLevel = Number(item.minStockLevel) || 0;
      const itemType = (item.itemType || item.type || 'RAW_MATERIAL') as 'RAW_MATERIAL' | 'FINISHED_GOOD';
      return {
        id: item.id,
        code: item.code,
        name: item.name,
        category: item.category || 'GENERAL',
        type: itemType,
        currentStock,
        minStockLevel,
        deficit: Math.max(0, minStockLevel - currentStock),
        unit: item.unit || 'KG',
        preferredVendorName: item.preferredVendorName,
        suggestedAction: itemType === 'RAW_MATERIAL' ? 'Place PO with Vendor' : 'Schedule Batch Production',
      };
    });
  },

  async createStockAdjustment(adjustment: {
    itemId: string;
    itemName: string;
    category: 'RAW_MATERIAL' | 'FINISHED_GOOD';
    currentStock: number;
    adjustmentType: 'ADDITION' | 'DEDUCTION';
    quantity: number;
    unit: string;
    reason: 'SPOILAGE' | 'INVENTORY_AUDIT' | 'DAMAGED_PACKAGING' | 'QUALITY_REJECT' | 'SAMPLE_TESTING' | 'OTHER';
    notes?: string;
  }): Promise<StockAdjustment> {
    return apiRequest<StockAdjustment>('/inventory/adjustments', {
      method: 'POST',
      data: adjustment,
    });
  },
};
