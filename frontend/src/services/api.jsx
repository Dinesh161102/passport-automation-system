import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth Services
export const authService = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  getCurrentUser: () => api.get('/api/auth/me'),
};

// Application Services
export const applicationService = {
  create: (data) => api.post('/api/applications/', data),
  getAll: () => api.get('/api/applications/'),
  getById: (id) => api.get(`/api/applications/${id}`),
  update: (id, data) => api.put(`/api/applications/${id}`, data),
  submit: (id) => api.post(`/api/applications/${id}/submit`),
  getPassport: (id) => api.get(`/api/applications/${id}/passport`),
  downloadPassportPDF: async (id) => {
    const response = await api.get(`/api/applications/${id}/passport/download`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

// Document Services
export const documentService = {
  upload: (applicationId, formData) => 
    api.post(`/api/documents/${applicationId}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getAll: (applicationId) => api.get(`/api/documents/${applicationId}/documents`),
  view: async (documentId) => {
    const response = await api.get(`/api/documents/view/${documentId}`, {
      responseType: 'blob',
    });
    return response.data;
  },
  delete: (documentId) => api.delete(`/api/documents/${documentId}`),
};

// Appointment Services
export const appointmentService = {
  book: (applicationId, data) => api.post(`/api/appointments/${applicationId}`, data),
  get: (applicationId) => api.get(`/api/appointments/${applicationId}`),
};

// Payment Services
export const paymentService = {
  process: (applicationId, data) => api.post(`/api/payments/${applicationId}`, data),
  get: (applicationId) => api.get(`/api/payments/${applicationId}`),
};

// Verification Services (PSK and Police)
export const verificationService = {
  verifyPSK: (applicationId, data) => api.post(`/api/psk/verify/${applicationId}`, data),
  verifyPolice: (applicationId, data) => api.post(`/api/police/verify/${applicationId}`, data),
};

// Tracking Services
export const trackingService = {
  track: (applicationNumber) => api.get(`/api/track/${applicationNumber}`),
  getStatusHistory: (applicationId) => api.get(`/api/status-history/${applicationId}`),
};

// Notification Services
export const notificationService = {
  getAll: () => api.get('/api/notifications'),
  markAsRead: (id) => api.put(`/api/notifications/${id}/read`),
  delete: (id) => api.delete(`/api/notifications/${id}`),
};

// PSK Officer Services
export const pskService = {
  getApplications: () => api.get('/api/psk/applications'),
  getById: (applicationId) => api.get(`/api/psk/applications/${applicationId}`),
  verify: (applicationId, data) => api.post(`/api/psk/verify/${applicationId}`, data),
};

// Police Officer Services
export const policeService = {
  getApplications: () => api.get('/api/police/applications'),
  getById: (applicationId) => api.get(`/api/police/applications/${applicationId}`),
  verify: (applicationId, data) => api.post(`/api/police/verify/${applicationId}`, data),
};

// Admin Services
export const adminService = {
  getApplications: () => api.get('/api/admin/applications'),
  getById: (applicationId) => api.get(`/api/admin/applications/${applicationId}`),
  approve: (applicationId) => api.post(`/api/admin/approve/${applicationId}`),
  generatePassport: (applicationId) => api.post(`/api/admin/generate-passport/${applicationId}`),
  reject: (applicationId) => api.post(`/api/admin/reject/${applicationId}`),
  dispatch: (applicationId, data) => api.post(`/api/admin/dispatch/${applicationId}`, data),
};

export default api;
