import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'

export const useDeletePlot = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (plotId: number) => {
      await apiClient.delete(`/plots/${plotId}`)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['plots'] })
      void queryClient.invalidateQueries({ queryKey: ['plots-map'] })
    },
  })
}
