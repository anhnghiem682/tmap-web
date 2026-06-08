/**
 * useDashboardAlerts — thin wrapper over useAlerts với refetchInterval cho dashboard
 * Tái dụng useAlerts logic, chỉ thêm refetchInterval: 30_000
 */
import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { PageResponse } from '../../../shared/types/api'
import type { AlertSummary, AlertListParams } from '../../alert/types'

export const useDashboardAlerts = (params: AlertListParams) =>
  useQuery({
    queryKey: ['alerts', params],
    queryFn: async () => {
      const res = await apiClient.get('/alerts', { params })
      return res.data as PageResponse<AlertSummary>
    },
    refetchInterval: 30_000,
  })
