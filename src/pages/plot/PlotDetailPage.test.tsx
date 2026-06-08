import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import PlotDetailPage from './PlotDetailPage'
import { renderWithProviders } from '../../test/renderWithProviders'
import { server } from '../../mocks/server'
import { plotFixture } from '../../mocks/handlers'

const RENDER_OPTS = {
  initialEntries: ['/plots/1'],
  routePath: '/plots/:plotId',
}

describe('PlotDetailPage', () => {
  it('renders plot detail after data loads', async () => {
    renderWithProviders(<PlotDetailPage />, RENDER_OPTS)

    await waitFor(() => {
      expect(screen.getAllByText(plotFixture.name).length).toBeGreaterThan(0)
    })

    // Should show plot code in breadcrumb or info
    expect(screen.getAllByText(plotFixture.code).length).toBeGreaterThan(0)

    // Should show area info (plotFixture areaHa=1.2)
    expect(screen.getByText(/1.20 ha/i)).toBeInTheDocument()

    // Should show tea variety
    expect(screen.getByText(plotFixture.teaVarietyName!)).toBeInTheDocument()
  })

  it('renders not-found state when plot does not exist', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/plots/:plotId', () => {
        return HttpResponse.json(
          { success: false, data: null, message: 'PLOT_NOT_FOUND' },
          { status: 404 },
        )
      }),
    )

    renderWithProviders(<PlotDetailPage />, {
      initialEntries: ['/plots/999'],
      routePath: '/plots/:plotId',
    })

    await waitFor(() => {
      expect(screen.getByText(/Không tìm thấy lô chè/i)).toBeInTheDocument()
    })
  })

  it('renders back button in not-found state that can be clicked', async () => {
    const user = userEvent.setup()

    server.use(
      http.get('http://localhost:8080/api/v1/plots/:plotId', () => {
        return HttpResponse.json(
          { success: false, data: null, message: 'PLOT_NOT_FOUND' },
          { status: 404 },
        )
      }),
    )

    renderWithProviders(<PlotDetailPage />, {
      initialEntries: ['/plots/999'],
      routePath: '/plots/:plotId',
    })

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Quay lại danh sách/i })).toBeInTheDocument()
    })

    // Click should not throw
    await user.click(screen.getByRole('button', { name: /Quay lại danh sách/i }))
  })

  it('renders breadcrumb with map link after data loads', async () => {
    renderWithProviders(<PlotDetailPage />, RENDER_OPTS)

    await waitFor(() => {
      expect(screen.getAllByText(plotFixture.name).length).toBeGreaterThan(0)
    })

    expect(screen.getAllByRole('link', { name: /Bản đồ/i }).length).toBeGreaterThan(0)
  })

  it('renders plot code in breadcrumb after data loads', async () => {
    renderWithProviders(<PlotDetailPage />, RENDER_OPTS)

    await waitFor(() => {
      expect(screen.getAllByText(plotFixture.name).length).toBeGreaterThan(0)
    })

    expect(screen.getAllByText(plotFixture.code).length).toBeGreaterThan(0)
  })

  it('does not render coordinates section', async () => {
    renderWithProviders(<PlotDetailPage />, RENDER_OPTS)

    await waitFor(() => {
      expect(screen.getAllByText(plotFixture.name).length).toBeGreaterThan(0)
    })

    expect(screen.queryByText(/Tọa độ:/i)).not.toBeInTheDocument()
  })
})
