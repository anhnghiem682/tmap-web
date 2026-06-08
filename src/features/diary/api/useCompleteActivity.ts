import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { ActivityDetail } from '../types'

/** Requires DIARY_APPROVE permission */
export const useCompleteActivity = (activityId: number) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const res = await apiClient.patch(`/farming-activities/${activityId}/complete`)
      return res.data as ActivityDetail
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['farming-activities', activityId] })
      void queryClient.invalidateQueries({ queryKey: ['farming-activities'] })
    },
  })
}
