/**
 * AlertSeverityChips — clickable chip group cho severity filter.
 * Mỗi chip hiển thị count từ AlertSeverityCount.
 * Chip active đổi màu theo severity.
 */

import type { AlertSeverityCount } from '../types'
import type { AlertSeverity } from '../types'

type SeverityFilter = AlertSeverity | 'ALL'

interface ChipConfig {
  id: SeverityFilter
  label: string
  activeClasses: string
  inactiveClasses: string
}

const CHIP_CONFIGS: ChipConfig[] = [
  {
    id: 'ALL',
    label: 'Tất cả',
    activeClasses: 'bg-gray-800 text-white border-gray-800',
    inactiveClasses: 'bg-white text-gray-600 border-gray-200 hover:border-gray-400 hover:text-gray-800',
  },
  {
    id: 'CRITICAL',
    label: 'Nguy cơ cao',
    activeClasses: 'bg-status-critical text-white border-status-critical',
    inactiveClasses: 'bg-white text-status-critical border-status-critical/30 hover:border-status-critical hover:bg-red-50',
  },
  {
    id: 'HIGH',
    label: 'Cảnh báo',
    activeClasses: 'bg-status-warning text-white border-status-warning',
    inactiveClasses: 'bg-white text-status-warning border-status-warning/30 hover:border-status-warning hover:bg-orange-50',
  },
  {
    id: 'MEDIUM',
    label: 'Theo dõi',
    activeClasses: 'bg-status-monitor text-white border-status-monitor',
    inactiveClasses: 'bg-white text-status-monitor border-status-monitor/30 hover:border-status-monitor hover:bg-yellow-50',
  },
  {
    id: 'LOW',
    label: 'Thấp',
    activeClasses: 'bg-status-normal text-white border-status-normal',
    inactiveClasses: 'bg-white text-status-normal border-status-normal/30 hover:border-status-normal hover:bg-green-50',
  },
]

interface AlertSeverityChipsProps {
  value: SeverityFilter
  onChange: (value: SeverityFilter) => void
  summary: AlertSeverityCount | undefined
}

function getCount(chip: ChipConfig, summary: AlertSeverityCount | undefined): number | null {
  if (!summary) return null
  if (chip.id === 'ALL') return summary.total
  // AlertSeverityCount uses lowercase keys (matching backend response)
  return summary[chip.id.toLowerCase() as keyof Omit<AlertSeverityCount, 'total'>]
}

export default function AlertSeverityChips({ value, onChange, summary }: AlertSeverityChipsProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Lọc theo mức độ">
      {CHIP_CONFIGS.map((chip) => {
        const isActive = value === chip.id
        const count = getCount(chip, summary)

        return (
          <button
            key={chip.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(chip.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-tea-600/20 ${isActive ? chip.activeClasses : chip.inactiveClasses}`}
          >
            <span>{chip.label}</span>
            {count !== null && (
              <span
                className={`inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full px-1 text-[11px] font-semibold ${
                  isActive ? 'bg-white/25 text-inherit' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
