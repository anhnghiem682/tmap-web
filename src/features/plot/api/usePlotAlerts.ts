import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { PageResponse } from '../../../shared/types/api'
import type { AlertSummary } from '../../alert/types'

export interface PlotAlertsParams {
  page?: number
  size?: number
  severity?: string
}

export const usePlotAlerts = (
  plotId: number | undefined,
  params?: PlotAlertsParams,
) =>
  useQuery({
    queryKey: ['plot-alerts', plotId, params],
    queryFn: async () => {
      const res = await apiClient.get(`/plots/${plotId!}/alerts`, { params })
      return res.data as PageResponse<AlertSummary>
    },
    enabled: !!plotId,
  })
