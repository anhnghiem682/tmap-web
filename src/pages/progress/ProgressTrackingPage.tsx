import { useTranslation } from 'react-i18next'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { useAuthStore } from '../../shared/stores/authStore'
import PageHeader from '../../shared/components/PageHeader'
import { useQuery } from '@tanstack/react-query'
import apiClient from '../../shared/lib/api'
import type { ActivitySummary } from '../../features/dashboard/types'
import tokens from '../../design-system/tokens'

function useActivitySummary() {
  return useQuery({
    queryKey: ['dashboard', 'activity-summary'],
    queryFn: async () => {
      const res = await apiClient.get<ActivitySummary>('/dashboard/activity-summary')
      return res.data
    },
  })
}

const ACTIVITY_TYPE_LABELS: Record<string, string> = {
  SPRAY: 'Phun thuốc',
  FERTILIZE: 'Bón phân',
  HARVEST: 'Thu hái',
  PRUNE: 'Đốn tỉa',
  WEED: 'Làm cỏ',
  INSPECT: 'Kiểm tra',
}

const STATUS_COLORS: Record<string, string> = {
  COMPLETED: tokens.color.alert.normal,
  IN_PROGRESS: tokens.color.secondary[500],
  ASSIGNED: tokens.color.alert.monitor,
  DRAFT: tokens.color.alert.offline,
  CANCELLED: tokens.color.alert.critical,
}

const STATUS_LABELS: Record<string, string> = {
  COMPLETED: 'Hoàn thành',
  IN_PROGRESS: 'Đang thực hiện',
  ASSIGNED: 'Đã giao',
  DRAFT: 'Nháp',
  CANCELLED: 'Đã hủy',
}

// ─────────────────────────────────────────────
// ProgressCard component
// Hiển thị tổng số hoạt động theo loại (không dùng completedCount global vì không có per-type completed)
// ─────────────────────────────────────────────

interface ProgressCardProps {
  label: string
  count: number
}

function ProgressCard({ label, count }: ProgressCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-card p-5">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700 truncate">{label}</span>
      </div>
      <span className="text-2xl font-bold text-tea-700">{count}</span>
      <p className="text-xs text-gray-400 mt-1">hoạt động</p>
    </div>
  )
}

// ─────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────

export default function ProgressTrackingPage() {
  const { t } = useTranslation()
  const { hasPermission } = useAuthStore()
  const { data, isLoading, isError } = useActivitySummary()

  if (!hasPermission('DASHBOARD_READ') && !hasPermission('ADMIN_ACCESS')) {
    return (
      <div className="p-6">
        <p className="text-status-critical text-sm">{t('error.unauthorized')}</p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-5xl">
          <div className="h-8 w-56 bg-gray-200 rounded-lg animate-pulse mb-6" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 shadow-card p-5 h-24 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <PageHeader title={t('progress.title')} />
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <p className="text-status-critical text-sm">{t('error.serverError')}</p>
        </div>
      </div>
    )
  }

  const statusEntries = Object.entries(data?.countByStatus ?? {})
  const totalActivities = statusEntries.reduce((sum, [, v]) => sum + v, 0)
  const completedCount = data?.countByStatus?.COMPLETED ?? 0
  const completionRate = totalActivities > 0 ? Math.round((completedCount / totalActivities) * 100) : 0

  const typeChartData = Object.entries(data?.countByType ?? {}).map(([type, count]) => ({
    name: ACTIVITY_TYPE_LABELS[type] ?? type,
    count,
  }))

  const statusPieData = statusEntries.map(([status, count]) => ({
    name: STATUS_LABELS[status] ?? status,
    value: count,
    color: STATUS_COLORS[status] ?? tokens.color.alert.offline,
  }))

  // Build progress cards per type
  const typeEntries = Object.entries(data?.countByType ?? {})

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <PageHeader title={t('progress.title')} />

      {/* Overall progress card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-card p-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-gray-900">{t('progress.overallProgress')}</h3>
          <span className="text-2xl font-bold text-tea-600">{completionRate}%</span>
        </div>

        {/* Progress bar */}
        <div className="h-3 bg-tea-200 rounded-full overflow-hidden mb-3">
          <div
            className="h-full bg-tea-600 rounded-full transition-all duration-700"
            style={{ width: `${completionRate}%` }}
          />
        </div>

        <div className="flex gap-6">
          <div>
            <span className="text-xl font-semibold text-gray-900">{data?.totalLast7d ?? 0}</span>
            <span className="text-sm text-gray-500 ml-1.5">{t('progress.last7d')}</span>
          </div>
          <div>
            <span className="text-xl font-semibold text-gray-900">{data?.totalLast30d ?? 0}</span>
            <span className="text-sm text-gray-500 ml-1.5">{t('progress.last30d')}</span>
          </div>
        </div>
      </div>

      {/* Progress cards grid by type */}
      {typeEntries.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
            Tiến độ theo loại hoạt động
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {typeEntries.map(([type, count]) => (
              <ProgressCard
                key={type}
                label={ACTIVITY_TYPE_LABELS[type] ?? type}
                count={count}
              />
            ))}
          </div>
        </div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-2 gap-6">
        {/* By Type bar chart */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-card p-5">
          <h3 className="text-base font-semibold text-gray-900 mb-4">{t('progress.byType')}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={typeChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6B7280' }} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E5E7EB' }}
              />
              <Bar dataKey="count" fill="#43A047" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* By Status pie chart */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-card p-5">
          <h3 className="text-base font-semibold text-gray-900 mb-4">{t('progress.byStatus')}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={statusPieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={70}
              >
                {statusPieData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E5E7EB' }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
