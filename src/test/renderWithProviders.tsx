import { type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Routes, Route, type MemoryRouterProps } from 'react-router-dom'
import { render, type RenderResult } from '@testing-library/react'

interface RenderOptions {
  initialEntries?: MemoryRouterProps['initialEntries']
  /**
   * Optional route pattern to wrap the component in a <Route>.
   * Useful for components that use useParams().
   * Example: routePath="/plots/:plotId"
   */
  routePath?: string
}

/**
 * Render a component wrapped with QueryClientProvider + MemoryRouter.
 * Creates a fresh QueryClient per test to isolate cache.
 *
 * When routePath is provided, the component is rendered inside a <Route>
 * so that useParams() works correctly.
 */
export function renderWithProviders(
  ui: ReactNode,
  { initialEntries = ['/'], routePath }: RenderOptions = {},
): RenderResult & { queryClient: QueryClient } {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        staleTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  })

  const content = routePath ? (
    <Routes>
      <Route path={routePath} element={ui} />
    </Routes>
  ) : ui

  const result = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        {content}
      </MemoryRouter>
    </QueryClientProvider>,
  )

  return { ...result, queryClient }
}
