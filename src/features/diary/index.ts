// diary feature public API

// Types
export type {
  ActivityType,
  ActivityStatus,
  TaskStatus,
  ActivitySummary,
  ActivityDetail,
  ActivityMaterial,
  ActivityPhoto,
  ActivityTask,
  ActivityListParams,
  CreateActivityRequest,
  AssignActivityRequest,
  AddMaterialRequest,
} from './types'

// Components
export { default as ActivityStatusBadge } from './components/ActivityStatusBadge'
export { default as TaskStatusBadge } from './components/TaskStatusBadge'

// Constants
export {
  ACTIVITY_TYPE_LABELS,
  ACTIVITY_STATUS_LABELS,
  TASK_STATUS_LABELS,
  ACTIVITY_TYPE_OPTIONS,
  ACTIVITY_STATUS_OPTIONS,
} from './constants/activityConfig'

// API hooks — queries
export { useActivities } from './api/useActivities'
export { useActivity } from './api/useActivity'
export { useActivityTasks } from './api/useActivityTasks'

// API hooks — mutations
export { useCreateActivity } from './api/useCreateActivity'
export { useAssignActivity } from './api/useAssignActivity'
export { useStartActivity } from './api/useStartActivity'
export { useSubmitActivity } from './api/useSubmitActivity'
export { useVerifyActivity } from './api/useVerifyActivity'
export { useCompleteActivity } from './api/useCompleteActivity'
export { useRejectActivity } from './api/useRejectActivity'
export { useAddMaterial } from './api/useAddMaterial'
export { useUploadActivityPhotos } from './api/useUploadActivityPhotos'
