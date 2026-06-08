import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { AlertDetail } from '../types'

export const useAlert = (alertId: number | null) =>
  useQuery({
    queryKey: ['alerts', alertId],
    queryFn: async () => {
      const res = await apiClient.get(`/alerts/${alertId}`)
      return res.data as AlertDetail
    },
    enabled: alertId !== null,
  })
