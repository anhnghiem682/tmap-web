// Mock handlers — disabled for production. App uses real backend.
// To re-enable for browser dev: set VITE_ENABLE_MOCK_API=true in .env
//
// Fixtures are re-exported here so existing test files can continue to import
// from this module without path changes.
import { http, HttpResponse, type RequestHandler } from 'msw'
import type { ApiResponse, PageResponse } from '../shared/types/api'

export {
  plotFixture,
  plotFixture2,
  plotsFixture,
  plotMapItemsFixture,
  dashboardStatsFixture,
  activitySummaryFixture,
  mapOverviewFixture,
  alertTrendFixture,
  alertsFixture,
  alertSummaryFixture,
  adminUsersFixture,
  devicesFixture,
  auditLogsFixture,
  notificationsFixture,
  weatherCurrentFixture,
} from './fixtures'

import {
  plotsFixture,
  plotMapItemsFixture,
  plotFixture,
  dashboardStatsFixture,
  activitySummaryFixture,
  mapOverviewFixture,
  alertTrendFixture,
  alertsFixture,
  alertSummaryFixture,
  adminUsersFixture,
  devicesFixture,
  auditLogsFixture,
  notificationsFixture,
  weatherCurrentFixture,
} from './fixtures'

const API_BASE = 'http://localhost:8080/api/v1'

function ok<T>(data: T): ApiResponse<T> {
  return { success: true, data, message: null }
}

function paginated<T>(content: T[], total = content.length): ApiResponse<PageResponse<T>> {
  return ok({ content, page: 0, size: 20, total })
}

