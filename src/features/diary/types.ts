/**
 * Diary feature types — nhật ký canh tác domain types
 * Source: backend FarmingActivityController + 08-tmap-product-structure.md
 */

export type ActivityType =
  | 'SPRAY'
  | 'FERTILIZE'
  | 'WEED'
  | 'PRUNE'
  | 'HARVEST'
  | 'OTHER'

export type ActivityStatus =
  | 'DRAFT'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'SUBMITTED'
  | 'VERIFIED'
  | 'COMPLETED'

export type TaskStatus =
  | 'CREATED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'REVIEW'
  | 'DONE'

export interface ActivitySummary {
  id: number
  activityType: ActivityType
  status: ActivityStatus
  plotId: number
  plotCode: string
  plotName: string
  organizationId: number
  organizationName?: string
  assignedTo?: number
  assigneeName?: string
  plannedAt?: string
  startedAt?: string
  completedAt?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface ActivityMaterial {
  id: number
  materialName: string
  materialType?: string
  quantity?: number
  unit?: string
}

export interface ActivityPhoto {
  id: number
  fileKey: string
  fileUrl?: string
  takenAt?: string
  gpsLat?: number
  gpsLng?: number
}

export interface ActivityTask {
  id: number
  title: string
  description?: string
  assigneeId?: number
  assigneeName?: string
  status: TaskStatus
  dueAt?: string
  completedAt?: string
}

export interface ActivityDetail extends ActivitySummary {
  gpsLat?: number
  gpsLng?: number
  materials: ActivityMaterial[]
  photos: ActivityPhoto[]
  tasks: ActivityTask[]
  verifiedBy?: number
  verifiedByName?: string
  verifiedAt?: string
  submittedAt?: string
}

export interface ActivityListParams {
  page?: number
  size?: number
  status?: ActivityStatus
  activityType?: ActivityType
  plotId?: number
  plannedFrom?: string
  plannedTo?: string
  fromDate?: string
  toDate?: string
  search?: string
}

export interface CreateActivityRequest {
  plotId: number
  organizationId: number
  activityType: ActivityType
  plannedAt?: string
  notes?: string
  assignedTo?: number
}

export interface AssignActivityRequest {
  assignedTo: number
}

export interface AddMaterialRequest {
  materialName: string
  materialType?: string
  quantity?: number
  unit?: string
}
