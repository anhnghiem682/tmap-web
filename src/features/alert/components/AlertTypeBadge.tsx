import { borderRadius, typography, color } from '../../../design-system/tokens'
import { ALERT_TYPE_LABELS, ALERT_TYPE_ICON } from '../constants/alertConfig'
import type { AlertType } from '../types'

interface AlertTypeBadgeProps {
  alertType: AlertType
}

export default function AlertTypeBadge({ alertType }: AlertTypeBadgeProps) {
  const label = ALERT_TYPE_LABELS[alertType] ?? alertType
  const icon = ALERT_TYPE_ICON[alertType] ?? '❓'

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '2px 8px',
        borderRadius: borderRadius.md,
        border: `1px solid ${color.border.default}`,
        backgroundColor: color.background.elevated,
        color: color.text.secondary,
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        lineHeight: typography.lineHeight.normal,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ fontSize: '13px' }}>{icon}</span>
      {label}
    </span>
  )
}
