import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../../shared/lib/api';
import type { Device, DeviceListParams, CreateDeviceRequest, UpdateDeviceRequest, PatchDeviceStatusRequest } from '../types';
import type { PageResponse } from '../../../../shared/types/api';

const BASE = '/admin/devices';

const deviceApi = {
  list: async (params: DeviceListParams) => {
    const res = await apiClient.get<PageResponse<Device>>(BASE, { params });
    return res.data;
  },
  getById: async (id: number) => {
    const res = await apiClient.get<Device>(`${BASE}/${id}`);
    return res.data;
  },
  create: async (body: CreateDeviceRequest) => {
    const res = await apiClient.post<Device>(BASE, body);
    return res.data;
  },
  update: async (id: number, body: UpdateDeviceRequest) => {
    const res = await apiClient.put<Device>(`${BASE}/${id}`, body);
    return res.data;
  },
  patchStatus: async (id: number, body: PatchDeviceStatusRequest) => {
    const res = await apiClient.patch<Device>(`${BASE}/${id}/status`, body);
    return res.data;
  },
  delete: async (id: number) => {
    await apiClient.delete(`${BASE}/${id}`);
  },
};

export const useDevices = (params: DeviceListParams) =>
  useQuery({
    queryKey: ['admin-devices', params],
    queryFn: () => deviceApi.list(params),
  });

export const useDevice = (id: number) =>
  useQuery({
    queryKey: ['admin-devices', id],
    queryFn: () => deviceApi.getById(id),
    enabled: id > 0,
  });

export const useCreateDevice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateDeviceRequest) => deviceApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-devices'] }),
  });
};

export const useUpdateDevice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateDeviceRequest }) => deviceApi.update(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-devices'] }),
  });
};

export const usePatchDeviceStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: PatchDeviceStatusRequest }) => deviceApi.patchStatus(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-devices'] }),
  });
};

export const useDeleteDevice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deviceApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-devices'] }),
  });
};
