import { useAlerts } from '../../features/alert/api/useAlerts'
import { useActivities } from '../../features/diary/api/useActivities'
import { useWeatherCurrent } from '../../features/weather/api/useWeather'
import { ALERT_SEVERITY_LABELS } from '../../features/alert/constants/alertConfig'
import { ACTIVITY_TYPE_LABELS } from '../../features/diary/constants/activityConfig'
import { useAuthStore } from '../../shared/stores/authStore'
import type { AlertSummary } from '../../features/alert/types'
import type { ActivitySummary } from '../../features/diary/types'

// ─── Severity border color map ─────────────────────────────

const SEVERITY_BORDER: Record<string, string> = {
  CRITICAL: 'border-l-[#ba1a1a]',
  HIGH:     'border-l-[#fb8c00]',
  MEDIUM:   'border-l-[#fbc02d]',
  LOW:      'border-l-[#43a047]',
}

const SEVERITY_TEXT: Record<string, string> = {
  CRITICAL: 'text-[#ba1a1a]',
  HIGH:     'text-[#fb8c00]',
  MEDIUM:   'text-[#5f4200]',
  LOW:      'text-[#43a047]',
}

// ─── Cảnh báo gần nhất ────────────────────────────────────

interface RecentAlertsProps {
  alerts: AlertSummary[]
  loading: boolean
  countLabel: string
}

