import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000', // FastAPI backend without /api
});

// Request interceptor to add JWT token
api.interceptors.request.use((config) => {
  try {
    // Token is stored inside the sg_session object by AuthContext
    const session = JSON.parse(localStorage.getItem('sg_session'));
    const token = session?.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // ignore parse errors
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response interceptor to handle 401 Unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Only clear the active session, not the whole localStorage
      // (preserves sg_users so registered accounts survive)
      localStorage.removeItem('sg_session');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  googleLogin: (data) => api.post('/auth/google', data),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.post('/auth/change-password', data),
};

export const productService = {
  getAll: () => api.get('/products/'),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products/', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

export const salesService = {
  recordSale: (saleData) => api.post('/sales', saleData),
  createOrder: (orderData) => api.post('/sales/create-order', orderData),
  verifyPayment: (paymentData) => api.post('/sales/verify-payment', paymentData),
  getHistory: () => api.get('/sales'),
  scanSale: (scanData) => api.post('/sales/scan', scanData),
};

export const reportService = {
  generate: () => api.post('/reports/'),
  getAll: () => api.get('/reports/')
};

export const dashboardService = {
  getStats: () => api.get('/dashboard/summary'),
};

export const chatService = {
  askBot: (message) => api.post('/chat/', { message }),
};

export const stripeService = {
  createCheckoutSession: (data) => api.post('/stripe/create-checkout-session', data),
  verifySession: (data) => api.post('/stripe/verify-session', data),
};

export default api;
