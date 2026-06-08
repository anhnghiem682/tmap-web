import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement, type ReactNode } from 'react'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import { usePlot } from './usePlot'
import { server } from '../../../mocks/server'
import { plotFixture } from '../../../mocks/handlers'

function makeWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children)
}

describe('usePlot', () => {
  it('returns plot data on success', async () => {
    const { result } = renderHook(() => usePlot(plotFixture.id), {
      wrapper: makeWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.code).toBe(plotFixture.code)
    expect(result.current.data?.name).toBe(plotFixture.name)
    expect(result.current.data?.status).toBe('ACTIVE')
  })

  it('returns error state when plot not found', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/plots/:plotId', () => {
        return HttpResponse.json(
          { success: false, data: null, message: 'PLOT_NOT_FOUND' },
          { status: 404 },
        )
      }),
    )

    const { result } = renderHook(() => usePlot(999), {
      wrapper: makeWrapper(),
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })

  it('does not fetch when plotId is undefined', () => {
    const { result } = renderHook(() => usePlot(undefined), {
      wrapper: makeWrapper(),
    })

    // Query is disabled — should stay idle/loading but never fetch
    expect(result.current.isFetching).toBe(false)
    expect(result.current.data).toBeUndefined()
  })
})
