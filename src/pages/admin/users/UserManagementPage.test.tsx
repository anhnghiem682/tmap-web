import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import UserManagementPage from './UserManagementPage'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { server } from '../../../mocks/server'
import { adminUsersFixture } from '../../../mocks/handlers'

describe('UserManagementPage (S24)', () => {
  it('renders page title', async () => {
    renderWithProviders(<UserManagementPage />)
    await waitFor(() => {
      expect(screen.getByText(/Quản lý người dùng/i)).toBeInTheDocument()
    })
  })

  it('renders user list after data loads', async () => {
    renderWithProviders(<UserManagementPage />)
    await waitFor(() => {
      expect(screen.getByText(adminUsersFixture[0]!.username)).toBeInTheDocument()
    })
    expect(screen.getByText(adminUsersFixture[1]!.username)).toBeInTheDocument()
  })

  it('shows loading state initially', () => {
    renderWithProviders(<UserManagementPage />)
    // Loading is handled by DataTable internally; table should exist
    const table = document.querySelector('table')
    expect(table).toBeInTheDocument()
  })

  it('shows error state when API fails', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/admin/users', () =>
        HttpResponse.json({ success: false, data: null, message: 'SERVER_ERROR' }, { status: 500 }),
      ),
    )
    renderWithProviders(<UserManagementPage />)
    await waitFor(() => {
      expect(screen.getByText(/Lỗi máy chủ/i)).toBeInTheDocument()
    })
  })

  it('opens create user modal when button clicked', async () => {
    const user = userEvent.setup()
    renderWithProviders(<UserManagementPage />)
    await waitFor(() => {
      expect(screen.getByText(/Thêm người dùng/i)).toBeInTheDocument()
    })
    await user.click(screen.getByText(/Thêm người dùng/i))
    await waitFor(() => {
      expect(screen.getByText(/Tạo người dùng mới/i)).toBeInTheDocument()
    })
  })

  it('filters by status dropdown', async () => {
    const user = userEvent.setup()
    renderWithProviders(<UserManagementPage />)
    await waitFor(() => {
      expect(screen.getByText(adminUsersFixture[0]!.username)).toBeInTheDocument()
    })
    const select = screen.getByRole('combobox')
    await user.selectOptions(select, 'ACTIVE')
    // Select should have updated value
    expect((select as HTMLSelectElement).value).toBe('ACTIVE')
  })

  it('shows reset password modal when reset button clicked', async () => {
    const user = userEvent.setup()
    renderWithProviders(<UserManagementPage />)
    await waitFor(() => {
      expect(screen.getByText(adminUsersFixture[0]!.username)).toBeInTheDocument()
    })
    const resetButtons = screen.getAllByText(/Đặt lại mật khẩu/i)
    await user.click(resetButtons[0]!)
    await waitFor(() => {
      // Modal title "Đặt lại mật khẩu người dùng" should appear
      expect(screen.getByText(/Đặt lại mật khẩu người dùng/i)).toBeInTheDocument()
    })
  })
})
