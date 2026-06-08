import { useState } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import { MaterialIcon } from '../../shared/components/MaterialIcon'
import { useAlerts } from '../../features/alert/api/useAlerts'
import { usePlots } from '../../features/plot/api/usePlots'
import PlotStatusBadge from '../../features/plot/components/PlotStatusBadge'
import { AlertSeverityBadge } from '../../features/alert'
import LoadingSpinner from '../../shared/components/LoadingSpinner'
import type { AlertSeverity } from '../../features/alert/types'

// Geo-distance zone clustering — nhất quán với Dashboard và Map
const GEO_ZONES_INSPECT = [
  { id: 'moc-chau', name: 'Vùng Mộc Châu', centerLat: 20.83, centerLng: 104.67 },
  { id: 'tan-cuong', name: 'Vùng Tân Cương', centerLat: 21.655, centerLng: 105.75 },
]

function getPlotGeoZone(centroidLat?: number | null, centroidLng?: number | null): string {
  if (centroidLat == null || centroidLng == null) return ''
  let minDist = Infinity, nearest = ''
  GEO_ZONES_INSPECT.forEach(z => {
    const d = Math.hypot(centroidLat - z.centerLat, centroidLng - z.centerLng)
    if (d < minDist) { minDist = d; nearest = z.id }
  })
  return nearest
}

