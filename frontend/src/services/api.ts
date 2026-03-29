import axios from 'axios';
import type {
  Service,
  ServiceInput,
  Inquiry,
  InquiryInput,
  InquiryStatus,
  AdminLoginInput,
  AdminLoginResponse,
  Admin,
  CreateAdminInput,
  ChangePasswordInput,
  ContentMap,
  ContentType,
  ApiResponse,
} from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

// Services
export const servicesApi = {
  getAll: () => api.get<ApiResponse<Service[]>>('/services').then((r) => r.data.data ?? []),
  getById: (id: string) => api.get<ApiResponse<Service>>(`/services/${id}`).then((r) => r.data.data),
  create: (data: ServiceInput) => api.post<ApiResponse<Service>>('/admin/services', data).then((r) => r.data.data),
  update: (id: string, data: ServiceInput) =>
    api.put<ApiResponse<Service>>(`/admin/services/${id}`, data).then((r) => r.data.data),
  delete: (id: string) => api.delete(`/admin/services/${id}`),
};

// Inquiries
export const inquiriesApi = {
  create: (data: InquiryInput) => api.post<ApiResponse<Inquiry>>('/contact', data).then((r) => r.data),
  getAll: (params?: { status?: InquiryStatus; serviceId?: string; from?: string; to?: string }) =>
    api.get<ApiResponse<Inquiry[]>>('/admin/inquiries', { params }).then((r) => r.data.data ?? []),
  updateStatus: (id: string, status: InquiryStatus) =>
    api.patch<ApiResponse<Inquiry>>(`/admin/inquiries/${id}/status`, { status }).then((r) => r.data.data),
};

// Auth
export const authApi = {
  login: (data: AdminLoginInput) => api.post<AdminLoginResponse>('/admin/login', data).then((r) => r.data),
  logout: () => api.post('/admin/logout'),
  changePassword: (data: ChangePasswordInput) => api.post('/admin/change-password', data),
};

// Admin management
export const adminsApi = {
  getAll: () => api.get<ApiResponse<Admin[]>>('/admin/admins').then((r) => r.data.data ?? []),
  create: (data: CreateAdminInput) => api.post<ApiResponse<Admin>>('/admin/admins', data).then((r) => r.data.data),
  delete: (id: string) => api.delete(`/admin/admins/${id}`),
};

// Content
export const contentApi = {
  getAll: () => api.get<ApiResponse<ContentMap>>('/content').then((r) => r.data.data),
  upsert: (key: string, value: string, type: ContentType) =>
    api.put(`/admin/content/${key}`, { value, type }),
};

export default api;
