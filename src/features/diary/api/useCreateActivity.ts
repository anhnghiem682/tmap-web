import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { ActivityDetail, CreateActivityRequest } from '../types'

export const useCreateActivity = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (request: CreateActivityRequest) => {
      const res = await apiClient.post('/farming-activities', request)
      return res.data as ActivityDetail
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['farming-activities'] })
    },
  })
}
