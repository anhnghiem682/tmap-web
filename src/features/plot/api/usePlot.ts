import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { Plot } from '../types'

export const usePlot = (plotId: number | string | undefined) =>
  useQuery({
    queryKey: ['plot', plotId],
    queryFn: async () => {
      const res = await apiClient.get(`/plots/${plotId}`)
      return res.data as Plot
    },
    enabled: plotId != null,
  })
