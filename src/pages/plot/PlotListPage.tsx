import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Search, Layers, ChevronLeft, ChevronRight, Plus, Pencil, Eye, ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react'
import { usePlots } from '../../features/plot/api/usePlots'
import { useOrgSelectTree } from '../../features/plot/api/useOrgSelectTree'
import { useDeletePlot } from '../../features/plot/api/useDeletePlot'
import PlotStatusBadge from '../../features/plot/components/PlotStatusBadge'
import PageHeader from '../../shared/components/PageHeader'
import Button from '../../shared/components/Button'
import EmptyState from '../../shared/components/EmptyState'
import { MaterialIcon } from '../../shared/components/MaterialIcon'
import { usePermission } from '../../shared/hooks/usePermission'
import { toast } from '../../shared/lib/toast'
import type { PlotStatus, PlotListParams, OrgSelectNode } from '../../features/plot/types'

type SortKey = 'code' | 'areaHa' | 'status' | 'openAlertCount'
type SortDir = 'asc' | 'desc' | null

const PAGE_SIZE = 10

function SkeletonRow() {
  return (
    <tr>
      {Array.from({ length: 9 }).map((_, i) => (
        <td key={i} className="px-4 py-[10px]">
          <div
            className={`h-4 rounded animate-pulse bg-gray-200 ${
              i === 0 ? 'w-20' : i === 8 ? 'w-24' : 'w-28'
            }`}
          />
        </td>
      ))}
    </tr>
  )
}

/** Lấy danh sách node level 2 từ cây */
function getDonVis(tree: OrgSelectNode[]): OrgSelectNode[] {
  return tree
}

/** Lấy danh sách Nông trường (level 3) theo đơn vị đã chọn */
function getNongTruongs(tree: OrgSelectNode[], donViId: number | null): OrgSelectNode[] {
  if (!donViId) return []
  const donVi = tree.find((n) => n.id === donViId)
  return donVi?.children ?? []
}

/** Lấy danh sách Khu vực (level 4) theo nông trường đã chọn */
function getKhuVucs(tree: OrgSelectNode[], donViId: number | null, nongTruongId: number | null): OrgSelectNode[] {
  if (!donViId || !nongTruongId) return []
  const donVi = tree.find((n) => n.id === donViId)
  const nongTruong = donVi?.children?.find((n) => n.id === nongTruongId)
  return nongTruong?.children ?? []
}

