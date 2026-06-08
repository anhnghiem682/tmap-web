/**
 * API hooks for AlertRule admin CRUD.
 * BE available at /api/v1/admin/alert-rules
 * MSW mock handlers are preserved in src/mocks/handlers.ts (active when VITE_ENABLE_MOCK_API=true).
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../../shared/lib/api';
import type {
  AlertRule,
  AlertRuleListParams,
  CreateAlertRuleRequest,
  UpdateAlertRuleRequest,
} from '../types';
import type { PageResponse } from '../../../../shared/types/api';

const BASE = '/admin/alert-rules';

const alertRuleApi = {
  list: async (params: AlertRuleListParams) => {
    const res = await apiClient.get<PageResponse<AlertRule>>(BASE, { params });
    return res.data;
  },
  getById: async (id: number) => {
    const res = await apiClient.get<AlertRule>(`${BASE}/${id}`);
    return res.data;
  },
  create: async (body: CreateAlertRuleRequest) => {
    const res = await apiClient.post<AlertRule>(BASE, body);
    return res.data;
  },
  update: async (id: number, body: UpdateAlertRuleRequest) => {
    const res = await apiClient.put<AlertRule>(`${BASE}/${id}`, body);
    return res.data;
  },
  delete: async (id: number) => {
    await apiClient.delete(`${BASE}/${id}`);
  },
};

export const useAlertRules = (params: AlertRuleListParams = {}) =>
  useQuery({
    queryKey: ['alert-rules', params],
    queryFn: () => alertRuleApi.list(params),
  });

export const useAlertRule = (id: number) =>
  useQuery({
    queryKey: ['alert-rules', id],
    queryFn: () => alertRuleApi.getById(id),
    enabled: id > 0,
  });

export const useCreateAlertRule = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateAlertRuleRequest) => alertRuleApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['alert-rules'] }),
  });
};

export const useUpdateAlertRule = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateAlertRuleRequest) => alertRuleApi.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['alert-rules'] });
    },
  });
};

export const useDeleteAlertRule = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => alertRuleApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['alert-rules'] }),
  });
};
