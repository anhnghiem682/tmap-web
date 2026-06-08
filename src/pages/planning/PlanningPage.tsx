import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, AlertTriangle } from 'lucide-react'
import { useAuthStore } from '../../shared/stores/authStore'
import PageHeader from '../../shared/components/PageHeader'
import Button from '../../shared/components/Button'
import DataTable, { type Column } from '../../shared/components/DataTable'
import Tabs from '../../shared/components/Tabs'
import Badge from '../../shared/components/Badge'
import { usePlans } from '../../features/planning/api/usePlanning'
import type { Plan, PlanStatus } from '../../features/planning/types'

// Map PlanStatus → Badge status
function planStatusToBadge(s: PlanStatus): React.ComponentProps<typeof Badge>['status'] {
  switch (s) {
    case 'APPROVED':    return 'normal'
    case 'IN_PROGRESS': return 'monitor'
    case 'COMPLETED':   return 'info'
    case 'CANCELLED':   return 'offline'
    case 'DRAFT':
    default:            return 'draft'
  }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function isPastDue(endDate: string): boolean {
  return new Date(endDate) < new Date()
}

export default function PlanningPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { hasPermission } = useAuthStore()
  const [activeTab, setActiveTab] = useState('all')
  const [page] = useState(0)

  const { data, isLoading, isError } = usePlans({ page, size: 20 })

  const PLAN_TABS = [
    { id: 'all', label: t('planning.tabs.all') },
    { id: 'production', label: t('planning.tabs.production') },
    { id: 'pesticide', label: t('planning.tabs.pesticide') },
    { id: 'harvest', label: t('planning.tabs.harvest') },
    { id: 'inspect', label: t('planning.tabs.inspect') },
  ]

  const PLAN_STATUS_LABELS: Record<PlanStatus, string> = {
    DRAFT: t('planning.status.DRAFT'),
    APPROVED: t('planning.status.APPROVED'),
    IN_PROGRESS: t('planning.status.IN_PROGRESS'),
    COMPLETED: t('planning.status.COMPLETED'),
    CANCELLED: t('planning.status.CANCELLED'),
  }

  if (!hasPermission('PLAN_READ') && !hasPermission('PLAN_WRITE') && !hasPermission('ADMIN_ACCESS')) {
    return (
      <div className="p-6">
        <p className="text-status-critical text-sm">{t('error.unauthorized')}</p>
      </div>
    )
  }

  const columns: Column<Plan>[] = [
    {
      key: 'code',
      header: t('planning.columns.code'),
      render: (p) => <span className="font-mono text-xs text-gray-700">{p.code}</span>,
    },
    {
      key: 'name',
      header: t('planning.columns.name'),
      render: (p) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{p.name}</p>
          {p.orgName && <p className="text-xs text-gray-500">{p.orgName}</p>}
        </div>
      ),
    },
    {
      key: 'status',
      header: t('planning.columns.status'),
      render: (p) => (
        <Badge
          status={planStatusToBadge(p.status)}
          label={PLAN_STATUS_LABELS[p.status]}
        />
      ),
    },
    {
      key: 'startDate',
      header: t('planning.columns.startDate'),
      render: (p) => <span className="text-sm text-gray-600 whitespace-nowrap">{formatDate(p.startDate)}</span>,
    },
    {
      key: 'endDate',
      header: t('planning.columns.endDate'),
      render: (p) => (
        <span className={`text-sm whitespace-nowrap ${isPastDue(p.endDate) && p.status !== 'COMPLETED' && p.status !== 'CANCELLED' ? 'text-status-critical font-medium' : 'text-gray-600'}`}>
          {formatDate(p.endDate)}
          {isPastDue(p.endDate) && p.status !== 'COMPLETED' && p.status !== 'CANCELLED' && (
            <AlertTriangle size={12} className="inline ml-1 text-status-critical" />
          )}
        </span>
      ),
    },
    {
      key: 'plots',
      header: t('planning.columns.plots'),
      render: (p) => (
        <span className="text-sm text-gray-700">{p.plotIds.length}</span>
      ),
    },
    {
      key: 'assignees',
      header: t('planning.columns.assignees'),
      render: (p) => (
        <span className="text-sm text-gray-700">
          {t('planning.assigneeCount', { count: p.assigneeIds.length })}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: t('planning.columns.createdAt'),
      render: (p) => (
        <span className="text-xs text-gray-500 whitespace-nowrap">{formatDate(p.createdAt)}</span>
      ),
    },
  ]

  const allPlans = data?.content ?? []
  // Plan.type is not yet in schema — filter is a no-op until BE adds it; safe fallback to show all
  const filteredPlans = activeTab === 'all'
    ? allPlans
    : allPlans.filter((p) => (p as unknown as Record<string, unknown>).type === activeTab)

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <PageHeader
        title={t('planning.pageTitle')}
        subtitle={data ? t('planning.totalPlans', { count: data.total }) : undefined}
        actions={
          hasPermission('PLAN_WRITE') || hasPermission('ADMIN_ACCESS') ? (
            <Button
              onClick={() => void navigate('/planning/new')}
            >
              <Plus size={16} className="mr-1.5" />
              {t('planning.createButton')}
            </Button>
          ) : undefined
        }
      />

      {/* Plan type tabs */}
      <Tabs
        tabs={PLAN_TABS}
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mb-5"
      />

      {/* Error state */}
      {isError && (
        <div className="p-6 text-red-600 bg-red-50 border border-red-200 rounded-xl mb-4">
          Không thể tải kế hoạch. Vui lòng thử lại.
        </div>
      )}

      {/* Plans table */}
      {!isError && (
        <DataTable
          columns={columns}
          data={filteredPlans}
          loading={isLoading}
          emptyText={t('planning.emptyText')}
          keyExtractor={(p) => p.id}
          sortable
        />
      )}
    </div>
  )
}
