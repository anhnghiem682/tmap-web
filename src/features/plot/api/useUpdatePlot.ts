import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { Plot, UpdatePlotRequest } from '../types'

export const useUpdatePlot = (plotId: number) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (request: UpdatePlotRequest) => {
      const res = await apiClient.put(`/plots/${plotId}`, request)
      return res.data as Plot
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['plots'] })
      void queryClient.invalidateQueries({ queryKey: ['plot', plotId] })
      void queryClient.invalidateQueries({ queryKey: ['plots-map'] })
    },
  })
}
