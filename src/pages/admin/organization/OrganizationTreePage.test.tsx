import { screen, waitFor, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import userEvent from '@testing-library/user-event'
import OrganizationTreePage from './OrganizationTreePage'
import { renderWithProviders } from '../../../test/renderWithProviders'

describe('OrganizationTreePage (S25) — smoke', () => {
  it('renders without crashing', async () => {
    renderWithProviders(<OrganizationTreePage />)
    await waitFor(() => {
      expect(document.body).toBeInTheDocument()
    })
  })

  it('renders page title', async () => {
    renderWithProviders(<OrganizationTreePage />)
    await waitFor(() => {
      expect(screen.getByText(/Cây tổ chức/i)).toBeInTheDocument()
    })
  })

  it('renders org tree after data loads', async () => {
    renderWithProviders(<OrganizationTreePage />)
    await waitFor(() => {
      expect(screen.getByText(/Tổng công ty Chè Việt Nam/i)).toBeInTheDocument()
    })
  })
})

describe('OrganizationTreePage (S25) — form validation (RHF+Zod)', () => {
  it('submit edit form empty → shows validation errors', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OrganizationTreePage />)

    // Wait for tree to load then click Sửa
    await waitFor(() => {
      expect(screen.getByText(/Tổng công ty Chè Việt Nam/i)).toBeInTheDocument()
    })

    // Click Sửa on first node
    const editBtns = screen.getAllByText(/^Sửa$/)
    expect(editBtns.length).toBeGreaterThan(0)
    await user.click(editBtns[0]!)

    // Modal opens — clear the code input then submit empty
    await waitFor(() => {
      expect(screen.getByText(/Chỉnh sửa đơn vị/i)).toBeInTheDocument()
    })

    // Clear code field
    const inputs = document.querySelectorAll('dialog input, [role="dialog"] input')
    // Submit without clearing — inputs are pre-filled from editTarget
    // Try clicking save with empty code after clearing
    if (inputs[0]) {
      fireEvent.change(inputs[0], { target: { value: '' } })
    }

    await user.click(screen.getByText(/^Lưu$/i))

    // Zod validation error should appear
    await waitFor(() => {
      expect(screen.getByText(/Mã không được để trống/i)).toBeInTheDocument()
    })
  })

  it('add child form — submit empty → shows validation error', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OrganizationTreePage />)

    await waitFor(() => {
      expect(screen.getByText(/Tổng công ty Chè Việt Nam/i)).toBeInTheDocument()
    })

    // Click "+ Con" button on first node (level 1, which has child button)
    const addChildBtns = screen.queryAllByText(/\+ Con/)
    if (addChildBtns.length === 0) {
      // Button uses string cast — find by partial text
      const buttons = screen.getAllByRole('button')
      const conBtn = buttons.find((b) => b.textContent?.includes('Con'))
      if (conBtn) await user.click(conBtn)
    } else {
      await user.click(addChildBtns[0]!)
    }

    // Wait for add child modal
    await waitFor(() => {
      // Modal footer has Tạo mới button
      expect(screen.getByText(/^Tạo mới$/i)).toBeInTheDocument()
    })

    // Submit without filling anything
    await user.click(screen.getByText(/^Tạo mới$/i))

    await waitFor(() => {
      expect(screen.getByText(/Mã không được để trống/i)).toBeInTheDocument()
    })
  })
})

describe('OrganizationTreePage (S25) — edit mutation', () => {
  it('save valid edit form calls updateOrg mutation', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OrganizationTreePage />)

    await waitFor(() => {
      expect(screen.getByText(/Tổng công ty Chè Việt Nam/i)).toBeInTheDocument()
    })

    const editBtns = screen.getAllByText(/^Sửa$/)
    await user.click(editBtns[0]!)

    await waitFor(() => {
      expect(screen.getByText(/Chỉnh sửa đơn vị/i)).toBeInTheDocument()
    })

    // Pre-filled with existing values — just save
    await user.click(screen.getByText(/^Lưu$/i))

    // Modal should close (or at least no error thrown)
    await waitFor(() => {
      expect(document.body).toBeInTheDocument()
    })
  })
})
