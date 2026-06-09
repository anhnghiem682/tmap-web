import { useState, useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { usePermission } from '../../shared/hooks/usePermission'
import { useAlerts } from '../../features/alert/api/useAlerts'
import { useAlertSummary } from '../../features/alert/api/useAlertSummary'
import { useAssignAlert } from '../../features/alert/api/useAssignAlert'
import { useResolveAlert } from '../../features/alert/api/useResolveAlert'
import AlertDetailDrawer from '../../features/alert/components/AlertDetailDrawer'
import CreateAlertModal from '../../features/alert/components/CreateAlertModal'
import { AlertMiniMap } from '../../features/alert/components/AlertMiniMap'
import { AlertSeverityBadge } from '../../features/alert'
import { AlertStatusBadge } from '../../features/alert'
import { AlertTypeBadge } from '../../features/alert'
import Button from '../../shared/components/Button'
import Modal from '../../shared/components/Modal'
import FormField from '../../shared/components/FormField'
import { inputStyle } from '../../shared/components/inputStyle'
import { MaterialIcon } from '../../shared/components/MaterialIcon'
import {
  ALERT_STATUS_LABELS,
  OPEN_STATUSES,
} from '../../features/alert/constants/alertConfig'
import type {
  AlertSeverity,
  AlertType,
  AlertListParams,
  AlertSummary,
} from '../../features/alert/types'

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

type SeverityFilter = AlertSeverity | 'ALL'
type StatusFilter = 'ALL' | 'OPEN' | 'RESOLVED' | 'CLOSED'
type TypeTab = AlertType | 'ALL'
type SortOption = 'createdAt_desc' | 'createdAt_asc' | 'severity_desc'

const PAGE_SIZE = 20

// Severity weight for client-side sort
const SEVERITY_WEIGHT: Record<string, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
}

// Type → tab mapping for the tab bar
const TYPE_TABS: { id: TypeTab; label: string }[] = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'WEATHER_RAIN', label: 'Thời tiết mưa' },
  { id: 'WEATHER_HEAT', label: 'Nắng nóng' },
  { id: 'WEATHER_HUMIDITY', label: 'Độ ẩm' },
  { id: 'PEST', label: 'Sâu bệnh' },
  { id: 'FIELD_ANOMALY', label: 'Hiện trường' },
  { id: 'DEVICE_OFFLINE', label: 'Thiết bị' },
]

const VALID_SEVERITIES: SeverityFilter[] = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW']
const VALID_STATUSES: StatusFilter[] = ['ALL', 'OPEN', 'RESOLVED', 'CLOSED']
const VALID_TYPES: TypeTab[] = [
  'ALL',
  'WEATHER_RAIN',
  'WEATHER_HEAT',
  'WEATHER_HUMIDITY',
  'PEST',
  'FIELD_ANOMALY',
  'DEVICE_OFFLINE',
]

function parseSeverity(raw: string | null): SeverityFilter {
  return VALID_SEVERITIES.includes(raw as SeverityFilter) ? (raw as SeverityFilter) : 'ALL'
}

function parseStatus(raw: string | null): StatusFilter {
  return VALID_STATUSES.includes(raw as StatusFilter) ? (raw as StatusFilter) : 'ALL'
}

function parseType(raw: string | null): TypeTab {
  return VALID_TYPES.includes(raw as TypeTab) ? (raw as TypeTab) : 'ALL'
}

// ─────────────────────────────────────────────
// Sorting helper
// ─────────────────────────────────────────────

