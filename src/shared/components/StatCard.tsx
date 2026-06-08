import type { ReactNode } from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

type StatusVariant = 'normal' | 'monitor' | 'warning' | 'critical' | 'offline'

interface TrendInfo {
  value: number
  direction: 'up' | 'down' | 'flat'
}

interface StatCardProps {
  label: string
  value: string | number
  unit?: string
  icon?: ReactNode
  /** Custom background class for the icon container, e.g. 'bg-weather-100' */
  iconBg?: string
  trend?: TrendInfo
  status?: StatusVariant
  onClick?: () => void
}

const STATUS_BORDER: Record<StatusVariant, string> = {
  normal: 'border-l-4 border-l-status-normal bg-green-50/30',
  monitor: 'border-l-4 border-l-status-monitor bg-yellow-50/30',
  warning: 'border-l-4 border-l-status-warning bg-orange-50/30',
  critical: 'border-l-4 border-l-status-critical bg-red-50/30',
  offline: 'border-l-4 border-l-status-offline bg-gray-50/30',
}

export default function StatCard({
  label,
  value,
  unit,
  icon,
  iconBg,
  trend,
  status,
  onClick,
}: StatCardProps) {
  const isClickable = typeof onClick === 'function'
  const statusClass = status ? STATUS_BORDER[status] : ''

  const stripClass = status === 'critical'
    ? 'from-red-400 to-red-200'
    : status === 'warning'
    ? 'from-orange-400 to-orange-200'
    : status === 'monitor'
    ? 'from-yellow-400 to-yellow-200'
    : 'from-tea-400 to-tea-200'

  return (
    <div
      className={`relative bg-white rounded-xl border border-gray-200 shadow p-5 ${statusClass} ${isClickable ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}
      onClick={onClick}
    >
      <div className={`absolute top-0 left-0 right-0 h-0.5 rounded-t-xl bg-gradient-to-r ${stripClass} opacity-70`} />
      <div className="flex items-start justify-between mb-3">
        {icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-tea-600 flex-shrink-0 ${iconBg ?? 'bg-tea-100'}`}>
            {icon}
          </div>
        )}
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest leading-none mt-1 ml-auto">
          {label}
        </span>
      </div>

      <div className="flex items-baseline gap-1">
        <span className="text-kpi font-bold text-gray-800">{value}</span>
        {unit && <span className="text-sm text-gray-500">{unit}</span>}
      </div>

      {trend && (
        <div className="flex items-center gap-1 mt-2">
          {trend.direction === 'up' && (
            <TrendingUp size={14} className="text-green-500" />
          )}
          {trend.direction === 'down' && (
            <TrendingDown size={14} className="text-red-500" />
          )}
          {trend.direction === 'flat' && (
            <Minus size={14} className="text-gray-400" />
          )}
          <span
            className={`text-xs font-medium ${
              trend.direction === 'up'
                ? 'text-green-600'
                : trend.direction === 'down'
                  ? 'text-red-600'
                  : 'text-gray-500'
            }`}
          >
            {trend.direction !== 'flat' && (trend.direction === 'up' ? '+' : '-')}
            {Math.abs(trend.value)}%
          </span>
        </div>
      )}
    </div>
  )
}
