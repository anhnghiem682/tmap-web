import { screen, waitFor } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import DashboardPage from './DashboardPage'
import { renderWithProviders } from '../../test/renderWithProviders'
import { server } from '../../mocks/server'
import {
  dashboardStatsFixture,
} from '../../mocks/handlers'
import { useAuthStore } from '../../shared/stores/authStore'

describe('DashboardPage', () => {
  beforeEach(() => {
    useAuthStore.getState().setAuth('mock-token', {
      id: 1,
      username: 'admin',
      fullName: 'Nguyễn Văn Admin',
      email: 'admin@vinatea.vn',
      orgId: 1,
      orgPath: '/1/',
      roles: ['SUPER_ADMIN'],
      permissions: ['DASHBOARD_READ', 'WEATHER_READ'],
    })
  })

  it('renders KPI section', () => {
    renderWithProviders(<DashboardPage />)
    expect(screen.getByText(/Trạng thái chung/i)).toBeInTheDocument()
  })

  it('renders KPI labels after data loads', async () => {
    renderWithProviders(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText(/Tổng diện tích/i)).toBeInTheDocument()
    })

    expect(screen.getByText(/Tổng số lô/i)).toBeInTheDocument()
    expect(screen.getByText(/Đang canh tác/i)).toBeInTheDocument()
    // "Thu hoạch" appears in KPI and TrangThaiChung, so use getAllByText
    expect(screen.getAllByText(/Thu hoạch/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/Dừng/i)).toBeInTheDocument()
  })

  it('renders KPI row with total plots count', async () => {
    renderWithProviders(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText(/Tổng số lô/i)).toBeInTheDocument()
    })

    // The value for total plots should be visible (may appear multiple times — KPI card + zone tab badge)
    expect(
      screen.getAllByText(dashboardStatsFixture.totalPlots.toString()).length,
    ).toBeGreaterThan(0)
  })

  it('renders total area KPI with formatted value', async () => {
    renderWithProviders(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText(/Tổng diện tích/i)).toBeInTheDocument()
    })

    // Formatted area value (toFixed(1))
    expect(
      screen.getByText(Number(dashboardStatsFixture.totalAreaHa).toFixed(1)),
    ).toBeInTheDocument()
  })

  it('renders active plots KPI count', async () => {
    renderWithProviders(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText(/Đang canh tác/i)).toBeInTheDocument()
    })

    expect(
      screen.getAllByText(dashboardStatsFixture.activePlots.toString()).length,
    ).toBeGreaterThan(0)
  })

  it('shows alert ribbon when there are open alerts', async () => {
    renderWithProviders(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText(/Lô cần kiểm tra/i)).toBeInTheDocument()
    })

    expect(screen.getAllByText(/Xem chi tiết/i).length).toBeGreaterThan(0)
  })

  it('renders TrangThaiChung section', async () => {
    renderWithProviders(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText(/Trạng thái chung/i)).toBeInTheDocument()
    })

    expect(screen.getByText(/Đang thu hoạch/i)).toBeInTheDocument()
    expect(screen.getByText(/Đang phun thuốc/i)).toBeInTheDocument()
    expect(screen.getByText(/Đang có sâu bệnh/i)).toBeInTheDocument()
    // "Bình thường" may appear multiple times in page
    expect(screen.getAllByText(/Bình thường/i).length).toBeGreaterThan(0)
  })

  it('renders KhuyenNghi section', async () => {
    renderWithProviders(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText(/Khuyến nghị vận hành/i)).toBeInTheDocument()
    })
  })

  it('renders weather forecast chart section', async () => {
    renderWithProviders(<DashboardPage />)

    await waitFor(() => {
      expect(
        screen.getByText(/Dự báo thời tiết & lượng mưa 07 ngày tới/i),
      ).toBeInTheDocument()
    })
    expect(screen.getByText(/Xem chi tiết thời tiết/i)).toBeInTheDocument()
  })

  it('renders weather chart day labels', async () => {
    renderWithProviders(<DashboardPage />)

    // Wait for weather data to load and chart to render
    await waitFor(() => {
      expect(
        screen.getByText(/Dự báo thời tiết & lượng mưa 07 ngày tới/i),
      ).toBeInTheDocument()
    })

    // Chart renders condition chips below the recharts area — verify at least one is present
    const conditionChips = document.querySelectorAll('.flex.flex-wrap.gap-2.mt-3 > div')
    expect(conditionChips.length).toBeGreaterThan(0)
  })

  it('shows KhuyenNghi critical warnings when criticalAlerts > 0', async () => {
    renderWithProviders(<DashboardPage />)

    // dashboardStatsFixture.criticalAlerts = 2 > 0
    await waitFor(() => {
      expect(
        screen.getByText(/cảnh báo nguy cơ cao/i),
      ).toBeInTheDocument()
    })

    expect(
      screen.getByText(/Kiểm tra lô có cảnh báo sâu bệnh trong tuần/i),
    ).toBeInTheDocument()
  })

  it('renders activity type data in TrangThaiChung from fixture', async () => {
    renderWithProviders(<DashboardPage />)

    // Wait for activity data to load — harvest count "4 lô" should appear
    // activitySummaryFixture.countByType.HARVEST = 4
    await waitFor(() => {
      const spans = document.querySelectorAll('span')
      const found = Array.from(spans).some(
        (s) => s.textContent?.trim() === '4 lô'
      )
      expect(found).toBe(true)
    })
  })

  it('hides alert ribbon when openAlerts = 0', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/dashboard/stats', () =>
        HttpResponse.json({
          success: true,
          data: { ...dashboardStatsFixture, openAlerts: 0 },
          message: null,
        }),
      ),
    )

    renderWithProviders(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText(/Tổng diện tích/i)).toBeInTheDocument()
    })

    expect(screen.queryByText(/Lô cần kiểm tra/i)).not.toBeInTheDocument()
  })

  it('renders no-critical recommendation when criticalAlerts = 0', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/dashboard/stats', () =>
        HttpResponse.json({
          success: true,
          data: { ...dashboardStatsFixture, criticalAlerts: 0 },
          message: null,
        }),
      ),
    )

    renderWithProviders(<DashboardPage />)

    await waitFor(() => {
      expect(
        screen.getByText(/Không có khuyến nghị khẩn cấp/i),
      ).toBeInTheDocument()
    })
  })

  it('renders activity counts from fixture', async () => {
    renderWithProviders(<DashboardPage />)

    // Wait for activity data to load — spray count "8 lô" should appear
    // activitySummaryFixture.countByType.SPRAY = 8
    await waitFor(() => {
      const spans = document.querySelectorAll('span')
      const found = Array.from(spans).some(
        (s) => s.textContent?.trim() === '8 lô'
      )
      expect(found).toBe(true)
    })
  })

  it('renders activitiesLast7d count as Thu hoach KPI value', async () => {
    renderWithProviders(<DashboardPage />)

    // Wait for stats to load — activitiesLast7d = 6 shown in KPI card
    await waitFor(() => {
      expect(screen.getAllByText(/Thu hoạch/i).length).toBeGreaterThan(0)
    })

    // dashboardStatsFixture.activitiesLast7d = 6
    // The KPI card renders value as a span sibling to a "lô" span
    // Check that value 6 appears somewhere in the stats section
    await waitFor(() => {
      const spans = document.querySelectorAll('span')
      const found = Array.from(spans).some(
        (s) => s.textContent?.trim() === dashboardStatsFixture.activitiesLast7d.toString()
      )
      expect(found).toBe(true)
    })
  })
})
