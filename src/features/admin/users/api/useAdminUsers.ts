import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../../shared/lib/api';
import type { AdminUser, AdminUserListParams, CreateUserRequest, UpdateUserRequest, ResetPasswordRequest } from '../types';
import type { PageResponse } from '../../../../shared/types/api';

const BASE = '/admin/users';

// Backend returns { roles: string[], isActive: boolean } — normalize to FE shape
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const normalizeUser = (u: any): AdminUser => ({
  ...u,
  roleCodes: Array.isArray(u.roleCodes) ? u.roleCodes : (Array.from(u.roles ?? []) as string[]),
  status: u.status ?? (u.isActive ? 'ACTIVE' : 'INACTIVE'),
});

const adminUserApi = {
  list: async (params: AdminUserListParams) => {
    const res = await apiClient.get<PageResponse<AdminUser>>(BASE, { params });
    const page = res.data;
    return { ...page, content: (page.content ?? []).map(normalizeUser) };
  },
  getById: async (id: number) => {
    const res = await apiClient.get<AdminUser>(`${BASE}/${id}`);
    return normalizeUser(res.data);
  },
  create: async (body: CreateUserRequest) => {
    const res = await apiClient.post<AdminUser>(BASE, body);
    return res.data;
  },
  update: async (id: number, body: UpdateUserRequest) => {
    const res = await apiClient.put<AdminUser>(`${BASE}/${id}`, body);
    return res.data;
  },
  activate: async (id: number) => {
    const res = await apiClient.patch<AdminUser>(`${BASE}/${id}/activate`);
    return res.data;
  },
  deactivate: async (id: number) => {
    const res = await apiClient.patch<AdminUser>(`${BASE}/${id}/deactivate`);
    return res.data;
  },
  resetPassword: async (id: number, body: ResetPasswordRequest) => {
    const res = await apiClient.patch<void>(`${BASE}/${id}/reset-password`, body);
    return res.data;
  },
};

export const useAdminUsers = (params: AdminUserListParams) =>
  useQuery({
    queryKey: ['admin-users', params],
    queryFn: () => adminUserApi.list(params),
  });

export const useAdminUser = (id: number) =>
  useQuery({
    queryKey: ['admin-users', id],
    queryFn: () => adminUserApi.getById(id),
    enabled: id > 0,
  });

export const useCreateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateUserRequest) => adminUserApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });
};

export const useUpdateUser = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateUserRequest) => adminUserApi.update(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });
};

export const useToggleUserStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, activate }: { id: number; activate: boolean }) =>
      activate ? adminUserApi.activate(id) : adminUserApi.deactivate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });
};

export const useResetPassword = () =>
  useMutation({
    mutationFn: ({ id, body }: { id: number; body: ResetPasswordRequest }) =>
      adminUserApi.resetPassword(id, body),
  });
