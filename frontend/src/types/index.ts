export interface PricingTier {
  name: string;
  price: number;
  description: string;
}

export interface ServiceSection {
  id: string;
  title: string;
  content: string;
  order: number;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
  images: string[];
  pricing: PricingTier[];
  sections: ServiceSection[];
  tags: string[];
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceInput {
  title: string;
  description: string;
  category: string;
  images: string[];
  pricing: PricingTier[];
  sections: ServiceSection[];
  tags: string[];
  featured: boolean;
}

export type InquiryStatus = 'new' | 'in_progress' | 'resolved' | 'closed';

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  serviceId: string;
  serviceIds: string[];
  message: string;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface InquiryInput {
  name: string;
  email: string;
  phone: string;
  serviceId?: string;
  serviceIds?: string[];
  message: string;
}

export type AdminRole = 'superadmin' | 'admin';

export interface Admin {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

export interface AdminLoginInput {
  email: string;
  password: string;
}

export interface AdminLoginResponse {
  token: string;
  admin: Admin;
}

export interface CreateAdminInput {
  email: string;
  name: string;
  password: string;
  role: AdminRole;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export type ContentType = 'text' | 'html' | 'json' | 'image';

export interface Content {
  key: string;
  value: string;
  type: ContentType;
  updatedAt: string;
}

export interface ContentMap {
  [key: string]: Content;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  cached?: boolean;
}

export interface ApiError {
  error: string;
}

// Multi-service selection types
export interface SelectedService {
  id: string;
  title: string;
  category: string;
  image?: string;
}
