/**
 * Catalog CRUD API hooks — BE /api/v1/admin/catalogs/{type} available (V23 migration).
 * MSW intercepts in demo mode (VITE_ENABLE_MOCK_API=true). Set to false for UAT.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../../shared/lib/api';
import type { CatalogItem, CatalogType, CreateCatalogRequest, UpdateCatalogRequest } from '../types';
import type { PageResponse } from '../../../../shared/types/api';

export const useCatalogList = (type: CatalogType) =>
  useQuery({
    queryKey: ['admin-catalog', type],
    queryFn: async () => {
      const res = await apiClient.get<PageResponse<CatalogItem>>(`/admin/catalogs/${type}`);
      return res.data;
    },
  });

export const useCreateCatalogItem = (type: CatalogType) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreateCatalogRequest) => {
      const res = await apiClient.post<CatalogItem>(`/admin/catalogs/${type}`, body);
      return res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-catalog', type] }),
  });
};

export const useUpdateCatalogItem = (type: CatalogType) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: number; body: UpdateCatalogRequest }) => {
      const res = await apiClient.put<CatalogItem>(`/admin/catalogs/${type}/${id}`, body);
      return res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-catalog', type] }),
  });
};

export const useDeleteCatalogItem = (type: CatalogType) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/admin/catalogs/${type}/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-catalog', type] }),
  });
};
