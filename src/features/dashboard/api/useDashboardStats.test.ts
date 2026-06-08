import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement, type ReactNode } from 'react'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import { useDashboardStats } from './useDashboardStats'
import { server } from '../../../mocks/server'
import { dashboardStatsFixture } from '../../../mocks/handlers'

function makeWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 0 } } })
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children)
}

describe('useDashboardStats', () => {
  it('returns stats data on success', async () => {
    const { result } = renderHook(() => useDashboardStats(), {
      wrapper: makeWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.totalPlots).toBe(dashboardStatsFixture.totalPlots)
    expect(result.current.data?.openAlerts).toBe(dashboardStatsFixture.openAlerts)
    expect(result.current.data?.criticalAlerts).toBe(dashboardStatsFixture.criticalAlerts)
    expect(result.current.data?.activitiesLast7d).toBe(dashboardStatsFixture.activitiesLast7d)
  })

  it('returns error state when API fails', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/dashboard/stats', () => {
        return HttpResponse.json(
          { success: false, data: null, message: 'SERVER_ERROR' },
          { status: 500 },
        )
      }),
    )

    const { result } = renderHook(() => useDashboardStats(), {
      wrapper: makeWrapper(),
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
