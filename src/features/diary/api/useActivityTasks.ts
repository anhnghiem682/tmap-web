import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { ActivityTask } from '../types'

export const useActivityTasks = (activityId: number | null) =>
  useQuery({
    queryKey: ['farming-activities', activityId, 'tasks'],
    queryFn: async () => {
      const res = await apiClient.get(`/farming-activities/${activityId}/tasks`)
      return res.data as ActivityTask[]
    },
    enabled: activityId != null,
  })
