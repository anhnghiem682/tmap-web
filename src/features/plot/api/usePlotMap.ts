import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { PlotMapItem } from '../types'

export const usePlotMap = () =>
  useQuery({
    queryKey: ['plots-map'],
    queryFn: async () => {
      const res = await apiClient.get('/plots/map')
      return res.data as PlotMapItem[]
    },
  })
