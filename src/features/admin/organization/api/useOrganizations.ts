import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../../shared/lib/api';
import type { OrgNode, CreateOrgRequest, UpdateOrgRequest } from '../types';

const BASE = '/admin/organizations';

const orgApi = {
  getTree: async () => {
    const res = await apiClient.get<OrgNode[]>(`${BASE}/tree`);
    return res.data;
  },
  create: async (body: CreateOrgRequest) => {
    const res = await apiClient.post<OrgNode>(BASE, body);
    return res.data;
  },
  update: async (id: number, body: UpdateOrgRequest) => {
    const res = await apiClient.put<OrgNode>(`${BASE}/${id}`, body);
    return res.data;
  },
  delete: async (id: number) => {
    await apiClient.delete(`${BASE}/${id}`);
  },
};

export const useOrganizationTree = () =>
  useQuery({
    queryKey: ['organizations', 'tree'],
    queryFn: orgApi.getTree,
  });

export const useCreateOrg = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateOrgRequest) => orgApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['organizations'] }),
  });
};

export const useUpdateOrg = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateOrgRequest }) => orgApi.update(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['organizations'] }),
  });
};

export const useDeleteOrg = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => orgApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['organizations'] }),
  });
};
