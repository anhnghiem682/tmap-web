/**
 * Planning API hooks
 * Wire to BE /api/v1/plans
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../../shared/lib/api';
import type { Plan, CreatePlanRequest } from '../types';
import type { PageResponse } from '../../../shared/types/api';

const planApi = {
  list: async (params: { page?: number; size?: number }) => {
    const res = await apiClient.get<PageResponse<Plan>>('/plans', { params });
    return res.data;
  },
  create: async (body: CreatePlanRequest) => {
    const res = await apiClient.post<Plan>('/plans', body);
    return res.data;
  },
};

export const usePlans = (params: { page?: number; size?: number } = {}) =>
  useQuery({
    queryKey: ['plans', params],
    queryFn: () => planApi.list(params),
  });

export const useCreatePlan = () => {
  const qc = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (body: CreatePlanRequest) => planApi.create(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['plans'] });
      void navigate('/planning');
    },
  });
};
