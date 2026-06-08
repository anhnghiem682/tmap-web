import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { AlertDetail, CreateAlertRequest } from '../types'

export const useCreateAlert = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (request: CreateAlertRequest) => {
      const res = await apiClient.post('/alerts', request)
      return res.data as AlertDetail
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['alerts'] })
      void queryClient.invalidateQueries({ queryKey: ['alerts-summary'] })
    },
  })
}
