import { screen, waitFor } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import ProgressTrackingPage from './ProgressTrackingPage'
import { renderWithProviders } from '../../test/renderWithProviders'
import { server } from '../../mocks/server'
import { activitySummaryFixture } from '../../mocks/handlers'

describe('ProgressTrackingPage (S12)', () => {
  it('renders without crashing', async () => {
    renderWithProviders(<ProgressTrackingPage />)
    await waitFor(() => {
      expect(document.body).toBeInTheDocument()
    })
  })

  it('renders page title', async () => {
    renderWithProviders(<ProgressTrackingPage />)
    await waitFor(() => {
      expect(screen.getByText(/Theo dõi tiến độ/i)).toBeInTheDocument()
    })
  })

  it('renders overall progress after data loads', async () => {
    renderWithProviders(<ProgressTrackingPage />)
    await waitFor(() => {
      expect(screen.getByText(/Tiến độ tổng thể/i)).toBeInTheDocument()
    })
  })

  it('renders activity counts from fixture', async () => {
    renderWithProviders(<ProgressTrackingPage />)
    await waitFor(() => {
      expect(
        screen.getAllByText(activitySummaryFixture.totalLast7d.toString()).length,
      ).toBeGreaterThan(0)
    })
  })

  it('shows error state when API fails', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/dashboard/activity-summary', () =>
        HttpResponse.json({ success: false, data: null, message: 'SERVER_ERROR' }, { status: 500 }),
      ),
    )
    renderWithProviders(<ProgressTrackingPage />)
    await waitFor(() => {
      expect(screen.getByText(/Lỗi máy chủ/i)).toBeInTheDocument()
    })
  })
})
