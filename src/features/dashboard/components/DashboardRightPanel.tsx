/**
 * DashboardRightPanel — Right panel 320px cho Dashboard IOC
 * 3 sections: Cảnh báo nổi bật | Hiện trường đang diễn ra | Thời tiết
 * Spec: S01 Zone 4
 */

import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  Activity,
  CloudRain,
  Wind,
  Droplets,
  ChevronRight,
  Thermometer,
} from 'lucide-react'
import { useDashboardAlerts } from '../api/useDashboardAlerts'
import { useDashboardActivities } from '../api/useDashboardActivities'
import { useWeatherCurrent } from '../../weather/api/useWeather'
import { useDashboardStats } from '../api/useDashboardStats'
import { ALERT_TYPE_LABELS } from '../../alert/constants/alertConfig'
import { ACTIVITY_TYPE_LABELS } from '../../diary/constants/activityConfig'
import { Skeleton } from '../../../shared/components/Skeleton'
import { formatRelative, formatTime } from '../../../shared/utils/formatDate'
import type { AlertSummary } from '../../alert/types'
import type { ActivitySummary } from '../../diary/types'
import type { WeatherCurrent } from '../../weather/types'
import { color } from '../../../design-system/tokens'

// ─── Severity → styles ─────────────────────────────────────────

const SEVERITY_STYLES: Record<string, { border: string; bg: string; badge: string; text: string }> = {
  CRITICAL: {
    border: 'border-l-red-500',
    bg: 'bg-red-50',
    badge: 'bg-red-500 text-white',
    text: 'text-red-700',
  },
  HIGH: {
    border: 'border-l-orange-500',
    bg: 'bg-orange-50',
    badge: 'bg-orange-500 text-white',
    text: 'text-orange-700',
  },
  MEDIUM: {
    border: 'border-l-yellow-500',
    bg: 'bg-yellow-50',
    badge: 'bg-yellow-500 text-white',
    text: 'text-yellow-700',
  },
  LOW: {
    border: 'border-l-green-500',
    bg: 'bg-green-50',
    badge: 'bg-green-500 text-white',
    text: 'text-green-700',
  },
}

const SEVERITY_LABELS: Record<string, string> = {
  CRITICAL: 'NGUY CƠ CAO',
  HIGH: 'CAO',
  MEDIUM: 'TRUNG BÌNH',
  LOW: 'THẤP',
}

function getSeverityStyle(severity: string) {
  return SEVERITY_STYLES[severity] ?? SEVERITY_STYLES['LOW']!
}

// ─── Section header ────────────────────────────────────────────

interface SectionHeaderProps {
  title: string
  count?: number
  linkLabel?: string
  onLinkClick?: () => void
}

function SectionHeader({ title, count, linkLabel = 'Xem tất cả', onLinkClick }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-1.5">
        <span className="text-sm font-semibold text-gray-800">{title}</span>
        {count !== undefined && (
          <span className="text-xs text-gray-400">({count})</span>
        )}
      </div>
      {onLinkClick && (
        <button
          type="button"
          onClick={onLinkClick}
          className="flex items-center gap-0.5 text-xs text-tea-700 hover:text-tea-800 font-medium transition-colors"
        >
          {linkLabel}
          <ChevronRight size={12} />
        </button>
      )}
    </div>
  )
}

// ─── Alert card ────────────────────────────────────────────────

interface AlertCardItemProps {
  alert: AlertSummary
  onClick: () => void
}

