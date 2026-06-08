/**
 * useDashboardActivities — thin wrapper over useActivities với refetchInterval cho dashboard
 * Tái dụng useActivities logic, chỉ thêm refetchInterval: 30_000
 */
import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { PageResponse } from '../../../shared/types/api'
import type { ActivitySummary, ActivityListParams } from '../../diary/types'

export const useDashboardActivities = (params: ActivityListParams) =>
  useQuery({
    queryKey: ['farming-activities', params],
    queryFn: async () => {
      const res = await apiClient.get('/farming-activities', { params })
      return res.data as PageResponse<ActivitySummary>
    },
    refetchInterval: 30_000,
  })
