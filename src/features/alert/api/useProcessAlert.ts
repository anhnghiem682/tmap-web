import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { AlertDetail } from '../types'

export const useProcessAlert = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (alertId: number) => {
      const res = await apiClient.patch(`/alerts/${alertId}/process`)
      return res.data as AlertDetail
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['alerts'] })
      void queryClient.invalidateQueries({ queryKey: ['alerts-summary'] })
    },
  })
}
