/**
 * AlertActiveFilters — hiển thị hàng pill cho các filter đang áp.
 * Mỗi pill có nút ✕ gỡ filter. Nút "Xóa tất cả" khi có ≥1 filter.
 */

import { X } from 'lucide-react'
import { ALERT_SEVERITY_LABELS, ALERT_STATUS_LABELS, ALERT_TYPE_LABELS } from '../constants/alertConfig'
import type { AlertSeverity, AlertType } from '../types'

type SeverityFilter = AlertSeverity | 'ALL'
type StatusFilter = 'ALL' | 'OPEN' | 'RESOLVED' | 'CLOSED'
type TypeTab = AlertType | 'ALL'

interface AlertActiveFiltersProps {
  severity: SeverityFilter
  status: StatusFilter
  typeTab: TypeTab
  onRemoveSeverity: () => void
  onRemoveStatus: () => void
  onRemoveType: () => void
  onClearAll: () => void
}

interface FilterPill {
  id: string
  label: string
  onRemove: () => void
}

const STATUS_LABELS: Record<StatusFilter, string> = {
  ALL: '',
  OPEN: 'Đang mở',
  RESOLVED: ALERT_STATUS_LABELS['RESOLVED'],
  CLOSED: ALERT_STATUS_LABELS['CLOSED'],
}

export default function AlertActiveFilters({
  severity,
  status,
  typeTab,
  onRemoveSeverity,
  onRemoveStatus,
  onRemoveType,
  onClearAll,
}: AlertActiveFiltersProps) {
  const pills: FilterPill[] = []

  if (severity !== 'ALL') {
    pills.push({
      id: 'severity',
      label: `Mức độ: ${ALERT_SEVERITY_LABELS[severity as AlertSeverity]}`,
      onRemove: onRemoveSeverity,
    })
  }

  if (status !== 'ALL') {
    pills.push({
      id: 'status',
      label: `Trạng thái: ${STATUS_LABELS[status]}`,
      onRemove: onRemoveStatus,
    })
  }

  if (typeTab !== 'ALL') {
    pills.push({
      id: 'type',
      label: `Loại: ${ALERT_TYPE_LABELS[typeTab as AlertType]}`,
      onRemove: onRemoveType,
    })
  }

  if (pills.length === 0) return null

  return (
    <div className="flex items-center gap-2 flex-wrap mb-3" aria-label="Bộ lọc đang áp dụng">
      <span className="text-xs text-gray-500 font-medium">Đang lọc:</span>
      {pills.map((pill) => (
        <span
          key={pill.id}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-tea-50 border border-tea-200 text-tea-800 text-xs font-medium"
        >
          {pill.label}
          <button
            type="button"
            onClick={pill.onRemove}
            aria-label={`Gỡ bộ lọc ${pill.label}`}
            className="flex items-center justify-center w-3.5 h-3.5 rounded-full text-tea-600 hover:text-tea-800 hover:bg-tea-100 transition-colors ml-0.5"
          >
            <X size={10} />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="text-xs text-gray-500 hover:text-gray-700 underline underline-offset-2 transition-colors"
      >
        Xóa tất cả
      </button>
    </div>
  )
}
