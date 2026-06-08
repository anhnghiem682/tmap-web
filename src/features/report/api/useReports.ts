/**
 * Reports API hooks
 * NOTE: BE /api/v1/reports/{type} not yet implemented.
 *       Using MSW mock data. TODO: wire when BE exposes endpoint.
 *
 * Query params forwarded to BE:
 *   fromDate (YYYY-MM-DD) — maps from params.from
 *   toDate   (YYYY-MM-DD) — maps from params.to
 *   orgId    (number)     — optional org scope override
 */
import { useQuery } from '@tanstack/react-query';
import apiClient from '../../../shared/lib/api';
import type { ReportData, ReportDataParams } from '../types';

/**
 * Map from FE report type to BE endpoint path.
 * 'user' → /reports/users (dedicated endpoint, returns UserReportResponse which we
 *           normalize into ReportData on the client).
 * Others → /reports/{type}/data (generic tabular endpoint).
 */
function resolveEndpoint(type: ReportDataParams['type']): string {
  if (type === 'user') return '/reports/users';
  return `/reports/${type}/data`;
}

/**
 * Normalize a UserReportResponse (from /reports/users) into the common ReportData shape.
 */
function normalizeUserReport(raw: unknown): ReportData {
  const r = raw as {
    totalUsers?: number;
    activeUsers?: number;
    inactiveUsers?: number;
    usersByRole?: Record<string, number>;
    rows?: Array<{
      username: string;
      fullName: string;
      email: string;
      roleCodes: string;
      organization: string;
      status: string;
      createdAt: string;
    }>;
  };

  return {
    type: 'user',
    columns: [
      { key: 'username', label: 'Tên đăng nhập' },
      { key: 'fullName', label: 'Họ tên' },
      { key: 'email', label: 'Email' },
      { key: 'roleCodes', label: 'Vai trò' },
      { key: 'organization', label: 'Đơn vị' },
      { key: 'status', label: 'Trạng thái' },
      { key: 'createdAt', label: 'Ngày tạo' },
    ],
    rows: (r.rows ?? []).map((row) => ({ ...row })),
    summary: {
      'Tổng người dùng': r.totalUsers ?? 0,
      'Đang hoạt động': r.activeUsers ?? 0,
      'Ngừng hoạt động': r.inactiveUsers ?? 0,
    },
    total: r.totalUsers ?? 0,
  };
}

const reportApi = {
  getData: async (params: ReportDataParams) => {
    const { type, from, to, orgId, page, size } = params;
    const queryParams: Record<string, string | number | undefined> = {
      fromDate: from,
      toDate: to,
      orgId,
      page,
      size,
    };
    const endpoint = resolveEndpoint(type);
    const res = await apiClient.get<unknown>(endpoint, { params: queryParams });

    // User report has a different BE response shape — normalize it
    if (type === 'user') {
      return normalizeUserReport(res.data);
    }

    return res.data as ReportData;
  },
};

export const useReportData = (params: ReportDataParams, enabled = true) =>
  useQuery({
    queryKey: ['reports', params.type, params.from, params.to, params.orgId],
    queryFn: () => reportApi.getData(params),
    enabled: enabled && !!params.from && !!params.to,
  });
