/**
 * Admin User Management types
 * Source: sprint-3-backend-spec → /api/v1/admin/users
 */

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  fullName: string;
  phone: string | null;
  organizationId: number;
  organizationName: string;
  roleCodes: string[];
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserListParams {
  page?: number;
  size?: number;
  orgId?: number;
  roleCode?: string;
  status?: 'ACTIVE' | 'INACTIVE';
  keyword?: string;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  password: string;
  organizationId: number;
  roleCodes: string[];
}

export interface UpdateUserRequest {
  fullName: string;
  phone?: string;
  organizationId: number;
  roleCodes: string[];
}

export interface ResetPasswordRequest {
  newPassword: string;
}
