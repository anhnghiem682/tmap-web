import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { PlotSummary } from '../types'

export const usePlotSummary = (plotId: number | undefined) =>
  useQuery({
    queryKey: ['plot-summary', plotId],
    queryFn: async () => {
      const res = await apiClient.get(`/plots/${plotId}/summary`)
      return res.data as PlotSummary
    },
    enabled: plotId != null,
  })
