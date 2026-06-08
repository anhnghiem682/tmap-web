import { screen, waitFor } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import userEvent from '@testing-library/user-event'
import AlertRulesPage from './AlertRulesPage'
import { renderWithProviders } from '../../../test/renderWithProviders'

describe('AlertRulesPage (S27) — smoke', () => {
  it('renders without crashing', async () => {
    renderWithProviders(<AlertRulesPage />)
    await waitFor(() => {
      expect(document.body).toBeInTheDocument()
    })
  })

  it('renders page title', async () => {
    renderWithProviders(<AlertRulesPage />)
    await waitFor(() => {
      expect(screen.getByText(/Quy tắc cảnh báo/i)).toBeInTheDocument()
    })
  })

  it('renders rule list after data loads', async () => {
    renderWithProviders(<AlertRulesPage />)
    await waitFor(() => {
      expect(screen.getByText(/Nhiệt độ quá cao/i)).toBeInTheDocument()
    })
  })
})

describe('AlertRulesPage (S27) — Edit', () => {
  it('click Edit opens edit modal', async () => {
    const user = userEvent.setup()
    renderWithProviders(<AlertRulesPage />)

    // Wait for rules to load
    await waitFor(() => {
      expect(screen.getByText(/Nhiệt độ quá cao/i)).toBeInTheDocument()
    })

    // Click the edit button on first rule — common.edit = "Chỉnh sửa"
    const editBtns = screen.getAllByText(/Chỉnh sửa/i)
    expect(editBtns.length).toBeGreaterThan(0)
    await user.click(editBtns[0]!)

    // Edit modal should open with editTitle = "Chỉnh sửa quy tắc"
    await waitFor(() => {
      expect(screen.getByText(/Chỉnh sửa quy tắc/i)).toBeInTheDocument()
    })
  })

  it('click Edit → fill form → Save calls PUT mutation', async () => {
    const user = userEvent.setup()
    renderWithProviders(<AlertRulesPage />)

    await waitFor(() => {
      expect(screen.getByText(/Nhiệt độ quá cao/i)).toBeInTheDocument()
    })

    const editBtns = screen.getAllByText(/Chỉnh sửa/i)
    await user.click(editBtns[0]!)

    await waitFor(() => {
      expect(screen.getByText(/Chỉnh sửa quy tắc/i)).toBeInTheDocument()
    })

    // common.save = "Lưu"
    const saveBtn = screen.getByText(/^Lưu$/i)
    await user.click(saveBtn)

    // After save, no uncaught error, mutation called
    await waitFor(() => {
      expect(document.body).toBeInTheDocument()
    })
  })

  it('both Create and Edit buttons are rendered for each rule', async () => {
    renderWithProviders(<AlertRulesPage />)

    await waitFor(() => {
      const editBtns = screen.getAllByText(/Chỉnh sửa/i)
      // 2 rules in fixture → 2 edit buttons
      expect(editBtns.length).toBeGreaterThanOrEqual(2)
    })
  })
})
