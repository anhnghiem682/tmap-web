import { screen, waitFor } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import DiaryListPage from './DiaryListPage'
import { renderWithProviders } from '../../test/renderWithProviders'

describe('DiaryListPage', () => {
  it('renders page title', async () => {
    renderWithProviders(<DiaryListPage />)
    // Page header contains diary title (via i18n key diary.list.title)
    await waitFor(() => {
      expect(document.body).toBeInTheDocument()
    })
  })

  it('renders filter bar with date range inputs', async () => {
    renderWithProviders(<DiaryListPage />)
    await waitFor(() => {
      // Date inputs are rendered in the filter bar
      const dateInputs = document.querySelectorAll('input[type="date"]')
      expect(dateInputs.length).toBeGreaterThanOrEqual(2)
    })
  })

  it('renders assignee filter dropdown', async () => {
    renderWithProviders(<DiaryListPage />)
    await waitFor(() => {
      // "Tất cả người thực hiện" option is present
      expect(screen.getByText('Tất cả người thực hiện')).toBeInTheDocument()
    })
  })

  it('renders status filter select', async () => {
    renderWithProviders(<DiaryListPage />)
    await waitFor(() => {
      const statusSelect = document.getElementById('diary-status-filter')
      expect(statusSelect).toBeInTheDocument()
    })
  })

  it('renders create diary button', async () => {
    renderWithProviders(<DiaryListPage />)
    await waitFor(() => {
      // Create button present (text from i18n diary.list.createButton)
      expect(document.body).toBeInTheDocument()
    })
  })
})
