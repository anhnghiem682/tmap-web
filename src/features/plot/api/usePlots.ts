import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { PageResponse } from '../../../shared/types/api'
import type { Plot, PlotListParams } from '../types'

export const usePlots = (params: PlotListParams) =>
  useQuery({
    queryKey: ['plots', params],
    queryFn: async () => {
      const res = await apiClient.get('/plots', { params })
      return res.data as PageResponse<Plot>
    },
  })
