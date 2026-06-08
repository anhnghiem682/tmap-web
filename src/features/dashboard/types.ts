/**
 * Dashboard feature types — IOC overview domain types
 * Source: backend DashboardController + 12-tmap-kpi-executive-dashboard.md
 */

export interface DashboardStats {
  totalPlots: number
  activePlots: number
  openAlerts: number
  criticalAlerts: number
  activitiesLast7d: number
  totalAreaHa: number
}

export interface MapOverviewItem {
  plotId: number
  plotCode: string
  plotName: string
  plotStatus: string
  centroidLat: number | null
  centroidLng: number | null
  boundary: string | null
  highestAlertSeverity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | null
  organizationId: number | null
  organizationName: string | null
}

export interface ActivitySummary {
  countByType: Record<string, number>
  countByStatus: Record<string, number>
  totalLast7d: number
  totalLast30d: number
}

export interface AlertTrendItem {
  date: string
  total: number
  critical: number
  high: number
  medium: number
  low: number
}

export interface AlertTrend {
  items: AlertTrendItem[]
  totalOpen: number
  totalResolved: number
}

export interface OrgDigitalizationStat {
  orgId: number
  orgName: string
  totalPlots: number
  digitalizedPlots: number
  pctDigitalized: number
  totalAreaHa: number
  digitalizedAreaHa: number
}

export interface WeeklyVelocity {
  weekStart: string
  plotsAdded: number
  areaAdded: number
}

export interface IncompletePlot {
  id: number
  code: string
  orgName: string
  missingBoundary: boolean
  missingVariety: boolean
  missingArea: boolean
}

export interface DigitalizationStats {
  totalPlots: number
  digitalizedPlots: number
  pctDigitalized: number
  completePlots: number
  pctComplete: number
  totalAreaHa: number
  digitalizedAreaHa: number
  pctAreaDigitalized: number
  byOrg: OrgDigitalizationStat[]
  weeklyVelocity: WeeklyVelocity[]
  incompletePlots: IncompletePlot[]
}
