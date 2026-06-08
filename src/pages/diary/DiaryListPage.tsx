import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MaterialIcon } from '../../shared/components/MaterialIcon'
import {
  useActivities,
  ActivityStatusBadge,
  ACTIVITY_TYPE_OPTIONS,
  ACTIVITY_STATUS_OPTIONS,
} from '../../features/diary'
import type { ActivityType, ActivityStatus, ActivityListParams } from '../../features/diary'
import EmptyState from '../../shared/components/EmptyState'

const PAGE_SIZE = 20

const ACTIVITY_ICON_CONFIG: Record<string, { bg: string; text: string; label: string }> = {
  SPRAY:      { bg: 'bg-red-100',    text: 'text-red-600',    label: 'Phun thuốc' },
  FERTILIZE:  { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Bón phân' },
  WEED:       { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Làm cỏ' },
  PRUNE:      { bg: 'bg-purple-100', text: 'text-purple-700', label: 'Tỉa cành' },
  HARVEST:    { bg: 'bg-orange-100', text: 'text-orange-700', label: 'Thu hái' },
  OTHER:      { bg: 'bg-gray-100',   text: 'text-gray-600',   label: 'Khác' },
}

function SkeletonRow() {
  return (
    <tr>
      {Array.from({ length: 7 }).map((_, i) => (
        <td key={i} className="px-4 py-[10px]">
          <div
            className={`h-4 rounded animate-pulse bg-gray-200 ${
              i === 0 ? 'w-24' : i === 6 ? 'w-16' : 'w-28'
            }`}
          />
        </td>
      ))}
    </tr>
  )
}

export default function DiaryListPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [page, setPage] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [plotFilter, setPlotFilter] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  // New filters: date range for API + assignee text search with debounce
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [assigneeSearch, setAssigneeSearch] = useState('')
  const [debouncedAssigneeSearch, setDebouncedAssigneeSearch] = useState('')
  const assigneeDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (assigneeDebounceRef.current) clearTimeout(assigneeDebounceRef.current)
    assigneeDebounceRef.current = setTimeout(() => {
      setDebouncedAssigneeSearch(assigneeSearch)
    }, 300)
    return () => {
      if (assigneeDebounceRef.current) clearTimeout(assigneeDebounceRef.current)
    }
  }, [assigneeSearch])

  const typeFilter = (searchParams.get('type') ?? '') as ActivityType | ''
  const statusFilter = (searchParams.get('status') ?? '') as ActivityStatus | ''

  // Build tab list from activity types — "Tất cả" from i18n
  const TYPE_TABS = [
    { id: '', label: t('diary.list.tabAll'), count: undefined as number | undefined },
    ...ACTIVITY_TYPE_OPTIONS.filter((opt) => opt.value !== '').map((opt) => ({
      id: opt.value,
      label: opt.label,
      count: undefined as number | undefined,
    })),
  ]

  // Build status options — first option "Tất cả trạng thái" from i18n
  const statusOptions = ACTIVITY_STATUS_OPTIONS.map((opt) =>
    opt.value === ''
      ? { ...opt, label: t('diary.list.filter.allStatus') }
      : opt,
  )

  const params: ActivityListParams = {
    page,
    size: PAGE_SIZE,
    ...(typeFilter ? { activityType: typeFilter } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(dateFrom ? { plannedFrom: dateFrom } : {}),
    ...(dateTo ? { plannedTo: dateTo } : {}),
    ...(fromDate ? { fromDate } : {}),
    ...(toDate ? { toDate } : {}),
    ...(debouncedAssigneeSearch ? { search: debouncedAssigneeSearch } : {}),
  }

  const { data, isLoading, isError, error } = useActivities(params)

  const activities = data?.content ?? []
  const total = data?.total ?? 0
  const totalPages = Math.ceil(total / PAGE_SIZE)

  const handleRowClick = (activityId: number) => {
    void navigate(`/diary/${activityId}`)
  }

  const handleTabChange = (id: string) => {
    setSearchParams(
      (prev) => {
        if (id) {
          prev.set('type', id)
        } else {
          prev.delete('type')
        }
        return prev
      },
      { replace: true },
    )
    setPage(0)
  }

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSearchParams(
      (prev) => {
        if (e.target.value) {
          prev.set('status', e.target.value)
        } else {
          prev.delete('status')
        }
        return prev
      },
      { replace: true },
    )
    setPage(0)
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
    setPage(0)
  }

  const handlePlotFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlotFilter(e.target.value)
    setPage(0)
  }

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  }

  const filteredActivities = activities
    .filter((a) => {
      if (!searchQuery.trim()) return true
      const q = searchQuery.toLowerCase()
      return (
        (a.plotName ?? '').toLowerCase().includes(q) ||
        (a.plotCode ?? '').toLowerCase().includes(q) ||
        (a.assigneeName ?? '').toLowerCase().includes(q)
      )
    })
    .filter((a) => {
      if (!plotFilter.trim()) return true
      return (a.plotCode ?? '').toLowerCase().includes(plotFilter.toLowerCase())
    })
    .filter((a) => {
      if (dateFrom && a.plannedAt && a.plannedAt.slice(0, 10) < dateFrom) return false
      if (dateTo && a.plannedAt && a.plannedAt.slice(0, 10) > dateTo) return false
      return true
    })

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-[#141d23]">{t('diary.list.title')}</h1>
          {total > 0 && <p className="text-sm text-[#707973] mt-0.5">{t('diary.list.totalActivities', { count: total })}</p>}
        </div>
        <button
          onClick={() => void navigate('/diary/create')}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#0f5238] text-white rounded-lg text-sm font-semibold hover:bg-[#2d6a4f] transition-colors"
        >
          <MaterialIcon name="add" size={18} />
          {t('diary.list.createButton')}
        </button>
      </div>

      {/* Tabs — loại hoạt động */}
      <div className="flex items-center gap-1 mb-5 border-b border-[#e0e9f2]">
        {TYPE_TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              typeFilter === tab.id
                ? 'border-[#0f5238] text-[#0f5238]'
                : 'border-transparent text-[#707973] hover:text-[#404943]'
            }`}
          >
            {tab.label}
            {tab.count != null && tab.count > 0 && (
              <span className="ml-1.5 text-xs px-1.5 py-0.5 rounded-full bg-[#e0e9f2] text-[#404943]">{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* Filter bar */}
      <div className="bg-white rounded-xl border border-[#e0e9f2] p-4 mb-5 shadow-sm">
        <div className="grid grid-cols-4 gap-3 mb-3">
          {/* Chọn lô chè */}
          <div>
            <label className="block text-xs font-semibold text-[#707973] mb-1">Lô chè</label>
            <input
              type="text"
              value={plotFilter}
              onChange={handlePlotFilterChange}
              placeholder="Tất cả lô chè"
              className="w-full border border-[#bfc9c1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
            />
          </div>
          {/* Loại hoạt động */}
          <div>
            <label className="block text-xs font-semibold text-[#707973] mb-1">Loại hoạt động</label>
            <select
              value={typeFilter}
              onChange={(e) => handleTabChange(e.target.value)}
              className="w-full border border-[#bfc9c1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
            >
              {TYPE_TABS.map(opt => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>
          {/* Trạng thái */}
          <div>
            <label htmlFor="diary-status-filter" className="block text-xs font-semibold text-[#707973] mb-1">Trạng thái</label>
            <select
              id="diary-status-filter"
              value={statusFilter}
              onChange={handleStatusChange}
              className="w-full border border-[#bfc9c1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          {/* Khoảng thời gian */}
          <div>
            <label className="block text-xs font-semibold text-[#707973] mb-1">Khoảng thời gian</label>
            <div className="flex items-center gap-1">
              <input
                type="date"
                value={dateFrom}
                onChange={e => setDateFrom(e.target.value)}
                className="flex-1 border border-[#bfc9c1] rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
              />
              <span className="text-[#bfc9c1] text-xs">–</span>
              <input
                type="date"
                value={dateTo}
                onChange={e => setDateTo(e.target.value)}
                className="flex-1 border border-[#bfc9c1] rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
              />
            </div>
          </div>
        </div>
        {/* Date range + Assignee search row */}
        <div className="flex items-center gap-3 mb-3">
          {/* Từ ngày */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-[#707973] whitespace-nowrap">Từ ngày</label>
            <input
              type="date"
              value={fromDate}
              onChange={e => { setFromDate(e.target.value); setPage(0) }}
              placeholder="dd/mm/yyyy"
              aria-label="Từ ngày"
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
            />
          </div>
          {/* Đến ngày */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-[#707973] whitespace-nowrap">Đến ngày</label>
            <input
              type="date"
              value={toDate}
              onChange={e => { setToDate(e.target.value); setPage(0) }}
              placeholder="dd/mm/yyyy"
              aria-label="Đến ngày"
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
            />
          </div>
          {/* Tìm theo người thực hiện */}
          <div className="flex-1">
            <input
              type="text"
              value={assigneeSearch}
              onChange={e => setAssigneeSearch(e.target.value)}
              placeholder="Tìm theo người thực hiện"
              aria-label="Tìm theo người thực hiện"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
            />
          </div>
          {/* Xóa bộ lọc — chỉ hiện khi có filter active */}
          {(fromDate || toDate || assigneeSearch) && (
            <button
              onClick={() => { setFromDate(''); setToDate(''); setAssigneeSearch(''); setPage(0) }}
              className="px-4 py-2 text-sm font-medium border border-[#bfc9c1] text-[#707973] rounded-lg hover:bg-[#f6faff] transition-colors whitespace-nowrap"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>

        {/* Search + action row */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <MaterialIcon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#707973] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder={t('diary.list.searchPlaceholder')}
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#bfc9c1] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0f5238] bg-white"
              aria-label={t('diary.list.searchAriaLabel')}
            />
          </div>
          {/* Người thực hiện */}
          <select
            value={assignedTo}
            onChange={e => setAssignedTo(e.target.value)}
            className="px-3 py-2 text-sm border border-[#bfc9c1] rounded-lg bg-white text-[#404943] focus:ring-1 focus:ring-[#0f5238] focus:outline-none"
          >
            <option value="">Tất cả người thực hiện</option>
            <option value="current_user">Của tôi</option>
          </select>
          <button
            onClick={() => { setSearchQuery(''); setPlotFilter('') }}
            className="px-4 py-2 text-sm font-medium border border-[#bfc9c1] text-[#707973] rounded-lg hover:bg-[#f6faff] transition-colors"
          >
            Đặt lại
          </button>
          <button className="px-4 py-2 text-sm font-semibold bg-[#0f5238] text-white rounded-lg hover:bg-[#2d6a4f] transition-colors">
            Lọc
          </button>
        </div>
      </div>

      {/* Error state */}
      {isError && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error instanceof Error ? error.message : t('diary.list.errorLoad')}
        </div>
      )}

      {/* Table card */}
      <div className="bg-white rounded-xl shadow-card border border-[#e0e9f2] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-[#f6faff] border-b border-[#e0e9f2]">
                <th className="px-4 py-3 text-xs font-semibold text-[#707973] uppercase tracking-wide text-left">Thời gian</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#707973] uppercase tracking-wide text-center">Hoạt động</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#707973] uppercase tracking-wide text-left">Lô chè</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#707973] uppercase tracking-wide text-left">Người thực hiện</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#707973] uppercase tracking-wide text-left">Vật tư / Khối lượng</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#707973] uppercase tracking-wide text-left">Trạng thái</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#707973] uppercase tracking-wide text-right">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
              ) : filteredActivities.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-0">
                    <EmptyState
                      icon={<MaterialIcon name="menu_book" size={32} className="text-[#bfc9c1]" />}
                      title={t('diary.list.emptyTitle')}
                      description={
                        searchQuery
                          ? t('diary.list.emptySearchDesc', { query: searchQuery })
                          : undefined
                      }
                    />
                  </td>
                </tr>
              ) : (
                filteredActivities.map((activity) => (
                  <tr
                    key={activity.id}
                    onClick={() => handleRowClick(activity.id)}
                    className="border-b border-gray-100 hover:bg-[#f6faff] transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-[10px] text-[#707973] whitespace-nowrap text-sm">
                      {formatDate(activity.plannedAt)}
                    </td>
                    <td className="px-4 py-[10px] text-center">
                      {(() => {
                        const cfg = ACTIVITY_ICON_CONFIG[activity.activityType] ?? ACTIVITY_ICON_CONFIG.OTHER
                        return (
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}>
                            {cfg.label}
                          </span>
                        )
                      })()}
                    </td>
                    <td className="px-4 py-[10px] font-mono text-xs text-[#404943]">
                      {activity.plotCode ? activity.plotCode : '—'}
                    </td>
                    <td className="px-4 py-[10px] text-[#404943]">
                      {activity.assigneeName ?? '—'}
                    </td>
                    <td className="px-4 py-[10px] text-[#707973] text-xs">
                      —
                    </td>
                    <td className="px-4 py-[10px]">
                      <ActivityStatusBadge status={activity.status} />
                    </td>
                    <td className="px-4 py-[10px] text-right">
                      <div className="flex items-center justify-end gap-2">
                        {activity.plotId != null && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              void navigate(`/diary/plots/${activity.plotId}`)
                            }}
                            className="text-[#0f5238] font-semibold text-xs hover:underline"
                          >
                            Xem lô
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRowClick(activity.id)
                          }}
                          className="px-3 py-1 text-xs text-weather-700 border border-weather-300 rounded-md bg-transparent hover:bg-weather-50 transition-colors cursor-pointer"
                        >
                          {t('diary.list.detailButton')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#e0e9f2] bg-white">
            <span className="text-xs text-[#707973]">
              {t('diary.list.pagination', { current: page + 1, total: totalPages, count: total })}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="flex items-center gap-1 px-3 py-1.5 text-sm border border-[#e0e9f2] rounded-md bg-white text-[#404943] hover:bg-[#f6faff] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <MaterialIcon name="chevron_left" size={14} />
                {t('diary.list.prevPage')}
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="flex items-center gap-1 px-3 py-1.5 text-sm border border-[#e0e9f2] rounded-md bg-white text-[#404943] hover:bg-[#f6faff] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {t('diary.list.nextPage')}
                <MaterialIcon name="chevron_right" size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
