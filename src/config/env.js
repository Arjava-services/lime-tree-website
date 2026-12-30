/**
 * Environment configuration for LIMETREE frontend.
 * Flip VITE_USE_MOCK_API=false in .env when connecting real backend APIs.
 */
export const env = {
  useMockApi: import.meta.env.VITE_USE_MOCK_API !== 'false',
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api').replace(/\/+$/, ''),
};
