import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || { message: error.message });
  }
);

export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  verifyOTP: (data) => api.post('/auth/verify-otp', data),
  resendOTP: (data) => api.post('/auth/resend-otp', data),
  googleAuth: (data) => api.post('/auth/google', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resendForgotPasswordOTP: (data) => api.post('/auth/resend-forgot-password-otp', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  deleteAccount: () => api.delete('/auth/account'),
};

export const journalAPI = {
  getAll: (params) => api.get('/journals', { params }),
  getOne: (id) => api.get(`/journals/${id}`),
  create: (data) => api.post('/journals', data),
  update: (id, data) => api.put(`/journals/${id}`, data),
  delete: (id) => api.delete(`/journals/${id}`),
  analyze: (id) => api.post(`/journals/${id}/analyze`),
};

export const moodAPI = {
  getToday: () => api.get('/moods/today'),
  getAll: (params) => api.get('/moods', { params }),
  create: (data) => api.post('/moods', data),
  getHeatmap: (params) => api.get('/moods/heatmap', { params }),
  getAnalytics: (params) => api.get('/moods/analytics', { params }),
};

export const aiAPI = {
  analyze: (data) => api.post('/ai/analyze', data),
  chat: (data) => api.post('/ai/chat', data),
  getSuggestions: () => api.get('/ai/suggestions'),
  generateReport: (data) => api.post('/ai/report/weekly', data),
};

export const habitAPI = {
  getAll: (params) => api.get('/habits', { params }),
  create: (data) => api.post('/habits', data),
  getStreaks: (params) => api.get('/habits/streaks', { params }),
  getAnalytics: (params) => api.get('/habits/analytics', { params }),
};

export const analyticsAPI = {
  getDashboard: (params) => api.get('/analytics/dashboard', { params }),
  getWeekly: () => api.get('/analytics/weekly'),
  getMonthly: () => api.get('/analytics/monthly'),
  getEmotions: (params) => api.get('/analytics/emotions', { params }),
  getFrequency: (params) => api.get('/analytics/frequency', { params }),
};

export const reportAPI = {
  getAll: () => api.get('/reports'),
  getOne: (id) => api.get(`/reports/${id}`),
  downloadPDF: (id) => `/api/reports/${id}/pdf`,
};

export const searchAPI = {
  search: (data) => api.post('/search', data),
  getSuggestions: (params) => api.get('/search/suggestions', { params }),
};

export const voiceAPI = {
  upload: (formData) =>
    api.post('/voice/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll: () => api.get('/voice'),
  transcribe: (id) => api.post(`/voice/${id}/transcribe`),
};

export const predictionAPI = {
  predict: (text) => api.post('/predictions', { text }),
  getAll: (params) => api.get('/predictions', { params }),
};

export const goalAPI = {
  getAll: (params) => api.get('/goals', { params }),
  create: (data) => api.post('/goals', data),
  update: (id, data) => api.put(`/goals/${id}`, data),
  delete: (id) => api.delete(`/goals/${id}`),
  getStats: () => api.get('/goals/stats'),
};

export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
  clearAll: () => api.delete('/notifications'),
};

export default api;
