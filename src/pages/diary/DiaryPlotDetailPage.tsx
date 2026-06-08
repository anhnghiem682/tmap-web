import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MaterialIcon } from '../../shared/components/MaterialIcon'
import { usePlot } from '../../features/plot/api/usePlot'
import { useActivities, ActivityStatusBadge, ACTIVITY_TYPE_LABELS } from '../../features/diary'
import { useAlerts } from '../../features/alert'
import PlotStatusBadge from '../../features/plot/components/PlotStatusBadge'
import LoadingSpinner from '../../shared/components/LoadingSpinner'

type ViewTab = 'diary' | 'recommendations'

export default function DiaryPlotDetailPage() {
  const { plotId } = useParams<{ plotId: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<ViewTab>('diary')

  const { data: plot, isLoading: plotLoading } = usePlot(plotId)
  const { data: activitiesPage, isLoading: activitiesLoading } = useActivities({
    plotId: plotId ? Number(plotId) : undefined,
    size: 20,
  })
  const activities = activitiesPage?.content ?? []
  const { data: alertsPage } = useAlerts({ size: 20 })
  const plotIdNum = plotId ? Number(plotId) : undefined
  const alerts = alertsPage?.content?.filter(a => a.plotId === plotIdNum) ?? []

  if (plotLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size={32} />
      </div>
    )
  }

  if (!plot) {
    return (
      <div className="p-6 text-center">
        <p className="text-[#707973]">Không tìm thấy lô chè</p>
        <button onClick={() => void navigate('/diary')} className="mt-3 text-[#0f5238] hover:underline text-sm">
          ← Quay lại nhật ký
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-full bg-[#f6faff]">
      {/* Header */}
      <div className="bg-white border-b border-[#e0e9f2] px-6 py-4">
        <button
          onClick={() => void navigate('/diary')}
          className="flex items-center gap-1 text-sm text-[#707973] hover:text-[#0f5238] mb-3 transition-colors"
        >
          <MaterialIcon name="arrow_back" size={16} />
          Quay lại nhật ký
        </button>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-[#141d23]">
              Chi tiết lô: {plot.code} — {plot.name}
            </h1>
            <PlotStatusBadge status={plot.status} />
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button className="flex items-center gap-1.5 px-3 py-1.5 border border-[#bfc9c1] text-[#404943] rounded-lg text-sm font-medium hover:bg-[#f6faff] transition-colors">
              <MaterialIcon name="file_download" size={16} />
              Xuất báo cáo
            </button>
            <button
              onClick={() => void navigate(`/plots/${plotId ?? ''}`)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0f5238] text-white rounded-lg text-sm font-medium hover:bg-[#2d6a4f] transition-colors"
            >
              <MaterialIcon name="edit" size={16} />
              Xem chi tiết lô
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="grid grid-cols-12 gap-6 p-6">
        {/* LEFT 8/12 */}
        <div className="col-span-12 lg:col-span-8 space-y-5">
          {/* Thông tin tổng quan */}
          <div className="bg-white rounded-xl border border-[#e0e9f2] p-5 shadow-sm">
            <h2 className="text-base font-bold text-[#0f5238] mb-4">Thông tin tổng quan</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Mã lô', value: plot.code },
                { label: 'Vùng canh tác', value: plot.organizationName || '—' },
                { label: 'Diện tích', value: plot.areaHa != null ? `${Number(plot.areaHa).toFixed(1)} ha` : '—' },
                { label: 'Giống chè', value: plot.teaVarietyName || '—' },
              ].map(({ label, value }) => (
                <div key={label} className="bg-[#f6faff] rounded-lg p-3">
                  <p className="text-[10px] font-semibold text-[#707973] uppercase tracking-wide mb-1">{label}</p>
                  <p className="text-sm font-bold text-[#141d23]">{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Alert warning nếu có */}
          {alerts.length > 0 && (
            <div className="bg-[#ffdad6] border border-[#ba1a1a]/20 rounded-xl p-4 flex items-start gap-3">
              <MaterialIcon name="warning" size={20} className="text-[#ba1a1a] flex-shrink-0 mt-0.5" />
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-sm font-bold text-[#93000a]">Vấn đề: {alerts[0].title}</span>
                  <span className="px-2 py-0.5 bg-[#ba1a1a] text-white text-xs font-bold rounded-full uppercase">
                    {alerts[0].severity === 'CRITICAL' ? 'Nguy hiểm' : 'Cần theo dõi'}
                  </span>
                </div>
                <p className="text-xs text-[#ba1a1a]/80">
                  Phát hiện: {alerts[0].detectedAt ? new Date(alerts[0].detectedAt).toLocaleDateString('vi-VN') : '—'}
                </p>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="bg-white rounded-xl border border-[#e0e9f2] shadow-sm overflow-hidden">
            <div className="border-b border-[#e0e9f2] px-4">
              <div className="flex gap-0">
                {([
                  { id: 'diary' as ViewTab, label: 'Nhật ký canh tác', count: activities.length },
                  { id: 'recommendations' as ViewTab, label: 'Khuyến nghị & Hành động' },
                ] as const).map(tab => (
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
                    {'count' in tab && tab.count > 0 && (
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${activeTab === tab.id ? 'bg-[#0f5238] text-white' : 'bg-[#e0e9f2] text-[#404943]'}`}>
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-5">
              {activeTab === 'diary' && (
                activitiesLoading ? (
                  <div className="flex justify-center py-8"><LoadingSpinner size={24} /></div>
                ) : activities.length === 0 ? (
                  <p className="text-sm text-[#707973] text-center py-8">Chưa có nhật ký canh tác</p>
                ) : (
                  <div className="space-y-3">
                    {activities.map(activity => (
                      <div key={activity.id} className="flex items-start gap-3 p-3 bg-[#f6faff] rounded-lg border border-[#e0e9f2]">
                        <div className="w-2 h-2 rounded-full bg-[#0f5238] mt-2 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-[#141d23]">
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
                )
              )}
              {activeTab === 'recommendations' && (
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-[#5f4200] mb-3">Đề xuất hệ thống</p>
                  {[
                    'Tiến hành phun thuốc đặc trị rầy xanh trong vòng 24 giờ tới khi ngưỡng chọn lên',
                    'Giám sát mật độ rầy 2 lần/ngày trong 3 ngày tới',
                    'Tăng cường kiểm tra các lô giáp ranh (B02, B03)',
                  ].map((rec, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 bg-[#ffdea9]/20 border border-[#ffba27]/30 rounded-lg">
                      <MaterialIcon name="lightbulb" size={16} className="text-[#ffba27] flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-[#5e4100]">{rec}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT 4/12 */}
        <div className="col-span-12 lg:col-span-4 space-y-4">
          {/* Hình ảnh thực địa */}
          <div className="bg-white rounded-xl border border-[#e0e9f2] p-4 shadow-sm">
            <h3 className="text-sm font-bold text-[#141d23] mb-3">Hình ảnh thực địa</h3>
            <div className="grid grid-cols-2 gap-2">
              {[1, 2].map(i => (
                <div key={i} className="aspect-square bg-gradient-to-br from-[#1b5e20] to-[#388e3c] rounded-lg flex items-center justify-center">
                  <MaterialIcon name="image" size={24} className="text-white/30" />
                </div>
              ))}
            </div>
            <button className="mt-3 w-full text-center text-xs text-[#0f5238] hover:underline">
              Xem tất cả ảnh →
            </button>
          </div>

          {/* Action buttons */}
          <div className="bg-white rounded-xl border border-[#e0e9f2] p-4 shadow-sm space-y-2">
            <h3 className="text-sm font-bold text-[#141d23] mb-3">Hành động</h3>
            <button
              onClick={() => void navigate(`/diary/create?plotId=${plotId ?? ''}`)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0f5238] text-white rounded-lg text-sm font-semibold hover:bg-[#2d6a4f] transition-colors"
            >
              <MaterialIcon name="add" size={18} />
              Ghi nhật ký mới
            </button>
            <button
              onClick={() => void navigate(`/tasks?plotId=${plotId ?? ''}`)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-[#bfc9c1] text-[#404943] rounded-lg text-sm font-medium hover:bg-[#f6faff] transition-colors"
            >
              <MaterialIcon name="assignment" size={18} />
              Giao việc kỹ thuật
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
