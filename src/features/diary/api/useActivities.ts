import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { PageResponse } from '../../../shared/types/api'
import type { ActivitySummary, ActivityListParams } from '../types'

export const useActivities = (params: ActivityListParams) =>
  useQuery({
    queryKey: ['farming-activities', params],
    queryFn: async () => {
      const res = await apiClient.get('/farming-activities', { params })
      return res.data as PageResponse<ActivitySummary>
    },
  })
