import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../../shared/lib/api';
import type { Notification } from '../types';
import type { PageResponse } from '../../../../shared/types/api';

const BASE = '/notifications';

const notificationApi = {
  list: async (page = 0) => {
    const res = await apiClient.get<PageResponse<Notification>>(BASE, { params: { page, size: 20 } });
    return res.data;
  },
  readAll: async () => {
    await apiClient.patch(`${BASE}/read-all`);
  },
  markRead: async (id: number) => {
    await apiClient.patch(`${BASE}/${id}/read`);
  },
  getUnreadCount: async () => {
    const res = await apiClient.get<{ data: number }>(`${BASE}/unread-count`);
    return res.data.data ?? 0;
  },
};

export const useNotifications = (page = 0) =>
  useQuery({
    queryKey: ['notifications', page],
    queryFn: () => notificationApi.list(page),
  });

export const useReadAllNotifications = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationApi.readAll,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
};

export const useMarkNotificationRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => notificationApi.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
};

export const useUnreadNotificationCount = () =>
  useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: notificationApi.getUnreadCount,
    refetchInterval: 60_000,
  });
