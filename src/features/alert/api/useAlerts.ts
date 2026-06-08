import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { PageResponse } from '../../../shared/types/api'
import type { AlertSummary, AlertListParams } from '../types'

export const useAlerts = (params: AlertListParams) =>
  useQuery({
    queryKey: ['alerts', params],
    queryFn: async () => {
      const res = await apiClient.get('/alerts', { params })
      return res.data as PageResponse<AlertSummary>
    },
  })
