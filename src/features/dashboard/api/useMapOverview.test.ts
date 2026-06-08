import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement, type ReactNode } from 'react'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import { useMapOverview } from './useMapOverview'
import { server } from '../../../mocks/server'
import { mapOverviewFixture } from '../../../mocks/handlers'

function makeWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 0 } } })
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children)
}

describe('useMapOverview', () => {
  it('returns map overview items on success', async () => {
    const { result } = renderHook(() => useMapOverview(), {
      wrapper: makeWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toHaveLength(mapOverviewFixture.length)
    expect(result.current.data?.[0]?.plotCode).toBe(mapOverviewFixture[0]!.plotCode)
  })

  it('returns error state when API fails', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/dashboard/map-overview', () => {
        return HttpResponse.json(
          { success: false, data: null, message: 'SERVER_ERROR' },
          { status: 500 },
        )
      }),
    )

    const { result } = renderHook(() => useMapOverview(), {
      wrapper: makeWrapper(),
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
