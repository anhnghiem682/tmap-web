import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { Plot, CreatePlotRequest } from '../types'

export const useCreatePlot = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (request: CreatePlotRequest) => {
      const res = await apiClient.post('/plots', request)
      return res.data as Plot
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['plots'] })
      void queryClient.invalidateQueries({ queryKey: ['plots-map'] })
    },
  })
}
