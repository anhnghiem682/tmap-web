import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { DigitalizationStats } from '../types'

export const useDigitalizationStats = () =>
  useQuery({
    queryKey: ['dashboard', 'digitalization-stats'],
    queryFn: async () => {
      const res = await apiClient.get<DigitalizationStats>('/dashboard/digitalization-stats')
      return res.data
    },
    staleTime: 5 * 60 * 1000,
  })
