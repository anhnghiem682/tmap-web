import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement, type ReactNode } from 'react'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import { usePlots } from './usePlots'
import { server } from '../../../mocks/server'
import { plotsFixture, plotFixture, plotFixture2 } from '../../../mocks/handlers'
import type { ApiResponse, PageResponse } from '../../../shared/types/api'
import type { Plot } from '../types'

function makeWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: qc }, children)
}

function paginated(content: Plot[]): ApiResponse<PageResponse<Plot>> {
  return { success: true, data: { content, page: 0, size: 20, total: content.length }, message: null }
}

describe('usePlots', () => {
  it('returns plot list on success', async () => {
    const { result } = renderHook(() => usePlots({ page: 0, size: 20 }), {
      wrapper: makeWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.content).toHaveLength(15)
    expect(result.current.data?.content[0]?.code).toBe(plotsFixture[0]!.code)
    expect(result.current.data?.content[1]?.code).toBe(plotsFixture[1]!.code)
  })

  it('filters by status when status param provided', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/plots', ({ request }) => {
        const url = new URL(request.url)
        if (url.searchParams.get('status') === 'ACTIVE') {
          return HttpResponse.json(paginated([plotFixture]))
        }
        return HttpResponse.json(paginated([plotFixture, plotFixture2]))
      }),
    )

    const { result } = renderHook(() => usePlots({ page: 0, size: 20, status: 'ACTIVE' }), {
      wrapper: makeWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.content).toHaveLength(1)
    expect(result.current.data?.content[0]?.status).toBe('ACTIVE')
  })

  it('returns error state when API fails', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/plots', () => {
        return HttpResponse.json(
          { success: false, data: null, message: 'SERVER_ERROR' },
          { status: 500 },
        )
      }),
    )

    const { result } = renderHook(() => usePlots({ page: 0, size: 20 }), {
      wrapper: makeWrapper(),
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
