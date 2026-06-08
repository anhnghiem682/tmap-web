import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { Plot, UpdatePlotStatusRequest } from '../types'

export const useUpdatePlotStatus = (plotId: number) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (request: UpdatePlotStatusRequest) => {
      const res = await apiClient.patch(`/plots/${plotId}/status`, request)
      return res.data as Plot
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['plots'] })
      void queryClient.invalidateQueries({ queryKey: ['plot', plotId] })
      void queryClient.invalidateQueries({ queryKey: ['plot-summary', plotId] })
      void queryClient.invalidateQueries({ queryKey: ['plots-map'] })
    },
  })
}