export default function PlotListPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const canWrite = usePermission('PLOT_WRITE')
  const canDelete = usePermission('PLOT_DELETE')
  const [sortKey, setSortKey] = useState<SortKey | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null)

  // ── State from URL ──────────────────────────────────────────────────────────
  const statusFilter = (searchParams.get('status') ?? '') as PlotStatus | ''
  const searchQuery = searchParams.get('q') ?? ''
  const page = parseInt(searchParams.get('page') ?? '0', 10) || 0
  const donViId = searchParams.get('donViId') ? Number(searchParams.get('donViId')) : null
  const nongTruongId = searchParams.get('nongTruongId') ? Number(searchParams.get('nongTruongId')) : null
  const khuVucId = searchParams.get('khuVucId') ? Number(searchParams.get('khuVucId')) : null
  const digitalizedFilter = searchParams.get('digitalized') ?? ''

  // Computed orgId = khuVucId > nongTruongId > donViId
  const orgId = khuVucId ?? nongTruongId ?? donViId ?? undefined

  const STATUS_OPTIONS: { value: PlotStatus | ''; label: string }[] = [
    { value: '', label: t('plot.list.filter.allStatus') },
    { value: 'ACTIVE', label: t('plot.status.ACTIVE') },
    { value: 'ALERT', label: t('plot.status.ALERT') },
    { value: 'RENOVATION', label: t('plot.status.RENOVATION') },
    { value: 'SUSPENDED', label: t('plot.status.SUSPENDED') },
    { value: 'NEEDS_INSPECTION', label: t('plot.status.NEEDS_INSPECTION') },
  ]

  const DIGITALIZED_OPTIONS = [
    { value: '', label: t('plot.list.filter.allDigitalized') },
    { value: 'true', label: t('plot.list.filter.digitalized') },
    { value: 'false', label: t('plot.list.filter.notDigitalized') },
  ]

  const params: PlotListParams = {
    page,
    size: PAGE_SIZE,
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(orgId ? { orgId } : {}),
    ...(digitalizedFilter !== '' ? { digitalized: digitalizedFilter === 'true' } : {}),
  }

  const { data, isLoading, isError, error } = usePlots(params)
  const { data: orgTree = [] } = useOrgSelectTree()
  const deleteMutation = useDeletePlot()

  const plots = data?.content ?? []
  const total = data?.total ?? 0
  const totalPages = Math.ceil(total / PAGE_SIZE)

  // ── URL helpers ─────────────────────────────────────────────────────────────
  function updateParams(updates: Record<string, string>) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      Object.entries(updates).forEach(([k, v]) => {
        if (v === '') {
          next.delete(k)
        } else {
          next.set(k, v)
        }
      })
      return next
    })
  }

  // Reset page when filters change
  useEffect(() => {
    // intentionally empty — page reset is handled inline in handlers
  }, [])

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleRowClick = (plotId: number) => {
    void navigate(`/plots/${plotId}`)
  }

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateParams({ status: e.target.value, page: '' })
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateParams({ q: e.target.value, page: '' })
  }

  const handlePrevPage = () => {
    updateParams({ page: String(Math.max(0, page - 1)) })
  }

  const handleNextPage = () => {
    updateParams({ page: String(Math.min(totalPages - 1, page + 1)) })
  }

  const handleSort = (key: SortKey) => {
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

  const handleDonViChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateParams({ donViId: e.target.value, nongTruongId: '', khuVucId: '', page: '' })
  }

  const handleNongTruongChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateParams({ nongTruongId: e.target.value, khuVucId: '', page: '' })
  }

  const handleKhuVucChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateParams({ khuVucId: e.target.value, page: '' })
  }

  const handleDigitalizedChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateParams({ digitalized: e.target.value, page: '' })
  }

  const handleDeleteClick = (e: React.MouseEvent, plotId: number) => {
    e.stopPropagation()
    setDeleteConfirmId(plotId)
  }

  const handleDeleteConfirm = () => {
    if (deleteConfirmId == null) return
    deleteMutation.mutate(deleteConfirmId, {
      onSuccess: () => {
        toast.success(t('plot.list.deleteSuccess'))
        setDeleteConfirmId(null)
      },
      onError: () => {
        toast.error(t('plot.list.deleteError'))
        setDeleteConfirmId(null)
      },
    })
  }

  // ── Client-side search filter ───────────────────────────────────────────────
  const searchFiltered = searchQuery.trim()
    ? plots.filter(
        (p) =>
          (p.name ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (p.code ?? '').toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : plots

  // ── Client-side sort ────────────────────────────────────────────────────────
  const filteredPlots = sortKey && sortDir
    ? [...searchFiltered].sort((a, b) => {
        let aVal: string | number
        let bVal: string | number
        if (sortKey === 'code') {
          aVal = a.code ?? ''
          bVal = b.code ?? ''
        } else if (sortKey === 'areaHa') {
          aVal = a.areaHa ?? 0
          bVal = b.areaHa ?? 0
        } else if (sortKey === 'status') {
          aVal = a.status ?? ''
          bVal = b.status ?? ''
        } else {
          aVal = a.openAlertCount ?? 0
          bVal = b.openAlertCount ?? 0
        }
        if (aVal < bVal) return sortDir === 'asc' ? -1 : 1
        if (aVal > bVal) return sortDir === 'asc' ? 1 : -1
        return 0
      })
    : searchFiltered

  // ── Org select data ─────────────────────────────────────────────────────────
  const donVis = getDonVis(orgTree)
  const nongTruongs = getNongTruongs(orgTree, donViId)
  const khuVucs = getKhuVucs(orgTree, donViId, nongTruongId)

  // ── Table columns ───────────────────────────────────────────────────────────
  const TABLE_COLUMNS: { label: string; sortKey?: SortKey }[] = [
    { label: t('plot.list.columns.code'), sortKey: 'code' },
    { label: t('plot.list.columns.name') },
    { label: t('plot.list.columns.area'), sortKey: 'areaHa' },
    { label: t('plot.list.columns.teaVariety') },
    { label: t('plot.list.columns.organization') },
    { label: t('plot.list.columns.digitalized') },
    { label: t('plot.list.columns.status'), sortKey: 'status' },
    { label: t('plot.list.columns.openAlerts'), sortKey: 'openAlertCount' },
    { label: t('plot.list.columns.action') },
  ]

  function SortIcon({ col }: { col: { sortKey?: SortKey } }) {
    if (!col.sortKey) return null
    const isActive = sortKey === col.sortKey
    return (
      <span className="text-gray-400 ml-0.5 inline-flex">
        {isActive && sortDir === 'asc' ? (
          <ChevronUp size={13} />
        ) : isActive && sortDir === 'desc' ? (
          <ChevronDown size={13} />
        ) : (
          <ChevronsUpDown size={13} />
        )}
      </span>
    )
  }

  const SELECT_CLASS = 'px-3 py-2 text-sm rounded-md border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600 cursor-pointer'

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <PageHeader
        title={t('plot.list.title')}
        subtitle={total > 0 ? t('plot.list.total', { count: total }) : undefined}
        breadcrumb={[{ label: t('nav.plots') }]}
        actions={
          canWrite ? (
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus size={14} />}
              onClick={() => void navigate('/plots/new')}
            >
              {t('plot.list.addButton')}
            </Button>
          ) : undefined
        }
      />

      {/* Filter bar — sticky below header */}
      <div className="flex items-center gap-3 mb-4 flex-wrap sticky top-14 z-10 bg-white border-b border-gray-100 py-3 -mx-6 px-6">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder={t('plot.list.searchPlaceholder')}
            className="w-full pl-8 pr-3 py-2 text-sm rounded-md border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600 placeholder:text-gray-400"
            aria-label={t('plot.list.searchAriaLabel')}
          />
        </div>

        {/* Org cascading filters: Đơn vị → Nông trường → Khu vực */}
        <div className="flex items-center gap-2 flex-wrap">
          <label className="text-sm text-gray-600 font-medium whitespace-nowrap">
            {t('plot.list.filter.orgLabel')}
          </label>
          {/* Đơn vị */}
          <select
            value={donViId ?? ''}
            onChange={handleDonViChange}
            className={SELECT_CLASS}
            aria-label={t('plot.list.filter.donVi')}
          >
            <option value="">{t('plot.list.filter.allDonVi')}</option>
            {donVis.map((n) => (
              <option key={n.id} value={n.id}>{n.name}</option>
            ))}
          </select>

          {/* Nông trường — chỉ hiện khi đã chọn Đơn vị */}
          {donViId != null && nongTruongs.length > 0 && (
            <select
              value={nongTruongId ?? ''}
              onChange={handleNongTruongChange}
              className={SELECT_CLASS}
              aria-label={t('plot.list.filter.nongTruong')}
            >
              <option value="">{t('plot.list.filter.allNongTruong')}</option>
              {nongTruongs.map((n) => (
                <option key={n.id} value={n.id}>{n.name}</option>
              ))}
            </select>
          )}

          {/* Khu vực — chỉ hiện khi đã chọn Nông trường */}
          {nongTruongId != null && khuVucs.length > 0 && (
            <select
              value={khuVucId ?? ''}
              onChange={handleKhuVucChange}
              className={SELECT_CLASS}
              aria-label={t('plot.list.filter.khuVuc')}
            >
              <option value="">{t('plot.list.filter.allKhuVuc')}</option>
              {khuVucs.map((n) => (
                <option key={n.id} value={n.id}>{n.name}</option>
              ))}
            </select>
          )}
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="status-filter"
            className="text-sm text-gray-600 font-medium whitespace-nowrap"
          >
            {t('plot.list.statusLabel')}
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={handleStatusChange}
            className={SELECT_CLASS}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Digitalized filter */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="digitalized-filter"
            className="text-sm text-gray-600 font-medium whitespace-nowrap"
          >
            {t('plot.list.filter.digitalizedLabel')}
          </label>
          <select
            id="digitalized-filter"
            value={digitalizedFilter}
            onChange={handleDigitalizedChange}
            className={SELECT_CLASS}
          >
            {DIGITALIZED_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error state */}
      {isError && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-center gap-2">
          {error instanceof Error ? error.message : t('plot.list.errorLoad')}
        </div>
      )}

      {/* Table card */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {TABLE_COLUMNS.map((col) => (
                  <th
                    key={col.label}
                    onClick={col.sortKey ? () => handleSort(col.sortKey!) : undefined}
                    className={`px-4 py-[10px] text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap ${col.sortKey ? 'cursor-pointer select-none hover:text-gray-900' : ''}`}
                  >
                    <span className="inline-flex items-center gap-0.5">
                      {col.label}
                      <SortIcon col={col} />
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
              ) : filteredPlots.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-0">
                    <EmptyState
                      icon={<Layers size={32} />}
                      title={t('plot.list.emptyTitle')}
                      description={
                        searchQuery
                          ? t('plot.list.emptySearchDesc', { query: searchQuery })
                          : undefined
                      }
                    />
                  </td>
                </tr>
              ) : (
                filteredPlots.map((plot) => {
                  const openAlertCount = plot.openAlertCount ?? 0
                  const isDigitalized = plot.boundary != null && plot.boundary !== ''
                  return (
                    <tr
                      key={plot.id}
                      onClick={() => handleRowClick(plot.id)}
                      className="border-b border-gray-100 hover:bg-tea-50/40 transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-[10px] font-mono text-xs text-gray-500 font-medium">
                        {plot.code}
                      </td>
                      <td className="px-4 py-[10px] text-sm text-gray-800">
                        {plot.name ?? '—'}
                      </td>
                      <td className="px-4 py-[10px] text-gray-600">
                        {plot.areaHa != null ? `${plot.areaHa.toFixed(2)} ha` : '—'}
                      </td>
                      <td className="px-4 py-[10px] text-sm text-gray-600">
                        {plot.teaVarietyName ?? '—'}
                      </td>
                      <td className="px-4 py-[10px] text-sm text-gray-600">
                        {plot.organizationName ?? '—'}
                      </td>
                      {/* Cột Số hóa */}
                      <td className="px-4 py-[10px]">
                        {isDigitalized ? (
                          <span className="inline-flex items-center gap-1 text-xs text-tea-700 font-medium">
                            <MaterialIcon name="check_circle" size={15} className="text-tea-600" />
                            {t('plot.list.digitalized')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                            <MaterialIcon name="radio_button_unchecked" size={15} className="text-gray-300" />
                            {t('plot.list.notDigitalized')}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-[10px]">
                        <PlotStatusBadge status={plot.status} />
                      </td>
                      <td className="px-4 py-[10px]">
                        {openAlertCount > 0 ? (
                          <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
                            {openAlertCount}
                          </span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-[10px]">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleRowClick(plot.id)
                            }}
                            className="p-1.5 text-weather-700 rounded-md bg-transparent hover:bg-weather-50 transition-colors cursor-pointer"
                            aria-label={`Xem lô ${plot.code}`}
                          >
                            <Eye size={14} />
                          </button>
                          {canWrite && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                void navigate(`/plots/${plot.id}/edit`)
                              }}
                              className="p-1.5 text-gray-500 rounded-md bg-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                              aria-label={`${t('plot.list.editAriaLabel')} ${plot.code}`}
                            >
                              <Pencil size={14} />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={(e) => handleDeleteClick(e, plot.id)}
                              className="p-1.5 text-red-500 rounded-md bg-transparent hover:bg-red-50 transition-colors cursor-pointer"
                              aria-label={`${t('plot.list.deleteAriaLabel')} ${plot.code}`}
                            >
                              <MaterialIcon name="delete" size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-white">
            <span className="text-xs text-gray-500">
              {t('plot.list.pagination', { current: page + 1, total: totalPages, count: total })}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevPage}
                disabled={page === 0}
                className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-200 rounded-md bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={14} />
                {t('plot.list.prevPage')}
              </button>
              <button
                onClick={handleNextPage}
                disabled={page >= totalPages - 1}
                className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-200 rounded-md bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {t('plot.list.nextPage')}
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* FAB: Thêm lô */}
      {canWrite && (
        <button
          onClick={() => void navigate('/plots/new')}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-tea-600 hover:bg-tea-700 text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 font-medium text-sm"
          aria-label={t('plot.list.addButton')}
        >
          <Plus className="w-4 h-4" />
          <span>{t('plot.list.fabLabel')}</span>
        </button>
      )}

      {/* Delete confirmation dialog */}
      {deleteConfirmId != null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          role="dialog"
          aria-modal="true"
          aria-label={t('plot.list.deleteConfirmTitle')}
        >
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <MaterialIcon name="warning" size={20} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900">{t('plot.list.deleteConfirmTitle')}</h3>
                <p className="text-sm text-gray-500 mt-0.5">{t('plot.list.deleteConfirmDesc')}</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors font-medium"
              >
                {deleteMutation.isPending ? t('common.loading') : t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
