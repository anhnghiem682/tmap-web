import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { Skeleton } from '../../shared/components/Skeleton'
import { MaterialIcon } from '../../shared/components/MaterialIcon'
import { useDashboardStats } from '../../features/dashboard/api/useDashboardStats'
import { useActivitySummary } from '../../features/dashboard/api/useActivitySummary'
import { useMapOverview } from '../../features/dashboard/api/useMapOverview'
import DashboardHeroMap from '../../features/dashboard/components/DashboardHeroMap'
import DashboardRightPanel from './DashboardRightPanel'
// import DigitalizationWidget from '../../features/dashboard/components/DigitalizationWidget' // WHY: imported but not yet used in current layout; kept for future use
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { DashboardStats } from '../../features/dashboard/types'
import type { ActivitySummary } from '../../features/dashboard/types'
import type { MapOverviewItem } from '../../features/dashboard/types'
import { useAuthStore } from '../../shared/stores/authStore'
import { useWeatherForecast } from '../../features/weather/api/useWeather'
import type { WeatherForecastDay } from '../../features/weather/types'

// ─── Zone scope ───────────────────────────────────────────────

type ZoneScope = 'all' | 'moc-chau' | 'tan-cuong'

const GEO_ZONES = [
  {
    id: 'tan-cuong' as const,
    name: 'Vùng Tân Cương',
    label: 'Tân Cương — Thái Nguyên',
    color: '#00677d',
    bgColor: '#e0f4f7',
    centerLat: 21.654,
    centerLng: 105.752,
    orgId: 2,          // Công ty Chè Thái Nguyên (cấp 2 trong org tree)
  },
  {
    id: 'moc-chau' as const,
    name: 'Vùng Mộc Châu',
    label: 'Mộc Châu — Sơn La',
    color: '#0f5238',
    bgColor: '#e8f5e9',
    centerLat: 20.833,
    centerLng: 104.672,
    orgId: 20,         // Công ty Chè Mộc Châu (cấp 2 trong org tree)
  },
]

function filterPlotsByZone(plots: MapOverviewItem[], zone: ZoneScope): MapOverviewItem[] {
  if (zone === 'all') return plots
  return plots.filter((p) => {
    if (!p.centroidLat || !p.centroidLng) return false
    const dMC = Math.hypot(p.centroidLat - 20.833, p.centroidLng - 104.672)
    const dTC = Math.hypot(p.centroidLat - 21.654, p.centroidLng - 105.752)
    return zone === 'moc-chau' ? dMC <= dTC : dTC < dMC
  })
}

// ─── KPI Card ─────────────────────────────────────────────────

interface KpiCardProps {
  label: string
  value: number | string
  unit?: string
  icon: React.ReactNode
  valueColor: string
  onClick?: () => void
}

function KpiCard({ label, value, unit, icon, valueColor, onClick }: KpiCardProps) {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border border-[#bfc9c1] shadow-sm hover:bg-[#ecf5fe] transition-colors p-4 ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
    >
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <p className="text-xs text-[#707973]">{label}</p>
      </div>
      <div className="flex items-baseline gap-1">
        <span className={`text-[28px] font-bold leading-tight ${valueColor}`}>{value}</span>
        {unit && <span className="text-sm text-[#707973]">{unit}</span>}
      </div>
    </div>
  )
}

// ─── Trạng thái chung ─────────────────────────────────────────

interface TrangThaiChungProps {
  stats: DashboardStats | undefined
  activity: ActivitySummary | undefined
  zonePlots: MapOverviewItem[]
  selectedZone: ZoneScope
}

