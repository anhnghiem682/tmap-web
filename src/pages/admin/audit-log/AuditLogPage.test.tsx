import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import AuditLogPage from './AuditLogPage'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { server } from '../../../mocks/server'
import { auditLogsFixture } from '../../../mocks/handlers'

describe('AuditLogPage (S29)', () => {
  it('renders page title', async () => {
    renderWithProviders(<AuditLogPage />)
    await waitFor(() => {
      expect(screen.getByText(/Nhật ký kiểm tra/i)).toBeInTheDocument()
    })
  })

  it('renders audit log entries after data loads', async () => {
    renderWithProviders(<AuditLogPage />)
    await waitFor(() => {
      // Multiple entries may share same userFullName, use getAllByText
      expect(screen.getAllByText(auditLogsFixture[0]!.userFullName).length).toBeGreaterThan(0)
    })
    expect(screen.getAllByText(auditLogsFixture[1]!.userFullName).length).toBeGreaterThan(0)
  })

  it('shows loading state initially', () => {
    renderWithProviders(<AuditLogPage />)
    const table = document.querySelector('table')
    expect(table).toBeInTheDocument()
  })

  it('shows error state when API fails', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/admin/audit-logs', () =>
        HttpResponse.json({ success: false, data: null, message: 'SERVER_ERROR' }, { status: 500 }),
      ),
    )
    renderWithProviders(<AuditLogPage />)
    await waitFor(() => {
      expect(screen.getByText(/Lỗi máy chủ/i)).toBeInTheDocument()
    })
  })

  it('opens detail modal when detail button clicked', async () => {
    const user = userEvent.setup()
    renderWithProviders(<AuditLogPage />)
    await waitFor(() => {
      expect(screen.getAllByText(/Chi tiết/i).length).toBeGreaterThan(0)
    })
    await user.click(screen.getAllByText(/Chi tiết/i)[0]!)
    await waitFor(() => {
      expect(screen.getByText(/Chi tiết thay đổi/i)).toBeInTheDocument()
    })
  })

  it('renders entity type filter dropdown', async () => {
    renderWithProviders(<AuditLogPage />)
    await waitFor(() => {
      // Multiple comboboxes: entityType + action filters
      expect(screen.getAllByRole('combobox').length).toBeGreaterThanOrEqual(1)
    })
  })

  it('renders action badges for CREATE and UPDATE', async () => {
    renderWithProviders(<AuditLogPage />)
    await waitFor(() => {
      // Action labels are now shown in Vietnamese
      expect(screen.getByText('Tạo mới')).toBeInTheDocument()
    })
    expect(screen.getByText('Cập nhật')).toBeInTheDocument()
  })
})
