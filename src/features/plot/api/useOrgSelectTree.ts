import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'
import type { OrgSelectNode } from '../types'

export const useOrgSelectTree = () =>
  useQuery({
    queryKey: ['org-select-tree'],
    queryFn: async () => {
      const res = await apiClient.get('/organizations/select-tree')
      return res.data as OrgSelectNode[]
    },
    staleTime: 5 * 60 * 1000, // 5 phút cache
  })
