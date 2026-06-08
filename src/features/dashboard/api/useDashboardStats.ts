import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { DashboardStats } from '../types'

export const useDashboardStats = () =>
  useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      const res = await apiClient.get<DashboardStats>('/dashboard/stats')
      return res.data
    },
    staleTime: 30_000,
    refetchInterval: 60_000,
  })
