import { useQuery } from '@tanstack/react-query';
import apiClient from '../../../../shared/lib/api';
import type { AuditLog, AuditLogListParams } from '../types';
import type { PageResponse } from '../../../../shared/types/api';

const BASE = '/admin/audit-logs';

const auditLogApi = {
  list: async (params: AuditLogListParams) => {
    const res = await apiClient.get<PageResponse<AuditLog>>(BASE, { params });
    return res.data;
  },
};

export const useAuditLogs = (params: AuditLogListParams) =>
  useQuery({
    queryKey: ['admin-audit-logs', params],
    queryFn: () => auditLogApi.list(params),
  });
