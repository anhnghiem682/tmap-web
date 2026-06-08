import { screen, waitFor } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import WorkflowConfigPage from './WorkflowConfigPage'
import { renderWithProviders } from '../../../test/renderWithProviders'

describe('WorkflowConfigPage (S30) — smoke', () => {
  it('renders without crashing', async () => {
    renderWithProviders(<WorkflowConfigPage />)
    await waitFor(() => {
      expect(document.body).toBeInTheDocument()
    })
  })

  it('renders page title', async () => {
    renderWithProviders(<WorkflowConfigPage />)
    await waitFor(() => {
      expect(screen.getByText(/Cấu hình quy trình/i)).toBeInTheDocument()
    })
  })

  it('renders workflow list after data loads', async () => {
    renderWithProviders(<WorkflowConfigPage />)
    await waitFor(() => {
      // First workflow displayName in workflowConfigsFixture
      const items = screen.getAllByText(/Hoạt động canh tác/i)
      expect(items.length).toBeGreaterThanOrEqual(1)
    })
  })
})