export default function AlertInspectionPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  // Khởi tạo zoneFilter từ URL param ?zone= (navigate từ Dashboard)
  const [zoneFilter, setZoneFilter] = useState(() => searchParams.get('zone') ?? '')
  const [statusFilter, setStatusFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const { data: alertsPage, isLoading: alertsLoading } = useAlerts({ size: 50 })
  const { data: plotsPage, isLoading: plotsLoading } = usePlots({ size: 50 })

  const isLoading = alertsLoading || plotsLoading
  const alerts = alertsPage?.content ?? []
  const plots = plotsPage?.content ?? []

  // Helper functions defined before usage
  const getPlotAlerts = (plotId: number) => alerts.filter(a => a.plotId === plotId)

  const getWorstSeverity = (plotId: number): AlertSeverity => {
    const plotAlerts = getPlotAlerts(plotId)
    if (plotAlerts.some(a => a.severity === 'CRITICAL')) return 'CRITICAL'
    if (plotAlerts.some(a => a.severity === 'HIGH')) return 'HIGH'
    if (plotAlerts.some(a => a.severity === 'MEDIUM')) return 'MEDIUM'
    return 'LOW'
  }

  // Lọc plots có cảnh báo + áp dụng filter zone/status/search
  const plotsWithAlerts = plots.filter(plot => {
    const hasAlert = alerts.some(a => a.plotId === plot.id)
    if (!hasAlert) return false
    if (searchQuery && !plot.code.toLowerCase().includes(searchQuery.toLowerCase()) && !plot.name?.toLowerCase().includes(searchQuery.toLowerCase())) return false
    if (statusFilter && getWorstSeverity(plot.id) !== statusFilter) return false
    if (zoneFilter) {
      // Dùng geo-distance thay string match để tránh vấn đề dấu tiếng Việt
      const plotZone = getPlotGeoZone(
        plot.centroidLat != null ? Number(plot.centroidLat) : null,
        plot.centroidLng != null ? Number(plot.centroidLng) : null,
      )
      if (plotZone !== zoneFilter) return false
    }
    return true
  })

  const totalCount = plotsWithAlerts.length

  const criticalCount = plotsWithAlerts.filter(p => getWorstSeverity(p.id) === 'CRITICAL').length
  const highCount = plotsWithAlerts.filter(p => getWorstSeverity(p.id) === 'HIGH').length
  const mediumCount = plotsWithAlerts.filter(p => getWorstSeverity(p.id) === 'MEDIUM').length

  return (
    <div className="min-h-full bg-[#f6faff]">
      {/* Header */}
      <div className="bg-white border-b border-[#e0e9f2] px-6 py-4">
        <div className="flex items-center gap-2 mb-3">
          <Link to="/dashboard" className="text-sm text-[#707973] hover:text-[#0f5238] flex items-center gap-1">
            <MaterialIcon name="arrow_back" size={16} />
            Quay lại Dashboard
          </Link>
        </div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-[#141d23]">DANH SÁCH LÔ CẦN KIỂM TRA</h1>
            <span className="px-2.5 py-0.5 bg-[#ba1a1a] text-white text-sm font-bold rounded-full">
              {totalCount} lô
            </span>
          </div>
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-[#bfc9c1] text-[#404943] rounded-lg text-sm font-medium hover:bg-[#f6faff] transition-colors">
            <MaterialIcon name="file_download" size={16} />
            Xuất báo cáo
          </button>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Filter bar */}
        <div className="bg-white rounded-xl border border-[#e0e9f2] p-4 shadow-sm">
          <div className="flex items-end gap-3 flex-wrap">
            <div className="min-w-[160px]">
              <label className="block text-xs font-semibold text-[#707973] mb-1">Vùng canh tác</label>
              <select
                value={zoneFilter}
                onChange={e => setZoneFilter(e.target.value)}
                className="w-full border border-[#bfc9c1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
              >
                <option value="">Tất cả</option>
                {GEO_ZONES_INSPECT.map(z => (
                  <option key={z.id} value={z.id}>{z.name}</option>
                ))}
              </select>
            </div>
            <div className="min-w-[160px]">
              <label className="block text-xs font-semibold text-[#707973] mb-1">Tình trạng</label>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="w-full border border-[#bfc9c1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
              >
                <option value="">Tất cả</option>
                <option value="CRITICAL">Nguy hiểm</option>
                <option value="HIGH">Cần theo dõi</option>
                <option value="MEDIUM">Cảnh báo nhẹ</option>
              </select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-semibold text-[#707973] mb-1">Tìm kiếm</label>
              <div className="relative">
                <MaterialIcon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#707973] pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm theo mã lô..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-[#bfc9c1] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
                />
              </div>
            </div>
            <button className="px-4 py-2 text-sm font-semibold bg-[#0f5238] text-white rounded-lg hover:bg-[#2d6a4f] transition-colors">
              Đặt lọc
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-[#e0e9f2] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#f6faff] border-b border-[#e0e9f2]">
                <tr>
                  {['STT', 'Mã lô', 'Tên lô', 'Vùng', 'Trạng thái', 'Vấn đề', 'Mức độ', 'Khuyến nghị', 'Hành động'].map(col => (
                    <th key={col} className="px-4 py-3 text-xs font-semibold text-[#707973] uppercase tracking-wide whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f4f8]">
                {isLoading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-10 text-center">
                      <LoadingSpinner size={24} />
                    </td>
                  </tr>
                ) : plotsWithAlerts.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-10 text-center text-sm text-[#707973]">
                      Không có lô nào cần kiểm tra
                    </td>
                  </tr>
                ) : (
                  plotsWithAlerts.map((plot, index) => {
                    const worstAlerts = getPlotAlerts(plot.id)
                    const worstAlert = worstAlerts[0]
                    const severity = getWorstSeverity(plot.id)
                    return (
                      <tr key={plot.id} className="hover:bg-[#f6faff] transition-colors">
                        <td className="px-4 py-3 text-sm text-[#707973]">{String(index + 1).padStart(2, '0')}</td>
                        <td className="px-4 py-3 text-sm font-bold text-[#141d23]">{plot.code}</td>
                        <td className="px-4 py-3 text-sm text-[#404943]">{plot.name || '—'}</td>
                        <td className="px-4 py-3 text-sm text-[#404943]">{plot.organizationName || '—'}</td>
                        <td className="px-4 py-3">
                          <PlotStatusBadge status={plot.status} />
                        </td>
                        <td className="px-4 py-3 text-sm text-[#404943] max-w-[150px] truncate" title={worstAlert?.title}>
                          {worstAlert?.title ?? '—'}
                        </td>
                        <td className="px-4 py-3">
                          <AlertSeverityBadge severity={severity} />
                        </td>
                        <td className="px-4 py-3 text-xs text-[#707973] max-w-[140px] truncate">
                          {severity === 'CRITICAL' ? 'Xử lý khẩn cấp' : severity === 'HIGH' ? 'Theo dõi sát' : 'Kiểm tra định kỳ'}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => void navigate(`/plots/${plot.id}`)}
                              className="text-[#0f5238] font-semibold text-xs hover:underline"
                            >
                              Xem chi tiết
                            </button>
                            <button
                              onClick={() => void navigate(`/map?plotId=${plot.id}`)}
                              className="p-1.5 rounded-lg hover:bg-[#e6eff8] transition-colors"
                              title="Xem vị trí trên bản đồ"
                            >
                              <MaterialIcon name="location_on" size={16} className="text-[#00677d]" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer: Legend + KPI */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          {/* Legend */}
          <div className="flex items-center gap-4 flex-wrap">
            {[
              { color: 'bg-[#4caf50]', label: 'Bình thường' },
              { color: 'bg-[#ff9800]', label: 'Cần theo dõi' },
              { color: 'bg-[#ba1a1a]', label: 'Nguy hiểm' },
              { color: 'bg-[#fbc02d]', label: 'Cảnh báo nhẹ' },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded-full ${color}`} />
                <span className="text-xs text-[#707973]">{label}</span>
              </div>
            ))}
          </div>
          {/* KPI chips */}
          <div className="flex items-center gap-3">
            {[
              { count: criticalCount, label: 'Nguy hiểm', color: 'text-[#ba1a1a]', bg: 'bg-[#ffdad6]' },
              { count: highCount, label: 'Cần theo dõi', color: 'text-[#5f4200]', bg: 'bg-[#ffdea9]/40' },
              { count: mediumCount, label: 'Cảnh báo nhẹ', color: 'text-[#00677d]', bg: 'bg-[#b3ebff]/40' },
            ].map(({ count, label, color, bg }) => (
              <div key={label} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${bg}`}>
                <span className={`text-sm font-bold ${color}`}>{String(count).padStart(2, '0')}</span>
                <span className={`text-xs font-medium ${color}`}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* FAB — Xem trên bản đồ */}
        <div className="fixed bottom-6 right-6 z-20">
          <button
            onClick={() => void navigate('/map')}
            className="flex items-center gap-2 px-5 py-3 bg-[#0f5238] text-white rounded-xl shadow-lg hover:bg-[#2d6a4f] transition-colors font-semibold text-sm"
          >
            <MaterialIcon name="map" size={20} />
            Xem trên bản đồ
          </button>
        </div>
      </div>
    </div>
  )
}
