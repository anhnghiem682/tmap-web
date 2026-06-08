import type { ActivityType, ActivityStatus, TaskStatus } from '../types'

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  SPRAY:     'Phun thuốc',
  FERTILIZE: 'Bón phân',
  WEED:      'Làm cỏ',
  PRUNE:     'Đốn cây',
  HARVEST:   'Thu hái',
  OTHER:     'Khác',
}

export const ACTIVITY_STATUS_LABELS: Record<ActivityStatus, string> = {
  DRAFT:       'Nháp',
  ASSIGNED:    'Đã giao',
  IN_PROGRESS: 'Đang thực hiện',
  SUBMITTED:   'Đã nộp',
  VERIFIED:    'Đã kiểm tra',
  COMPLETED:   'Hoàn thành',
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  CREATED:     'Mới tạo',
  ASSIGNED:    'Đã giao',
  IN_PROGRESS: 'Đang làm',
  REVIEW:      'Chờ duyệt',
  DONE:        'Xong',
}

export const ACTIVITY_TYPE_OPTIONS: { value: ActivityType | ''; label: string }[] = [
  { value: '', label: 'Tất cả loại' },
  { value: 'SPRAY',     label: 'Phun thuốc' },
  { value: 'FERTILIZE', label: 'Bón phân' },
  { value: 'WEED',      label: 'Làm cỏ' },
  { value: 'PRUNE',     label: 'Đốn cây' },
  { value: 'HARVEST',   label: 'Thu hái' },
  { value: 'OTHER',     label: 'Khác' },
]

export const ACTIVITY_STATUS_OPTIONS: { value: ActivityStatus | ''; label: string }[] = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'DRAFT',       label: 'Nháp' },
  { value: 'ASSIGNED',    label: 'Đã giao' },
  { value: 'IN_PROGRESS', label: 'Đang thực hiện' },
  { value: 'SUBMITTED',   label: 'Đã nộp' },
  { value: 'VERIFIED',    label: 'Đã kiểm tra' },
  { value: 'COMPLETED',   label: 'Hoàn thành' },
]
