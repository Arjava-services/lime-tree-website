import { env } from '../config/env';
import { apiClient } from './apiClient';

function getStorage() {
  return window.limetreeStorage;
}

/**
 * Catalog service ready for future API integration.
 */
export const catalogService = {
  async getBusinesses() {
    if (!env.useMockApi) {
      return apiClient.get('/businesses');
    }
    return window.LIMETREE_DATA?.businesses || {};
  },

  async getProducts(params = {}) {
    if (!env.useMockApi) {
      const qs = new URLSearchParams(params).toString();
      return apiClient.get(`/products${qs ? `?${qs}` : ''}`);
    }
    const products = getStorage()?.getProducts() || [];
    if (params.business) {
      return products.filter((p) => p.business === params.business);
    }
    return products;
  },
};