function AlertCardItem({ alert, onClick }: AlertCardItemProps) {
  const s = getSeverityStyle(alert.severity)
  const typeLabel = ALERT_TYPE_LABELS[alert.alertType] ?? alert.alertType
  const timeAgo = formatRelative(alert.detectedAt)

  return (
    <div
      className={`rounded-lg border border-gray-100 border-l-4 ${s.border} ${s.bg} p-3 cursor-pointer hover:brightness-95 transition-all mb-2`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick() } }}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <span className="text-xs font-semibold text-gray-800 leading-snug line-clamp-2 flex-1">
          {alert.title}
        </span>
      </div>
      {alert.plotCode && (
        <p className="text-xs text-gray-600 mb-2">
          {alert.plotCode}{alert.organizationName ? ` · ${alert.organizationName}` : ''}
        </p>
      )}
      <div className="flex items-center justify-between">
        <span
          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase ${s.badge}`}
        >
          {SEVERITY_LABELS[alert.severity] ?? alert.severity}
        </span>
        <span className="text-[11px] text-gray-400">
          {typeLabel} · {timeAgo}
        </span>
      </div>
    </div>
  )
}

function AlertSection() {
  const navigate = useNavigate()
  const { data, isLoading, isError } = useDashboardAlerts({ size: 3, status: 'DETECTED' })

  const alerts = data?.content ?? []

  return (
    <section className="mb-6">
      <SectionHeader
        title="Cảnh báo nổi bật"
        count={data?.total}
        onLinkClick={() => void navigate('/alerts')}
      />

      {isLoading && (
        <div className="flex flex-col gap-2">
          <Skeleton width="100%" height={88} borderRadius={8} />
          <Skeleton width="100%" height={88} borderRadius={8} />
          <Skeleton width="100%" height={88} borderRadius={8} />
        </div>
      )}

      {isError && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-lg text-xs text-red-600">
          <AlertTriangle size={14} />
          Không tải được cảnh báo
        </div>
      )}

      {!isLoading && !isError && alerts.length === 0 && (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center mb-2">
            <AlertTriangle size={20} className="text-green-500" />
          </div>
          <p className="text-xs text-gray-500 font-medium">Không có cảnh báo đang mở</p>
          <p className="text-xs text-gray-400 mt-0.5">Tất cả hoạt động bình thường</p>
        </div>
      )}

      {!isLoading && !isError && alerts.map((alert) => (
        <AlertCardItem
          key={alert.id}
          alert={alert}
          onClick={() => void navigate(`/alerts/${alert.id}`)}
        />
      ))}
    </section>
  )
}

// ─── Activity card ─────────────────────────────────────────────

interface ActivityCardItemProps {
  activity: ActivitySummary
  onClick: () => void
  isLast?: boolean
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}

function ActivityCardItem({ activity, onClick, isLast }: ActivityCardItemProps) {
  const typeLabel = ACTIVITY_TYPE_LABELS[activity.activityType] ?? activity.activityType
  const initials = getInitials(activity.assigneeName ?? activity.plotCode)
  const startTime = activity.startedAt ? formatTime(activity.startedAt) : '—'

  return (
    <div
      className={`flex items-start gap-3 py-3 cursor-pointer hover:bg-gray-50 transition-colors px-1 rounded ${!isLast ? 'border-b border-gray-100' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick() } }}
    >
      {/* Avatar */}
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
        style={{ background: `linear-gradient(135deg, ${color.primary[300]}, ${color.primary[700]})` }}
        aria-hidden="true"
      >
        {initials}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-1">
          <span className="text-xs font-semibold text-gray-800 leading-tight truncate">
            {activity.assigneeName ?? 'Chưa phân công'}
          </span>
          {/* Live dot */}
          <span className="flex items-center gap-1 shrink-0">
            <span
              className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"
              style={{ animationDuration: '1.5s' }}
            />
            <span className="text-[10px] font-semibold text-green-600">live</span>
          </span>
        </div>
        <p className="text-xs text-gray-600 truncate mt-0.5">{typeLabel}</p>
        <p className="text-[11px] text-gray-400 mt-0.5">
          {activity.plotCode} · {startTime}
        </p>
      </div>
    </div>
  )
}

function ActivitySection() {
  const navigate = useNavigate()
  const { data, isLoading, isError } = useDashboardActivities({ status: 'IN_PROGRESS', size: 5 })

  const activities = data?.content ?? []

  return (
    <section className="mb-6">
      <SectionHeader
        title="Hiện trường đang diễn ra"
        count={data?.total}
        onLinkClick={() => void navigate('/diary')}
      />

      {isLoading && (
        <div className="flex flex-col gap-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} width="100%" height={64} borderRadius={6} />
          ))}
        </div>
      )}

      {isError && (
        <div className="flex items-center gap-2 p-3 bg-orange-50 border border-orange-100 rounded-lg text-xs text-orange-600">
          <Activity size={14} />
          Không tải được hoạt động hiện trường
        </div>
      )}

      {!isLoading && !isError && activities.length === 0 && (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center mb-2">
            <Activity size={20} className="text-gray-400" />
          </div>
          <p className="text-xs text-gray-500 font-medium">Chưa có hoạt động đang diễn ra</p>
        </div>
      )}

      {!isLoading && !isError && (
        <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
          {activities.map((activity, i) => (
            <ActivityCardItem
              key={activity.id}
              activity={activity}
              onClick={() => void navigate(`/diary/${activity.id}`)}
              isLast={i === activities.length - 1}
            />
          ))}
        </div>
      )}
    </section>
  )
}

// ─── Weather card ──────────────────────────────────────────────

const WIND_DIRECTION_LABELS: Record<string, string> = {
  N: 'Bắc', NE: 'Đông Bắc', E: 'Đông', SE: 'Đông Nam',
  S: 'Nam', SW: 'Tây Nam', W: 'Tây', NW: 'Tây Bắc',
}

