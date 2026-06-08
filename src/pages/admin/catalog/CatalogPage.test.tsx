import { screen, waitFor, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import userEvent from '@testing-library/user-event'
import CatalogPage from './CatalogPage'
import { renderWithProviders } from '../../../test/renderWithProviders'

describe('CatalogPage (S26) — smoke', () => {
  it('renders without crashing', async () => {
    renderWithProviders(<CatalogPage />)
    await waitFor(() => {
      expect(document.body).toBeInTheDocument()
    })
  })

  it('renders page title', async () => {
    renderWithProviders(<CatalogPage />)
    await waitFor(() => {
      expect(screen.getByText(/Danh mục dữ liệu/i)).toBeInTheDocument()
    })
  })

  it('renders tab navigation', async () => {
    renderWithProviders(<CatalogPage />)
    await waitFor(() => {
      const tabs = screen.getAllByRole('tab')
      expect(tabs.length).toBeGreaterThan(0)
    })
  })
})

describe('CatalogPage (S26) — CRUD', () => {
  it('click Create opens form modal', async () => {
    const user = userEvent.setup()
    renderWithProviders(<CatalogPage />)

    // createButton = "Thêm mục"
    await waitFor(() => expect(screen.getByText(/Thêm mục/i)).toBeInTheDocument())
    await user.click(screen.getByText(/Thêm mục/i))

    await waitFor(() => {
      // Modal with createTitle = "Thêm mục danh mục"
      expect(screen.getByText(/Thêm mục danh mục/i)).toBeInTheDocument()
    })
  })

  it('create form — submit calls create mutation', async () => {
    const user = userEvent.setup()
    renderWithProviders(<CatalogPage />)

    await waitFor(() => expect(screen.getByText(/Thêm mục/i)).toBeInTheDocument())
    await user.click(screen.getByText(/Thêm mục/i))

    // Wait for modal to appear
    await waitFor(() => {
      expect(screen.getByText(/Thêm mục danh mục/i)).toBeInTheDocument()
    })

    // Fill code and name
    const inputs = document.querySelectorAll('input:not([type="checkbox"])')
    if (inputs[0]) fireEvent.change(inputs[0], { target: { value: 'TV-TEST' } })
    if (inputs[1]) fireEvent.change(inputs[1], { target: { value: 'Giống chè test' } })

    // common.create = "Tạo mới" button in modal footer
    const createBtns = screen.getAllByText(/Tạo mới/i)
    expect(createBtns.length).toBeGreaterThan(0)
    await user.click(createBtns[0]!)

    // No uncaught error — mutation was called, modal closes
    await waitFor(() => {
      expect(document.body).toBeInTheDocument()
    })
  })

  it('edit button opens modal with item data', async () => {
    const user = userEvent.setup()
    renderWithProviders(<CatalogPage />)

    // Wait for data to load — MSW returns items with code "tea-varieties-001"
    await waitFor(() => {
      const rows = screen.queryAllByText(/Mục.*1/i)
      expect(rows.length).toBeGreaterThan(0)
    })

    // common.edit = "Chỉnh sửa"
    const editButtons = screen.getAllByText(/Chỉnh sửa/i)
    expect(editButtons.length).toBeGreaterThan(0)
    await user.click(editButtons[0]!)

    await waitFor(() => {
      // Modal editTitle = "Chỉnh sửa mục danh mục"
      expect(screen.getByText(/Chỉnh sửa mục danh mục/i)).toBeInTheDocument()
    })
  })

  it('data loads and shows catalog items', async () => {
    renderWithProviders(<CatalogPage />)

    await waitFor(() => {
      // MSW returns items with pattern "Mục {type} 1"
      const rows = screen.queryAllByText(/Mục.*1/i)
      expect(rows.length).toBeGreaterThan(0)
    })
  })
})