function RecentAlerts({ alerts, loading, countLabel }: RecentAlertsProps) {
  return (
    <div className="bg-white rounded-xl border border-[#bfc9c1] shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#e0e9f2]">
        <h3 className="text-sm font-semibold text-[#141d23]">Cảnh báo gần nhất</h3>
        <span className="text-xs text-[#707973]">{countLabel}</span>
      </div>
      <div className="divide-y divide-[#f0f4f8]">
        {loading ? (
          <div className="px-4 py-3 text-xs text-[#707973] text-center">Đang tải...</div>
        ) : alerts.length === 0 ? (
          <div className="px-4 py-6 text-xs text-[#707973] text-center">Không có cảnh báo</div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={`flex gap-3 px-4 py-3 border-l-4 ${SEVERITY_BORDER[alert.severity] ?? 'border-l-[#bfc9c1]'}`}
            >
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#141d23] truncate">{alert.title}</p>
                <p className="text-xs text-[#707973] truncate mt-0.5">
                  {alert.organizationName ?? alert.plotCode ?? '—'}
                </p>
              </div>
              <div className="flex-shrink-0 text-right">
                <span className={`text-[10px] font-bold uppercase ${SEVERITY_TEXT[alert.severity] ?? 'text-[#707973]'}`}>
                  {ALERT_SEVERITY_LABELS[alert.severity]}
                </span>
                <p className="text-[10px] text-[#707973] mt-0.5">
                  {alert.detectedAt
                    ? new Date(alert.detectedAt).toLocaleDateString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                      })
                    : '—'}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// ─── Hoạt động đang diễn ra ───────────────────────────────

const ACTIVITY_TYPE_ICON: Record<string, string> = {
  SPRAY:     'S',
  FERTILIZE: 'B',
  WEED:      'C',
  PRUNE:     'Đ',
  HARVEST:   'T',
  OTHER:     'K',
}

interface OngoingActivitiesProps {
  activities: ActivitySummary[]
  loading: boolean
  countLabel: string
}

function OngoingActivities({ activities, loading, countLabel }: OngoingActivitiesProps) {
  return (
    <div className="bg-white rounded-xl border border-[#bfc9c1] shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#e0e9f2]">
        <h3 className="text-sm font-semibold text-[#141d23]">Đang diễn ra</h3>
        <span className="text-xs text-[#707973]">{countLabel}</span>
      </div>
      <div className="divide-y divide-[#f0f4f8]">
        {loading ? (
          <div className="px-4 py-3 text-xs text-[#707973] text-center">Đang tải...</div>
        ) : activities.length === 0 ? (
          <div className="px-4 py-6 text-xs text-[#707973] text-center">Không có hoạt động</div>
        ) : (
          activities.map((act) => (
            <div key={act.id} className="flex items-center gap-3 px-4 py-2.5">
              {/* Avatar initial */}
              <div className="w-7 h-7 rounded-full bg-[#d2ede0] flex items-center justify-center flex-shrink-0">
                <span className="text-[10px] font-bold text-[#0f5238]">
                  {ACTIVITY_TYPE_ICON[act.activityType] ?? 'K'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#141d23] truncate">
                  {act.plotCode} — {ACTIVITY_TYPE_LABELS[act.activityType] ?? act.activityType}
                </p>
                <p className="text-[10px] text-[#707973] truncate">
                  {act.assigneeName ?? act.organizationName ?? '—'}
                </p>
              </div>
              <div className="flex-shrink-0">
                <span className="text-[10px] text-[#0f5238] bg-[#d2ede0] px-1.5 py-0.5 rounded font-medium">
                  {act.startedAt
                    ? new Date(act.startedAt).toLocaleDateString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                      })
                    : '—'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// ─── Thời tiết hiện tại ───────────────────────────────────

interface WeatherCardProps {
  orgId: number
  zoneName?: string
}

function WeatherCard({ orgId, zoneName }: WeatherCardProps) {
  const { data: weather, isLoading } = useWeatherCurrent(orgId)

  return (
    <div className="rounded-xl bg-gradient-to-br from-[#f0fdf4] to-[#d2ede0] border border-[#bfc9c1] shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-[#b1f0ce]/40">
        <h3 className="text-sm font-semibold text-[#0f5238]">Thời tiết hiện tại</h3>
        <p className="text-xs text-[#707973] mt-0.5">
          {zoneName
            ? `Khu vực: ${zoneName}`
            : weather?.stationCode
              ? `Trạm: ${weather.stationCode}`
              : 'Vùng Tân Cương'}
        </p>
      </div>
      {isLoading ? (
        <div className="px-4 py-4 text-xs text-[#707973] text-center">Đang tải...</div>
      ) : !weather ? (
        <div className="px-4 py-4 text-xs text-[#707973] text-center">Chưa có dữ liệu</div>
      ) : (
        <div className="px-4 py-3">
          {/* Temperature large */}
          <div className="flex items-end gap-2 mb-3">
            <span className="text-4xl font-bold text-[#0f5238]">
              {weather.temperature}°C
            </span>
          </div>
          {/* Metrics row */}
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center">
              <p className="text-[10px] text-[#2d6a4f] font-medium">Độ ẩm</p>
              <p className="text-sm font-bold text-[#0f5238]">{weather.humidity}%</p>
            </div>
            <div className="text-center border-x border-[#b1f0ce]/40">
              <p className="text-[10px] text-[#2d6a4f] font-medium">Lượng mưa</p>
              <p className="text-sm font-bold text-[#0f5238]">{weather.rainfall24h}mm</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-[#2d6a4f] font-medium">Gió</p>
              <p className="text-sm font-bold text-[#0f5238]">{weather.windSpeed} m/s</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── DashboardRightPanel (public export) ──────────────────

type ZoneScope = 'all' | 'moc-chau' | 'tan-cuong'

// Map zone → orgId có weather data
const ZONE_WEATHER_ORG: Record<ZoneScope, number> = {
  'all': 1,        // fallback → nearest child org
  'moc-chau': 6,   // orgId=6 có seeded forecast data
  'tan-cuong': 3,  // orgId=3 có weather records
}

interface DashboardRightPanelProps {
  selectedZone?: ZoneScope
}

export default function DashboardRightPanel({ selectedZone = 'all' }: DashboardRightPanelProps) {
  const { user } = useAuthStore()
  const weatherOrgId = ZONE_WEATHER_ORG[selectedZone] ?? user?.orgId ?? 1

  const zoneName =
    selectedZone === 'moc-chau' ? 'Vùng Mộc Châu' :
    selectedZone === 'tan-cuong' ? 'Vùng Tân Cương' :
    undefined

  const { data: alertsPage, isLoading: alertsLoading } = useAlerts({
    size: 20,
    page: 0,
  })
  const allAlerts = alertsPage?.content ?? []
  const recentAlerts = (
    selectedZone === 'all'
      ? allAlerts
      : allAlerts.filter((a) => {
          const code = a.plotCode ?? ''
          if (selectedZone === 'moc-chau') return code.startsWith('MC-')
          if (selectedZone === 'tan-cuong') return code.startsWith('LC-')
          return true
        })
  ).slice(0, 3)

  const { data: activitiesPage, isLoading: activitiesLoading } = useActivities({
    status: 'IN_PROGRESS',
    size: 20,
    page: 0,
  })
  const allActivities = activitiesPage?.content ?? []
  const ongoingActivities = (
    selectedZone === 'all'
      ? allActivities
      : allActivities.filter((a) => {
          const code = a.plotCode ?? ''
          if (selectedZone === 'moc-chau') return code.startsWith('MC-')
          if (selectedZone === 'tan-cuong') return code.startsWith('LC-')
          return true
        })
  ).slice(0, 5)

  const alertsCountLabel = selectedZone !== 'all'
    ? `${recentAlerts.length} trong vùng`
    : '3 mới nhất'

  const activitiesCountLabel = selectedZone !== 'all'
    ? `${ongoingActivities.length} trong vùng`
    : 'Top 5'

  return (
    <div className="space-y-4 xl:sticky xl:top-6 xl:self-start">
      <RecentAlerts alerts={recentAlerts} loading={alertsLoading} countLabel={alertsCountLabel} />
      <OngoingActivities activities={ongoingActivities} loading={activitiesLoading} countLabel={activitiesCountLabel} />
      <WeatherCard orgId={weatherOrgId} zoneName={zoneName} />
    </div>
  )
}
