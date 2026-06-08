import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { MaterialIcon } from '../../../shared/components/MaterialIcon'
import { Skeleton } from '../../../shared/components/Skeleton'
import { useDigitalizationStats } from '../api/useDigitalizationStats'

export default function DigitalizationWidget() {
  const navigate = useNavigate()
  const { data, isLoading } = useDigitalizationStats()

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-[#e0e9f2] p-5 shadow-sm space-y-3">
        <Skeleton height={20} width="40%" />
        <Skeleton height={60} width="100%" />
        <Skeleton height={120} width="100%" />
      </div>
    )
  }

  if (!data) return null

  // Format tuần hiển thị: "2026-05-05" → "5/5"
  const formatWeek = (dateStr: string) => {
    const d = new Date(dateStr)
    return `${d.getDate()}/${d.getMonth() + 1}`
  }

  const maxPlotsInWeek = Math.max(...data.weeklyVelocity.map(w => w.plotsAdded), 1)

  return (
    <div className="bg-white rounded-xl border border-[#e0e9f2] shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#e0e9f2] bg-[#f6faff]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#0f5238]/10 flex items-center justify-center">
            <MaterialIcon name="bar_chart_4_bars" size={18} className="text-[#0f5238]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#141d23]">Tiến độ Số hóa Vùng Nguyên liệu</h3>
            <p className="text-[10px] text-[#707973]">Cập nhật thời gian thực · Chỉ Admin</p>
          </div>
        </div>
        <button
          onClick={() => void navigate('/plots')}
          className="text-xs text-[#0f5238] font-medium hover:underline flex items-center gap-1"
        >
          Quản lý lô chè
          <MaterialIcon name="arrow_forward" size={13} className="text-[#0f5238]" />
        </button>
      </div>

      <div className="p-5 space-y-5">
        {/* KPI Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              label: 'Đã bản đồ GPS',
              value: `${data.digitalizedPlots}/${data.totalPlots} lô`,
              pct: data.pctDigitalized,
              color: '#0f5238',
              iconClass: 'text-[#0f5238]',
              icon: 'map',
            },
            {
              label: 'Diện tích số hóa',
              value: `${data.digitalizedAreaHa.toFixed(1)}/${data.totalAreaHa.toFixed(1)} ha`,
              pct: data.pctAreaDigitalized,
              color: '#00677d',
              iconClass: 'text-[#00677d]',
              icon: 'straighten',
            },
            {
              label: 'Hồ sơ đầy đủ',
              value: `${data.completePlots}/${data.totalPlots} lô`,
              pct: data.pctComplete,
              color: '#5f4200',
              iconClass: 'text-[#5f4200]',
              icon: 'task_alt',
            },
            {
              label: 'Cần hoàn thiện',
              value: `${data.incompletePlots.length} lô`,
              pct: data.incompletePlots.length > 0 ? 100 - data.pctComplete : 0,
              color: data.incompletePlots.length > 0 ? '#ba1a1a' : '#0f5238',
              iconClass: data.incompletePlots.length > 0 ? 'text-[#ba1a1a]' : 'text-[#0f5238]',
              icon: 'warning',
            },
          ].map(kpi => (
            <div key={kpi.label} className="bg-[#f6faff] rounded-xl p-3 border border-[#e0e9f2]">
              <div className="flex items-center gap-1.5 mb-2">
                <MaterialIcon name={kpi.icon} size={14} className={kpi.iconClass} />
                <span className="text-[10px] text-[#707973] font-medium">{kpi.label}</span>
              </div>
              <p className="text-sm font-bold text-[#141d23] mb-1.5">{kpi.value}</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-[#e0e9f2] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${Math.min(kpi.pct, 100)}%`, backgroundColor: kpi.color }}
                  />
                </div>
                <span className="text-[10px] font-bold" style={{ color: kpi.color }}>
                  {kpi.pct.toFixed(0)}%
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Progress by Nong truong */}
        {data.byOrg.length > 0 && (
          <div>
            <p className="text-xs font-bold text-[#707973] uppercase tracking-wide mb-3">
              Tiến độ theo Nông trường
            </p>
            <div className="space-y-3">
              {data.byOrg.map(org => (
                <div key={org.orgId}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <MaterialIcon name="eco" size={13} className="text-[#0f5238]" />
                      <span className="text-xs font-medium text-[#141d23] truncate max-w-[180px]">
                        {org.orgName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[10px] text-[#707973]">
                        {org.digitalizedPlots}/{org.totalPlots} lô · {org.digitalizedAreaHa.toFixed(1)}ha
                      </span>
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                        style={{
                          background: org.pctDigitalized >= 80 ? '#b1f0ce' : org.pctDigitalized >= 50 ? '#ffdea9' : '#ffdad6',
                          color: org.pctDigitalized >= 80 ? '#0f5238' : org.pctDigitalized >= 50 ? '#5f4200' : '#ba1a1a',
                        }}
                      >
                        {org.pctDigitalized.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 bg-[#e0e9f2] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${org.pctDigitalized}%`,
                        background: org.pctDigitalized >= 80 ? '#0f5238' : org.pctDigitalized >= 50 ? '#ffba27' : '#ba1a1a',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Velocity chart + Incomplete — 2 col */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Toc do so hoa */}
          <div>
            <p className="text-xs font-bold text-[#707973] uppercase tracking-wide mb-3">
              Tốc độ số hóa (8 tuần)
            </p>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={data.weeklyVelocity} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                <XAxis
                  dataKey="weekStart"
                  tickFormatter={formatWeek}
                  tick={{ fontSize: 9, fill: '#707973' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 9, fill: '#707973' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(val: any) => [`${String(val ?? '')} lô`, 'Số hóa']}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  labelFormatter={(label: any) => `Tuần ${formatWeek(String(label ?? ''))}`}
                  contentStyle={{ fontSize: '11px', borderRadius: '8px', border: '1px solid #e0e9f2' }}
                />
                <Bar dataKey="plotsAdded" radius={[3, 3, 0, 0]}>
                  {data.weeklyVelocity.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.plotsAdded === maxPlotsInWeek ? '#0f5238' : '#b1f0ce'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Lo can hoan thien */}
          <div>
            <p className="text-xs font-bold text-[#707973] uppercase tracking-wide mb-3">
              Lô cần hoàn thiện hồ sơ
            </p>
            {data.incompletePlots.length === 0 ? (
              <div className="flex items-center gap-2 text-[#0f5238] bg-[#b1f0ce]/20 rounded-lg px-3 py-2">
                <MaterialIcon name="check_circle" size={16} className="text-[#0f5238]" />
                <span className="text-xs font-medium">Tất cả lô đã đầy đủ thông tin</span>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[120px] overflow-y-auto">
                {data.incompletePlots.map(plot => (
                  <div
                    key={plot.id}
                    onClick={() => void navigate(`/plots/${plot.id}`)}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#f6faff] border border-[#e0e9f2] hover:border-[#0f5238] cursor-pointer transition-colors group"
                  >
                    <div>
                      <span className="text-xs font-bold text-[#141d23] group-hover:text-[#0f5238]">
                        {plot.code}
                      </span>
                      <span className="text-[10px] text-[#707973] ml-2">{plot.orgName}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {plot.missingBoundary && (
                        <span className="text-[9px] bg-[#ffdad6] text-[#ba1a1a] px-1.5 py-0.5 rounded-full font-bold">
                          GPS
                        </span>
                      )}
                      {plot.missingVariety && (
                        <span className="text-[9px] bg-[#ffdea9] text-[#5f4200] px-1.5 py-0.5 rounded-full font-bold">
                          Giống
                        </span>
                      )}
                      {plot.missingArea && (
                        <span className="text-[9px] bg-[#ffdea9] text-[#5f4200] px-1.5 py-0.5 rounded-full font-bold">
                          Ha
                        </span>
                      )}
                      <MaterialIcon name="chevron_right" size={14} className="text-[#bfc9c1] group-hover:text-[#0f5238]" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
