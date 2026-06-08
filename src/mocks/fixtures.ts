/**
 * Test/dev fixtures — shared mock data for MSW handlers and unit tests.
 */
import type { Plot, PlotMapItem } from '../features/plot/types'
import type { DashboardStats, ActivitySummary, AlertTrend, MapOverviewItem } from '../features/dashboard/types'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}

function rectPolygon(lat: number, lng: number, dLat = 0.002, dLng = 0.003): string {
  return JSON.stringify({
    type: 'Polygon',
    coordinates: [[
      [lng - dLng, lat - dLat],
      [lng + dLng, lat - dLat],
      [lng + dLng, lat + dLat],
      [lng - dLng, lat + dLat],
      [lng - dLng, lat - dLat],
    ]],
  })
}

// ─── Org breadcrumb ───────────────────────────────────────────────────────────

const tcBreadcrumb = [
  { id: 1, name: 'Tổng Công Ty Chè Việt Nam', level: 1 },
  { id: 2, name: 'Đơn Vị Sản Xuất Tân Cương',  level: 2 },
  { id: 3, name: 'Nông Trường Tân Cương 1',     level: 3 },
  { id: 4, name: 'Khu Vực A - Đồi Chè Bắc',    level: 4 },
]

const tcBreadcrumbB = [
  { id: 1, name: 'Tổng Công Ty Chè Việt Nam', level: 1 },
  { id: 2, name: 'Đơn Vị Sản Xuất Tân Cương',  level: 2 },
  { id: 3, name: 'Nông Trường Tân Cương 1',     level: 3 },
  { id: 5, name: 'Khu Vực B - Đồi Chè Nam',    level: 4 },
]

const vuBreadcrumb = [
  { id: 1, name: 'Tổng Công Ty Chè Việt Nam', level: 1 },
  { id: 2, name: 'Đơn Vị Sản Xuất Tân Cương',  level: 2 },
  { id: 6, name: 'Nông Trường Tân Cương 2',     level: 3 },
  { id: 10, name: 'Khu Vực C - Vườn Ươm',       level: 4 },
]

// ─── Plot fixtures (15 lô Tân Cương) ─────────────────────────────────────────

const RAW_PLOTS = [
  { id:1,  code:'LC-001', name:'Lô Chè Bắc 1',    orgId:4,  orgName:'Khu Vực A - Đồi Chè Bắc', bread:tcBreadcrumb,  tv:'LDP1',     lat:21.6510, lng:105.7510, status:'ACTIVE',           alerts:1 },
  { id:2,  code:'LC-002', name:'Lô Chè Bắc 2',    orgId:4,  orgName:'Khu Vực A - Đồi Chè Bắc', bread:tcBreadcrumb,  tv:'Kim Tuyên',lat:21.6530, lng:105.7520, status:'ALERT',            alerts:2 },
  { id:3,  code:'LC-003', name:'Lô Chè Bắc 3',    orgId:4,  orgName:'Khu Vực A - Đồi Chè Bắc', bread:tcBreadcrumb,  tv:'Bát Tiên', lat:21.6550, lng:105.7500, status:'ACTIVE',           alerts:0 },
  { id:4,  code:'LC-004', name:'Lô Chè Nam 1',     orgId:5,  orgName:'Khu Vực B - Đồi Chè Nam', bread:tcBreadcrumbB, tv:'LDP1',     lat:21.6480, lng:105.7550, status:'ACTIVE',           alerts:0 },
  { id:5,  code:'LC-005', name:'Lô Chè Nam 2',     orgId:5,  orgName:'Khu Vực B - Đồi Chè Nam', bread:tcBreadcrumbB, tv:'Bát Tiên', lat:21.6460, lng:105.7530, status:'SUSPENDED',        alerts:0 },
  { id:6,  code:'LC-006', name:'Lô Chè Nam 3',     orgId:5,  orgName:'Khu Vực B - Đồi Chè Nam', bread:tcBreadcrumbB, tv:'Kim Tuyên',lat:21.6440, lng:105.7560, status:'ALERT',            alerts:1 },
  { id:7,  code:'LC-007', name:'Lô Vườn Ươm A',    orgId:10, orgName:'Khu Vực C - Vườn Ươm',    bread:vuBreadcrumb,  tv:'Shan Tuyết',lat:21.6600, lng:105.7480, status:'ACTIVE',          alerts:0 },
  { id:8,  code:'LC-008', name:'Lô Vườn Ươm B',    orgId:10, orgName:'Khu Vực C - Vườn Ươm',    bread:vuBreadcrumb,  tv:'PT95',     lat:21.6620, lng:105.7490, status:'ACTIVE',           alerts:0 },
  { id:9,  code:'LC-009', name:'Lô Đồi Tây 1',     orgId:4,  orgName:'Khu Vực A - Đồi Chè Bắc', bread:tcBreadcrumb,  tv:'LDP1',     lat:21.6580, lng:105.7540, status:'ACTIVE',           alerts:0 },
  { id:10, code:'LC-010', name:'Lô Đồi Tây 2',     orgId:4,  orgName:'Khu Vực A - Đồi Chè Bắc', bread:tcBreadcrumb,  tv:'Bát Tiên', lat:21.6590, lng:105.7560, status:'ALERT',            alerts:1 },
  { id:11, code:'LC-011', name:'Lô Thung Lũng 1',  orgId:5,  orgName:'Khu Vực B - Đồi Chè Nam', bread:tcBreadcrumbB, tv:'Kim Tuyên',lat:21.6430, lng:105.7580, status:'ACTIVE',           alerts:0 },
  { id:12, code:'LC-012', name:'Lô Thung Lũng 2',  orgId:5,  orgName:'Khu Vực B - Đồi Chè Nam', bread:tcBreadcrumbB, tv:'LDP1',     lat:21.6410, lng:105.7570, status:'ACTIVE',           alerts:0 },
  { id:13, code:'LC-013', name:'Lô Đỉnh Đồi 1',    orgId:4,  orgName:'Khu Vực A - Đồi Chè Bắc', bread:tcBreadcrumb,  tv:'Shan Tuyết',lat:21.6650, lng:105.7450, status:'SUSPENDED',       alerts:0 },
  { id:14, code:'LC-014', name:'Lô Đỉnh Đồi 2',    orgId:4,  orgName:'Khu Vực A - Đồi Chè Bắc', bread:tcBreadcrumb,  tv:'PH8',      lat:21.6670, lng:105.7430, status:'ACTIVE',           alerts:1 },
  { id:15, code:'LC-015', name:'Lô Ven Suối',       orgId:10, orgName:'Khu Vực C - Vườn Ươm',    bread:vuBreadcrumb,  tv:'TB14',     lat:21.6630, lng:105.7500, status:'ACTIVE',           alerts:0 },
]

