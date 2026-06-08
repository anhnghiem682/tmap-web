import { borderRadius, typography } from '../../../design-system/tokens'
import type { AlertStatus } from '../types'

interface AlertStatusBadgeProps {
  status: AlertStatus
}

const STATUS_CONFIG: Record<AlertStatus, { label: string; bg: string; text: string }> = {
  DETECTED:      { label: 'Phát hiện',     bg: '#FCE4EC', text: '#880E4F' },
  TRIGGERED:     { label: 'Đã kích hoạt',  bg: '#F3E5F5', text: '#6A1B9A' },
  ASSIGNED:      { label: 'Đã giao',       bg: '#E3F2FD', text: '#1565C0' },
  INVESTIGATING: { label: 'Đang điều tra', bg: '#FFF8E1', text: '#F57C00' },
  PROCESSING:    { label: 'Đang xử lý',    bg: '#FFF3E0', text: '#E65100' },
  RESOLVED:      { label: 'Đã xử lý',      bg: '#F1F8E9', text: '#558B2F' },
  CLOSED:        { label: 'Đã đóng',       bg: '#F5F5F5', text: '#9E9E9E' },
}

export default function AlertStatusBadge({ status }: AlertStatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG['DETECTED']

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 8px',
        borderRadius: borderRadius.full,
        border: `1px solid ${config.text}40`,
        backgroundColor: config.bg,
        color: config.text,
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        lineHeight: typography.lineHeight.normal,
        whiteSpace: 'nowrap',
      }}
    >
      {config.label}
    </span>
  )
}
