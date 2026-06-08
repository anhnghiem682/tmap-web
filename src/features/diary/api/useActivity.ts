import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { ActivityDetail } from '../types'

export const useActivity = (activityId: number | null) =>
  useQuery({
    queryKey: ['farming-activities', activityId],
    queryFn: async () => {
      const res = await apiClient.get(`/farming-activities/${activityId}`)
      return res.data as ActivityDetail
    },
    enabled: activityId != null,
  })
