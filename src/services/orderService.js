import { env } from '../config/env';
import { apiClient } from './apiClient';

function getStorage() {
  return window.limetreeStorage;
}

/**
 * Order & return service.
 * Currently backed by localStorage via window.limetreeStorage.
 * Switch VITE_USE_MOCK_API=false to call REST endpoints seamlessly.
 */
export const orderService = {
  async getOrders() {
    if (!env.useMockApi) {
      return apiClient.get('/orders');
    }
    return getStorage()?.getOrders() || [];
  },

  async getOrderById(orderId) {
    if (!env.useMockApi) {
      return apiClient.get(`/orders/${encodeURIComponent(orderId)}`);
    }
    return getStorage()?.getOrderById(orderId) || null;
  },

  async deleteOrder(orderId) {
    if (!env.useMockApi) {
      await apiClient.delete(`/orders/${encodeURIComponent(orderId)}`);
      return true;
    }
    return getStorage()?.deleteOrder(orderId) || false;
  },

  async getReturns() {
    if (!env.useMockApi) {
      return apiClient.get('/returns');
    }
    return getStorage()?.getReturns() || [];
  },

  async createReturnRequest(payload) {
    if (!env.useMockApi) {
      return apiClient.post('/returns', payload);
    }
    return getStorage()?.createReturnRequest(payload);
  },

  async addToCart(item) {
    if (!env.useMockApi) {
      return apiClient.post('/cart/items', item);
    }
    return getStorage()?.addToCart(item);
  },
};
