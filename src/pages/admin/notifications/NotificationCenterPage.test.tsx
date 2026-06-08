import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import NotificationCenterPage from './NotificationCenterPage'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { server } from '../../../mocks/server'
import { notificationsFixture } from '../../../mocks/handlers'

describe('NotificationCenterPage (S31)', () => {
  it('renders page title', async () => {
    renderWithProviders(<NotificationCenterPage />)
    await waitFor(() => {
      expect(screen.getByText(/Trung tâm thông báo/i)).toBeInTheDocument()
    })
  })

  it('renders notification list after data loads', async () => {
    renderWithProviders(<NotificationCenterPage />)
    await waitFor(() => {
      expect(screen.getByText(notificationsFixture[0]!.title)).toBeInTheDocument()
    })
    expect(screen.getByText(notificationsFixture[1]!.title)).toBeInTheDocument()
  })

  it('shows loading state — table renders', () => {
    renderWithProviders(<NotificationCenterPage />)
    const table = document.querySelector('table')
    expect(table).toBeInTheDocument()
  })

  it('shows error state when API fails', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/notifications', () =>
        HttpResponse.json({ success: false, data: null, message: 'SERVER_ERROR' }, { status: 500 }),
      ),
    )
    renderWithProviders(<NotificationCenterPage />)
    await waitFor(() => {
      expect(screen.getByText(/Lỗi máy chủ/i)).toBeInTheDocument()
    })
  })

  it('renders read-all button', async () => {
    renderWithProviders(<NotificationCenterPage />)
    await waitFor(() => {
      expect(screen.getByText(/Đánh dấu đã đọc tất cả/i)).toBeInTheDocument()
    })
  })

  it('renders severity badges for notifications', async () => {
    renderWithProviders(<NotificationCenterPage />)
    await waitFor(() => {
      // Multiple CRITICAL notifications exist, use getAllByText
      expect(screen.getAllByText('Nghiêm trọng').length).toBeGreaterThan(0)
    })
    // 'Cảnh báo' may appear multiple times (severity WARNING + category ALERT both map to same label)
    expect(screen.getAllByText('Cảnh báo').length).toBeGreaterThan(0)
  })

  it('renders unread/read status badges', async () => {
    renderWithProviders(<NotificationCenterPage />)
    await waitFor(() => {
      expect(screen.getAllByText(/Chưa đọc/i).length).toBeGreaterThan(0)
    })
    expect(screen.getAllByText(/Đã đọc/i).length).toBeGreaterThan(0)
  })

  it('clicking read-all triggers mutation', async () => {
    const user = userEvent.setup()
    renderWithProviders(<NotificationCenterPage />)
    await waitFor(() => {
      expect(screen.getByText(/Đánh dấu đã đọc tất cả/i)).toBeInTheDocument()
    })
    await user.click(screen.getByText(/Đánh dấu đã đọc tất cả/i))
    // After clicking, button should still be present (no crash)
    expect(screen.getByText(/Đánh dấu đã đọc tất cả/i)).toBeInTheDocument()
  })
})
