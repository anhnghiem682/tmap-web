import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import DeviceManagementPage from './DeviceManagementPage'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { server } from '../../../mocks/server'
import { devicesFixture } from '../../../mocks/handlers'

describe('DeviceManagementPage (S28)', () => {
  it('renders page title', async () => {
    renderWithProviders(<DeviceManagementPage />)
    await waitFor(() => {
      expect(screen.getByText(/Quản lý thiết bị/i)).toBeInTheDocument()
    })
  })

  it('renders device list after data loads', async () => {
    renderWithProviders(<DeviceManagementPage />)
    await waitFor(() => {
      expect(screen.getByText(devicesFixture[0]!.code)).toBeInTheDocument()
    })
    expect(screen.getByText(devicesFixture[1]!.code)).toBeInTheDocument()
  })

  it('shows loading state initially', () => {
    renderWithProviders(<DeviceManagementPage />)
    const table = document.querySelector('table')
    expect(table).toBeInTheDocument()
  })

  it('shows error state when API fails', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/admin/devices', () =>
        HttpResponse.json({ success: false, data: null, message: 'SERVER_ERROR' }, { status: 500 }),
      ),
    )
    renderWithProviders(<DeviceManagementPage />)
    await waitFor(() => {
      expect(screen.getByText(/Lỗi máy chủ/i)).toBeInTheDocument()
    })
  })

  it('opens create device modal when button clicked', async () => {
    const user = userEvent.setup()
    renderWithProviders(<DeviceManagementPage />)
    await waitFor(() => {
      expect(screen.getByText(/Thêm thiết bị/i)).toBeInTheDocument()
    })
    await user.click(screen.getByText(/Thêm thiết bị/i))
    await waitFor(() => {
      expect(screen.getByText(/Đăng ký thiết bị mới/i)).toBeInTheDocument()
    })
  })

  it('renders device type badges in list', async () => {
    renderWithProviders(<DeviceManagementPage />)
    await waitFor(() => {
      // Multiple tablets exist in fixture, use getAllByText
      expect(screen.getAllByText('Máy tính bảng').length).toBeGreaterThan(0)
    })
    expect(screen.getAllByText('Trạm quan trắc').length).toBeGreaterThan(0)
  })

  it('shows change status modal when action button clicked', async () => {
    const user = userEvent.setup()
    renderWithProviders(<DeviceManagementPage />)
    await waitFor(() => {
      expect(screen.getAllByText(/Đổi trạng thái/i).length).toBeGreaterThan(0)
    })
    await user.click(screen.getAllByText(/Đổi trạng thái/i)[0]!)
    await waitFor(() => {
      expect(screen.getByText(/Thay đổi trạng thái/i)).toBeInTheDocument()
    })
  })
})
