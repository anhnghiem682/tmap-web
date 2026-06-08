import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Camera, CheckCircle2, Package } from 'lucide-react'
import { toast } from '../../shared/lib/toast'
import {
  useActivity,
  useAssignActivity,
  useStartActivity,
  useSubmitActivity,
  useVerifyActivity,
  useCompleteActivity,
  useRejectActivity,
  ActivityStatusBadge,
  TaskStatusBadge,
  ACTIVITY_TYPE_LABELS,
} from '../../features/diary'
import type { ActivityStatus } from '../../features/diary'
import { usePermission } from '../../shared/hooks/usePermission'
import Button from '../../shared/components/Button'
import Card from '../../shared/components/Card'
import Tabs from '../../shared/components/Tabs'
import EmptyState from '../../shared/components/EmptyState'
import LoadingSpinner from '../../shared/components/LoadingSpinner'

// Timeline steps theo state machine
const TIMELINE_STEPS: { status: ActivityStatus; label: string }[] = [
  { status: 'DRAFT', label: 'Tạo' },
  { status: 'ASSIGNED', label: 'Giao' },
  { status: 'IN_PROGRESS', label: 'Bắt đầu' },
  { status: 'SUBMITTED', label: 'Nộp' },
  { status: 'VERIFIED', label: 'Kiểm tra' },
  { status: 'COMPLETED', label: 'Hoàn thành' },
]

const STATUS_ORDER: Record<ActivityStatus, number> = {
  DRAFT: 0,
  ASSIGNED: 1,
  IN_PROGRESS: 2,
  SUBMITTED: 3,
  VERIFIED: 4,
  COMPLETED: 5,
}

type TabKey = 'info' | 'materials' | 'photos' | 'tasks'

