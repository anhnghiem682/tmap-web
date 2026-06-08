import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Plus, CheckSquare, PlayCircle, CheckCircle2, AlertCircle } from 'lucide-react'
import { useAuthStore } from '../../shared/stores/authStore'
import PageHeader from '../../shared/components/PageHeader'
import DataTable, { type Column } from '../../shared/components/DataTable'
import StatCard from '../../shared/components/StatCard'
import Badge from '../../shared/components/Badge'
import Button from '../../shared/components/Button'
import Modal from '../../shared/components/Modal'
import FormField from '../../shared/components/FormField'
import { inputStyle } from '../../shared/components/inputStyle'
import apiClient from '../../shared/lib/api'
import type { PageResponse } from '../../shared/types/api'

interface FarmingActivity {
  id: number
  code: string
  plotCode: string
  activityType: string
  status: string
  assignedUserId: number | null
  assignedUserName: string | null
  startDate: string
  endDate: string
}

function useActivities() {
  return useQuery({
    queryKey: ['task-activities'],
    queryFn: async () => {
      const res = await apiClient.get<PageResponse<FarmingActivity>>('/farming-activities')
      return res.data
    },
  })
}

function useAssignActivity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, userId }: { id: number; userId: number }) => {
      await apiClient.patch(`/farming-activities/${id}/assign`, { userId })
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['task-activities'] }),
  })
}

// Map activity status → Badge variant
function statusToBadge(s: string): React.ComponentProps<typeof Badge>['status'] {
  switch (s) {
    case 'COMPLETED': return 'normal'
    case 'IN_PROGRESS': return 'monitor'
    case 'ASSIGNED': return 'info'
    case 'CANCELLED': return 'offline'
    default: return 'draft'
  }
}

const STATUS_LABELS: Record<string, string> = {
  COMPLETED: 'Hoàn thành',
  IN_PROGRESS: 'Đang thực hiện',
  ASSIGNED: 'Đã giao',
  DRAFT: 'Nháp',
  CANCELLED: 'Đã hủy',
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function isPastDue(endDate: string, status: string): boolean {
  return new Date(endDate) < new Date() && status !== 'COMPLETED' && status !== 'CANCELLED'
}

export default function TaskAssignmentPage() {
  const { t } = useTranslation()
  const { hasPermission } = useAuthStore()
  const [assignTarget, setAssignTarget] = useState<FarmingActivity | null>(null)
  const [assigneeId, setAssigneeId] = useState('')

  const { data, isLoading, isError } = useActivities()
  const assignActivity = useAssignActivity()

  if (!hasPermission('DIARY_WRITE') && !hasPermission('ADMIN_ACCESS')) {
    return (
      <div className="p-6">
        <p className="text-status-critical text-sm">{t('error.unauthorized')}</p>
      </div>
    )
  }

  const handleAssign = async () => {
    if (!assignTarget || !assigneeId) return
    await assignActivity.mutateAsync({ id: assignTarget.id, userId: parseInt(assigneeId, 10) })
    setAssignTarget(null)
    setAssigneeId('')
  }

  // Derived KPI counts
  const activities = data?.content ?? []
  const totalCount = data?.total ?? 0
  const inProgressCount = activities.filter((a) => a.status === 'IN_PROGRESS').length
  const completedCount = activities.filter((a) => a.status === 'COMPLETED').length
  const overdueCount = activities.filter((a) => isPastDue(a.endDate, a.status)).length

  const columns: Column<FarmingActivity>[] = [
    {
      key: 'code',
      header: t('tasks.fields.code'),
      render: (a) => <span className="font-mono text-xs text-gray-700">{a.code}</span>,
    },
    {
      key: 'plotCode',
      header: t('tasks.fields.plot'),
      render: (a) => <span className="text-sm text-gray-700">{a.plotCode}</span>,
    },
    {
      key: 'activityType',
      header: t('tasks.fields.activityType'),
      render: (a) => (
        <Badge status="info" label={a.activityType} />
      ),
    },
    {
      key: 'status',
      header: t('common.status'),
      render: (a) => (
        <Badge
          status={statusToBadge(a.status)}
          label={STATUS_LABELS[a.status] ?? a.status}
        />
      ),
    },
    {
      key: 'assignedUser',
      header: t('tasks.fields.assignedUser'),
      render: (a) =>
        a.assignedUserName ? (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-tea-100 text-tea-700 text-xs font-medium flex items-center justify-center flex-shrink-0">
              {a.assignedUserName.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm text-gray-700">{a.assignedUserName}</span>
          </div>
        ) : (
          <span className="text-sm text-gray-400">{t('tasks.unassigned')}</span>
        ),
    },
    {
      key: 'startDate',
      header: t('tasks.fields.startDate'),
      render: (a) => <span className="text-sm text-gray-600 whitespace-nowrap">{formatDate(a.startDate)}</span>,
    },
    {
      key: 'endDate',
      header: 'Hạn kết thúc',
      render: (a) => (
        <span className={`text-sm whitespace-nowrap ${isPastDue(a.endDate, a.status) ? 'text-status-critical font-medium' : 'text-gray-600'}`}>
          {formatDate(a.endDate)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: t('common.action'),
      width: '120px',
      render: (a) => (
        <Button size="sm" onClick={() => setAssignTarget(a)}>
          {t('tasks.actions.assign')}
        </Button>
      ),
    },
  ]

  if (isError) {
    return (
      <div className="p-6">
        <p className="text-status-critical text-sm">{t('error.serverError')}</p>
      </div>
    )
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <PageHeader
        title={t('tasks.title')}
        subtitle={data ? t('tasks.total', { count: data.total }) : undefined}
        actions={
          hasPermission('DIARY_WRITE') || hasPermission('ADMIN_ACCESS') ? (
            <Button>
              <Plus size={16} className="mr-1.5" />
              {t('tasks.actions.assign')}
            </Button>
          ) : undefined
        }
      />

      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Tổng nhiệm vụ"
          value={totalCount}
          icon={<CheckSquare size={18} />}
        />
        <StatCard
          label="Đang thực hiện"
          value={inProgressCount}
          icon={<PlayCircle size={18} />}
          status="monitor"
        />
        <StatCard
          label="Hoàn thành"
          value={completedCount}
          icon={<CheckCircle2 size={18} />}
          status="normal"
        />
        <StatCard
          label="Quá hạn"
          value={overdueCount}
          icon={<AlertCircle size={18} />}
          status={overdueCount > 0 ? 'critical' : 'normal'}
        />
      </div>

      {/* Tasks table */}
      <DataTable
        columns={columns}
        data={activities}
        loading={isLoading}
        emptyText={t('common.noData')}
        keyExtractor={(a) => a.id}
        sortable
      />

      {/* Assign modal */}
      <Modal
        open={Boolean(assignTarget)}
        title={t('tasks.assignModal.title')}
        onClose={() => { setAssignTarget(null); setAssigneeId('') }}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => { setAssignTarget(null); setAssigneeId('') }}>
              {t('common.cancel')}
            </Button>
            <Button
              loading={assignActivity.isPending}
              disabled={!assigneeId}
              onClick={() => void handleAssign()}
            >
              {t('common.confirm')}
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600 mb-3">
          {t('tasks.assignModal.activity')}: <strong className="text-gray-900">{assignTarget?.code}</strong>
        </p>
        <FormField label={t('tasks.assignModal.assigneeId')} required>
          <input
            style={inputStyle}
            type="number"
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            placeholder={t('tasks.assignModal.assigneeIdPlaceholder')}
          />
        </FormField>
      </Modal>
    </div>
  )
}
