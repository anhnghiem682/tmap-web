import { borderRadius, typography } from '../../../design-system/tokens'
import type { TaskStatus } from '../types'

interface TaskStatusBadgeProps {
  status: TaskStatus
}

const TASK_STATUS_CONFIG: Record<TaskStatus, { label: string; bg: string; text: string }> = {
  CREATED:     { label: 'Mới tạo',    bg: '#F5F5F5', text: '#616161' },
  ASSIGNED:    { label: 'Đã giao',   bg: '#E3F2FD', text: '#1565C0' },
  IN_PROGRESS: { label: 'Đang làm',  bg: '#FFF8E1', text: '#F57C00' },
  REVIEW:      { label: 'Chờ duyệt', bg: '#FFF3E0', text: '#E65100' },
  DONE:        { label: 'Xong',       bg: '#E8F5E9', text: '#2E7D32' },
}

export default function TaskStatusBadge({ status }: TaskStatusBadgeProps) {
  const config = TASK_STATUS_CONFIG[status] ?? TASK_STATUS_CONFIG['CREATED']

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
