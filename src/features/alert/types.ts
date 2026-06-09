/**
 * Alert feature types — cảnh báo & giám sát domain types
 * Source: backend AlertController + 11-tmap-sop-operation-workflow.md
 */

export type AlertType =
  | 'WEATHER_RAIN'
  | 'WEATHER_HEAT'
  | 'WEATHER_HUMIDITY'
  | 'PEST'
  | 'FIELD_ANOMALY'
  | 'DEVICE_OFFLINE'

export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

export type AlertStatus =
  | 'DETECTED'
  | 'TRIGGERED'
  | 'ASSIGNED'
  | 'INVESTIGATING'
  | 'PROCESSING'
  | 'RESOLVED'
  | 'CLOSED'

export interface AlertSummary {
  id: number
  alertType: AlertType
  severity: AlertSeverity
  status: AlertStatus
  title: string
  organizationId: number
  organizationName?: string
  plotId?: number
  plotCode?: string
  detectedAt: string
  triggeredAt?: string
  resolvedAt?: string
  assignedTo?: number
  assigneeName?: string
}

export interface AlertDetail extends AlertSummary {
  description?: string
  rootCause?: string
  metadata?: string
  resolvedBy?: number
  resolvedByName?: string
  createdAt: string
  updatedAt: string
}

export interface AlertSeverityCount {
  low: number
  medium: number
  high: number
  critical: number
  total: number
}

export interface AlertListParams {
  page?: number
  size?: number
  severity?: AlertSeverity
  status?: AlertStatus
  alertType?: AlertType
  plotId?: string
  dateFrom?: string
  dateTo?: string
}

export interface CreateAlertRequest {
  alertType: AlertType
  severity: AlertSeverity
  title: string
  description?: string
  plotId?: number
  organizationId: number
}

export interface ResolveAlertRequest {
  rootCause: string
}

export interface AssignAlertRequest {
  assignedTo: number
}
