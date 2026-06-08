import { useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { usePlot } from '../../features/plot/api/usePlot'
import { usePlotAlerts } from '../../features/plot/api/usePlotAlerts'
import PlotStatusBadge from '../../features/plot/components/PlotStatusBadge'
import PlotInfoCard from '../../features/plot/components/PlotInfoCard'
import LoadingSpinner from '../../shared/components/LoadingSpinner'
import Card from '../../shared/components/Card'
import Button from '../../shared/components/Button'
import DataTable, { type Column } from '../../shared/components/DataTable'
import { useActivities, ActivityStatusBadge, ACTIVITY_TYPE_LABELS } from '../../features/diary'
import { AlertSeverityBadge, AlertStatusBadge, ALERT_TYPE_LABELS } from '../../features/alert'
import type { ActivitySummary } from '../../features/diary'
import type { AlertSummary } from '../../features/alert'
import { usePermission } from '../../shared/hooks/usePermission'
import { MaterialIcon } from '../../shared/components/MaterialIcon'
import { useWeatherCurrent } from '../../features/weather/api/useWeather'
import { MiniMap } from '../../features/map'
import { usePlotPhotos, useUploadPlotPhoto } from '../../features/plot/api/usePlotPhotos'

type DetailTab = 'overview' | 'farming' | 'alerts' | 'photos' | 'weather'

const WEATHER_THRESHOLDS = {
  HIGH_TEMP_CELSIUS: 35,
  HEAVY_RAIN_MM: 50,
} as const

export default function PlotDetailPage() {
  const { plotId } = useParams<{ plotId: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<DetailTab>('overview')

  const canWriteDiary = usePermission('DIARY_WRITE')

  const plotIdNum = plotId != null && !isNaN(Number(plotId)) ? Number(plotId) : undefined

  const { data: plot, isLoading, isError } = usePlot(plotId)

  const orgId = plot?.organizationId
  const { data: weather } = useWeatherCurrent(orgId ?? 0)

  // Photos
  const { data: photos = [], isLoading: photosLoading } = usePlotPhotos(plotId)
  const uploadPhotoMutation = useUploadPlotPhoto(plotIdNum ?? 0)
  const photoFileInputRef = useRef<HTMLInputElement>(null)
  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && plotIdNum) uploadPhotoMutation.mutate(file)
    e.target.value = ''
  }

  // Farming activities filtered by plotId
  const { data: activitiesPage, isLoading: activitiesLoading } = useActivities(
    { plotId: plotIdNum, size: 20 },
  )
  const activities = activitiesPage?.content ?? []

  // Alerts — dùng endpoint /plots/{id}/alerts (server-side filter)
  const { data: alertsPage, isLoading: alertsLoading } = usePlotAlerts(plotIdNum)
  const alerts = alertsPage?.content ?? []

  const DETAIL_TABS = [
    { id: 'overview' as DetailTab, label: 'Thông tin chung' },
    { id: 'farming' as DetailTab, label: 'Nhật ký canh tác', count: activitiesPage ? activities.length : undefined },
    { id: 'alerts' as DetailTab, label: 'Sâu bệnh & Cảnh báo', count: alertsPage ? alerts.filter((a) => !['RESOLVED', 'CLOSED'].includes(a.status)).length : undefined },
    { id: 'photos' as DetailTab, label: 'Thư viện ảnh' },
    { id: 'weather' as DetailTab, label: 'Thời tiết' },
  ]

  const activityColumns: Column<ActivitySummary>[] = [
    {
      key: 'activityType',
      header: 'Loại hoạt động',
      render: (row) => (
        <span className="text-sm text-gray-700">
          {ACTIVITY_TYPE_LABELS[row.activityType] ?? row.activityType}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) => <ActivityStatusBadge status={row.status} />,
    },
    {
      key: 'plannedAt',
      header: 'Ngày kế hoạch',
      render: (row) =>
        row.plannedAt
          ? new Date(row.plannedAt).toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            })
          : '—',
    },
    {
      key: 'assigneeName',
      header: 'Người thực hiện',
      render: (row) => row.assigneeName ?? '—',
    },
  ]

  const alertColumns: Column<AlertSummary>[] = [
    {
      key: 'title',
      header: 'Tiêu đề',
      render: (row) => (
        <span className="text-sm font-medium text-gray-800">{row.title}</span>
      ),
    },
    {
      key: 'alertType',
      header: 'Loại',
      render: (row) => (
        <span className="text-sm text-gray-600">
          {ALERT_TYPE_LABELS[row.alertType] ?? row.alertType}
        </span>
      ),
    },
    {
      key: 'severity',
      header: 'Mức độ',
      render: (row) => <AlertSeverityBadge severity={row.severity} />,
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) => <AlertStatusBadge status={row.status} />,
    },
    {
      key: 'detectedAt',
      header: 'Phát hiện',
      render: (row) =>
        new Date(row.detectedAt).toLocaleDateString('vi-VN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        }),
    },
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size={40} />
      </div>
    )
  }

  if (isError || !plot) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <Card className="max-w-sm w-full text-center" padding="p-8">
          <h2 className="text-base font-semibold text-gray-900 mb-2">
            Không tìm thấy lô chè
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Lô chè #{plotId} không tồn tại hoặc đã bị xóa.
          </p>
          <Button
            onClick={() => void navigate('/plots')}
            variant="primary"
            size="md"
            leftIcon={<MaterialIcon name="arrow_back" size={14} />}
          >
            Quay lại danh sách
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-full bg-[#f6faff]">
      {/* ── HEADER BAR ── */}
      <div className="bg-white border-b border-[#e0e9f2] px-6 py-4">
        {/* Breadcrumb — 5 cấp đầy đủ từ orgBreadcrumb */}
        <nav className="flex items-center gap-1 text-xs text-[#707973] mb-3 flex-wrap" aria-label="breadcrumb">
          <Link to="/map" className="hover:text-[#0f5238] transition-colors">Bản đồ</Link>
          {plot.orgBreadcrumb && plot.orgBreadcrumb.length > 0
            ? plot.orgBreadcrumb.map((item) => (
                <span key={item.id} className="flex items-center gap-1">
                  <MaterialIcon name="chevron_right" size={14} className="text-[#bfc9c1]" />
                  <span className={item.level <= 2 ? 'text-[#707973]' : 'text-[#404943] font-medium'}>
                    {item.name}
                  </span>
                </span>
              ))
            : (
              <>
                <MaterialIcon name="chevron_right" size={14} className="text-[#bfc9c1]" />
                <span className="text-[#404943]">{plot.organizationName || 'Đơn vị'}</span>
              </>
            )
          }
          <MaterialIcon name="chevron_right" size={14} className="text-[#bfc9c1]" />
          <span className="text-[#0f5238] font-semibold">{plot.code}</span>
        </nav>
        {/* Title row */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold text-[#141d23]">{plot.name}</h1>
              <div className="h-5 w-px bg-[#bfc9c1]" />
              {plot.teaVarietyName && (
                <span className="text-sm text-[#0f5238] font-medium">Giống: {plot.teaVarietyName}</span>
              )}
              <PlotStatusBadge status={plot.status} />
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {canWriteDiary && (
              <button
                onClick={() => void navigate(`/diary/create?plotId=${plotId ?? ''}`)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0f5238] text-white rounded-lg text-sm font-medium hover:bg-[#2d6a4f] transition-colors"
              >
                <MaterialIcon name="add" size={16} />
                Ghi nhật ký
              </button>
            )}
            <button
              onClick={() => void navigate('/plots')}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-[#bfc9c1] text-[#404943] rounded-lg text-sm font-medium hover:bg-[#f6faff] transition-colors"
            >
              <MaterialIcon name="arrow_back" size={16} />
              Danh sách
            </button>
          </div>
        </div>
        {/* Stats bar */}
        <div className="flex items-center gap-6 mt-4 flex-wrap">
          {[
            { icon: 'straighten', label: plot.areaHa != null ? `${Number(plot.areaHa).toFixed(1)} ha` : '—' },
            { icon: 'calendar_today', label: plot.yearPlanted ? String(plot.yearPlanted) : '—' },
            { icon: 'eco', label: plot.ageYears != null ? `${plot.ageYears} năm` : '—' },
            { icon: 'location_on', label: plot.organizationName || '—' },
          ].map(({ icon, label }, i) => (
            <div key={i} className="flex items-center gap-1.5 text-sm text-[#404943]">
              <MaterialIcon name={icon} size={16} className="text-[#707973]" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── BODY: Left content + Right panel ── */}
      <div className="flex gap-0 h-full">
        {/* LEFT — 65% */}
        <div className="flex-1 min-w-0 p-6">
          {/* Mini image placeholder */}
          <div className="w-full h-48 bg-gradient-to-br from-[#1b5e20] to-[#388e3c] rounded-xl mb-4 relative overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <MaterialIcon name="landscape" size={64} className="text-white/20" />
            </div>
            <div className="absolute bottom-3 left-3">
              <span className="text-white text-xs bg-black/30 px-2 py-1 rounded-lg">Thực địa lô {plot.code}</span>
            </div>
          </div>

          {/* Tabs + content */}
          <div className="bg-white rounded-xl border border-[#e0e9f2] shadow-sm overflow-hidden">
            <div className="border-b border-[#e0e9f2] px-4">
              <div className="flex gap-0">
                {DETAIL_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === tab.id
                        ? 'border-[#0f5238] text-[#0f5238]'
                        : 'border-transparent text-[#707973] hover:text-[#404943]'
                    }`}
                  >
                    {tab.label}
                    {tab.count != null && tab.count > 0 && (
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                        activeTab === tab.id ? 'bg-[#0f5238] text-white' : 'bg-[#e0e9f2] text-[#404943]'
                      }`}>{tab.count}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-5">
              {activeTab === 'overview' && (
                <>
                  <PlotInfoCard plot={plot} />
                  {/* Vị trí trên bản đồ */}
                  {(plot.centroidLat != null || plot.boundary) && (
                    <div className="mt-4">
                      <h3 className="text-sm font-semibold text-[#141d23] mb-2 flex items-center gap-2">
                        <MaterialIcon name="location_on" size={16} className="text-[#0f5238]" />
                        Vị trí trên bản đồ
                      </h3>
                      <div className="rounded-xl overflow-hidden border border-[#e0e9f2]">
                        <MiniMap
                          centroidLat={plot.centroidLat}
                          centroidLng={plot.centroidLng}
                          boundary={plot.boundary}
                          plotStatus={plot.status}
                        />
                      </div>
                      {plot.centroidLat != null && plot.centroidLng != null && (
                        <p className="text-xs text-[#707973] mt-1">
                          {plot.centroidLat.toFixed(6)}N, {plot.centroidLng.toFixed(6)}E
                        </p>
                      )}
                    </div>
                  )}
                  {/* Alert section */}
                  {alerts.length > 0 && (
                    <div className="mt-4 p-4 bg-[#ffdad6] border border-[#ba1a1a]/20 rounded-xl">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-[#ba1a1a]/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <MaterialIcon name="warning" size={16} className="text-[#ba1a1a]" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-semibold text-[#93000a]">Vấn đề đang xử lý</span>
                            <span className="px-2 py-0.5 bg-[#ba1a1a] text-white text-xs font-bold rounded-full uppercase">
                              {alerts[0].severity === 'CRITICAL' ? 'Nguy hiểm' : 'Cần theo dõi'}
                            </span>
                          </div>
                          <p className="text-sm text-[#ba1a1a]">{alerts[0].title ?? 'Có cảnh báo cần xử lý ngay'}</p>
                          <p className="text-xs text-[#ba1a1a]/70 mt-1">
                            Phát hiện: {alerts[0].detectedAt ? new Date(alerts[0].detectedAt).toLocaleDateString('vi-VN') : '—'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  {/* Recent activities */}
                  {activities.length > 0 && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-semibold text-[#141d23]">Hoạt động gần đây</h3>
                        <button onClick={() => setActiveTab('farming')} className="text-xs text-[#0f5238] hover:underline">
                          Xem tất cả →
                        </button>
                      </div>
                      <div className="space-y-2">
                        {activities.slice(0, 3).map((activity) => (
                          <div key={activity.id} className="flex items-start gap-3 p-3 bg-[#f6faff] rounded-lg border border-[#e0e9f2]">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#0f5238] mt-2 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-[#141d23] truncate">
                                  {ACTIVITY_TYPE_LABELS[activity.activityType] ?? activity.activityType}
                                </span>
                                <ActivityStatusBadge status={activity.status} />
                              </div>
                              <p className="text-xs text-[#707973] mt-0.5">
                                {activity.plannedAt ? new Date(activity.plannedAt).toLocaleDateString('vi-VN') : '—'}
                                {activity.assigneeName ? ` · ${activity.assigneeName}` : ''}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Khuyến nghị dynamic */}
                  {(() => {
                    const hasCritical = alerts.some((a) => (a.severity === 'CRITICAL' || a.severity === 'HIGH') && !['RESOLVED', 'CLOSED'].includes(a.status))
                    const isHot = weather && weather.temperature > WEATHER_THRESHOLDS.HIGH_TEMP_CELSIUS
                    const isHeavyRain = weather && weather.rainfall24h > WEATHER_THRESHOLDS.HEAVY_RAIN_MM
                    const recommendations: { icon: string; text: string; color: string }[] = []
                    if (hasCritical) {
                      recommendations.push({ icon: 'warning', text: 'Cần xử lý cảnh báo nghiêm trọng ngay — kiểm tra ngay lô chè và báo cáo cán bộ phụ trách', color: 'text-red-600' })
                    }
                    if (isHot) {
                      recommendations.push({ icon: 'thermostat', text: `Thời tiết nóng (>${weather!.temperature.toFixed(0)}°C), cần tưới nước và che phủ để bảo vệ búp chè`, color: 'text-orange-500' })
                    }
                    if (isHeavyRain) {
                      recommendations.push({ icon: 'water', text: `Mưa lớn (${weather!.rainfall24h}mm/24h), kiểm tra thoát nước, nguy cơ xói mòn đất và ngập úng`, color: 'text-blue-500' })
                    }
                    if (recommendations.length === 0) {
                      recommendations.push({ icon: 'check_circle', text: 'Lô chè đang ổn định — duy trì chế độ chăm sóc thường xuyên và cập nhật nhật ký canh tác', color: 'text-tea-600' })
                    }
                    return (
                      <div className="mt-4 bg-[#ffdea9]/20 border border-[#ffba27]/40 rounded-xl p-4">
                        <h3 className="text-sm font-bold text-[#5f4200] mb-3 flex items-center gap-2">
                          <MaterialIcon name="lightbulb" size={16} className="text-[#ffba27]" />
                          Khuyến nghị & Hành động
                        </h3>
                        <ul className="space-y-2 text-sm text-[#5e4100]">
                          {recommendations.map((rec, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <MaterialIcon name={rec.icon} size={16} className={`${rec.color} mt-0.5 flex-shrink-0`} />
                              <span>{rec.text}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                  })()}
                </>
              )}
              {activeTab === 'farming' && (
                <DataTable<ActivitySummary>
                  columns={activityColumns}
                  data={activities}
                  loading={activitiesLoading}
                  emptyText="Chưa có dữ liệu canh tác cho lô này"
                  keyExtractor={(row) => row.id}
                />
              )}
              {activeTab === 'alerts' && (
                <DataTable<AlertSummary>
                  columns={alertColumns}
                  data={alerts}
                  loading={alertsLoading}
                  emptyText="Không có cảnh báo cho lô này"
                  keyExtractor={(row) => row.id}
                />
              )}
              {activeTab === 'photos' && (
                <div className="space-y-4">
                  {/* Header with upload button */}
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#141d23]">
                      {photos.length > 0 ? `${photos.length} ảnh` : 'Thư viện ảnh'}
                    </p>
                    <div>
                      <input
                        ref={photoFileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handlePhotoFileChange}
                      />
                      <button
                        onClick={() => photoFileInputRef.current?.click()}
                        disabled={uploadPhotoMutation.isPending || !plotIdNum}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0f5238] text-white rounded-lg text-sm font-medium hover:bg-[#2d6a4f] transition-colors disabled:opacity-50"
                      >
                        <MaterialIcon name={uploadPhotoMutation.isPending ? 'hourglass_empty' : 'add_a_photo'} size={16} />
                        {uploadPhotoMutation.isPending ? 'Đang tải...' : 'Tải ảnh lên'}
                      </button>
                    </div>
                  </div>
                  {photosLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="aspect-square rounded-lg bg-[#e0e9f2] animate-pulse"
                        />
                      ))}
                    </div>
                  ) : photos.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-3">
                      <MaterialIcon name="photo_library" size={40} className="text-[#bfc9c1]" />
                      <p className="text-sm text-[#707973] text-center">
                        Chưa có hình ảnh. Nhấn "Tải ảnh lên" hoặc chụp từ app mobile.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {photos.map((photo) => (
                        <div key={photo.id} className="relative group">
                          <img
                            src={photo.url}
                            alt={photo.caption ?? `Ảnh lô ${plot.code}`}
                            className="rounded-lg aspect-square object-cover w-full"
                          />
                          {/* Source badge */}
                          <div className="absolute top-1.5 left-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                              photo.source === 'DIARY'
                                ? 'bg-[#0f5238]/80 text-white'
                                : 'bg-[#00677d]/80 text-white'
                            }`}>
                              {photo.source === 'DIARY' ? 'Nhật ký' : 'Upload'}
                            </span>
                          </div>
                          {photo.isCover && (
                            <div className="absolute top-1.5 right-1.5">
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-[#ffba27]/90 text-[#5f4200]">
                                Ảnh bìa
                              </span>
                            </div>
                          )}
                          {photo.caption && (
                            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs px-2 py-1 rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity">
                              {photo.caption}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {activeTab === 'weather' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-[#141d23] flex items-center gap-2">
                    <MaterialIcon name="partly_cloudy_day" size={16} className="text-[#00677d]" />
                    Thời tiết khu vực — {plot.organizationName ?? 'Đơn vị'}
                  </h3>
                  {weather ? (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-[#ecf5fe] rounded-xl p-4 border border-[#bfc9c1] flex flex-col gap-1">
                        <p className="text-xs text-[#707973] uppercase tracking-wide font-bold">Nhiệt độ</p>
                        <p className="text-2xl font-bold text-[#141d23]">{weather.temperature.toFixed(1)}°C</p>
                      </div>
                      <div className="bg-[#ecf5fe] rounded-xl p-4 border border-[#bfc9c1] flex flex-col gap-1">
                        <p className="text-xs text-[#707973] uppercase tracking-wide font-bold">Độ ẩm</p>
                        <p className="text-2xl font-bold text-[#141d23]">{weather.humidity}%</p>
                      </div>
                      <div className="bg-[#ecf5fe] rounded-xl p-4 border border-[#bfc9c1] flex flex-col gap-1">
                        <p className="text-xs text-[#707973] uppercase tracking-wide font-bold">Lượng mưa 24h</p>
                        <p className="text-2xl font-bold text-[#141d23]">{weather.rainfall24h} mm</p>
                      </div>
                      <div className="bg-[#ecf5fe] rounded-xl p-4 border border-[#bfc9c1] flex flex-col gap-1">
                        <p className="text-xs text-[#707973] uppercase tracking-wide font-bold">Tốc độ gió</p>
                        <p className="text-2xl font-bold text-[#141d23]">{weather.windSpeed} km/h</p>
                        {weather.windDirection && (
                          <p className="text-xs text-[#707973]">Hướng: {weather.windDirection}</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 gap-3">
                      <MaterialIcon name="cloud_off" size={40} className="text-[#bfc9c1]" />
                      <p className="text-sm text-[#707973] text-center">
                        Không có dữ liệu thời tiết cho khu vực này.
                      </p>
                    </div>
                  )}
                  {weather?.recordedAt && (
                    <p className="text-xs text-[#707973]">
                      Cập nhật lúc: {new Date(weather.recordedAt).toLocaleString('vi-VN')}
                      {weather.stationCode ? ` · Trạm ${weather.stationCode}` : ''}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT panel — 35% */}
        <div className="w-[320px] flex-shrink-0 border-l border-[#e0e9f2] bg-white p-5 space-y-4 overflow-y-auto">
          {/* Trạng thái vận hành */}
          <div>
            <h3 className="text-xs font-bold text-[#707973] uppercase tracking-wide mb-3">Trạng thái vận hành</h3>
            <div className="space-y-2">
              {([
                { label: 'Đang hoạt động', color: 'bg-[#2d6a4f]', value: 'ACTIVE' },
                { label: 'Có cảnh báo', color: 'bg-[#fb8c00]', value: 'ALERT' },
                { label: 'Cần kiểm tra', color: 'bg-[#ffba27]', value: 'NEEDS_INSPECTION' },
                { label: 'Đang cải tạo', color: 'bg-[#00677d]', value: 'RENOVATION' },
                { label: 'Tạm ngưng', color: 'bg-[#707973]', value: 'SUSPENDED' },
              ] as Array<{ label: string; color: string; value: string }>).map(({ label, color, value }) => {
                const active = plot.status === value
                return (
                  <div key={value} className={`flex items-center gap-2 p-2 rounded-lg ${active ? 'bg-[#f6faff]' : ''}`}>
                    <span className={`w-3 h-3 rounded-full flex-shrink-0 ${color} ${active ? '' : 'opacity-30'}`} />
                    <span className={`text-sm ${active ? 'font-semibold text-[#141d23]' : 'text-[#bfc9c1]'}`}>{label}</span>
                    {active && <MaterialIcon name="check" size={14} className="ml-auto text-[#0f5238]" />}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Thời tiết */}
          <div className="bg-[#ecf5fe] rounded-xl p-3 border border-[#bfc9c1]">
            <h3 className="text-xs font-bold text-[#707973] uppercase tracking-wide mb-2">Thời tiết khu vực</h3>
            {weather ? (
              <div className="flex items-center gap-3">
                <MaterialIcon name="partly_cloudy_day" size={28} className="text-[#00677d]" />
                <div>
                  <p className="text-xl font-bold text-[#141d23]">{weather.temperature.toFixed(0)}°C</p>
                  <p className="text-xs text-[#707973]">
                    {weather.humidity != null ? `💧 ${weather.humidity}%` : ''}
                    {weather.windSpeed != null ? ` · ${weather.windSpeed} km/h` : ''}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <MaterialIcon name="partly_cloudy_day" size={28} className="text-[#00677d]" />
                <span className="text-lg font-bold text-[#707973]">—°C</span>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="space-y-2">
            <button
              onClick={() => void navigate(`/diary?plotId=${plotId ?? ''}`)}
              className="w-full flex items-center justify-between px-4 py-2.5 bg-[#0f5238] text-white rounded-lg text-sm font-semibold hover:bg-[#2d6a4f] transition-colors"
            >
              <span>Xem lịch sử</span>
              <MaterialIcon name="chevron_right" size={18} />
            </button>
            {canWriteDiary && (
              <button
                onClick={() => void navigate(`/diary/create?plotId=${plotId ?? ''}`)}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 border border-[#bfc9c1] text-[#404943] rounded-lg text-sm font-medium hover:bg-[#f6faff] transition-colors"
              >
                <MaterialIcon name="edit_note" size={16} />
                <span>Ghi nhật ký mới</span>
              </button>
            )}
          </div>

          {/* Cảnh báo hoạt động nếu có */}
          {alerts.length > 0 && (
            <div className="bg-[#ffdad6] rounded-xl p-3 border border-[#ba1a1a]/20">
              <h3 className="text-xs font-bold text-[#93000a] uppercase tracking-wide mb-2 flex items-center gap-1">
                <MaterialIcon name="warning" size={14} />
                Cảnh báo hoạt động ({alerts.length})
              </h3>
              <div className="space-y-2">
                {alerts.slice(0, 2).map(alert => (
                  <div key={alert.id} className="text-xs text-[#ba1a1a]">
                    <p className="font-medium">{alert.title}</p>
                    <p className="text-[#ba1a1a]/70">{alert.detectedAt ? new Date(alert.detectedAt).toLocaleDateString('vi-VN') : ''}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