export const plotsFixture: Plot[] = RAW_PLOTS.map((p, i) => ({
  id: p.id,
  code: p.code,
  name: p.name,
  organizationId: p.orgId,
  organizationName: p.orgName,
  orgBreadcrumb: p.bread,
  teaVarietyId: i % 4 + 1,
  teaVarietyName: p.tv,
  centroidLat: p.lat,
  centroidLng: p.lng,
  boundary: rectPolygon(p.lat, p.lng),
  areaHa: 0.5 + (i % 5) * 0.3 + 0.8,
  status: p.status as Plot['status'],
  yearPlanted: 2013 + (i % 8),
  ageYears: 2026 - (2013 + (i % 8)),
  densityPerHa: 12000 + (i % 3) * 1000,
  openAlertCount: p.alerts,
  createdAt: daysAgo(180 - i * 10),
  updatedAt: daysAgo(i + 1),
}))

export const plotMapItemsFixture: PlotMapItem[] = RAW_PLOTS.map((p, i) => ({
  id: p.id,
  code: p.code,
  name: p.name,
  status: p.status as PlotMapItem['status'],
  centroidLat: p.lat,
  centroidLng: p.lng,
  boundary: rectPolygon(p.lat, p.lng),
  organizationName: p.orgName,
  teaVarietyName: p.tv,
  ageYears: 2026 - (2013 + (i % 8)),
  highestAlertSeverity: p.alerts > 0 ? 'HIGH' : null,
  openAlertCount: p.alerts,
}))

export const plotFixture: Plot = plotsFixture[0]!
export const plotFixture2: Plot = plotsFixture[1]!

// ─── Dashboard fixtures ───────────────────────────────────────────────────────

export const dashboardStatsFixture: DashboardStats = {
  totalPlots: 15,
  activePlots: 10,
  openAlerts: 5,
  criticalAlerts: 1,
  activitiesLast7d: 8,
  totalAreaHa: 18.5,
}

export const activitySummaryFixture: ActivitySummary = {
  countByType: { HARVEST: 4, SPRAY: 8, PRUNE: 3, FERTILIZE: 5 },
  countByStatus: { IN_PROGRESS: 5, COMPLETED: 12, DRAFT: 3 },
  totalLast7d: 8,
  totalLast30d: 20,
}

export const mapOverviewFixture: MapOverviewItem[] = RAW_PLOTS.map(p => ({
  plotId: p.id,
  plotCode: p.code,
  plotName: p.name,
  plotStatus: p.status,
  centroidLat: p.lat,
  centroidLng: p.lng,
  boundary: rectPolygon(p.lat, p.lng),
  highestAlertSeverity: p.alerts > 0 ? 'HIGH' : null,
  organizationId: p.orgId,
  organizationName: p.orgName,
}))

export const alertTrendFixture: AlertTrend = {
  items: Array.from({ length: 7 }, (_, i) => ({
    date: daysAgo(6 - i).slice(0, 10),
    total: 3 + i % 3,
    critical: i % 4 === 0 ? 1 : 0,
    high: 1,
    medium: 1,
    low: i % 2,
  })),
  totalOpen: 5,
  totalResolved: 12,
}

