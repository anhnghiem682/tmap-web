import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement, type ReactNode } from 'react'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import { useActivitySummary } from './useActivitySummary'
import { server } from '../../../mocks/server'
import { activitySummaryFixture } from '../../../mocks/handlers'

function makeWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 0 } } })
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children)
}

describe('useActivitySummary', () => {
  it('returns activity summary data on success', async () => {
    const { result } = renderHook(() => useActivitySummary(), {
      wrapper: makeWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.totalLast7d).toBe(activitySummaryFixture.totalLast7d)
    expect(result.current.data?.totalLast30d).toBe(activitySummaryFixture.totalLast30d)
    expect(result.current.data?.countByType).toEqual(activitySummaryFixture.countByType)
  })

  it('returns error state when API fails', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/dashboard/activity-summary', () => {
        return HttpResponse.json(
          { success: false, data: null, message: 'SERVER_ERROR' },
          { status: 500 },
        )
      }),
    )

    const { result } = renderHook(() => useActivitySummary(), {
      wrapper: makeWrapper(),
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
