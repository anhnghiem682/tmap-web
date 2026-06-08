import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { ActivityMaterial, AddMaterialRequest } from '../types'

export const useAddMaterial = (activityId: number) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (request: AddMaterialRequest) => {
      const res = await apiClient.post(`/farming-activities/${activityId}/materials`, request)
      return res.data as ActivityMaterial
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['farming-activities', activityId] })
    },
  })
}
