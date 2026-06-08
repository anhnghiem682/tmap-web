import type { AlertSummary } from '../types'
import { OPEN_STATUSES } from '../constants/alertConfig'
import AlertSeverityBadge from './AlertSeverityBadge'
import AlertStatusBadge from './AlertStatusBadge'
import AlertTypeBadge from './AlertTypeBadge'

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

interface AlertCardProps {
  alert: AlertSummary
  canWrite: boolean
  onClick: () => void
  onAssign: (alertId: number) => void
  onResolve: (alertId: number) => void
  onClose: (alertId: number) => void
}

export function AlertCard({ alert, canWrite, onClick, onAssign, onResolve, onClose }: AlertCardProps) {
  const isCriticalOpen =
    alert.severity === 'CRITICAL' && OPEN_STATUSES.includes(alert.status)

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      className={[
        'bg-white rounded-xl border p-4 cursor-pointer transition-all',
        'hover:shadow-md hover:border-tea-200',
        isCriticalOpen
          ? 'border-l-4 border-l-red-500 border-t-gray-200 border-r-gray-200 border-b-gray-200'
          : 'border-gray-200',
      ].join(' ')}
    >
      {/* Row 1: type badge + title + timestamp */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <AlertTypeBadge alertType={alert.alertType} />
          <span
            className="text-sm font-medium text-gray-800 truncate"
            title={alert.title}
          >
            {alert.title}
          </span>
        </div>
        <span className="text-xs text-gray-400 flex-shrink-0 whitespace-nowrap">
          {formatDateTime(alert.detectedAt)}
        </span>
      </div>

      {/* Row 2: org / plot info */}
      <div className="flex items-center gap-3 mb-3 text-xs text-gray-500">
        {alert.organizationName && <span>{alert.organizationName}</span>}
        {alert.plotCode && (
          <>
            {alert.organizationName && <span className="text-gray-300">·</span>}
            <span className="font-mono text-gray-600">Lô {alert.plotCode}</span>
          </>
        )}
        {alert.assigneeName && (
          <>
            <span className="text-gray-300">·</span>
            <span>Xử lý: {alert.assigneeName}</span>
          </>
        )}
      </div>

      {/* Row 3: severity + status + actions */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <AlertSeverityBadge severity={alert.severity} />
          <AlertStatusBadge status={alert.status} />
        </div>

        {canWrite && (
          <div className="flex items-center gap-2">
            {alert.status === 'TRIGGERED' && (
              <button
                onClick={(e) => { e.stopPropagation(); onAssign(alert.id) }}
                className="px-3 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100 transition-colors whitespace-nowrap"
              >
                Giao kiểm tra
              </button>
            )}
            {alert.status === 'PROCESSING' && (
              <button
                onClick={(e) => { e.stopPropagation(); onResolve(alert.id) }}
                className="px-3 py-1 rounded-md bg-tea-50 text-tea-700 text-xs font-medium hover:bg-tea-100 transition-colors whitespace-nowrap"
              >
                Đánh dấu xử lý xong
              </button>
            )}
            {alert.status === 'RESOLVED' && (
              <button
                onClick={(e) => { e.stopPropagation(); onClose(alert.id) }}
                className="px-3 py-1 rounded-md bg-gray-100 text-gray-600 text-xs font-medium hover:bg-gray-200 transition-colors whitespace-nowrap"
              >
                Đóng cảnh báo
              </button>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); onClick() }}
              className="text-xs text-tea-600 hover:text-tea-700 font-medium"
            >
              Xem chi tiết
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
