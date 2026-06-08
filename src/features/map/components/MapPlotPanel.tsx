import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePlotSummary } from '../../plot/api/usePlotSummary'
import { usePlot } from '../../plot/api/usePlot'
import { useWeatherByLocation } from '../../weather/api/useWeather'
import { useAlerts } from '../../alert/api/useAlerts'
import { useActivities } from '../../diary/api/useActivities'
import { usePlotPhotos, useUploadPlotPhoto } from '../../plot/api/usePlotPhotos'
import PlotStatusBadge from '../../plot/components/PlotStatusBadge'
import { Skeleton } from '../../../shared/components/Skeleton'
import { MaterialIcon } from '../../../shared/components/MaterialIcon'
import { zIndex } from '../../../design-system/tokens'
import type { ActivityType } from '../../diary/types'

interface MapPlotPanelProps {
  plotId: number
  onClose: () => void
}

const ACTIVITY_ICONS: Record<ActivityType | string, string> = {
  SPRAY: 'pest_control',
  FERTILIZE: 'compost',
  HARVEST: 'content_cut',
  PRUNE: 'content_cut',
  INSPECT: 'search',
  WEED: 'grass',
  OTHER: 'eco',
}

const ACTIVITY_LABELS: Record<ActivityType | string, string> = {
  SPRAY: 'Phun thuốc',
  FERTILIZE: 'Bón phân',
  HARVEST: 'Thu hái',
  PRUNE: 'Đốn tỉa',
  INSPECT: 'Kiểm tra',
  WEED: 'Làm cỏ',
  OTHER: 'Khác',
}

