import { useQuery } from '@tanstack/react-query';
import apiClient from '../../../shared/lib/api';
import type { ReportData, ReportDataParams } from '../types';

// ─── Endpoint map ─────────────────────────────────────────────────────────────
// FE types are singular ('plot','activity','alert','weather','user').
// BE endpoints are plural (/reports/plots, /reports/activities, ...).
const ENDPOINT_MAP: Record<ReportDataParams['type'], string> = {
  plot:     '/reports/plots',
  activity: '/reports/activities',
  alert:    '/reports/alerts',
  weather:  '/reports/weather',
  user:     '/reports/users',
};

// ─── Response normalizers ─────────────────────────────────────────────────────

function normalizePlotReport(raw: unknown): ReportData {
  const r = raw as {
    totalPlots?: number;
    totalAreaHa?: number;
    plotsByStatus?: Record<string, number>;
    areaByTeaVariety?: Record<string, number>;
    plotsByOrgLevel?: Record<string, number>;
  };
  // Expand plotsByStatus to per-row entries so the chart statusCount works
  const rows = Object.entries(r.plotsByStatus ?? {}).flatMap(([status, count]) =>
    Array.from({ length: Number(count) }, () => ({ status, plotStatus: status })),
  );
  return {
    type: 'plot',
    columns: [{ key: 'status', label: 'Trạng thái' }],
    rows,
    summary: {
      'Tổng lô chè': r.totalPlots ?? 0,
      'Tổng diện tích (ha)': Number((r.totalAreaHa ?? 0).toFixed(1)),
    },
    total: r.totalPlots ?? 0,
  };
}

function normalizeActivityReport(raw: unknown): ReportData {
  const r = raw as {
    totalActivities?: number;
    activitiesByType?: Record<string, number>;
    activitiesByStatus?: Record<string, number>;
    completedLast30Days?: number;
    completionRate?: number;
  };
  const rows = Object.entries(r.activitiesByType ?? {}).flatMap(([activityType, count]) =>
    Array.from({ length: Number(count) }, () => ({ activityType, type: activityType })),
  );
  return {
    type: 'activity',
    columns: [
      { key: 'activityType', label: 'Loại hoạt động' },
      { key: 'status', label: 'Trạng thái' },
    ],
    rows,
    summary: {
      'Tổng hoạt động': r.totalActivities ?? 0,
      'Hoàn thành 30 ngày': r.completedLast30Days ?? 0,
      'Tỷ lệ hoàn thành (%)': Number((r.completionRate ?? 0).toFixed(1)),
    },
    total: r.totalActivities ?? 0,
  };
}

function normalizeAlertReport(raw: unknown): ReportData {
  const r = raw as {
    totalAlerts?: number;
    alertsBySeverity?: Record<string, number>;
    alertsByType?: Record<string, number>;
    alertsByStatus?: Record<string, number>;
    resolvedLast30Days?: number;
    openAlerts?: number;
  };
  const rows = Object.entries(r.alertsBySeverity ?? {}).flatMap(([severity, count]) =>
    Array.from({ length: Number(count) }, () => ({ severity })),
  );
  return {
    type: 'alert',
    columns: [{ key: 'severity', label: 'Mức độ' }],
    rows,
    summary: {
      'Tổng cảnh báo': r.totalAlerts ?? 0,
      'Đang mở': r.openAlerts ?? 0,
      'Đã giải quyết (30 ngày)': r.resolvedLast30Days ?? 0,
    },
    total: r.totalAlerts ?? 0,
  };
}

function normalizeWeatherReport(raw: unknown): ReportData {
  const r = raw as {
    avgTemperatureByOrg?: Record<string, number>;
    totalRainfallByOrg?: Record<string, number>;
    avgHumidityByOrg?: Record<string, number>;
    deviceCount?: number;
    onlineDeviceCount?: number;
  };
  const orgNames = Object.keys(r.avgTemperatureByOrg ?? {});
  const rows = orgNames.map((orgName) => ({
    orgName,
    avgTemperature: Number(((r.avgTemperatureByOrg ?? {})[orgName] ?? 0).toFixed(1)),
    totalRainfall: Number(((r.totalRainfallByOrg ?? {})[orgName] ?? 0).toFixed(1)),
    avgHumidity: Number(((r.avgHumidityByOrg ?? {})[orgName] ?? 0).toFixed(1)),
  }));
  return {
    type: 'weather',
    columns: [
      { key: 'orgName', label: 'Đơn vị' },
      { key: 'avgTemperature', label: 'Nhiệt độ TB (°C)' },
      { key: 'totalRainfall', label: 'Lượng mưa (mm)' },
      { key: 'avgHumidity', label: 'Độ ẩm TB (%)' },
    ],
    rows,
    summary: {
      'Tổng thiết bị': r.deviceCount ?? 0,
      'Đang online': r.onlineDeviceCount ?? 0,
    },
    total: rows.length,
  };
}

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

const NORMALIZERS: Record<ReportDataParams['type'], (raw: unknown) => ReportData> = {
  plot:     normalizePlotReport,
  activity: normalizeActivityReport,
  alert:    normalizeAlertReport,
  weather:  normalizeWeatherReport,
  user:     normalizeUserReport,
};

// ─── API ──────────────────────────────────────────────────────────────────────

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
    const endpoint = ENDPOINT_MAP[type];
    const res = await apiClient.get<unknown>(endpoint, { params: queryParams });
    return NORMALIZERS[type](res.data);
  },
};

export const useReportData = (params: ReportDataParams, enabled = true) =>
  useQuery({
    queryKey: ['reports', params.type, params.from, params.to, params.orgId],
    queryFn: () => reportApi.getData(params),
    enabled: enabled && !!params.from && !!params.to,
  });
