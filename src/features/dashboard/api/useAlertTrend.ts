import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { AlertTrend } from '../types'

export const useAlertTrend = () =>
  useQuery({
    queryKey: ['dashboard', 'alert-trend'],
    queryFn: async () => {
      const res = await apiClient.get<AlertTrend>('/dashboard/alert-trend')
      return res.data
    },
    staleTime: 30_000,
  })
