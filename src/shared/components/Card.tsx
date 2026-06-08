import type { ReactNode } from 'react'

type CardVariant = 'default' | 'flush' | 'accent'
type StatusColor = 'normal' | 'monitor' | 'warning' | 'critical' | 'offline'

const ACCENT_BORDER: Record<StatusColor, string> = {
  normal: 'border-l-status-normal',
  monitor: 'border-l-status-monitor',
  warning: 'border-l-status-warning',
  critical: 'border-l-status-critical',
  offline: 'border-l-status-offline',
}

interface CardProps {
  children: ReactNode
  variant?: CardVariant
  accentStatus?: StatusColor
  padding?: string
  className?: string
  onClick?: () => void
}

export default function Card({
  children,
  variant = 'default',
  accentStatus,
  padding = 'p-5',
  className = '',
  onClick,
}: CardProps) {
  const base = 'bg-white rounded-xl border border-gray-200 shadow-sm'

  if (variant === 'flush') {
    return (
      <div
        className={`${base} overflow-hidden ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''} ${className}`}
        onClick={onClick}
      >
        {children}
      </div>
    )
  }

  if (variant === 'accent' && accentStatus) {
    return (
      <div
        className={`${base} border-l-4 ${ACCENT_BORDER[accentStatus]} ${padding} ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''} ${className}`}
        onClick={onClick}
      >
        {children}
      </div>
    )
  }

  return (
    <div
      className={`${base} ${padding} ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
