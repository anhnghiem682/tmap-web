/**
 * Alert feature constants — labels, icons, config
 * Source: spec AlertPage Sprint 1 W6-7
 */

import type { AlertType, AlertSeverity, AlertStatus } from '../types'

export const ALERT_TYPE_LABELS: Record<AlertType, string> = {
  WEATHER_RAIN:     'Mưa lớn',
  WEATHER_HEAT:     'Nắng nóng',
  WEATHER_HUMIDITY: 'Độ ẩm cao',
  PEST:             'Sâu bệnh',
  FIELD_ANOMALY:    'Bất thường hiện trường',
  DEVICE_OFFLINE:   'Thiết bị offline',
}

export const ALERT_TYPE_ICON: Record<AlertType, string> = {
  WEATHER_RAIN:     '🌧',
  WEATHER_HEAT:     '🌡',
  WEATHER_HUMIDITY: '💧',
  PEST:             '🐛',
  FIELD_ANOMALY:    '⚠️',
  DEVICE_OFFLINE:   '📡',
}

export const ALERT_SEVERITY_LABELS: Record<AlertSeverity, string> = {
  LOW:      'Thấp',
  MEDIUM:   'Trung bình',
  HIGH:     'Cao',
  CRITICAL: 'Nghiêm trọng',
}

export const ALERT_STATUS_LABELS: Record<AlertStatus, string> = {
  DETECTED:      'Phát hiện',
  TRIGGERED:     'Đã kích hoạt',
  ASSIGNED:      'Đã giao',
  INVESTIGATING: 'Đang điều tra',
  PROCESSING:    'Đang xử lý',
  RESOLVED:      'Đã xử lý',
  CLOSED:        'Đã đóng',
}

/** Trạng thái được coi là "mở" (chưa kết thúc) */
export const OPEN_STATUSES: AlertStatus[] = [
  'DETECTED',
  'TRIGGERED',
  'ASSIGNED',
  'INVESTIGATING',
  'PROCESSING',
]

// Severity → hex color map, dùng chung với AlertPinLayer (Mapbox) và badge components.
// Giá trị lấy từ design-system/tokens.ts color.alert.*
export const ALERT_SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: '#E53935',  // color.alert.critical
  HIGH: '#FB8C00',      // color.alert.warning
  MEDIUM: '#FBC02D',    // color.alert.monitor
  LOW: '#43A047',       // color.alert.normal
}