function TrangThaiChung({ stats, activity, zonePlots, selectedZone }: TrangThaiChungProps) {
  // harvest/spray luôn lấy từ aggregate activity API (không có per-zone breakdown)
  const harvest = activity?.countByType?.['HARVEST'] ?? activity?.countByType?.['HARVESTING'] ?? 0
  const spray = activity?.countByType?.['SPRAY'] ?? activity?.countByType?.['PESTICIDE'] ?? 0

  // pest và normal lọc theo zone nếu có, không thì dùng stats toàn vùng
  const pest =
    selectedZone !== 'all'
      ? zonePlots.filter(
          (p) =>
            p.plotStatus === 'ALERT' ||
            p.highestAlertSeverity === 'HIGH' ||
            p.highestAlertSeverity === 'CRITICAL',
        ).length
      : (stats?.criticalAlerts ?? 0)
  const totalRef = selectedZone !== 'all' ? zonePlots.length : (stats?.totalPlots ?? 0)
  const normal = Math.max(0, totalRef - harvest - spray - pest)

  const rows: Array<{
    icon: string
    label: string
    value: number
    color: string
    bg?: string
  }> = [
    { icon: '🔄', label: 'Đang thu hoạch', value: harvest, color: 'text-[#0f5238]' },
    { icon: '💊', label: 'Đang phun thuốc', value: spray, color: 'text-[#00677d]' },
    {
      icon: '🐛',
      label: 'Đang có sâu bệnh',
      value: pest,
      color: 'text-[#ba1a1a]',
      bg: 'bg-[#ffdad6]/30 border border-[#ba1a1a]/20',
    },
    {
      icon: '✅',
      label: 'Bình thường',
      value: normal,
      color: 'text-[#0f5238]',
      bg: 'bg-[#b1f0ce]/10 border border-[#0f5238]/20',
    },
  ]

  return (
    <div className="bg-white rounded-xl border border-[#bfc9c1] p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-[#141d23]">Trạng thái chung</h3>
        <span className="text-xs text-[#707973]">Hôm nay</span>
      </div>
      <div className="space-y-2">
        {rows.map(({ icon, label, value, color, bg }) => (
          <div
            key={label}
            className={`flex items-center justify-between p-2 rounded-lg ${bg ?? 'bg-[#ecf5fe]'}`}
          >
            <div className="flex items-center gap-2">
              <span className="text-base">{icon}</span>
              <span className="text-sm text-[#141d23]">{label}</span>
            </div>
            <span className={`font-bold text-sm ${color}`}>{value} lô</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Khuyến nghị vận hành ──────────────────────────────────────

interface KhuyenNghiPanelProps {
  stats: DashboardStats | undefined
  zoneName?: string
}

function KhuyenNghiPanel({ stats, zoneName }: KhuyenNghiPanelProps) {
  const hasCritical = (stats?.criticalAlerts ?? 0) > 0

  const recommendations = [
    'Kiểm tra lô có cảnh báo sâu bệnh trong tuần',
    'Theo dõi độ ẩm đất trước mùa thu hoạch',
    'Phun thuốc BVTV theo lịch định kỳ',
  ]

  return (
    <div className="bg-white rounded-xl border border-[#bfc9c1] border-l-4 border-l-[#5f4200] p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">💡</span>
        <h3 className="text-xs font-bold text-[#5f4200] uppercase tracking-wide">
          Khuyến nghị vận hành{zoneName ? ` — ${zoneName}` : ''}
        </h3>
      </div>
      <div className="bg-[#ffdea9]/20 p-3 rounded-lg border border-[#ffdea9]/30">
        {hasCritical ? (
          <>
            <p className="text-xs font-bold text-[#5e4100] mb-2">
              ⚠️ Có {stats!.criticalAlerts} cảnh báo nguy cơ cao
            </p>
            <ul className="space-y-1">
              {recommendations.map((rec) => (
                <li key={rec} className="flex items-start gap-2 text-xs text-[#2D6A4F] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2D6A4F] mt-1.5 flex-shrink-0" />
                  {rec}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-xs text-[#5e4100]">
            Không có khuyến nghị khẩn cấp. Tiếp tục theo dõi theo lịch định kỳ.
          </p>
        )}
      </div>
    </div>
  )
}

// ─── Weather Forecast Chart ────────────────────────────────────

interface WeatherForecastChartProps {
  data: WeatherForecastDay[]
  onNavigateWeather?: () => void
}

function WeatherForecastChart({ data, onNavigateWeather }: WeatherForecastChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-[#bfc9c1] p-6 shadow-sm text-center text-sm text-[#707973]">
        Chưa có dữ liệu dự báo thời tiết
      </div>
    )
  }

  const formatted = data.map((d) => ({
    ...d,
    label: d.date
      ? new Date(d.date).toLocaleDateString('vi-VN', { weekday: 'short' })
      : '—',
  }))

  return (
    <div className="bg-white rounded-xl border border-[#bfc9c1] p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <MaterialIcon name="bar_chart" size={22} className="text-[#0f5238]" />
          <h3 className="text-lg font-semibold text-[#0f5238]">
            Dự báo thời tiết & lượng mưa 07 ngày tới
          </h3>
        </div>
        <button
          onClick={onNavigateWeather}
          className="border border-[#0f5238] text-[#0f5238] px-4 py-1.5 rounded text-sm font-semibold hover:bg-[#0f5238]/5 transition-colors flex items-center gap-1"
        >
          Xem chi tiết thời tiết
          <MaterialIcon name="arrow_forward" size={14} className="text-[#0f5238]" />
        </button>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={formatted} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e9f2" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: '#707973', fontWeight: 500 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="rain"
            orientation="left"
            tick={{ fontSize: 11, fill: '#707973' }}
            axisLine={false}
            tickLine={false}
            unit="mm"
            width={36}
          />
          <YAxis
            yAxisId="temp"
            orientation="right"
            tick={{ fontSize: 11, fill: '#ba1a1a' }}
            axisLine={false}
            tickLine={false}
            unit="°"
            width={32}
            domain={['auto', 'auto']}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '10px',
              border: '1px solid #e0e9f2',
              fontSize: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            }}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: any, name: any) => {
              const v = typeof value === 'number' ? value : String(value ?? '')
              const n = String(name ?? '')
              if (n === 'Lượng mưa') return [`${v} mm`, n]
              if (n === 'Nhiệt độ cao') return [`${v}°C`, n]
              if (n === 'Nhiệt độ thấp') return [`${v}°C`, n]
              return [v, n]
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }}
            formatter={(value) => (
              <span style={{ color: '#404943' }}>{value}</span>
            )}
          />
          <Bar
            yAxisId="rain"
            dataKey="rainfall"
            name="Lượng mưa"
            fill="#2d6a4f"
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
            opacity={0.85}
          />
          <Line
            yAxisId="temp"
            type="monotone"
            dataKey="tempMax"
            name="Nhiệt độ cao"
            stroke="#ba1a1a"
            strokeWidth={2}
            dot={{ r: 4, fill: '#ba1a1a', strokeWidth: 0 }}
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
          <Line
            yAxisId="temp"
            type="monotone"
            dataKey="tempMin"
            name="Nhiệt độ thấp"
            stroke="#00677d"
            strokeWidth={1.5}
            strokeDasharray="4 3"
            dot={{ r: 3, fill: '#00677d', strokeWidth: 0 }}
            activeDot={{ r: 5, strokeWidth: 0 }}
          />
        </ComposedChart>
      </ResponsiveContainer>

      {/* Condition chips */}
      <div className="flex flex-wrap gap-2 mt-3">
        {formatted.map((d) => (
          <div
            key={d.date}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${
              d.condition?.includes('Mưa')
                ? 'bg-[#e0f4f7] text-[#00677d]'
                : d.condition?.includes('Nắng nóng')
                  ? 'bg-[#ffdea9] text-[#5f4200]'
                  : d.condition?.includes('Nhiều mây')
                    ? 'bg-[#e0e9f2] text-[#404943]'
                    : 'bg-[#e8f5e9] text-[#0f5238]'
            }`}
          >
            <span className="font-semibold">{d.label}</span>
            <span>{d.condition ?? 'Tốt'}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── DashboardPage ────────────────────────────────────────────

export default function DashboardPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: stats, isLoading: statsLoading } = useDashboardStats()
  const { data: activity } = useActivitySummary()
  const { user } = useAuthStore()
  const orgId = user?.orgId

  const { data: mapOverview } = useMapOverview()

  // ── Drill-down scope (persisted in URL) ───────────────────
  const selectedZone = (searchParams.get('zone') as ZoneScope) ?? 'all'
  const setSelectedZone = (zone: ZoneScope) => {
    if (zone === 'all') {
      setSearchParams({})
    } else {
      setSearchParams({ zone })
    }
  }
  const selectedZoneConfig = GEO_ZONES.find((z) => z.id === selectedZone)

  // ── Forecast orgId theo zone ──────────────────────────────
  const ZONE_WEATHER_ORG: Record<ZoneScope, number> = {
    'all': orgId ?? 0,
    'moc-chau': 3,  // org 3 = Nông trường Mộc Châu 1
    'tan-cuong': 6, // org 6 = Nông Trường Tân Cương 2
  }
  const forecastOrgId = ZONE_WEATHER_ORG[selectedZone] ?? orgId ?? 0
  const { data: forecastData } = useWeatherForecast(forecastOrgId)
  const forecast7Days = forecastData?.slice(0, 7) ?? []

  const scopePlots = filterPlotsByZone(mapOverview ?? [], selectedZone)

  // ── Scope-aware KPI values ────────────────────────────────
  const kpiTotalPlots =
    selectedZone === 'all' ? (stats?.totalPlots ?? 0) : scopePlots.length
  const kpiActivePlots =
    selectedZone === 'all'
      ? (stats?.activePlots ?? 0)
      : scopePlots.filter((p) => p.plotStatus === 'ACTIVE').length
  const kpiOpenAlerts =
    selectedZone === 'all'
      ? (stats?.openAlerts ?? 0)
      : scopePlots.filter((p) => p.highestAlertSeverity != null).length
  const kpiActivitiesLast7d: number | null =
    selectedZone === 'all' ? (stats?.activitiesLast7d ?? 0) : null
  const kpiTotalAreaHa: number | null =
    selectedZone === 'all' ? (stats?.totalAreaHa ?? 0) : null
  const kpiStoppedPlots =
    selectedZone === 'all'
      ? Math.max(0, (stats?.totalPlots ?? 0) - (stats?.activePlots ?? 0))
      : scopePlots.filter(
          (p) => p.plotStatus === 'SUSPENDED' || p.plotStatus === 'RENOVATION',
        ).length

  return (
    <div className="p-6 space-y-6 bg-[#f6faff] min-h-full">

      {/* SECTION 2 — KPI cards */}
      {statsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} width="100%" height={112} borderRadius={12} />
          ))}
        </div>
      ) : stats ? (
        <div className="space-y-3">
          {/* Scope bar — breadcrumb */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {selectedZone === 'all' ? (
                <span className="text-sm font-semibold text-[#141d23] flex items-center gap-1.5">
                  <MaterialIcon name="public" size={16} className="text-[#0f5238]" />
                  Tổng quan toàn vùng nguyên liệu
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedZone('all')}
                    className="flex items-center gap-1 text-xs text-[#707973] hover:text-[#0f5238] transition-colors"
                  >
                    <MaterialIcon name="arrow_back" size={14} />
                    Toàn vùng
                  </button>
                  <span className="text-[#bfc9c1]">/</span>
                  <span
                    className="text-sm font-semibold flex items-center gap-1.5"
                    style={{ color: selectedZoneConfig?.color }}
                  >
                    <MaterialIcon name="location_on" size={16} />
                    {selectedZoneConfig?.name}
                  </span>
                </div>
              )}
            </div>
            {selectedZone !== 'all' && (
              <span className="text-xs text-[#707973]">
                {scopePlots.length} lô trong vùng này
              </span>
            )}
          </div>

          {/* KPI grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            <KpiCard
              label="Tổng diện tích"
              value={kpiTotalAreaHa != null ? Number(kpiTotalAreaHa).toFixed(1) : '—'}
              unit={kpiTotalAreaHa != null ? 'ha' : ''}
              icon={<MaterialIcon name="landscape" size={20} className="text-[#2D6A4F]" />}
              valueColor="text-[#2D6A4F]"
            />
            <div className="flex flex-col gap-1">
              <KpiCard
                label="Tổng số lô"
                value={kpiTotalPlots}
                unit="lô"
                icon={<MaterialIcon name="grid_view" size={20} className="text-[#0f5238]" />}
                valueColor="text-[#0f5238]"
                onClick={() => void navigate('/plots')}
              />
              {selectedZone === 'all' && (
                <button
                  onClick={() => void navigate('/plots?digitalized=false')}
                  className="text-[10px] text-[#707973] hover:text-[#0f5238] text-left flex items-center gap-1 px-1 transition-colors"
                >
                  <MaterialIcon name="arrow_forward" size={11} />
                  Xem lô chưa có ranh giới
                </button>
              )}
            </div>
            <KpiCard
              label="Đang canh tác"
              value={kpiActivePlots}
              unit="lô"
              icon={<MaterialIcon name="grass" size={20} className="text-[#2D6A4F]" fill />}
              valueColor="text-[#0f5238]"
            />
            <KpiCard
              label="Thu hoạch"
              value={kpiActivitiesLast7d != null ? kpiActivitiesLast7d : '—'}
              unit={kpiActivitiesLast7d != null ? 'lô' : ''}
              icon={<MaterialIcon name="agriculture" size={20} className="text-amber-500" />}
              valueColor="text-[#5f4200]"
            />
            <KpiCard
              label="Dừng"
              value={kpiStoppedPlots}
              unit="lô"
              icon={<MaterialIcon name="pause_circle" size={20} className="text-[#707973]" />}
              valueColor="text-[#707973]"
            />
            <KpiCard
              label="Cảnh báo"
              value={kpiOpenAlerts}
              unit="lô"
              icon={<MaterialIcon name="warning" size={20} className="text-[#ba1a1a]" />}
              valueColor="text-[#ba1a1a]"
              onClick={() => void navigate('/alerts')}
            />
          </div>
        </div>
      ) : null}

      {/* SECTION 3 — Alert ribbon */}
      {kpiOpenAlerts > 0 && (
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#ffdea9]/30 border border-[#ffdea9] rounded-lg text-sm">
          <div className="flex items-center gap-2 text-[#5e4100] font-semibold">
            <span>⚠️</span>
            <span>
              Lô cần kiểm tra:{' '}
              <strong className="text-[#5f4200]">{kpiOpenAlerts} lô</strong>
              {selectedZone !== 'all' && selectedZoneConfig
                ? ` tại ${selectedZoneConfig.name}`
                : ''}
            </span>
          </div>
          <button
            onClick={() => void navigate(selectedZone !== 'all' ? `/alerts/inspection?zone=${selectedZone}` : '/alerts/inspection')}
            className="text-[#2D6A4F] font-semibold hover:underline flex items-center gap-1 text-sm"
          >
            <span>Xem chi tiết {kpiOpenAlerts} lô</span>
          </button>
        </div>
      )}

      {/* SECTION 3c — Digitalization Widget (Admin only) — tạm ẩn, chờ redesign UI/UX */}
      {/* {(hasPermission('ADMIN_ACCESS') || user?.roles?.includes('SUPER_ADMIN')) && (
        <DigitalizationWidget />
      )} */}

      {/* SECTION 3b — Zone Summary (tab bar + detail panel) */}
      {mapOverview && mapOverview.length > 0 && (() => {
        const clustered = GEO_ZONES.map((zone) => ({
          ...zone,
          plots: mapOverview.filter((p) => {
            if (!p.centroidLat || !p.centroidLng) return false
            const distMC = Math.hypot(p.centroidLat - 20.83, p.centroidLng - 104.67)
            const distTC = Math.hypot(p.centroidLat - 21.655, p.centroidLng - 105.75)
            return zone.id === 'moc-chau' ? distMC <= distTC : distTC < distMC
          }),
        })).filter((z) => z.plots.length > 0)

        return (
          <div>
            {/* Zone tab bar — scalable, cuộn ngang nếu nhiều vùng */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-[#e0e9f2] mb-4">
              {/* Tab "Tất cả" */}
              <button
                onClick={() => setSelectedZone('all')}
                className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-t-lg text-sm font-medium border-b-2 transition-all ${
                  selectedZone === 'all'
                    ? 'border-[#0f5238] text-[#0f5238] bg-[#e8f5e9]/50'
                    : 'border-transparent text-[#707973] hover:text-[#404943] hover:bg-[#f6faff]'
                }`}
              >
                <MaterialIcon name="public" size={16} />
                Tất cả
                <span className="text-xs bg-[#e0e9f2] text-[#707973] px-1.5 py-0.5 rounded-full font-normal ml-1">
                  {mapOverview?.length ?? 0}
                </span>
              </button>

              {/* Tab cho từng zone từ GEO_ZONES — render động, scale tốt */}
              {clustered.map(zone => (
                <button
                  key={zone.id}
                  onClick={() => setSelectedZone(selectedZone === zone.id ? 'all' : (zone.id as ZoneScope))}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-t-lg text-sm font-medium border-b-2 transition-all ${
                    selectedZone === zone.id
                      ? 'border-b-2 text-white bg-opacity-90'
                      : 'border-transparent text-[#707973] hover:text-[#404943] hover:bg-[#f6faff]'
                  }`}
                  style={selectedZone === zone.id
                    ? { borderBottomColor: zone.color, backgroundColor: zone.color, color: 'white' }
                    : { borderBottomColor: 'transparent' }
                  }
                >
                  <MaterialIcon name="location_on" size={16} />
                  {zone.name}
                  <span
                    className="text-xs px-1.5 py-0.5 rounded-full font-normal ml-1"
                    style={selectedZone === zone.id
                      ? { background: 'rgba(255,255,255,0.2)', color: 'white' }
                      : { background: '#e0e9f2', color: '#707973' }
                    }
                  >
                    {zone.plots.length}
                  </span>
                </button>
              ))}
            </div>

            {/* Zone detail panel — chỉ hiện khi chọn 1 zone cụ thể */}
            {selectedZone !== 'all' && (() => {
              const zone = clustered.find(z => z.id === selectedZone)
              if (!zone) return null
              const activeCount = zone.plots.filter(p => p.plotStatus === 'ACTIVE').length
              const alertCount = zone.plots.filter(p =>
                p.plotStatus === 'ALERT' || p.highestAlertSeverity === 'CRITICAL' || p.highestAlertSeverity === 'HIGH'
              ).length
              const needsCount = zone.plots.filter(p =>
                p.plotStatus === 'NEEDS_INSPECTION' || p.highestAlertSeverity === 'MEDIUM'
              ).length
              const digitized = zone.plots.filter(p => p.boundary).length
              return (
                <div className="bg-white rounded-xl border border-[#e0e9f2] p-4 mb-4 shadow-sm">
                  {/* Zone header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ background: zone.color }} />
                      <h3 className="text-sm font-bold text-[#141d23]">{zone.name}</h3>
                      <span className="text-xs text-[#707973]">{zone.plots.length} lô · {zone.plots.length > 0 ? Math.round(digitized / zone.plots.length * 100) : 0}% đã số hóa</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {digitized < zone.plots.length && (
                        <button
                          onClick={(e) => { e.stopPropagation(); void navigate('/plots?digitalized=false') }}
                          className="flex items-center gap-1 text-[11px] text-[#707973] hover:text-[#0f5238] transition-colors"
                        >
                          <MaterialIcon name="crop_free" size={13} />
                          {zone.plots.length - digitized} lô chưa số hóa
                        </button>
                      )}
                      <button
                        onClick={(e) => { e.stopPropagation(); void navigate(`/map?zone=${zone.id}`) }}
                        className="flex items-center gap-1 text-xs font-medium hover:underline transition-colors"
                        style={{ color: zone.color }}
                      >
                        <MaterialIcon name="map" size={14} />
                        Xem trên bản đồ
                      </button>
                    </div>
                  </div>
                  {/* Stats row */}
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    <div className="text-center p-2 rounded-lg bg-[#e8f5e9]">
                      <p className="text-lg font-bold text-[#0f5238]">{activeCount}</p>
                      <p className="text-[10px] text-[#707973]">Đang hoạt động</p>
                    </div>
                    <div className={`text-center p-2 rounded-lg ${alertCount > 0 ? 'bg-[#ffdad6]' : 'bg-[#f6faff]'}`}>
                      <p className={`text-lg font-bold ${alertCount > 0 ? 'text-[#ba1a1a]' : 'text-[#707973]'}`}>{alertCount}</p>
                      <p className="text-[10px] text-[#707973]">Cần xử lý</p>
                    </div>
                    <div className={`text-center p-2 rounded-lg ${needsCount > 0 ? 'bg-[#ffdea9]' : 'bg-[#f6faff]'}`}>
                      <p className={`text-lg font-bold ${needsCount > 0 ? 'text-[#5f4200]' : 'text-[#707973]'}`}>{needsCount}</p>
                      <p className="text-[10px] text-[#707973]">Cần kiểm tra</p>
                    </div>
                  </div>
                  {/* Plot chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {zone.plots.map(p => (
                      <span
                        key={p.plotId}
                        onClick={(e) => { e.stopPropagation(); void navigate(`/plots/${p.plotId}`) }}
                        title={p.plotName ?? p.plotCode}
                        className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium cursor-pointer transition-colors ${
                          p.plotStatus === 'ALERT' || p.highestAlertSeverity === 'CRITICAL' || p.highestAlertSeverity === 'HIGH'
                            ? 'bg-[#ffdad6] text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white'
                            : p.plotStatus === 'NEEDS_INSPECTION'
                              ? 'bg-[#ffdea9] text-[#5f4200] hover:bg-[#5f4200] hover:text-white'
                              : 'bg-[#e8f5e9] text-[#0f5238] hover:bg-[#0f5238] hover:text-white'
                        }`}
                      >
                        {p.plotCode}
                      </span>
                    ))}
                  </div>
                </div>
              )
            })()}
          </div>
        )
      })()}

      {/* SECTION 4 — Map + status panels + right panel */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
        {/* Left column: Hero Map + Trạng thái + Khuyến nghị */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-[#bfc9c1] overflow-hidden h-[480px] relative">
            {/* Nút Mở bản đồ đầy đủ */}
            <div className="absolute top-3 right-3 z-[400]">
              <button
                onClick={() => void navigate(`/map${selectedZone !== 'all' ? `?zone=${selectedZone}` : ''}`)}
                className="flex items-center gap-1 text-xs text-[#0f5238] font-medium bg-white/90 hover:bg-white border border-[#bfc9c1] rounded px-2 py-1 shadow-sm hover:underline transition-colors"
              >
                <MaterialIcon name="open_in_full" size={13} />
                Mở bản đồ đầy đủ
              </button>
            </div>
            <DashboardHeroMap selectedZone={selectedZone} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TrangThaiChung
              stats={stats}
              activity={activity}
              zonePlots={scopePlots}
              selectedZone={selectedZone}
            />
            <KhuyenNghiPanel stats={selectedZone === 'all' ? stats : undefined} zoneName={selectedZoneConfig?.name} />
          </div>
        </div>

        {/* Right column: Cảnh báo + Hoạt động + Thời tiết */}
        <DashboardRightPanel selectedZone={selectedZone} />
      </div>

      {/* SECTION 5 — Weather forecast chart (full width) */}
      <WeatherForecastChart
        data={forecast7Days}
        onNavigateWeather={() => void navigate(`/weather?orgId=${forecastOrgId}`)}
      />

    </div>
  )
}
