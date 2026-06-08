import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement, type ReactNode } from 'react'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import { useAlertTrend } from './useAlertTrend'
import { server } from '../../../mocks/server'
import { alertTrendFixture } from '../../../mocks/handlers'

function makeWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 0 } } })
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children)
}

describe('useAlertTrend', () => {
  it('returns alert trend data on success', async () => {
    const { result } = renderHook(() => useAlertTrend(), {
      wrapper: makeWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.totalOpen).toBe(alertTrendFixture.totalOpen)
    expect(result.current.data?.totalResolved).toBe(alertTrendFixture.totalResolved)
    expect(result.current.data?.items).toHaveLength(alertTrendFixture.items.length)
  })

  it('returns error state when API fails', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/dashboard/alert-trend', () => {
        return HttpResponse.json(
          { success: false, data: null, message: 'SERVER_ERROR' },
          { status: 500 },
        )
      }),
    )

    const { result } = renderHook(() => useAlertTrend(), {
      wrapper: makeWrapper(),
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
