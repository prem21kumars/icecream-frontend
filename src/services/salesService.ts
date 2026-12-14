import {
  SalesOrder,
  DeliveryChallan,
  SalesOrderStatus,
} from '../types';
import { apiRequest } from './apiClient';

export const salesService = {
  async getSalesOrders(): Promise<SalesOrder[]> {
    const data = await apiRequest<SalesOrder[]>('/sales/orders');
    return Array.isArray(data) ? data : [];
  },

  async getOrderById(id: string): Promise<SalesOrder | null> {
    try {
      const data = await apiRequest<SalesOrder>(`/sales/orders/${id}`);
      return data || null;
    } catch (err: any) {
      if (err?.status === 404) return null;
      throw err;
    }
  },

  async saveSalesOrder(orderData: Partial<SalesOrder> & { customerName: string; items: any[] }): Promise<SalesOrder> {
    return apiRequest<SalesOrder>('/sales/orders', {
      method: 'POST',
      data: orderData,
    });
  },

  async updateOrderStatus(orderId: string, status: SalesOrderStatus): Promise<void> {
    await apiRequest(`/sales/orders/${orderId}`, {
      method: 'PUT',
      data: { status },
    });
  },

  async deleteSalesOrder(orderId: string): Promise<void> {
    await apiRequest(`/sales/orders/${orderId}`, { method: 'DELETE' });
  },

  // Delivery Challans
  async getDeliveryChallans(): Promise<DeliveryChallan[]> {
    const data = await apiRequest<DeliveryChallan[]>('/sales/challans');
    return Array.isArray(data) ? data : [];
  },

  async createDeliveryChallan(challanData: {
    orderId: string;
    orderNumber: string;
    customerId: string;
    customerName: string;
    deliveryAddress: string;
    vehicleDetails?: string;
    driverName?: string;
    contactNumber?: string;
    items: {
      productId: string;
      productName: string;
      flavor: string;
      batchCode: string;
      quantityDispatched: number;
      unit: string;
    }[];
    notes?: string;
  }): Promise<DeliveryChallan> {
    return apiRequest<DeliveryChallan>('/sales/challans', {
      method: 'POST',
      data: challanData,
    });
  },

  async deleteDeliveryChallan(id: string): Promise<boolean> {
    await apiRequest(`/sales/challans/${id}`, { method: 'DELETE' });
    return true;
  },
};
