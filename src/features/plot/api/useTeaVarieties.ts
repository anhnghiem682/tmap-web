import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { TeaVarietyOption } from '../types'

export const useTeaVarieties = () =>
  useQuery({
    queryKey: ['tea-varieties'],
    queryFn: async () => {
      const res = await apiClient.get('/tea-varieties')
      return res.data as TeaVarietyOption[]
    },
    staleTime: 10 * 60 * 1000, // 10 phút cache
  })
