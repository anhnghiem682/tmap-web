import { borderRadius, typography } from '../../../design-system/tokens'
import type { ActivityStatus } from '../types'

interface ActivityStatusBadgeProps {
  status: ActivityStatus
}

const STATUS_CONFIG: Record<ActivityStatus, { label: string; bg: string; text: string }> = {
  DRAFT:       { label: 'Nháp',             bg: '#F5F5F5', text: '#616161' },
  ASSIGNED:    { label: 'Đã giao',          bg: '#E3F2FD', text: '#1565C0' },
  IN_PROGRESS: { label: 'Đang thực hiện',   bg: '#FFF8E1', text: '#F57C00' },
  SUBMITTED:   { label: 'Đã nộp',           bg: '#FFF3E0', text: '#E65100' },
  VERIFIED:    { label: 'Đã kiểm tra',      bg: '#F1F8E9', text: '#558B2F' },
  COMPLETED:   { label: 'Hoàn thành',       bg: '#E8F5E9', text: '#2E7D32' },
}

export default function ActivityStatusBadge({ status }: ActivityStatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG['DRAFT']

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
