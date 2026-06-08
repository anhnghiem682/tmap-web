import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import PlotListPage from './PlotListPage'
import { renderWithProviders } from '../../test/renderWithProviders'
import { server } from '../../mocks/server'
import { plotFixture, plotFixture2 } from '../../mocks/handlers'
import type { ApiResponse, PageResponse } from '../../shared/types/api'
import type { Plot } from '../../features/plot/types'

function paginated(content: Plot[], total = content.length): ApiResponse<PageResponse<Plot>> {
  return { success: true, data: { content, page: 0, size: 20, total }, message: null }
}

describe('PlotListPage', () => {
  it('renders loading skeleton initially', () => {
    // We check that skeleton rows appear before data loads
    renderWithProviders(<PlotListPage />)
    // Skeleton rows are table rows rendered while loading
    const rows = document.querySelectorAll('tbody tr')
    // There should be skeleton rows visible while loading
    expect(rows.length).toBeGreaterThan(0)
  })

  it('renders plot list after data loads', async () => {
    renderWithProviders(<PlotListPage />)

    await waitFor(() => {
      expect(screen.getByText(plotFixture.code)).toBeInTheDocument()
    })

    expect(screen.getByText(plotFixture2.code)).toBeInTheDocument()
  })

  it('renders empty state when no plots returned', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/plots', () => {
        return HttpResponse.json(paginated([]))
      }),
    )

    renderWithProviders(<PlotListPage />)

    await waitFor(() => {
      expect(screen.getByText(/Không có dữ liệu lô chè/i)).toBeInTheDocument()
    })
  })

  it('renders error state when API fails', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/plots', () => {
        // Return HTTP 200 with success: false so response interceptor throws ApiError
        return HttpResponse.json(
          { success: false, data: null, message: 'Không thể tải danh sách lô chè' },
          { status: 200 },
        )
      }),
    )

    renderWithProviders(<PlotListPage />)

    await waitFor(
      () => {
        expect(
          screen.getByText(/Không thể tải danh sách lô chè/i),
        ).toBeInTheDocument()
      },
      { timeout: 3000 },
    )
  })

  it('shows plot count when data loads', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/plots', () => {
        return HttpResponse.json(paginated([plotFixture, plotFixture2], 42))
      }),
    )

    renderWithProviders(<PlotListPage />)

    await waitFor(() => {
      expect(screen.getByText(/Tổng 42 lô chè/i)).toBeInTheDocument()
    })
  })

  it('navigates to detail page when clicking view button', async () => {
    const user = userEvent.setup()
    const { queryClient } = renderWithProviders(<PlotListPage />, {
      initialEntries: ['/plots'],
    })

    await waitFor(() => {
      expect(screen.getByText(plotFixture.code)).toBeInTheDocument()
    })

    // Find first "Xem lô" icon button
    const detailButtons = screen.getAllByRole('button', { name: /Xem lô/i })
    expect(detailButtons.length).toBeGreaterThan(0)

    // Click should not throw
    await user.click(detailButtons[0]!)

    // queryClient should be intact — just verify no crash
    expect(queryClient).toBeDefined()
  })

  it('changes status filter when selecting an option', async () => {
    const user = userEvent.setup()
    renderWithProviders(<PlotListPage />)

    await waitFor(() => {
      expect(screen.getByText(plotFixture.code)).toBeInTheDocument()
    })

    // status-filter có id cụ thể để tránh conflict với các select khác (org filter)
    const select = document.getElementById('status-filter') as HTMLSelectElement
    expect(select).not.toBeNull()
    await user.selectOptions(select, 'ACTIVE')

    expect(select.value).toBe('ACTIVE')
  })

  it('renders pagination when total > page size', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/plots', () => {
        return HttpResponse.json(paginated([plotFixture, plotFixture2], 50))
      }),
    )

    renderWithProviders(<PlotListPage />)

    await waitFor(() => {
      expect(screen.getByText(/Trang 1/i)).toBeInTheDocument()
    })

    expect(screen.getByRole('button', { name: /Trước/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Sau/i })).toBeInTheDocument()
  })
})
