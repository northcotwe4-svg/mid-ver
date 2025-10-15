import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_URL = `${BACKEND_URL}/api`;

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// User API
export const userAPI = {
  getCadOperators: () => api.get('/users/cad-operators'),
};

// Order API
export const orderAPI = {
  createOrder: (data) => api.post('/orders', data),
  getOrders: () => api.get('/orders'),
  getOrder: (id) => api.get(`/orders/${id}`),
  assignOrder: (id, operatorId) => {
    const formData = new FormData();
    formData.append('operator_id', operatorId);
    return api.patch(`/orders/${id}/assign`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  submitDrawing: (id) => api.patch(`/orders/${id}/submit`),
  approveOrder: (id, notes) => {
    const formData = new FormData();
    if (notes) formData.append('admin_notes', notes);
    return api.patch(`/orders/${id}/approve`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  rejectOrder: (id, reason) => {
    const formData = new FormData();
    formData.append('rejection_reason', reason);
    return api.patch(`/orders/${id}/reject`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// File API
export const fileAPI = {
  uploadReference: (orderId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/orders/${orderId}/upload-reference`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadDrawing: (orderId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/orders/${orderId}/upload-drawing`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  downloadFile: (filepath) => `${API_URL}/files/${filepath}`,
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

// Payment API
export const paymentAPI = {
  createOrder: (data) => api.post('/payments/create-order', data),
  verifyPayment: (data) => api.post('/payments/verify', data),
  getInvoice: (invoiceId) => `${API_URL}/invoice/${invoiceId}`,
  getInvoiceByOrder: (orderId) => api.get(`/invoices/order/${orderId}`),
};

export default api;
