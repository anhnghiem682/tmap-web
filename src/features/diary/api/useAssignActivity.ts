import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { ActivityDetail, AssignActivityRequest } from '../types'

export const useAssignActivity = (activityId: number) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (request: AssignActivityRequest) => {
      const res = await apiClient.patch(`/farming-activities/${activityId}/assign`, request)
      return res.data as ActivityDetail
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['farming-activities', activityId] })
      void queryClient.invalidateQueries({ queryKey: ['farming-activities'] })
    },
  })
}