export default function MapPlotPanel({ plotId, onClose }: MapPlotPanelProps) {
  const navigate = useNavigate()
  const { data: summary, isLoading: summaryLoading } = usePlotSummary(plotId)
  const { data: plot, isLoading: plotLoading } = usePlot(plotId)

  // Weather per lô — dùng toạ độ centroid của lô chè
  const { data: weather } = useWeatherByLocation(
    plot?.centroidLat ?? null,
    plot?.centroidLng ?? null,
  )

  // Top 3 cảnh báo đang mở của lô chè này
  const { data: alertsPage } = useAlerts({ plotId: String(plotId), size: 3, page: 0 })
  const alerts = alertsPage?.content ?? []

  // 3 hoạt động gần nhất của lô chè này
  const { data: activitiesPage } = useActivities({ plotId: plotId, size: 3 })
  const activities = activitiesPage?.content ?? []

  const isLoading = summaryLoading || plotLoading

  // Photo hooks
  const { data: photos } = usePlotPhotos(plotId)
  const uploadMutation = useUploadPlotPhoto(plotId)
  const coverPhoto = photos?.find(p => p.isCover) ?? photos?.[0]
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) uploadMutation.mutate(file)
    e.target.value = '' // reset để chọn lại cùng file
  }

  return (
    <div
      className="absolute top-0 right-0 h-full w-[360px] bg-white shadow-xl border-l border-[#bfc9c1] overflow-y-auto flex flex-col"
      style={{ zIndex: zIndex.mapPopup }}
    >
      {/* Header */}
      <div className="flex items-start justify-between p-4 border-b border-[#e0e9f2] bg-white">
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <Skeleton height={20} width={160} className="mb-1" />
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-[#141d23]">{summary?.name ?? '—'}</h2>
              {summary && <PlotStatusBadge status={summary.status} />}
            </div>
          )}
          {!isLoading && summary?.code && (
            <p className="text-xs text-[#707973] mt-0.5">{summary.code}</p>
          )}
          {!isLoading && plot?.teaVarietyName && (
            <p className="text-xs text-[#404943] mt-0.5">Giống: {plot.teaVarietyName}</p>
          )}
        </div>
        <button
          onClick={onClose}
          className="ml-2 p-1.5 rounded-lg hover:bg-[#e6eff8] text-[#707973] hover:text-[#141d23] transition-colors"
          aria-label="Đóng"
        >
          <MaterialIcon name="close" size={18} />
        </button>
      </div>

      {/* Image section */}
      <div className="w-full h-44 relative overflow-hidden flex-shrink-0 bg-gradient-to-br from-[#1b5e20] to-[#2d6a4f]">
        {coverPhoto ? (
          <img
            src={coverPhoto.url}
            alt={summary?.name ?? 'Ảnh lô chè'}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
            <MaterialIcon name="image" size={40} className="text-white/40" />
            <span className="text-[11px] text-white/60">Chưa có ảnh</span>
          </div>
        )}
        {/* Số lượng ảnh */}
        {photos && photos.length > 0 && (
          <div className="absolute bottom-2 right-2 bg-black/55 text-white text-[10px] px-2 py-1 rounded-lg flex items-center gap-1">
            <MaterialIcon name="photo_library" size={12} />
            {photos.length}
          </div>
        )}
        {/* Alert pulse nếu nguy hiểm */}
        {!isLoading && summary && summary.openAlertCount > 0 && (
          <div className="absolute top-3 left-3 bg-[#ba1a1a] text-white text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1">
            <MaterialIcon name="warning" size={14} />
            <span>{summary.openAlertCount} cảnh báo</span>
          </div>
        )}
      </div>

      <div className="flex-1 p-4 space-y-4">
        {/* Stats grid 2x2 */}
        {!isLoading && summary && (
          <div className="grid grid-cols-2 gap-2">
            {summary.areaHa != null && (
              <div className="bg-[#f6faff] rounded-lg p-2.5">
                <p className="text-[10px] text-[#707973] uppercase tracking-wide">Diện tích</p>
                <p className="text-sm font-bold text-[#141d23]">{summary.areaHa.toFixed(2)} ha</p>
              </div>
            )}
            {plot?.teaVarietyName && (
              <div className="bg-[#f6faff] rounded-lg p-2.5">
                <p className="text-[10px] text-[#707973] uppercase tracking-wide">Giống chè</p>
                <p className="text-sm font-bold text-[#141d23] truncate">{plot.teaVarietyName}</p>
              </div>
            )}
            {plot?.ageYears != null && (
              <div className="bg-[#f6faff] rounded-lg p-2.5">
                <p className="text-[10px] text-[#707973] uppercase tracking-wide">Tuổi cây</p>
                <p className="text-sm font-bold text-[#141d23]">{plot.ageYears} năm</p>
              </div>
            )}
            {summary.organizationName && (
              <div className="bg-[#f6faff] rounded-lg p-2.5">
                <p className="text-[10px] text-[#707973] uppercase tracking-wide">Đơn vị</p>
                <p className="text-sm font-bold text-[#141d23] truncate">{summary.organizationName}</p>
              </div>
            )}
          </div>
        )}

        {/* Weather per-location — dùng toạ độ centroid lô chè */}
        {weather && (
          <div className="flex items-center gap-3 p-3 bg-[#ecf5fe] rounded-xl border border-[#bfc9c1]">
            <MaterialIcon name="partly_cloudy_day" size={32} className="text-[#00677d]" />
            <div>
              <p className="text-xl font-bold text-[#141d23]">{weather.temperature}°C</p>
              <p className="text-xs text-[#707973]">
                {weather.humidity != null ? `💧 ${weather.humidity}%` : ''}
                {weather.windSpeed != null ? ` · ${weather.windSpeed} km/h` : ''}
              </p>
            </div>
          </div>
        )}

        {/* Cảnh báo đang mở */}
        {alerts.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-[#707973] uppercase tracking-wide mb-2 flex items-center gap-1">
              <MaterialIcon name="warning" size={14} className="text-[#ba1a1a]" />
              Cảnh báo đang mở ({alerts.length})
            </p>
            <div className="space-y-2">
              {alerts.map(alert => (
                <div
                  key={alert.id}
                  className="flex items-start gap-2 p-2.5 bg-[#fff8f7] border border-[#ffdad6] rounded-lg"
                >
                  <span
                    className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${
                      alert.severity === 'CRITICAL'
                        ? 'bg-[#ba1a1a]'
                        : alert.severity === 'HIGH'
                          ? 'bg-[#fb8c00]'
                          : 'bg-[#fbc02d]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#141d23] truncate">{alert.title}</p>
                    <p className="text-[10px] text-[#707973] mt-0.5">
                      {alert.detectedAt
                        ? new Date(alert.detectedAt).toLocaleDateString('vi-VN')
                        : '—'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hoạt động gần nhất */}
        {activities.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-[#707973] uppercase tracking-wide mb-2 flex items-center gap-1">
              <MaterialIcon name="history" size={14} />
              Hoạt động gần nhất
            </p>
            <div className="space-y-1.5">
              {activities.map(act => (
                <div
                  key={act.id}
                  className="flex items-center gap-2 p-2 bg-[#f6faff] rounded-lg"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#0f5238]/10 flex items-center justify-center flex-shrink-0">
                    <MaterialIcon
                      name={ACTIVITY_ICONS[act.activityType] ?? 'eco'}
                      size={14}
                      className="text-[#0f5238]"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#141d23]">
                      {ACTIVITY_LABELS[act.activityType] ?? act.activityType}
                    </p>
                    <p className="text-[10px] text-[#707973]">
                      {act.plannedAt
                        ? new Date(act.plannedAt).toLocaleDateString('vi-VN')
                        : '—'}
                      {act.assigneeName ? ` · ${act.assigneeName}` : ''}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                      act.status === 'COMPLETED'
                        ? 'bg-green-100 text-green-700'
                        : act.status === 'IN_PROGRESS'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {act.status === 'COMPLETED'
                      ? 'Xong'
                      : act.status === 'IN_PROGRESS'
                        ? 'Đang làm'
                        : act.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="space-y-2 pt-2">
          <button
            onClick={() => void navigate(`/diary?plotId=${plotId}`)}
            className="w-full flex items-center justify-between px-4 py-2.5 bg-[#0f5238] text-white rounded-lg text-sm font-semibold hover:bg-[#2d6a4f] transition-colors"
          >
            <span>Xem lịch sử</span>
            <MaterialIcon name="chevron_right" size={18} />
          </button>
          <button
            onClick={() => void navigate('/weather')}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-[#e0e9f2] text-sm text-[#404943] hover:border-[#00677d] hover:text-[#00677d] transition-colors"
          >
            <MaterialIcon name="cloud" size={16} className="text-[#00677d]" />
            Thời tiết vùng
          </button>
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadMutation.isPending}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 border border-[#bfc9c1] text-[#404943] rounded-lg text-sm font-medium hover:bg-[#f6faff] transition-colors disabled:opacity-50"
            >
              <MaterialIcon name={uploadMutation.isPending ? 'hourglass_empty' : 'photo_camera'} size={16} />
              <span>{uploadMutation.isPending ? 'Đang tải...' : 'Cập nhật ảnh'}</span>
            </button>
            <button
              onClick={() => void navigate(`/plots/${plotId}`)}
              className="flex-1 flex items-center justify-center px-3 py-2.5 border border-[#bfc9c1] text-[#404943] rounded-lg text-sm font-medium hover:bg-[#f6faff] transition-colors"
            >
              <span>Chi tiết</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