// ─── Alert fixtures ───────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const alertsFixture: any[] = [
  { id:1,  plotId:2,  organizationId:4, alertType:'PEST',           severity:'CRITICAL', status:'DETECTED',      title:'Sâu đục thân nghiêm trọng',     description:'Mật độ >50 con/m²', detectedAt: daysAgo(2),  createdAt: daysAgo(2),  updatedAt: daysAgo(1)  },
  { id:2,  plotId:10, organizationId:4, alertType:'WEATHER_HEAT',   severity:'HIGH',     status:'ASSIGNED',      title:'Nhiệt độ cực cao',              description:'35-38°C, 5 ngày',   detectedAt: daysAgo(3),  createdAt: daysAgo(3),  updatedAt: daysAgo(2)  },
  { id:3,  plotId:6,  organizationId:5, alertType:'WEATHER_HEAT',   severity:'HIGH',     status:'DETECTED',      title:'Nắng hạn kéo dài',              description:'14 ngày không mưa', detectedAt: daysAgo(1),  createdAt: daysAgo(1),  updatedAt: daysAgo(1)  },
  { id:4,  plotId:1,  organizationId:4, alertType:'PEST',           severity:'LOW',      status:'RESOLVED',      title:'Nhện đỏ phát sinh nhẹ',         description:'Đã xử lý sinh học', detectedAt: daysAgo(6),  createdAt: daysAgo(6),  updatedAt: daysAgo(4)  },
  { id:5,  plotId:2,  organizationId:4, alertType:'PEST',           severity:'HIGH',     status:'INVESTIGATING', title:'Rầy xanh mật độ cao',            description:'Cần phun thuốc ngay',detectedAt: daysAgo(1), createdAt: daysAgo(1),  updatedAt: daysAgo(0)  },
  { id:6,  plotId:14, organizationId:4, alertType:'FIELD_ANOMALY',  severity:'MEDIUM',   status:'DETECTED',      title:'Bọ cánh cứng xuất hiện',        description:'3 ổ trên 0.2ha',    detectedAt: daysAgo(0),  createdAt: daysAgo(0),  updatedAt: daysAgo(0)  },
]

export const alertSummaryFixture = {
  LOW: 1, MEDIUM: 1, HIGH: 2, CRITICAL: 1, total: 5,
}

// ─── Admin fixtures ───────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const adminUsersFixture: any[] = [
  { id:1, username:'admin',    fullName:'Nguyễn Văn Admin',  email:'admin@tmap.vn',    roleCodes:['SUPER_ADMIN'], organizationId:1, organizationName:'Vinatea', isActive:true,  createdAt: daysAgo(90) },
  { id:2, username:'manager1', fullName:'Trần Thị Hương',    email:'manager1@tmap.vn', roleCodes:['MANAGER'],     organizationId:3, organizationName:'NT Tân Cương 1', isActive:true,  createdAt: daysAgo(60) },
  { id:3, username:'tech1',    fullName:'Phạm Thị Lan',      email:'tech1@tmap.vn',    roleCodes:['TECHNICIAN'],  organizationId:3, organizationName:'NT Tân Cương 1', isActive:true,  createdAt: daysAgo(30) },
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const devicesFixture: any[] = [
  { id:1, code:'WS-TC1', name:'Trạm Thời Tiết Tân Cương 1', deviceType:'WEATHER_STATION', status:'ONLINE',  organizationId:3, organizationName:'NT Tân Cương 1', createdAt: daysAgo(90) },
  { id:2, code:'WS-TC2', name:'Trạm Thời Tiết Tân Cương 2', deviceType:'WEATHER_STATION', status:'WARNING', organizationId:6, organizationName:'NT Tân Cương 2', createdAt: daysAgo(90) },
  { id:3, code:'TAB-001',name:'Máy Tính Bảng KT 1',          deviceType:'SENSOR',          status:'ACTIVE',  organizationId:3, organizationName:'NT Tân Cương 1', createdAt: daysAgo(30) },
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const auditLogsFixture: any[] = [
  { id:1, userId:1, username:'admin',    action:'CREATE', resource:'Plot',   resourceId:'1',  detail:'Tạo lô LC-001', createdAt: daysAgo(5)  },
  { id:2, userId:2, username:'manager1', action:'UPDATE', resource:'Plot',   resourceId:'2',  detail:'Cập nhật trạng thái lô LC-002', createdAt: daysAgo(3) },
  { id:3, userId:1, username:'admin',    action:'LOGIN',  resource:'System', resourceId:null, detail:'Đăng nhập thành công', createdAt: daysAgo(1) },
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const notificationsFixture: any[] = [
  { id:1, title:'Cảnh báo sâu hại LC-002', body:'Phát hiện sâu đục thân mật độ cao', type:'ALERT', isRead:false, createdAt: daysAgo(1) },
  { id:2, title:'Hoàn thành phun thuốc',   body:'Hoạt động phun thuốc LC-001 đã hoàn thành', type:'ACTIVITY', isRead:true, createdAt: daysAgo(2) },
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const weatherCurrentFixture: any = {
  temperature: 28.5,
  humidity: 72,
  rainfall24h: 5.2,
  windSpeed: 12,
  condition: 'PARTLY_CLOUDY',
  recordedAt: daysAgo(0),
  stationCode: 'WS-TC1',
  organizationName: 'Nông Trường Tân Cương 1',
}
