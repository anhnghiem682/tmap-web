import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { AlertSeverityCount } from '../types'

export const useAlertSummary = () =>
  useQuery({
    queryKey: ['alerts-summary'],
    queryFn: async () => {
      const res = await apiClient.get('/alerts/summary')
      return res.data as AlertSeverityCount
    },
  })
