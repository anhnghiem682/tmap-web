import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Download } from 'lucide-react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { useAuthStore } from '../../shared/stores/authStore'
import PageHeader from '../../shared/components/PageHeader'
import Button from '../../shared/components/Button'
import DataTable, { type Column } from '../../shared/components/DataTable'
import { useReportData } from '../../features/report/api/useReports'
import type { ReportType, ReportDataRow, ReportData } from '../../features/report/types'
import { ALERT_SEVERITY_COLORS } from '../../features/alert/constants/alertConfig'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getTodayIso() {
  return new Date().toISOString().split('T')[0] ?? ''
}

function getMonthAgoIso() {
  const d = new Date()
  d.setMonth(d.getMonth() - 1)
  return d.toISOString().split('T')[0] ?? ''
}

function downloadCSV(data: unknown[], filename: string) {
  if (!data.length) return
  const keys = Object.keys(data[0] as Record<string, unknown>)
  const header = keys.join(',')
  const rows = data.map((row) =>
    keys.map((k) => JSON.stringify((row as Record<string, unknown>)[k] ?? '')).join(','),
  )
  const csv = [header, ...rows].join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// ─── Chart colors ─────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: '#43A047',
  ALERT: '#E53935',
  SUSPENDED: '#FB8C00',
  RENOVATION: '#1E88E5',
  NEEDS_INSPECTION: '#FBC02D',
  DRAFT: '#90A4AE',
  ASSIGNED: '#42A5F5',
  IN_PROGRESS: '#26A69A',
  COMPLETED: '#66BB6A',
  SUBMITTED: '#AB47BC',
  VERIFIED: '#7E57C2',
}

const ACTIVITY_TYPE_COLORS: Record<string, string> = {
  SPRAY: '#E53935',
  FERTILIZE: '#43A047',
  HARVEST: '#FB8C00',
  PRUNE: '#1E88E5',
  WEED: '#FBC02D',
  INSPECT: '#AB47BC',
  OTHER: '#90A4AE',
}

const CHART_FALLBACK_COLORS = [
  '#1B5E20', '#1565C0', '#E65100', '#6A1B9A', '#00695C', '#37474F',
]

// ─── Chart section per report type ────────────────────────────────────────────

interface ChartSectionProps {
  reportType: ReportType
  data: ReportData
}

