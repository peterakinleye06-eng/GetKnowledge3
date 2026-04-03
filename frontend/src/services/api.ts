import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/admin';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Admin Auth
export const adminAuthAPI = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  getCurrentAdmin: () => apiClient.get('/auth/me'),
  logout: () => apiClient.post('/auth/logout'),
};

// Dashboard
export const dashboardAPI = {
  getMetrics: () => apiClient.get('/dashboard/metrics'),
  getAnalytics: (days?: number, metric?: string) =>
    apiClient.get('/dashboard/analytics', { params: { days, metric } }),
  getPerformanceBySubject: () => apiClient.get('/dashboard/performance'),
  getExamStats: () => apiClient.get('/dashboard/exam-stats'),
  getTopPerformers: (limit?: number) =>
    apiClient.get('/dashboard/top-performers', { params: { limit } }),
};

// Users
export const userAPI = {
  getUsers: (page?: number, limit?: number, search?: string, status?: string, userType?: string) =>
    apiClient.get('/users', { params: { page, limit, search, status, userType } }),
  getUserById: (userId: string) => apiClient.get(`/users/${userId}`),
  getUserStats: (userId: string, period?: string) =>
    apiClient.get(`/users/${userId}/stats`, { params: { period } }),
  suspendUser: (userId: string, reason?: string) =>
    apiClient.post(`/users/${userId}/suspend`, { reason }),
  unsuspendUser: (userId: string) =>
    apiClient.post(`/users/${userId}/unsuspend`),
  deleteUser: (userId: string) =>
    apiClient.delete(`/users/${userId}`),
};

// Courses
export const courseAPI = {
  getCourses: (page?: number, limit?: number, examType?: string, search?: string) =>
    apiClient.get('/courses', { params: { page, limit, examType, search } }),
  createCourse: (data: any) => apiClient.post('/courses', data),
  updateCourse: (courseId: string, data: any) =>
    apiClient.put(`/courses/${courseId}`, data),
  deleteCourse: (courseId: string) =>
    apiClient.delete(`/courses/${courseId}`),
};

// Practice Questions
export const questionAPI = {
  getQuestions: (page?: number, limit?: number, courseId?: string, examType?: string, difficulty?: string) =>
    apiClient.get('/questions', { params: { page, limit, courseId, examType, difficulty } }),
  createQuestion: (data: any) => apiClient.post('/questions', data),
  updateQuestion: (questionId: string, data: any) =>
    apiClient.put(`/questions/${questionId}`, data),
  deleteQuestion: (questionId: string) =>
    apiClient.delete(`/questions/${questionId}`),
};

// Books
export const bookAPI = {
  getBooks: (page?: number, limit?: number, subject?: string, examType?: string, search?: string) =>
    apiClient.get('/books', { params: { page, limit, subject, examType, search } }),
  createBook: (data: any) => apiClient.post('/books', data),
  updateBook: (bookId: string, data: any) =>
    apiClient.put(`/books/${bookId}`, data),
  deleteBook: (bookId: string) =>
    apiClient.delete(`/books/${bookId}`),
};

// Subscriptions
export const subscriptionAPI = {
  getSubscriptions: (page?: number, limit?: number, status?: string, planType?: string) =>
    apiClient.get('/subscriptions', { params: { page, limit, status, planType } }),
  createSubscription: (data: any) => apiClient.post('/subscriptions', data),
  cancelSubscription: (subscriptionId: string) =>
    apiClient.post(`/subscriptions/${subscriptionId}/cancel`),
  renewSubscription: (subscriptionId: string) =>
    apiClient.post(`/subscriptions/${subscriptionId}/renew`),
};

// Revenue
export const revenueAPI = {
  getMetrics: (period?: string) =>
    apiClient.get('/revenue/metrics', { params: { period } }),
  getOverTime: (days?: number) =>
    apiClient.get('/revenue/over-time', { params: { days } }),
};

// Settings
export const settingsAPI = {
  getConfig: () => apiClient.get('/config'),
  updateConfig: (configKey: string, configValue: string) =>
    apiClient.post('/config', { configKey, configValue }),
  getEmailTemplates: () => apiClient.get('/email-templates'),
  createEmailTemplate: (data: any) => apiClient.post('/email-templates', data),
  updateEmailTemplate: (templateId: string, data: any) =>
    apiClient.put(`/email-templates/${templateId}`, data),
  deleteEmailTemplate: (templateId: string) =>
    apiClient.delete(`/email-templates/${templateId}`),
  toggleMaintenance: (enabled: boolean, message?: string) =>
    apiClient.post('/maintenance', { enabled, message }),
  getMaintenanceStatus: () => apiClient.get('/maintenance'),
  getAdminLogs: (page?: number, limit?: number, action?: string) =>
    apiClient.get('/logs', { params: { page, limit, action } }),
};

export default apiClient;
