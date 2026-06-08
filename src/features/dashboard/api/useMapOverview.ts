import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { MapOverviewItem } from '../types'

export const useMapOverview = () =>
  useQuery({
    queryKey: ['dashboard', 'map-overview'],
    queryFn: async () => {
      const res = await apiClient.get<MapOverviewItem[]>('/dashboard/map-overview')
      return res.data
    },
    staleTime: 30_000,
    refetchInterval: 120_000,
  })