function AssignModal({
  onClose,
  onConfirm,
  loading,
}: {
  onClose: () => void
  onConfirm: (assignedTo: number) => void
  loading: boolean
}) {
  const [value, setValue] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const id = parseInt(value, 10)
    if (!isNaN(id) && id > 0) {
      onConfirm(id)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-[500]"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 w-[360px] max-w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base font-semibold text-gray-900 mb-4">Giao việc</h3>
        <form onSubmit={handleSubmit}>
          <label
            htmlFor="assign-user-id"
            className="block text-sm text-gray-600 font-medium mb-1"
          >
            ID người thực hiện
          </label>
          <input
            id="assign-user-id"
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Nhập ID người thực hiện"
            className="w-full px-3 py-2 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600"
            autoFocus
          />
          <div className="flex gap-3 mt-4 justify-end">
            <Button type="button" variant="secondary" size="md" onClick={onClose}>
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              disabled={loading || !value}
            >
              Xác nhận
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function DiaryDetailPage() {
  const { activityId: activityIdParam } = useParams<{ activityId: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<TabKey>('info')
  const [showAssignModal, setShowAssignModal] = useState(false)

  const id = parseInt(activityIdParam ?? '', 10)
  const isValidId = !Number.isNaN(id) && id > 0

  const canWrite = usePermission('DIARY_WRITE')
  const canApprove = usePermission('DIARY_APPROVE')

  const { data: activity, isLoading, isError, error } = useActivity(isValidId ? id : null)

  const assignMutation = useAssignActivity(isValidId ? id : 0)
  const startMutation = useStartActivity(isValidId ? id : 0)
  const submitMutation = useSubmitActivity(isValidId ? id : 0)
  const verifyMutation = useVerifyActivity(isValidId ? id : 0)
  const completeMutation = useCompleteActivity(isValidId ? id : 0)
  const rejectMutation = useRejectActivity(isValidId ? id : 0)

  const handleStart = () => {
    startMutation.mutate(undefined, {
      onError: (err) => {
        toast.error(
          'Không thể bắt đầu: ' +
            (err instanceof Error ? err.message : 'Lỗi không xác định'),
        )
      },
    })
  }

  const handleSubmit = () => {
    submitMutation.mutate(undefined, {
      onError: (err) => {
        toast.error(
          'Không thể nộp kết quả: ' +
            (err instanceof Error ? err.message : 'Lỗi không xác định'),
        )
      },
    })
  }

  const handleVerify = () => {
    verifyMutation.mutate(undefined, {
      onError: (err) => {
        toast.error(
          'Không thể duyệt: ' +
            (err instanceof Error ? err.message : 'Lỗi không xác định'),
        )
      },
    })
  }

  const handleReject = () => {
    rejectMutation.mutate(undefined, {
      onError: (err) => {
        toast.error(
          'Không thể trả lại: ' +
            (err instanceof Error ? err.message : 'Lỗi không xác định'),
        )
      },
    })
  }

  const handleComplete = () => {
    completeMutation.mutate(undefined, {
      onError: (err) => {
        toast.error(
          'Không thể hoàn thành: ' +
            (err instanceof Error ? err.message : 'Lỗi không xác định'),
        )
      },
    })
  }

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (!isValidId) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <Card className="max-w-sm w-full text-center" padding="p-8">
          <p className="text-sm text-gray-600 mb-4">ID nhật ký không hợp lệ.</p>
          <Button
            variant="primary"
            size="md"
            onClick={() => void navigate('/diary')}
            leftIcon={<ArrowLeft size={14} />}
          >
            Quay lại danh sách
          </Button>
        </Card>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size={40} />
      </div>
    )
  }

  if (isError || !activity) {
    return (
      <div className="p-6">
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error instanceof Error ? error.message : 'Không thể tải thông tin hoạt động'}
        </div>
      </div>
    )
  }

  const currentStep = STATUS_ORDER[activity.status]
  const typeName = ACTIVITY_TYPE_LABELS[activity.activityType]

  const tabs: { id: TabKey; label: string; count?: number }[] = [
    { id: 'info', label: 'Thông tin' },
    { id: 'materials', label: 'Vật tư', count: activity.materials.length },
    { id: 'photos', label: 'Ảnh', count: activity.photos.length },
    { id: 'tasks', label: 'Công việc', count: activity.tasks.length },
  ]

  // Check if SPRAY type (phun thuốc BVTV) — show isolation day info
  const isPesticide = activity.activityType === 'SPRAY'

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 mb-4 text-sm" aria-label="Breadcrumb">
        <Link
          to="/diary"
          className="text-weather-700 hover:text-weather-800 font-medium transition-colors"
        >
          Nhật ký
        </Link>
        <span className="text-gray-300 mx-1">/</span>
        <span className="text-gray-500">{typeName}</span>
        <span className="text-gray-300 mx-1">/</span>
        <span className="font-mono text-xs text-gray-900 bg-gray-100 px-2 py-0.5 rounded">
          {activity.plotCode}
        </span>
      </nav>

      {/* Two-col layout: left content (60%) + right media (40%) */}
      <div className="flex gap-5 flex-col lg:flex-row">
        {/* Left — main content */}
        <div className="flex-1 min-w-0 space-y-5">
          {/* Header card */}
          <Card>
            {/* Title + actions row */}
            <div className="flex items-start justify-between flex-wrap gap-3 mb-5">
              <div>
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <h1 className="text-xl font-semibold text-gray-900 m-0">{typeName}</h1>
                  <ActivityStatusBadge status={activity.status} />
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {activity.plotName}{' '}
                  <span className="font-mono text-xs text-gray-400">({activity.plotCode})</span>
                  {activity.organizationName ? ` — ${activity.organizationName}` : ''}
                </p>
              </div>

              {/* Action buttons theo trạng thái + permission */}
              <div className="flex gap-2 flex-wrap">
                {canWrite && activity.status === 'DRAFT' && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setShowAssignModal(true)}
                  >
                    Giao việc
                  </Button>
                )}
                {canWrite && activity.status === 'ASSIGNED' && (
                  <Button
                    variant="primary"
                    size="sm"
                    loading={startMutation.isPending}
                    onClick={handleStart}
                  >
                    Bắt đầu
                  </Button>
                )}
                {canWrite && activity.status === 'IN_PROGRESS' && (
                  <Button
                    variant="primary"
                    size="sm"
                    loading={submitMutation.isPending}
                    onClick={handleSubmit}
                  >
                    Nộp kết quả
                  </Button>
                )}
                {canApprove && activity.status === 'SUBMITTED' && (
                  <>
                    <Button
                      variant="primary"
                      size="sm"
                      loading={verifyMutation.isPending}
                      onClick={handleVerify}
                    >
                      Duyệt
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      loading={rejectMutation.isPending}
                      onClick={handleReject}
                    >
                      Trả lại
                    </Button>
                  </>
                )}
                {canApprove && activity.status === 'VERIFIED' && (
                  <Button
                    variant="primary"
                    size="sm"
                    loading={completeMutation.isPending}
                    onClick={handleComplete}
                  >
                    Hoàn thành
                  </Button>
                )}
              </div>
            </div>

            {/* Timeline */}
            <div className="flex items-center overflow-x-auto pb-1">
              {TIMELINE_STEPS.map((step, idx) => {
                const stepOrder = STATUS_ORDER[step.status]
                const isDone = stepOrder < currentStep
                const isCurrent = stepOrder === currentStep
                return (
                  <div
                    key={step.status}
                    className="flex items-center"
                    style={{ flex: idx < TIMELINE_STEPS.length - 1 ? 1 : 'none' }}
                  >
                    <div className="flex flex-col items-center gap-1">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 border-2 ${
                          isDone
                            ? 'bg-tea-700 border-tea-700 text-white'
                            : isCurrent
                            ? 'bg-weather-600 border-weather-600 text-white'
                            : 'bg-gray-100 border-gray-200 text-gray-400'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 size={14} className="text-white" />
                        ) : (
                          idx + 1
                        )}
                      </div>
                      <span
                        className={`text-[11px] whitespace-nowrap ${
                          isCurrent
                            ? 'text-weather-700 font-semibold'
                            : isDone
                            ? 'text-tea-700 font-medium'
                            : 'text-gray-400'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                    {idx < TIMELINE_STEPS.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 mx-1 mb-5 ${
                          isDone ? 'bg-tea-300' : 'bg-gray-200'
                        }`}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </Card>

          {/* BVTV isolation info */}
          {isPesticide && (
            <div className="px-4 py-3 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-700 flex items-center gap-2">
              <span className="font-medium">Lưu ý BVTV:</span>
              {activity.plannedAt ? (
                <span>
                  Ngày cách ly sau phun:{' '}
                  <span className="font-semibold">
                    {formatDate(activity.plannedAt)}
                  </span>
                  . Kiểm tra nhãn sản phẩm để xác định ngày thu hái an toàn.
                </span>
              ) : (
                <span>Kiểm tra nhãn sản phẩm để biết ngày cách ly và ngày thu hái dự kiến.</span>
              )}
            </div>
          )}

          {/* Tabs card */}
          <Card variant="flush">
            <div className="px-5 pt-4">
              <Tabs
                tabs={tabs}
                activeTab={activeTab}
                onChange={(id) => setActiveTab(id as TabKey)}
              />
            </div>

            <div className="p-5">
              {/* Tab: Thông tin */}
              {activeTab === 'info' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: 'Kế hoạch thực hiện', value: formatDate(activity.plannedAt) },
                    { label: 'Bắt đầu lúc', value: formatDate(activity.startedAt) },
                    { label: 'Hoàn thành lúc', value: formatDate(activity.completedAt) },
                    { label: 'Nộp lúc', value: formatDate(activity.submittedAt) },
                    { label: 'Người thực hiện', value: activity.assigneeName ?? '—' },
                    { label: 'Người kiểm tra', value: activity.verifiedByName ?? '—' },
                    {
                      label: 'Tọa độ GPS',
                      value:
                        activity.gpsLat != null && activity.gpsLng != null
                          ? `${activity.gpsLat.toFixed(6)}, ${activity.gpsLng.toFixed(6)}`
                          : '—',
                    },
                  ].map(({ label, value }) => (
                    <div key={label} className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-[11px] font-medium text-gray-400 uppercase tracking-wide mb-1">
                        {label}
                      </div>
                      <div className="text-sm text-gray-900">{value}</div>
                    </div>
                  ))}
                  {activity.notes && (
                    <div className="col-span-full p-3 bg-gray-50 rounded-lg">
                      <div className="text-[11px] font-medium text-gray-400 uppercase tracking-wide mb-1">
                        Ghi chú
                      </div>
                      <div className="text-sm text-gray-900 whitespace-pre-wrap">
                        {activity.notes}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Vật tư */}
              {activeTab === 'materials' && (
                <>
                  {activity.materials.length === 0 ? (
                    <EmptyState
                      icon={<Package size={32} className="text-gray-300" />}
                      title="Chưa có vật tư nào được ghi nhận"
                    />
                  ) : (
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-gray-200">
                          {['Tên vật tư', 'Loại', 'Số lượng', 'Đơn vị'].map((col) => (
                            <th
                              key={col}
                              className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wide"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {activity.materials.map((mat) => (
                          <tr
                            key={mat.id}
                            className="border-b border-gray-100 hover:bg-gray-50"
                          >
                            <td className="px-3 py-2.5 font-medium text-gray-900">
                              {mat.materialName}
                            </td>
                            <td className="px-3 py-2.5 text-gray-600">{mat.materialType ?? '—'}</td>
                            <td className="px-3 py-2.5 text-gray-600">{mat.quantity ?? '—'}</td>
                            <td className="px-3 py-2.5 text-gray-600">{mat.unit ?? '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </>
              )}

              {/* Tab: Ảnh */}
              {activeTab === 'photos' && (
                <>
                  {activity.photos.length === 0 ? (
                    <EmptyState
                      icon={<Camera size={32} className="text-gray-300" />}
                      title="Chưa có ảnh nào được tải lên"
                    />
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {activity.photos.map((photo) => (
                        <div
                          key={photo.id}
                          className="rounded-lg overflow-hidden border border-gray-200 bg-gray-100 aspect-[4/3] flex items-center justify-center"
                        >
                          {photo.fileUrl ? (
                            <img
                              src={photo.fileUrl}
                              alt={`Ảnh ${photo.id}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-xs text-gray-400">Không có ảnh</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Tab: Tasks */}
              {activeTab === 'tasks' && (
                <>
                  {activity.tasks.length === 0 ? (
                    <EmptyState
                      icon={<CheckCircle2 size={32} className="text-gray-300" />}
                      title="Chưa có task nào"
                    />
                  ) : (
                    <div className="flex flex-col gap-3">
                      {activity.tasks.map((task) => (
                        <div
                          key={task.id}
                          className="p-4 border border-gray-200 rounded-lg bg-gray-50 hover:bg-white transition-colors"
                        >
                          <div className="flex items-start justify-between gap-3 flex-wrap">
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-gray-900 mb-1">{task.title}</div>
                              {task.description && (
                                <div className="text-sm text-gray-600">{task.description}</div>
                              )}
                              {task.assigneeName && (
                                <div className="text-xs text-gray-400 mt-1">
                                  Người thực hiện: {task.assigneeName}
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-1">
                              <TaskStatusBadge status={task.status} />
                              {task.dueAt && (
                                <span className="text-[11px] text-gray-400">
                                  Hạn: {formatDate(task.dueAt)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </Card>

          {/* Back button */}
          <div>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<ArrowLeft size={14} />}
              onClick={() => void navigate('/diary')}
            >
              Quay lại danh sách
            </Button>
          </div>
        </div>

        {/* Right — media / summary (40%) */}
        <div className="lg:w-[38%] lg:min-w-[280px] lg:max-w-[440px] space-y-4">
          {/* Quick info card */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1 h-5 bg-tea-500 rounded-full flex-shrink-0" />
              <h3 className="text-base font-bold text-gray-900">Tóm tắt hoạt động</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Loại hoạt động</span>
                <span className="text-sm font-medium text-gray-900">{typeName}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Lô chè</span>
                <span className="text-sm font-medium text-gray-900">{activity.plotName}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Kế hoạch</span>
                <span className="text-sm text-gray-700">{formatDate(activity.plannedAt)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Người thực hiện</span>
                <span className="text-sm text-gray-700">{activity.assigneeName ?? '—'}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-gray-500">Trạng thái</span>
                <ActivityStatusBadge status={activity.status} />
              </div>
            </div>
          </Card>

          {/* Photo preview */}
          {activity.photos.length > 0 && (
            <Card>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-5 bg-tea-500 rounded-full flex-shrink-0" />
                <h3 className="text-base font-bold text-gray-900">Ảnh ({activity.photos.length})</h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {activity.photos.slice(0, 4).map((photo) => (
                  <div
                    key={photo.id}
                    className="aspect-square rounded-md overflow-hidden bg-gray-100 border border-gray-200"
                  >
                    {photo.fileUrl ? (
                      <img
                        src={photo.fileUrl}
                        alt={`Ảnh ${photo.id}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                        N/A
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {activity.photos.length > 4 && (
                <button
                  className="mt-2 text-xs text-weather-700 hover:underline"
                  onClick={() => setActiveTab('photos')}
                >
                  Xem thêm {activity.photos.length - 4} ảnh
                </button>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Assign modal */}
      {showAssignModal && (
        <AssignModal
          onClose={() => setShowAssignModal(false)}
          onConfirm={(assignedTo) => {
            assignMutation.mutate(
              { assignedTo },
              {
                onSuccess: () => setShowAssignModal(false),
                onError: (err) => {
                  toast.error(
                    'Không thể giao việc: ' +
                      (err instanceof Error ? err.message : 'Lỗi không xác định'),
                  )
                },
              },
            )
          }}
          loading={assignMutation.isPending}
        />
      )}
    </div>
  )
}

