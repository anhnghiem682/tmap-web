/**
 * ZoneDetailPanel — Panel hiển thị thông tin chi tiết khu vực (vùng trồng) khi click vào zone polygon trên bản đồ.
 */

import type { MapOverviewItem } from '../types'

export interface ZoneInfo {
  organizationId: number
  organizationName: string
  plots: MapOverviewItem[]
}

interface ZoneDetailPanelProps {
  zone: ZoneInfo | null
  onClose: () => void
}

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Đang canh tác',
  ALERT: 'Cảnh báo',
  NEEDS_INSPECTION: 'Cần kiểm tra',
  SUSPENDED: 'Tạm dừng',
  RENOVATION: 'Cải tạo',
}

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'bg-[#b1f0ce] text-[#0f5238]',
  ALERT: 'bg-[#ffdad6] text-[#ba1a1a]',
  NEEDS_INSPECTION: 'bg-[#ffdea9] text-[#5f4200]',
  SUSPENDED: 'bg-[#e0e9f2] text-[#404943]',
  RENOVATION: 'bg-[#e0e9f2] text-[#404943]',
}

export default function ZoneDetailPanel({ zone, onClose }: ZoneDetailPanelProps) {
  if (!zone) return null

  const totalPlots = zone.plots.length
  const digitizedPlots = zone.plots.filter((p) => p.boundary).length
  const alertPlots = zone.plots.filter(
    (p) => p.highestAlertSeverity === 'CRITICAL' || p.highestAlertSeverity === 'HIGH',
  ).length
  const activePlots = zone.plots.filter((p) => p.plotStatus === 'ACTIVE').length
  const digitizedPct = totalPlots > 0 ? Math.round((digitizedPlots / totalPlots) * 100) : 0

  return (
    <div className="absolute top-3 right-3 z-10 w-[320px] bg-white rounded-xl shadow-lg border border-[#e0e9f2] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#0f5238] text-white">
        <div>
          <p className="text-xs text-[#a8e7c5] font-medium">Vùng trồng</p>
          <h3 className="text-sm font-bold leading-tight">{zone.organizationName}</h3>
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/15 transition-colors text-white/80 hover:text-white"
          aria-label="Đóng panel"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-3 divide-x divide-[#e0e9f2] border-b border-[#e0e9f2]">
        <div className="px-3 py-3 text-center">
          <p className="text-[22px] font-bold text-[#0f5238]">{totalPlots}</p>
          <p className="text-[10px] text-[#707973]">Tổng lô</p>
        </div>
        <div className="px-3 py-3 text-center">
          <p className="text-[22px] font-bold text-[#00677d]">{digitizedPct}%</p>
          <p className="text-[10px] text-[#707973]">Đã số hóa</p>
        </div>
        <div className="px-3 py-3 text-center">
          <p className={`text-[22px] font-bold ${alertPlots > 0 ? 'text-[#ba1a1a]' : 'text-[#0f5238]'}`}>
            {alertPlots}
          </p>
          <p className="text-[10px] text-[#707973]">Cần xử lý</p>
        </div>
      </div>

      {/* Plot list */}
      <div className="px-4 py-3">
        <p className="text-xs font-semibold text-[#404943] mb-2 uppercase tracking-wide">Danh sách lô chè</p>
        <div className="space-y-1.5 max-h-[220px] overflow-y-auto">
          {zone.plots.map((plot) => (
            <div
              key={plot.plotId}
              className="flex items-center justify-between py-1.5 px-2 rounded-lg bg-[#f6faff] hover:bg-[#e6eff8] transition-colors"
            >
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    plot.highestAlertSeverity === 'CRITICAL' || plot.highestAlertSeverity === 'HIGH'
                      ? 'bg-[#ba1a1a]'
                      : plot.highestAlertSeverity
                        ? 'bg-[#ffba27]'
                        : 'bg-[#0f5238]'
                  }`}
                />
                <span className="text-xs font-medium text-[#141d23]">{plot.plotCode}</span>
                {plot.plotName && plot.plotName !== plot.plotCode && (
                  <span className="text-xs text-[#707973] truncate max-w-[80px]">{plot.plotName}</span>
                )}
              </div>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${STATUS_COLORS[plot.plotStatus] ?? 'bg-[#e0e9f2] text-[#404943]'}`}
              >
                {STATUS_LABELS[plot.plotStatus] ?? plot.plotStatus}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 pb-3">
        <p className="text-[10px] text-[#707973]">
          {digitizedPlots}/{totalPlots} lô đã số hóa · {activePlots} lô đang canh tác
        </p>
      </div>
    </div>
  )
}
