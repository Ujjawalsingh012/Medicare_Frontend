import api from './axiosConfig';

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
};

// Medicine APIs
export const medicineAPI = {
  getAll: (params) => api.get('/api/medicines', { params }),
  getById: (id) => api.get(`/api/medicines/${id}`),
  compare: (name) => api.get('/api/medicines/compare', { params: { name } }),
  getAlternatives: (id) => api.get(`/api/medicines/${id}/alternatives`),
  add: (data) => api.post('/api/medicines', data),
  update: (id, data) => api.put(`/api/medicines/${id}`, data),
  updateStock: (id, stock) => api.patch(`/api/medicines/${id}/stock`, null, { params: { stock } }),
  updatePrice: (id, price) => api.patch(`/api/medicines/${id}/price`, null, { params: { price } }),
  delete: (id) => api.delete(`/api/medicines/${id}`),
};

// Cart APIs
export const cartAPI = {
  get: () => api.get('/api/cart'),
  add: (data) => api.post('/api/cart', data),
  update: (cartItemId, quantity) => api.put(`/api/cart/${cartItemId}`, null, { params: { quantity } }),
  remove: (medicineId) => api.delete(`/api/cart/${medicineId}`),
  clear: () => api.delete('/api/cart'),
};

// Order APIs
export const orderAPI = {
  place: (data) => api.post('/api/orders', data),
  getMyOrders: () => api.get('/api/orders/my-orders'),
  getStoreOrders: (storeId) => api.get(`/api/orders/store/${storeId}`),
  updateStatus: (orderId, status) => api.patch(`/api/orders/${orderId}/status`, null, { params: { status } }),
  getById: (id) => api.get(`/api/orders/${id}`),
};

// Store APIs
export const storeAPI = {
  getAll: () => api.get('/api/stores'),
  getById: (id) => api.get(`/api/stores/${id}`),
  getMyStores: () => api.get('/api/stores/my-stores'),
  create: (data) => api.post('/api/stores', data),
  update: (id, data) => api.put(`/api/stores/${id}`, data),
};

// Admin APIs
export const adminAPI = {
  getDashboard: () => api.get('/api/admin/dashboard'),
  getUsers: () => api.get('/api/admin/users'),
  toggleUser: (userId) => api.patch(`/api/admin/users/${userId}/toggle`),
  getStores: () => api.get('/api/admin/stores'),
};
