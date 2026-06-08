type BadgeStatus =
  | 'normal'
  | 'monitor'
  | 'warning'
  | 'critical'
  | 'offline'
  | 'info'
  | 'draft'

interface BadgeProps {
  status: BadgeStatus
  label?: string
  dot?: boolean
  pulse?: boolean
  className?: string
}

const DEFAULT_LABELS: Record<BadgeStatus, string> = {
  normal: 'Bình thường',
  monitor: 'Theo dõi',
  warning: 'Cảnh báo',
  critical: 'Nguy cơ cao',
  offline: 'Offline',
  info: 'Thông tin',
  draft: 'Nháp',
}

const STATUS_CLASSES: Record<BadgeStatus, string> = {
  normal: 'bg-tea-50 text-tea-700 border border-tea-200',
  monitor: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
  warning: 'bg-orange-50 text-orange-700 border border-orange-200',
  critical: 'bg-red-50 text-red-700 border border-red-200',
  offline: 'bg-gray-100 text-gray-500 border border-gray-200',
  info: 'bg-weather-50 text-weather-700 border border-weather-200',
  draft: 'bg-gray-100 text-gray-600 border border-gray-200',
}

const DOT_CLASSES: Record<BadgeStatus, string> = {
  normal: 'bg-green-500',
  monitor: 'bg-yellow-500',
  warning: 'bg-orange-500',
  critical: 'bg-red-500',
  offline: 'bg-gray-400',
  info: 'bg-blue-500',
  draft: 'bg-gray-400',
}

export default function Badge({ status, label, dot = false, pulse = false, className = '' }: BadgeProps) {
  const displayLabel = label ?? DEFAULT_LABELS[status]
  const colorClasses = STATUS_CLASSES[status]
  const dotColor = DOT_CLASSES[status]

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full ${colorClasses} ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotColor} ${pulse && status === 'critical' ? 'animate-alert-pulse' : ''}`}
        />
      )}
      {displayLabel}
    </span>
  )
}
