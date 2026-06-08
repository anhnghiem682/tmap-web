import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { AlertDetail, AssignAlertRequest } from '../types'

export const useAssignAlert = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ alertId, request }: { alertId: number; request: AssignAlertRequest }) => {
      const res = await apiClient.patch(`/alerts/${alertId}/assign`, request)
      return res.data as AlertDetail
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['alerts'] })
      void queryClient.invalidateQueries({ queryKey: ['alerts-summary'] })
    },
  })
}
