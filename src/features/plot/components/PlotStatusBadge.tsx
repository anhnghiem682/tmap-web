import type { PlotStatus } from '../types'

interface PlotStatusBadgeProps {
  status: PlotStatus
}

const STATUS_CLASSES: Record<PlotStatus, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  ALERT: 'bg-orange-100 text-orange-700',
  RENOVATION: 'bg-yellow-100 text-yellow-700',
  SUSPENDED: 'bg-gray-100 text-gray-500',
  NEEDS_INSPECTION: 'bg-blue-100 text-blue-700',
}

const STATUS_LABELS: Record<PlotStatus, string> = {
  ACTIVE: 'Đang hoạt động',
  ALERT: 'Cảnh báo',
  RENOVATION: 'Cải tạo',
  SUSPENDED: 'Tạm ngưng',
  NEEDS_INSPECTION: 'Cần kiểm tra',
}

export default function PlotStatusBadge({ status }: PlotStatusBadgeProps) {
  const classes = STATUS_CLASSES[status] ?? STATUS_CLASSES['SUSPENDED']
  const label = STATUS_LABELS[status] ?? status

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${classes}`}
    >
      {label}
    </span>
  )
}
