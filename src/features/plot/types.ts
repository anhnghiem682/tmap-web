/**
 * Plot feature types — lô chè domain types
 * Source: backend PlotController + 08-tmap-product-structure.md
 */

export interface OrgBreadcrumbItem {
  id: number
  name: string
  level: number
}

export type PlotStatus =
  | 'ACTIVE'
  | 'RENOVATION'
  | 'SUSPENDED'
  | 'ALERT'
  | 'NEEDS_INSPECTION'

export interface TeaVariety {
  id: number
  code: string
  name: string
}

export interface Plot {
  id: number
  code: string
  name: string
  organizationId: number
  organizationName?: string
  teaVarietyId?: number
  teaVarietyName?: string
  boundary?: string // GeoJSON Polygon string
  centroidLat?: number
  centroidLng?: number
  areaHa?: number
  status: PlotStatus
  yearPlanted?: number
  ageYears?: number
  densityPerHa?: number
  notes?: string
  openAlertCount?: number
  orgBreadcrumb?: OrgBreadcrumbItem[]
  createdAt: string
  updatedAt: string
}

export interface PlotSummary {
  id: number
  code: string
  name: string
  status: PlotStatus
  areaHa?: number
  centroidLat?: number
  centroidLng?: number
  teaVarietyName?: string
  organizationName?: string
  openAlertCount: number
  recentActivityCount: number
}

export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'

export interface PlotMapItem {
  id: number
  code: string
  name: string
  status: PlotStatus
  centroidLat?: number
  centroidLng?: number
  boundary?: string // GeoJSON Polygon string
  // Extended fields from backend
  organizationName?: string
  teaVarietyName?: string
  ageYears?: number
  highestAlertSeverity?: AlertSeverity | null
  openAlertCount?: number
}

export interface PlotListParams {
  page?: number
  size?: number
  status?: PlotStatus
  orgId?: number
  digitalized?: boolean
  teaVarietyId?: number
}

/** Response shape for GET /organizations/select-tree (level 2-4) */
export interface OrgSelectNode {
  id: number
  name: string
  level: number
  children: OrgSelectNode[]
}

/** Response shape for GET /tea-varieties */
export interface TeaVarietyOption {
  id: number
  code: string
  name: string
}

export interface CreatePlotRequest {
  code: string
  name: string
  organizationId: number
  teaVarietyId?: number
  boundary?: string
  centroidLat?: number
  centroidLng?: number
  areaHa?: number
  yearPlanted?: number
  densityPerHa?: number
  notes?: string
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface UpdatePlotRequest extends Partial<CreatePlotRequest> {}

export interface UpdatePlotStatusRequest {
  status: PlotStatus
}
