/**
 * Alert feature — public API
 * Cảnh báo & giám sát vùng nguyên liệu chè
 */

// Types
export type {
  AlertType,
  AlertSeverity,
  AlertStatus,
  AlertSummary,
  AlertDetail,
  AlertSeverityCount,
  AlertListParams,
  CreateAlertRequest,
  ResolveAlertRequest,
  AssignAlertRequest,
} from './types'

// Constants
export {
  ALERT_TYPE_LABELS,
  ALERT_TYPE_ICON,
  ALERT_SEVERITY_LABELS,
  ALERT_STATUS_LABELS,
  OPEN_STATUSES,
} from './constants/alertConfig'

// API hooks
export { useAlerts } from './api/useAlerts'
export { useAlert } from './api/useAlert'
export { useAlertSummary } from './api/useAlertSummary'
export { useCreateAlert } from './api/useCreateAlert'
export { useTriggerAlert } from './api/useTriggerAlert'
export { useAssignAlert } from './api/useAssignAlert'
export { useInvestigateAlert } from './api/useInvestigateAlert'
export { useProcessAlert } from './api/useProcessAlert'
export { useResolveAlert } from './api/useResolveAlert'
export { useCloseAlert } from './api/useCloseAlert'

// Components
export { default as AlertSeverityBadge } from './components/AlertSeverityBadge'
export { default as AlertStatusBadge } from './components/AlertStatusBadge'
export { default as AlertTypeBadge } from './components/AlertTypeBadge'
export { default as AlertDetailDrawer } from './components/AlertDetailDrawer'
