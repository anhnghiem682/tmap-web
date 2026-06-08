import { borderRadius, typography } from '../../../design-system/tokens'
import type { AlertSeverity } from '../types'

interface AlertSeverityBadgeProps {
  severity: AlertSeverity
}

const SEVERITY_CONFIG: Record<AlertSeverity, { label: string; bg: string; text: string; dot: string }> = {
  LOW:      { label: 'Thấp',         bg: '#E8F5E9', text: '#2E7D32', dot: '#4CAF50' },
  MEDIUM:   { label: 'Trung bình',   bg: '#FFF8E1', text: '#F57C00', dot: '#FFC107' },
  HIGH:     { label: 'Cao',          bg: '#FFF3E0', text: '#E65100', dot: '#FF9800' },
  CRITICAL: { label: 'Nghiêm trọng', bg: '#FFEBEE', text: '#C62828', dot: '#F44336' },
}

export default function AlertSeverityBadge({ severity }: AlertSeverityBadgeProps) {
  const config = SEVERITY_CONFIG[severity] ?? SEVERITY_CONFIG['LOW']
  const isCritical = severity === 'CRITICAL'

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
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
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: config.dot,
          flexShrink: 0,
          ...(isCritical
            ? {
                animation: 'alertPulse 1.2s ease-in-out infinite',
                boxShadow: `0 0 0 0 ${config.dot}80`,
              }
            : {}),
        }}
      />
      {config.label}
      {isCritical && (
        <style>{`
          @keyframes alertPulse {
            0%   { box-shadow: 0 0 0 0 ${config.dot}80; }
            70%  { box-shadow: 0 0 0 5px ${config.dot}00; }
            100% { box-shadow: 0 0 0 0 ${config.dot}00; }
          }
        `}</style>
      )}
    </span>
  )
}
