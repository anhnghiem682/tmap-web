import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { ActivitySummary } from '../types'

export const useActivitySummary = () =>
  useQuery({
    queryKey: ['dashboard', 'activity-summary'],
    queryFn: async () => {
      const res = await apiClient.get<ActivitySummary>('/dashboard/activity-summary')
      return res.data
    },
    staleTime: 30_000,
  })
