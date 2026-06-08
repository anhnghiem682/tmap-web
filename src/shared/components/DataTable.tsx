import { useState } from 'react'
import { ChevronUp, ChevronDown, ChevronsUpDown, FileX } from 'lucide-react'
import clsx from 'clsx'
import { Skeleton } from './Skeleton'

export interface Column<T> {
  key: string
  header: string
  width?: string
  sortable?: boolean
  render: (row: T) => React.ReactNode
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  loading?: boolean
  emptyText?: string
  keyExtractor: (row: T, index?: number) => string | number
  /** New: row click handler */
  onRowClick?: (row: T) => void
  /** New: enable sortable columns */
  sortable?: boolean
  /** New: sticky header */
  stickyHeader?: boolean
  /** Optional: returns extra class names to apply to each data row */
  rowClassName?: (row: T, index: number) => string
}

type SortDir = 'asc' | 'desc' | null

export default function DataTable<T>({
  columns,
  data,
  loading = false,
  emptyText = 'Không có dữ liệu',
  keyExtractor,
  onRowClick,
  sortable = false,
  stickyHeader = false,
  rowClassName,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>(null)

  const handleSort = (key: string) => {
    if (sortKey !== key) {
      setSortKey(key)
      setSortDir('asc')
    } else if (sortDir === 'asc') {
      setSortDir('desc')
    } else {
      setSortKey(null)
      setSortDir(null)
    }
  }

  const SKELETON_ROWS = 5

  return (
    <div className="border border-gray-200 rounded-xl shadow-sm overflow-hidden bg-white">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className={`bg-tea-50 border-b-2 border-tea-200 ${stickyHeader ? 'sticky top-0 z-10' : ''}`}>
              {columns.map((col) => {
                const isSortable = sortable && col.sortable !== false
                const isActive = sortKey === col.key
                return (
                  <th
                    key={col.key}
                    style={{ width: col.width }}
                    className={`px-4 py-3 text-left text-xs font-semibold text-tea-800 uppercase tracking-wider whitespace-nowrap ${isSortable ? 'cursor-pointer select-none hover:text-tea-900' : ''}`}
                    onClick={isSortable ? () => handleSort(col.key) : undefined}
                  >
                    <div className="flex items-center gap-1">
                      {col.header}
                      {isSortable && (
                        <span className="text-gray-400">
                          {isActive && sortDir === 'asc' ? (
                            <ChevronUp size={14} />
                          ) : isActive && sortDir === 'desc' ? (
                            <ChevronDown size={14} />
                          ) : (
                            <ChevronsUpDown size={14} />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: SKELETON_ROWS }).map((_, rowIdx) => (
                <tr key={rowIdx} className="border-b border-gray-100">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      <Skeleton height={16} borderRadius={4} />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <div className="flex flex-col items-center justify-center py-12 gap-2 text-gray-400">
                    <FileX size={32} className="text-gray-300" />
                    <span className="text-sm">{emptyText}</span>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, idx) => (
                <tr
                  key={keyExtractor(row, idx)}
                  className={clsx(
                    'border-b border-gray-100 transition-colors duration-150 hover:bg-tea-50/40',
                    onRowClick && 'cursor-pointer',
                    rowClassName?.(row, idx),
                  )}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className="px-4 py-2.5 text-sm text-gray-900"
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