export const handlers: RequestHandler[] = [
  // ── Plot endpoints ────────────────────────────────────────────────────────
  http.get(`${API_BASE}/plots`, () => {
    return HttpResponse.json(paginated(plotsFixture))
  }),

  http.get(`${API_BASE}/plots/map`, () => {
    return HttpResponse.json(ok(plotMapItemsFixture))
  }),

  http.get(`${API_BASE}/plots/:plotId/summary`, ({ params }) => {
    const id = Number(params['plotId'])
    const p = plotsFixture.find(x => x.id === id) ?? plotsFixture[0]!
    return HttpResponse.json(ok({
      id: p.id, code: p.code, name: p.name, status: p.status,
      areaHa: p.areaHa, centroidLat: p.centroidLat, centroidLng: p.centroidLng,
      teaVarietyName: p.teaVarietyName, organizationName: p.organizationName,
      openAlertCount: p.openAlertCount, recentActivityCount: 2,
    }))
  }),

  http.get(`${API_BASE}/plots/:plotId/alerts`, () => {
    return HttpResponse.json(paginated(alertsFixture.slice(0, 2)))
  }),

  http.get(`${API_BASE}/plots/:plotId/photos`, () => {
    return HttpResponse.json(ok([]))
  }),

  http.post(`${API_BASE}/plots/:plotId/photos`, () => {
    return HttpResponse.json(ok({ id: 99, url: '', isCover: false, source: 'UPLOAD' }))
  }),

  http.patch(`${API_BASE}/plots/:plotId/photos/:photoId/cover`, () => {
    return HttpResponse.json(ok(null))
  }),

  http.delete(`${API_BASE}/plots/:plotId/photos/:photoId`, () => {
    return HttpResponse.json(ok(null))
  }),

  http.get(`${API_BASE}/plots/:plotId`, ({ params }) => {
    const id = Number(params['plotId'])
    // plotFixture.id = 1: return canonical fixture so PlotDetailPage test assertions pass
    if (id === plotFixture.id) return HttpResponse.json(ok(plotFixture))
    const found = plotsFixture.find((p) => p.id === id) ?? plotFixture
    return HttpResponse.json(ok(found))
  }),

  http.post(`${API_BASE}/plots`, () => {
    return HttpResponse.json(ok(plotFixture), { status: 201 })
  }),

  http.patch(`${API_BASE}/plots/:plotId`, () => {
    return HttpResponse.json(ok(plotFixture))
  }),

  http.delete(`${API_BASE}/plots/:plotId`, () => {
    return HttpResponse.json(ok(null))
  }),

  // ── Dashboard endpoints ───────────────────────────────────────────────────
  http.get(`${API_BASE}/dashboard/stats`, () => {
    return HttpResponse.json(ok(dashboardStatsFixture))
  }),

  http.get(`${API_BASE}/dashboard/activity-summary`, () => {
    return HttpResponse.json(ok(activitySummaryFixture))
  }),

  http.get(`${API_BASE}/dashboard/map-overview`, () => {
    return HttpResponse.json(ok(mapOverviewFixture))
  }),

  http.get(`${API_BASE}/dashboard/alert-trend`, () => {
    return HttpResponse.json(ok(alertTrendFixture))
  }),

  // ── Org tree (admin) ─────────────────────────────────────────────────────
  http.get(`${API_BASE}/admin/organizations/tree`, () => {
    return HttpResponse.json(ok([
      {
        id: 1,
        code: 'VINATEA',
        name: 'Tổng công ty Chè Việt Nam',
        level: 1,
        parentId: null,
        orgPath: '/1/',
        children: [
          {
            id: 2,
            code: 'DV-TC',
            name: 'Đơn Vị Sản Xuất Tân Cương',
            level: 2,
            parentId: 1,
            orgPath: '/1/2/',
            children: [
              { id: 5, code: 'NT-TC', name: 'Nông Trường Tân Cương', level: 3, parentId: 2, orgPath: '/1/2/5/', children: [] },
            ],
          },
          {
            id: 20,
            code: 'DV-MC',
            name: 'Đơn Vị Sản Xuất Mộc Châu',
            level: 2,
            parentId: 1,
            orgPath: '/1/20/',
            children: [
              { id: 22, code: 'NT-MC', name: 'Nông Trường Mộc Châu', level: 3, parentId: 20, orgPath: '/1/20/22/', children: [] },
            ],
          },
        ],
      },
    ]))
  }),

  http.post(`${API_BASE}/admin/organizations`, () => {
    return HttpResponse.json(ok({ id: 99, code: 'NEW', name: 'New Org', level: 2, parentId: 1, orgPath: '/1/99/', children: [] }), { status: 201 })
  }),

  http.put(`${API_BASE}/admin/organizations/:id`, () => {
    return HttpResponse.json(ok({ id: 1, code: 'VINATEA', name: 'Tổng công ty Chè Việt Nam', level: 1, parentId: null, orgPath: '/1/', children: [] }))
  }),

  http.delete(`${API_BASE}/admin/organizations/:id`, () => {
    return HttpResponse.json(ok(null))
  }),

  // ── Org / select-tree ────────────────────────────────────────────────────
  http.get(`${API_BASE}/organizations/select-tree`, () => {
    return HttpResponse.json(ok([
      {
        id: 2,
        name: 'Đơn Vị Sản Xuất Tân Cương',
        level: 2,
        children: [
          { id: 5, name: 'Nông Trường Tân Cương', level: 3, children: [] },
        ],
      },
      {
        id: 20,
        name: 'Đơn Vị Sản Xuất Mộc Châu',
        level: 2,
        children: [
          { id: 22, name: 'Nông Trường Mộc Châu', level: 3, children: [] },
        ],
      },
    ]))
  }),

  // ── Tea varieties ─────────────────────────────────────────────────────────
  http.get(`${API_BASE}/tea-varieties`, () => {
    return HttpResponse.json(ok([
      { id: 1, code: 'LDP1', name: 'Chè LDP1' },
      { id: 2, code: 'KT', name: 'Chè Kim Tuyên' },
    ]))
  }),

  // ── Admin endpoints ───────────────────────────────────────────────────────
  http.get(`${API_BASE}/admin/users`, () => {
    return HttpResponse.json(paginated(adminUsersFixture))
  }),

  http.post(`${API_BASE}/admin/users`, () => {
    return HttpResponse.json(ok(adminUsersFixture[0]), { status: 201 })
  }),

  http.put(`${API_BASE}/admin/users/:id`, () => {
    return HttpResponse.json(ok(adminUsersFixture[0]))
  }),

  http.patch(`${API_BASE}/admin/users/:id/status`, () => {
    return HttpResponse.json(ok(adminUsersFixture[0]))
  }),

  http.post(`${API_BASE}/admin/users/:id/reset-password`, () => {
    return HttpResponse.json(ok(null))
  }),

  http.get(`${API_BASE}/admin/devices`, () => {
    return HttpResponse.json(paginated(devicesFixture))
  }),

  http.post(`${API_BASE}/admin/devices`, () => {
    return HttpResponse.json(ok(devicesFixture[0]), { status: 201 })
  }),

  http.patch(`${API_BASE}/admin/devices/:id/status`, () => {
    return HttpResponse.json(ok(devicesFixture[0]))
  }),

  http.delete(`${API_BASE}/admin/devices/:id`, () => {
    return HttpResponse.json(ok(null))
  }),

  http.get(`${API_BASE}/admin/audit-logs`, () => {
    return HttpResponse.json(paginated(auditLogsFixture))
  }),

  http.get(`${API_BASE}/notifications`, () => {
    return HttpResponse.json(paginated(notificationsFixture))
  }),

  http.patch(`${API_BASE}/notifications/read-all`, () => {
    return HttpResponse.json(ok(null))
  }),

  http.get(`${API_BASE}/admin/alert-rules`, () => {
    return HttpResponse.json(paginated([
      { id: 1, name: 'Nhiệt độ quá cao', ruleType: 'TEMPERATURE', severity: 'WARNING', condition: 'GT', threshold: 35, enabled: true },
      { id: 2, name: 'Độ ẩm quá thấp', ruleType: 'HUMIDITY', severity: 'MONITOR', condition: 'LT', threshold: 40, enabled: false },
    ]))
  }),

  http.post(`${API_BASE}/admin/alert-rules`, () => {
    return HttpResponse.json(ok({ id: 3, name: 'New Rule', ruleType: 'TEMPERATURE', severity: 'WARNING', condition: 'GT', threshold: 40, enabled: true }), { status: 201 })
  }),

  http.put(`${API_BASE}/admin/alert-rules/:id`, () => {
    return HttpResponse.json(ok({ id: 1, name: 'Nhiệt độ quá cao (updated)', ruleType: 'TEMPERATURE', severity: 'WARNING', condition: 'GT', threshold: 35, enabled: true }))
  }),

  http.delete(`${API_BASE}/admin/alert-rules/:id`, () => {
    return HttpResponse.json(ok(null))
  }),

  http.patch(`${API_BASE}/admin/alert-rules/:id/toggle`, () => {
    return HttpResponse.json(ok(null))
  }),

  http.get(`${API_BASE}/admin/workflows`, () => {
    return HttpResponse.json(ok([
      {
        id: 1,
        workflowType: 'ACTIVITY',
        displayName: 'Hoạt động canh tác',
        description: 'Quy trình quản lý hoạt động canh tác',
        configJson: { states: ['DRAFT', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED'], transitions: [] },
        isActive: true,
        updatedAt: '2024-01-01T00:00:00Z',
      },
      {
        id: 2,
        workflowType: 'ALERT',
        displayName: 'Cảnh báo',
        description: 'Quy trình xử lý cảnh báo',
        configJson: { states: ['OPEN', 'ACKNOWLEDGED', 'RESOLVED'], transitions: [] },
        isActive: true,
        updatedAt: '2024-01-01T00:00:00Z',
      },
    ]))
  }),

  http.put(`${API_BASE}/admin/workflows/:id`, () => {
    return HttpResponse.json(ok(null))
  }),

  http.get(`${API_BASE}/admin/catalogs/:type`, ({ params }) => {
    const type = params['type'] as string
    return HttpResponse.json(paginated([
      { id: 1, code: `${type}-001`, name: `Mục ${type} 1` },
      { id: 2, code: `${type}-002`, name: `Mục ${type} 2` },
    ]))
  }),

  http.post(`${API_BASE}/admin/catalogs/:type`, () => {
    return HttpResponse.json(ok({ id: 99, code: 'NEW-001', name: 'Mục mới' }), { status: 201 })
  }),

  http.put(`${API_BASE}/admin/catalogs/:type/:id`, () => {
    return HttpResponse.json(ok({ id: 1, code: 'UPDATED-001', name: 'Mục đã sửa' }))
  }),

  http.delete(`${API_BASE}/admin/catalogs/:type/:id`, () => {
    return HttpResponse.json(ok(null))
  }),

  // ── Weather endpoints ─────────────────────────────────────────────────────
  http.get(`${API_BASE}/weather/:orgId/current`, () => {
    return HttpResponse.json(ok(weatherCurrentFixture))
  }),

  http.get(`${API_BASE}/weather/:orgId/forecast`, () => {
    return HttpResponse.json(ok([
      { date: '2026-06-02', tempMin: 22, tempMax: 31, humidity: 70, rainfall: 5, windSpeed: 10, condition: 'PARTLY_CLOUDY' },
      { date: '2026-06-03', tempMin: 21, tempMax: 29, humidity: 75, rainfall: 15, windSpeed: 12, condition: 'RAINY' },
      { date: '2026-06-04', tempMin: 23, tempMax: 32, humidity: 65, rainfall: 0, windSpeed: 8, condition: 'SUNNY' },
      { date: '2026-06-05', tempMin: 24, tempMax: 33, humidity: 60, rainfall: 0, windSpeed: 7, condition: 'SUNNY' },
      { date: '2026-06-06', tempMin: 22, tempMax: 30, humidity: 72, rainfall: 8, windSpeed: 11, condition: 'CLOUDY' },
      { date: '2026-06-07', tempMin: 20, tempMax: 28, humidity: 80, rainfall: 20, windSpeed: 15, condition: 'RAINY' },
      { date: '2026-06-08', tempMin: 21, tempMax: 29, humidity: 78, rainfall: 12, windSpeed: 13, condition: 'PARTLY_CLOUDY' },
    ]))
  }),

  http.get(`${API_BASE}/weather/:orgId/risk-zones`, () => {
    return HttpResponse.json(ok([]))
  }),

  // ── Auth endpoints ────────────────────────────────────────────────────────
  http.post(`${API_BASE}/auth/login`, () => {
    return HttpResponse.json(ok({
      accessToken: 'test-token',
      userInfo: {
        id: 1,
        username: 'admin',
        fullName: 'Nguyễn Văn Admin',
        email: 'admin@vinatea.vn',
        orgId: 1,
        orgPath: '/1/',
        roles: ['SUPER_ADMIN'],
        permissions: [
          'PLOT_READ', 'PLOT_WRITE', 'DIARY_READ', 'DIARY_WRITE',
          'ALERT_READ', 'ALERT_RESOLVE', 'WEATHER_READ', 'REPORT_READ',
          'DASHBOARD_READ', 'ADMIN_ACCESS', 'USER_MANAGE', 'DEVICE_MANAGE',
        ],
      },
    }))
  }),

  http.post(`${API_BASE}/auth/refresh`, () => {
    return HttpResponse.json(ok({ accessToken: 'test-token' }))
  }),

  http.post(`${API_BASE}/auth/logout`, () => {
    return HttpResponse.json(ok(null))
  }),

  http.get(`${API_BASE}/auth/me`, () => {
    return HttpResponse.json(ok({
      id: 1,
      username: 'admin',
      fullName: 'Nguyễn Văn Admin',
      email: 'admin@vinatea.vn',
      orgId: 1,
      orgPath: '/1/',
      roles: ['SUPER_ADMIN'],
      permissions: [
        'PLOT_READ', 'PLOT_WRITE', 'DIARY_READ', 'DIARY_WRITE',
        'ALERT_READ', 'ALERT_RESOLVE', 'WEATHER_READ', 'REPORT_READ',
        'DASHBOARD_READ', 'ADMIN_ACCESS', 'USER_MANAGE', 'DEVICE_MANAGE',
      ],
    }))
  }),

  // ── Farming activities (diary) ────────────────────────────────────────────
  http.get(`${API_BASE}/farming-activities`, () => {
    return HttpResponse.json(paginated([]))
  }),

  http.get(`${API_BASE}/farming-activities/:id`, () => {
    return HttpResponse.json(ok({
      id: 1,
      plotId: 1,
      activityType: 'PRUNING',
      status: 'IN_PROGRESS',
      notes: '',
    }))
  }),

  // ── Alerts ────────────────────────────────────────────────────────────────
  http.get(`${API_BASE}/alerts`, () => {
    return HttpResponse.json(paginated(alertsFixture))
  }),

  http.get(`${API_BASE}/alerts/summary`, () => {
    return HttpResponse.json(ok(alertSummaryFixture))
  }),

  http.get(`${API_BASE}/alerts/:alertId`, ({ params }) => {
    const found = alertsFixture.find(a => a.id === Number(params['alertId'])) ?? alertsFixture[0]!
    return HttpResponse.json(ok(found))
  }),

  // ── Planning ─────────────────────────────────────────────────────────────
  http.get(`${API_BASE}/plans`, () => {
    return HttpResponse.json(paginated([]))
  }),

  // ── Reports ───────────────────────────────────────────────────────────────
  http.get(`${API_BASE}/reports`, () => {
    return HttpResponse.json(ok(null))
  }),
]