function WeatherCardContent({ weather }: { weather: WeatherCurrent }) {
  const windDir = weather.windDirection
    ? (WIND_DIRECTION_LABELS[weather.windDirection] ?? weather.windDirection)
    : ''

  return (
    <div
      className="rounded-xl p-4 cursor-pointer hover:brightness-95 transition-all"
      style={{ background: `linear-gradient(135deg, ${color.secondary[100]} 0%, #BBDEFB 100%)` }}
    >
      <div className="flex items-center gap-2 mb-3">
        <CloudRain size={18} style={{ color: color.secondary[700] }} />
        <span className="text-xs font-semibold" style={{ color: color.secondary[700] }}>
          Khu vực Tân Cương
        </span>
      </div>

      <div className="flex items-end gap-3 mb-3">
        <span className="text-3xl font-bold" style={{ color: color.secondary[800] }}>
          {Math.round(weather.temperature)}°C
        </span>
      </div>

      <div className="flex items-center gap-4 text-xs" style={{ color: color.secondary[700] }}>
        <span className="flex items-center gap-1">
          <Droplets size={13} />
          {weather.humidity}%
        </span>
        <span className="flex items-center gap-1">
          <Wind size={13} />
          {weather.windSpeed.toFixed(1)} m/s {windDir}
        </span>
        <span className="flex items-center gap-1">
          <CloudRain size={13} />
          {weather.rainfall24h.toFixed(1)} mm
        </span>
      </div>
    </div>
  )
}

function WeatherSection() {
  const navigate = useNavigate()
  // orgId = 1 (default Tân Cương) — fallback hợp lý khi chưa auth
  const { data, isLoading, isError } = useWeatherCurrent(1)

  return (
    <section>
      <SectionHeader
        title="Thời tiết"
        onLinkClick={() => void navigate('/weather')}
      />

      {isLoading && <Skeleton width="100%" height={160} borderRadius={12} />}

      {isError && (
        <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg text-xs text-blue-600">
          <Thermometer size={14} />
          Không tải được dữ liệu thời tiết
        </div>
      )}

      {!isLoading && !isError && !data && (
        <div className="flex flex-col items-center py-6 text-center">
          <CloudRain size={24} className="text-gray-300 mb-2" />
          <p className="text-xs text-gray-400">Chưa có dữ liệu thời tiết</p>
        </div>
      )}

      {!isLoading && !isError && data && (
        <div onClick={() => void navigate('/weather')}>
          <WeatherCardContent weather={data} />
        </div>
      )}
    </section>
  )
}

// ─── Trang thai chung section ──────────────────────────────────

function TrangThaiChungSection() {
  const { data: stats } = useDashboardStats()

  const items = [
    { label: 'Đang thu hoạch', count: 45, color: 'text-tea-600' },
    { label: 'Đang canh tác', count: stats?.activePlots ?? 280, color: 'text-blue-600' },
    { label: 'Đang có sâu bệnh', count: stats?.openAlerts ?? 8, color: 'text-red-600' },
    { label: 'Bình thường', count: stats ? Math.max(0, stats.totalPlots - stats.openAlerts - 45) : 277, color: 'text-gray-600' },
  ]

  return (
    <section className="mb-4">
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-700">Trạng thái chung</h3>
          <button className="text-xs text-tea-600 hover:underline">Phân tích</button>
        </div>
        <div className="space-y-2">
          {items.map(({ label, count, color }) => (
            <div key={label} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
              <span className="text-sm text-gray-600">{label}</span>
              <span className={`text-sm font-semibold ${color}`}>{count} lô</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Khuyen nghi van hanh section ─────────────────────────────

function KhuyenNghiSection() {
  return (
    <section className="mb-4">
      <div className="bg-tea-50 border border-tea-200 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 rounded-full bg-tea-500"></div>
          <h3 className="text-sm font-semibold text-tea-800">Khuyến nghị vận hành</h3>
        </div>
        <ul className="space-y-1.5 text-sm text-tea-700">
          <li className="flex items-start gap-2">
            <span className="text-tea-400 mt-0.5">•</span>
            <span>Kiểm tra lô có cảnh báo sâu bệnh trong tuần</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-tea-400 mt-0.5">•</span>
            <span>Theo dõi độ ẩm đất trước mùa thu hoạch</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-tea-400 mt-0.5">•</span>
            <span>Phun thuốc BVTV theo lịch định kỳ</span>
          </li>
        </ul>
      </div>
    </section>
  )
}

// ─── Root export ───────────────────────────────────────────────

export default function DashboardRightPanel() {
  return (
    <aside
      className="w-full lg:w-80 xl:w-80 shrink-0 bg-white border-l border-gray-200 overflow-y-auto"
      style={{ minWidth: 0 }}
      aria-label="Panel thông tin nhanh"
    >
      <div className="p-4">
        <TrangThaiChungSection />
        <KhuyenNghiSection />
        <AlertSection />
        <ActivitySection />
        <WeatherSection />
      </div>
    </aside>
  )
}