function sortAlerts(alerts: AlertSummary[], sortBy: SortOption): AlertSummary[] {
  const copy = [...alerts]
  switch (sortBy) {
    case 'createdAt_asc':
      return copy.sort(
        (a, b) => new Date(a.detectedAt).getTime() - new Date(b.detectedAt).getTime(),
      )
    case 'severity_desc':
      return copy.sort(
        (a, b) =>
          (SEVERITY_WEIGHT[b.severity] ?? 0) - (SEVERITY_WEIGHT[a.severity] ?? 0),
      )
    case 'createdAt_desc':
    default:
      return copy.sort(
        (a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime(),
      )
  }
}

// ─────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────

export default function AlertPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  // Derive filter state from URL params
  const typeTab = parseType(searchParams.get('tab'))
  const severityFilter = parseSeverity(searchParams.get('severity'))
  const statusFilter = parseStatus(searchParams.get('status'))
  const page = Math.max(0, parseInt(searchParams.get('page') ?? '0', 10) || 0)
  const selectedAlertId = searchParams.get('alertId')
    ? parseInt(searchParams.get('alertId')!, 10)
    : null

  // Helper to update individual URL params (resets page on filter change)
  const setParam = useCallback(
    (key: string, value: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (value === null) {
            next.delete(key)
          } else {
            next.set(key, value)
          }
          if (key !== 'page' && key !== 'alertId') {
            next.delete('page')
          }
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const handleTypeTab = (id: TypeTab) => setParam('tab', id === 'ALL' ? null : id)
  const handleSeverity = (v: SeverityFilter) => setParam('severity', v === 'ALL' ? null : v)
  const handleStatus = (v: StatusFilter) => setParam('status', v === 'ALL' ? null : v)
  const handleSelectAlert = (id: number | null) =>
    setParam('alertId', id === null ? null : String(id))

  const handleClearAllFilters = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('severity')
        next.delete('status')
        next.delete('tab')
        next.delete('page')
        return next
      },
      { replace: true },
    )
    setDateFrom('')
    setDateTo('')
  }, [setSearchParams])

  // Local state for modals + sort (ephemeral, not URL-worthy)
  const [assignTargetId, setAssignTargetId] = useState<number | null>(null)
  const [resolveTargetId, setResolveTargetId] = useState<number | null>(null)
  const [assigneeValue, setAssigneeValue] = useState('')
  const [rootCauseValue, setRootCauseValue] = useState('')
  const [zoneFilter, setZoneFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy] = useState<SortOption>('createdAt_desc')

  const canWrite = usePermission('ALERT_RESOLVE')

  // Build query params
  const queryParams: AlertListParams = {
    page,
    size: PAGE_SIZE,
    ...(severityFilter !== 'ALL' ? { severity: severityFilter } : {}),
    ...(typeTab !== 'ALL' ? { alertType: typeTab } : {}),
    ...(dateFrom ? { dateFrom } : {}),
    ...(dateTo ? { dateTo } : {}),
  }

  if (statusFilter === 'RESOLVED') {
    queryParams.status = 'RESOLVED'
  } else if (statusFilter === 'CLOSED') {
    queryParams.status = 'CLOSED'
  }

  const { data: alertsPage, isLoading } = useAlerts(queryParams)
  const { data: summary } = useAlertSummary()

  const assignMutation = useAssignAlert()
  const resolveMutation = useResolveAlert()

  // Client-side filter for OPEN status group, then sort
  const sortedAlerts: AlertSummary[] = useMemo(() => {
    const base = (alertsPage?.content ?? []).filter((a) => {
      if (statusFilter === 'OPEN') return OPEN_STATUSES.includes(a.status)
      return true
    })
    return sortAlerts(base, sortBy)
  }, [alertsPage, statusFilter, sortBy])

  const handleAssignConfirm = () => {
    if (assignTargetId === null) return
    const n = parseInt(assigneeValue, 10)
    if (!isNaN(n) && n > 0) {
      assignMutation.mutate(
        { alertId: assignTargetId, request: { assignedTo: n } },
        {
          onSuccess: () => {
            setAssignTargetId(null)
            setAssigneeValue('')
          },
        },
      )
    }
  }

  const handleResolveConfirm = () => {
    if (resolveTargetId === null) return
    resolveMutation.mutate(
      { alertId: resolveTargetId, request: { rootCause: rootCauseValue } },
      {
        onSuccess: () => {
          setResolveTargetId(null)
          setRootCauseValue('')
        },
      },
    )
  }


  return (
    <div className="min-h-full bg-[#f6faff]">
      {/* Header */}
      <div className="bg-white border-b border-[#e0e9f2] px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#141d23]">Quản lý cảnh báo</h1>
            <p className="text-sm text-[#707973] mt-0.5">Vinatea Operations Center</p>
          </div>
          <CreateAlertModal canWrite={canWrite} />
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* KPI 5 cards */}
        <div className="grid grid-cols-5 gap-4">
          {[
            { label: 'Nguy hiểm', value: summary?.critical ?? 0, icon: 'crisis_alert', bg: 'bg-[#ffdad6]', color: 'text-[#ba1a1a]', pulse: (summary?.critical ?? 0) > 0 },
            { label: 'Cần theo dõi', value: summary?.high ?? 0, icon: 'visibility', bg: 'bg-[#ffdea9]/40', color: 'text-[#5f4200]', pulse: false },
            { label: 'Cảnh báo nhẹ', value: summary?.medium ?? 0, icon: 'notifications', bg: 'bg-[#b3ebff]/40', color: 'text-[#00677d]', pulse: false },
            { label: 'Thời tiết cực đoan', value: summary?.low ?? 0, icon: 'thunderstorm', bg: 'bg-[#e0e9f2]', color: 'text-[#404943]', pulse: false },
            { label: 'Lỗi thiết bị', value: 0, icon: 'sensors_off', bg: 'bg-[#e0e9f2]', color: 'text-[#707973]', pulse: false },
          ].map(({ label, value, icon, bg, color, pulse }) => (
            <div key={label} className="bg-white rounded-xl border border-[#e0e9f2] p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-[#707973]">{label}</p>
                <div className={`p-1.5 rounded-lg ${bg}`}>
                  <MaterialIcon name={icon} size={18} className={color} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-2xl font-bold ${color}`}>{value}</span>
                {pulse && <span className="w-2 h-2 rounded-full bg-[#ba1a1a] animate-pulse" />}
              </div>
            </div>
          ))}
        </div>

        {/* 2-col layout: Left (filter + table) + Right (mini map) */}
        <div className="flex gap-6 h-full">
          {/* Left: filter + alert list */}
          <div className="flex-1 min-w-0 space-y-4">
            {/* Filter bar */}
            <div className="bg-white rounded-xl border border-[#e0e9f2] p-4 shadow-sm">
              <div className="grid grid-cols-7 gap-3 items-end">
                <div>
                  <label className="block text-xs font-semibold text-[#707973] mb-1">Mức độ</label>
                  <select
                    value={severityFilter}
                    onChange={(e) => handleSeverity(e.target.value as SeverityFilter)}
                    className="w-full border border-[#bfc9c1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
                  >
                    <option value="ALL">Tất cả</option>
                    <option value="CRITICAL">Nguy hiểm</option>
                    <option value="HIGH">Cao</option>
                    <option value="MEDIUM">Trung bình</option>
                    <option value="LOW">Thấp</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#707973] mb-1">Loại cảnh báo</label>
                  <select
                    value={typeTab}
                    onChange={(e) => handleTypeTab(e.target.value as TypeTab)}
                    className="w-full border border-[#bfc9c1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
                  >
                    {TYPE_TABS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#707973] mb-1">Vùng canh tác</label>
                  <select
                    value={zoneFilter}
                    onChange={(e) => setZoneFilter(e.target.value)}
                    className="w-full border border-[#bfc9c1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
                  >
                    <option value="">Tất cả vùng</option>
                    <option value="tan-cuong">Tân Cương</option>
                    <option value="bac-thai">Bắc Thái</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#707973] mb-1">Trạng thái</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => handleStatus(e.target.value as StatusFilter)}
                    className="w-full border border-[#bfc9c1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
                  >
                    <option value="ALL">Tất cả</option>
                    <option value="OPEN">Đang mở</option>
                    <option value="RESOLVED">{ALERT_STATUS_LABELS['RESOLVED']}</option>
                    <option value="CLOSED">{ALERT_STATUS_LABELS['CLOSED']}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#707973] mb-1">Từ ngày</label>
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={e => setDateFrom(e.target.value)}
                    className="w-full border border-[#bfc9c1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#707973] mb-1">Đến ngày</label>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={e => setDateTo(e.target.value)}
                    className="w-full border border-[#bfc9c1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleClearAllFilters}
                    className="flex-1 px-3 py-2 text-sm border border-[#bfc9c1] text-[#707973] rounded-lg hover:bg-[#f6faff] transition-colors"
                  >
                    Đặt lại
                  </button>
                  <button className="flex-1 px-3 py-2 text-sm font-semibold bg-[#0f5238] text-white rounded-lg hover:bg-[#2d6a4f] transition-colors">
                    Lọc
                  </button>
                </div>
              </div>
            </div>

            {/* Alert table */}
            <div className="bg-white rounded-xl border border-[#e0e9f2] shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#e0e9f2]">
                <span className="text-sm font-semibold text-[#141d23]">Danh sách chi tiết</span>
                <button className="flex items-center gap-1.5 text-sm text-[#0f5238] hover:underline font-medium">
                  <MaterialIcon name="file_download" size={16} />
                  Xuất báo cáo
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#f6faff] border-b border-[#e0e9f2]">
                    <tr>
                      {['Thời gian', 'Lô chè', 'Vùng', 'Loại', 'Nội dung', 'Mức độ', 'Trạng thái', 'Hành động'].map(col => (
                        <th key={col} className="px-4 py-3 text-xs font-semibold text-[#707973] uppercase tracking-wide whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f4f8]">
                    {isLoading ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-8 text-center text-sm text-[#707973]">Đang tải...</td>
                      </tr>
                    ) : sortedAlerts.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-8 text-center text-sm text-[#707973]">Không có cảnh báo nào</td>
                      </tr>
                    ) : (
                      sortedAlerts.map(alert => (
                        <tr
                          key={alert.id}
                          className="hover:bg-[#f6faff] transition-colors cursor-pointer"
                          onClick={() => handleSelectAlert(alert.id)}
                        >
                          <td className="px-4 py-3 text-xs text-[#707973] whitespace-nowrap">
                            {alert.detectedAt ? new Date(alert.detectedAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'}
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-[#141d23] whitespace-nowrap">
                            {alert.plotCode ?? '—'}
                          </td>
                          <td className="px-4 py-3 text-sm text-[#404943]">—</td>
                          <td className="px-4 py-3">
                            <AlertTypeBadge alertType={alert.alertType} />
                          </td>
                          <td className="px-4 py-3 text-sm text-[#141d23] max-w-[200px] truncate" title={alert.title}>
                            {alert.title}
                          </td>
                          <td className="px-4 py-3">
                            <AlertSeverityBadge severity={alert.severity} />
                          </td>
                          <td className="px-4 py-3">
                            <AlertStatusBadge status={alert.status} />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={(e) => { e.stopPropagation(); handleSelectAlert(alert.id) }}
                              className="text-[#0f5238] font-semibold text-xs hover:underline"
                            >
                              Xem chi tiết
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right: mini map — visible on xl+ */}
          <div className="w-[380px] flex-shrink-0 xl:block hidden">
            <div className="sticky top-6">
              <AlertMiniMap alerts={sortedAlerts} />
            </div>
          </div>
        </div>
      </div>

      {/* Detail drawer — alertId in URL */}
      <AlertDetailDrawer
        alertId={selectedAlertId}
        onClose={() => handleSelectAlert(null)}
      />

      {/* Assign modal */}
      <Modal
        open={assignTargetId !== null}
        title="Giao kiểm tra"
        onClose={() => { setAssignTargetId(null); setAssigneeValue('') }}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => { setAssignTargetId(null); setAssigneeValue('') }}>
              Hủy
            </Button>
            <Button
              loading={assignMutation.isPending}
              disabled={!assigneeValue}
              onClick={handleAssignConfirm}
            >
              Xác nhận
            </Button>
          </>
        }
      >
        <FormField label="ID người xử lý" required>
          <input
            type="number"
            style={inputStyle}
            value={assigneeValue}
            onChange={(e) => setAssigneeValue(e.target.value)}
            placeholder="Nhập user ID"
          />
        </FormField>
      </Modal>

      {/* Resolve modal */}
      <Modal
        open={resolveTargetId !== null}
        title="Đánh dấu đã xử lý"
        onClose={() => { setResolveTargetId(null); setRootCauseValue('') }}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => { setResolveTargetId(null); setRootCauseValue('') }}>
              Hủy
            </Button>
            <Button
              loading={resolveMutation.isPending}
              disabled={!rootCauseValue.trim()}
              onClick={handleResolveConfirm}
            >
              Xác nhận
            </Button>
          </>
        }
      >
        <FormField label="Nguyên nhân / Kết quả xử lý" required>
          <textarea
            style={{ ...inputStyle, minHeight: 96, resize: 'vertical' }}
            value={rootCauseValue}
            onChange={(e) => setRootCauseValue(e.target.value)}
            placeholder="Mô tả nguyên nhân và cách xử lý..."
            rows={4}
          />
        </FormField>
      </Modal>
    </div>
  )
}
