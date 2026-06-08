import { screen, waitFor } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse } from 'msw'
import TaskAssignmentPage from './TaskAssignmentPage'
import { renderWithProviders } from '../../test/renderWithProviders'
import { server } from '../../mocks/server'

describe('TaskAssignmentPage (S11) — smoke', () => {
  it('renders without crashing', async () => {
    renderWithProviders(<TaskAssignmentPage />)
    await waitFor(() => {
      expect(document.body).toBeInTheDocument()
    })
  })

  it('renders page title', async () => {
    renderWithProviders(<TaskAssignmentPage />)
    await waitFor(() => {
      expect(screen.getByText(/Phân công nhiệm vụ/i)).toBeInTheDocument()
    })
  })

  it('renders data table', async () => {
    renderWithProviders(<TaskAssignmentPage />)
    await waitFor(() => {
      const table = document.querySelector('table')
      expect(table).toBeInTheDocument()
    })
  })

  it('renders empty state when no tasks', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/farming-activities', () =>
        HttpResponse.json({
          success: true,
          data: { content: [], page: 0, size: 20, total: 0 },
          message: null,
        }),
      ),
    )
    renderWithProviders(<TaskAssignmentPage />)
    await waitFor(() => {
      expect(screen.getByText(/Không có dữ liệu/i)).toBeInTheDocument()
    })
  })
})