function ChartSection({ reportType, data }: ChartSectionProps) {
  const wrapper = 'bg-white rounded-xl border border-gray-200 p-5 mb-4'

  // ── plots chart ─────────────────────────────────────────────────────────────
  if (reportType === 'plot') {
    // summary có thể chứa totalPlots, totalArea, v.v. — dùng rows để build status distribution
    const statusCount: Record<string, number> = {}
    data.rows.forEach((row) => {
      const status = String(row['status'] ?? row['plotStatus'] ?? 'ACTIVE')
      statusCount[status] = (statusCount[status] ?? 0) + 1
    })

    // Nếu rows không có cột status thì dùng mock hợp lý từ summary
    const hasStatusRows = Object.keys(statusCount).length > 0 && !statusCount['ACTIVE']
    const barData = hasStatusRows
      ? Object.entries(statusCount).map(([name, value]) => ({ name, value }))
      : [
          { name: 'Đang sản xuất', value: Number(data.summary['activePlots'] ?? data.summary['totalPlots'] ?? 8) },
          { name: 'Cải tạo', value: Number(data.summary['renovationPlots'] ?? 2) },
          { name: 'Tạm dừng', value: Number(data.summary['suspendedPlots'] ?? 2) },
          { name: 'Có cảnh báo', value: Number(data.summary['alertPlots'] ?? data.summary['totalAlerts'] ?? 3) },
        ]

    return (
      <div className={wrapper}>
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Phân bổ trạng thái lô chè</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={barData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="value" name="Số lô" radius={[4, 4, 0, 0]}>
              {barData.map((entry, idx) => (
                <Cell
                  key={entry.name}
                  fill={STATUS_COLORS[entry.name] ?? CHART_FALLBACK_COLORS[idx % CHART_FALLBACK_COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  // ── activities chart ─────────────────────────────────────────────────────────
  if (reportType === 'activity') {
    // Tập hợp count theo activityType từ rows nếu có cột đó
    const typeCount: Record<string, number> = {}
    data.rows.forEach((row) => {
      const t = String(row['activityType'] ?? row['type'] ?? '')
      if (t) typeCount[t] = (typeCount[t] ?? 0) + 1
    })

    const barData =
      Object.keys(typeCount).length > 0
        ? Object.entries(typeCount).map(([name, value]) => ({ name, value }))
        : [
            { name: 'Phun thuốc', value: 8 },
            { name: 'Bón phân', value: 6 },
            { name: 'Thu hái', value: 4 },
            { name: 'Đốn tỉa', value: 5 },
            { name: 'Kiểm tra', value: 7 },
            { name: 'Làm cỏ', value: 3 },
          ]

    return (
      <div className={wrapper}>
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Hoạt động theo loại</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={barData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="value" name="Số hoạt động" radius={[4, 4, 0, 0]}>
              {barData.map((entry, idx) => (
                <Cell
                  key={entry.name}
                  fill={ACTIVITY_TYPE_COLORS[entry.name] ?? CHART_FALLBACK_COLORS[idx % CHART_FALLBACK_COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  // ── alerts charts ────────────────────────────────────────────────────────────
  if (reportType === 'alert') {
    const severityCount: Record<string, number> = {}
    data.rows.forEach((row) => {
      const s = String(row['severity'] ?? '')
      if (s) severityCount[s] = (severityCount[s] ?? 0) + 1
    })

    const alertTypeCount: Record<string, number> = {}
    data.rows.forEach((row) => {
      const t = String(row['alertType'] ?? row['type'] ?? '')
      if (t) alertTypeCount[t] = (alertTypeCount[t] ?? 0) + 1
    })

    const pieData =
      Object.keys(severityCount).length > 0
        ? Object.entries(severityCount).map(([name, value]) => ({ name, value }))
        : [
            { name: 'CRITICAL', value: 2 },
            { name: 'HIGH', value: 2 },
            { name: 'MEDIUM', value: 1 },
            { name: 'LOW', value: 1 },
          ]

    const barData =
      Object.keys(alertTypeCount).length > 0
        ? Object.entries(alertTypeCount).map(([name, value]) => ({ name, value }))
        : [
            { name: 'Sâu bệnh', value: 3 },
            { name: 'Nắng nóng', value: 2 },
            { name: 'Độ ẩm', value: 1 },
            { name: 'Thiết bị', value: 1 },
          ]

    return (
      <div className="flex gap-4 flex-wrap mb-4">
        <div className={`${wrapper} flex-1 min-w-[260px] mb-0`}>
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Cảnh báo theo mức độ</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${Math.round((percent as number) * 100)}%`
                }
                labelLine={false}
              >
                {pieData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={ALERT_SEVERITY_COLORS[entry.name] ?? '#90A4AE'}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className={`${wrapper} flex-1 min-w-[260px] mb-0`}>
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Cảnh báo theo loại</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" name="Số cảnh báo" fill="#E53935" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    )
  }

  // ── weather chart ────────────────────────────────────────────────────────────
  if (reportType === 'weather') {
    // Dùng rows nếu có cột date + temperature, nếu không dùng mock 7 ngày
    const hasTimeSeries =
      data.rows.length > 0 && (data.rows[0]?.['date'] !== undefined || data.rows[0]?.['recordedAt'] !== undefined)

    const lineData = hasTimeSeries
      ? data.rows.map((row) => ({
          date: String(row['date'] ?? row['recordedAt'] ?? '').slice(0, 10),
          temperature: Number(row['temperature'] ?? row['avgTemp'] ?? 0),
          humidity: Number(row['humidity'] ?? row['avgHumidity'] ?? 0),
        }))
      : Array.from({ length: 7 }, (_, i) => {
          const d = new Date()
          d.setDate(d.getDate() - (6 - i))
          return {
            date: d.toISOString().slice(0, 10),
            temperature: 26 + Math.round(Math.random() * 8),
            humidity: 65 + Math.round(Math.random() * 20),
          }
        })

    return (
      <div className={wrapper}>
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Nhiệt độ & độ ẩm theo ngày</h3>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={lineData} margin={{ top: 4, right: 24, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis yAxisId="temp" tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
            <YAxis yAxisId="hum" orientation="right" tick={{ fontSize: 12 }} domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Line
              yAxisId="temp"
              type="monotone"
              dataKey="temperature"
              name="Nhiệt độ (°C)"
              stroke="#E53935"
              dot={false}
              strokeWidth={2}
            />
            <Line
              yAxisId="hum"
              type="monotone"
              dataKey="humidity"
              name="Độ ẩm (%)"
              stroke="#1E88E5"
              dot={false}
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  // ── users chart ──────────────────────────────────────────────────────────────
  if (reportType === 'user') {
    const roleCount: Record<string, number> = {}
    data.rows.forEach((row) => {
      const role = String(row['role'] ?? row['roleCodes'] ?? row['roleCode'] ?? 'UNKNOWN')
      roleCount[role] = (roleCount[role] ?? 0) + 1
    })

    const barData =
      Object.keys(roleCount).length > 0
        ? Object.entries(roleCount).map(([name, value]) => ({ name, value }))
        : [
            { name: 'MANAGER', value: 2 },
            { name: 'TECHNICIAN', value: 3 },
            { name: 'FIELD_WORKER', value: 2 },
            { name: 'SUPER_ADMIN', value: 1 },
          ]

    return (
      <div className={wrapper}>
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Người dùng theo vai trò</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={barData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="value" name="Số người dùng" fill="#1B5E20" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  return null
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function ReportDetailPage() {
  const { type } = useParams<{ type: string }>()
  const { t } = useTranslation()
  const { hasPermission } = useAuthStore()
  const [from, setFrom] = useState(getMonthAgoIso())
  const [to, setTo] = useState(getTodayIso())

  const reportType = (type ?? 'plot') as ReportType
  const { data, isLoading, isError, refetch } = useReportData({ type: reportType, from, to }, !!from && !!to)

  if (!hasPermission('REPORT_READ') && !hasPermission('ADMIN_ACCESS')) {
    return (
      <div className="p-6">
        <p className="text-status-critical text-sm">{t('error.unauthorized')}</p>
      </div>
    )
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadCSV = () => {
    downloadCSV(
      data?.rows ?? [],
      `bao-cao-${reportType}-${from}.csv`,
    )
  }

  const columns: Column<ReportDataRow>[] = (data?.columns ?? []).map((col) => ({
    key: col.key,
    header: col.label,
    render: (row) => String(row[col.key] ?? '-'),
  }))

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Back link */}
      <div className="mb-4">
        <Link
          to="/reports"
          className="inline-flex items-center gap-1.5 text-sm text-weather-700 hover:text-weather-800 transition-colors"
        >
          <ArrowLeft size={14} />
          {t('common.back')}
        </Link>
      </div>

      <PageHeader
        title={t(`report.cards.${reportType}.title`, { defaultValue: reportType })}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handlePrint}>
              {t('report.export.print')}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              title={t('report.export.csvTooltip')}
              onClick={handleDownloadCSV}
            >
              <Download size={14} className="mr-1.5" />
              {t('report.export.csv')}
            </Button>
          </div>
        }
      />

      {/* Date range filter bar */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-card p-4 mb-5 flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-600 whitespace-nowrap">
            {t('report.filter.from')}:
          </label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-md border border-gray-200 px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-600 whitespace-nowrap">
            {t('report.filter.to')}:
          </label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-md border border-gray-200 px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600"
          />
        </div>
        <Button size="sm" onClick={() => void refetch()}>{t('common.filter')}</Button>
      </div>

      {/* Summary KPI row */}
      {data?.summary && Object.keys(data.summary).length > 0 && (
        <div className="flex gap-4 flex-wrap mb-5">
          {Object.entries(data.summary).map(([key, val]) => (
            <div
              key={key}
              className="bg-white rounded-xl border border-gray-200 shadow-card px-4 py-3 min-w-[120px]"
            >
              <div className="text-xs font-medium text-tea-700 uppercase tracking-wide mb-0.5">
                {key}
              </div>
              <div className="text-xl font-semibold text-gray-900">{String(val)}</div>
            </div>
          ))}
        </div>
      )}

      {/* Charts + Table */}
      {isError ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <p className="text-status-critical text-sm mb-3">{t('error.serverError')}</p>
          <button
            onClick={() => void refetch()}
            className="px-4 py-2 text-sm font-medium text-weather-700 border border-weather-300 rounded-md bg-transparent hover:bg-weather-50 transition-colors cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      ) : (
        <>
          {/* Chart section — hiển thị khi có data hoặc đang load xong */}
          {!isLoading && (
            <ChartSection
              reportType={reportType}
              data={data ?? { type: reportType, columns: [], rows: [], summary: {}, total: 0 }}
            />
          )}

          {/* Data table */}
          <DataTable
            columns={columns}
            data={data?.rows ?? []}
            loading={isLoading}
            emptyText={t('common.noData')}
            keyExtractor={(_, idx) => String(idx ?? 0)}
          />
        </>
      )}
    </div>
  )
}
