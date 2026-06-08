import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { AlertDetail, ResolveAlertRequest } from '../types'

export const useResolveAlert = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ alertId, request }: { alertId: number; request: ResolveAlertRequest }) => {
      const res = await apiClient.patch(`/alerts/${alertId}/resolve`, request)
      return res.data as AlertDetail
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['alerts'] })
      void queryClient.invalidateQueries({ queryKey: ['alerts-summary'] })
    },
  })
}
