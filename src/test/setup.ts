import '@testing-library/jest-dom'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { server } from '../mocks/server'
// Initialize i18n so components using useTranslation work in tests
import '../shared/lib/i18n'

// Mock mapbox-gl — không hoạt động trong JSDOM (test env)
vi.mock('mapbox-gl', () => ({
  default: {
    accessToken: '',
    Map: vi.fn(() => ({
      on: vi.fn(),
      off: vi.fn(),
      remove: vi.fn(),
      addControl: vi.fn(),
      getStyle: vi.fn(() => ({})),
      getLayer: vi.fn(),
      getSource: vi.fn(),
      addLayer: vi.fn(),
      addSource: vi.fn(),
      removeLayer: vi.fn(),
      removeSource: vi.fn(),
      flyTo: vi.fn(),
      getCanvas: vi.fn(() => ({ style: {} })),
      setLayoutProperty: vi.fn(),
    })),
    Marker: vi.fn(() => ({
      setLngLat: vi.fn().mockReturnThis(),
      addTo: vi.fn().mockReturnThis(),
      remove: vi.fn(),
      getElement: vi.fn(() => document.createElement('div')),
    })),
    NavigationControl: vi.fn(),
  },
}))

const mockUser = {
  id: 1,
  username: 'admin',
  fullName: 'Test Admin',
  email: 'admin@test.vn',
  orgId: 1,
  orgPath: '/1/',
  roles: ['SUPER_ADMIN'],
  permissions: [
    'PLOT_READ',
    'PLOT_WRITE',
    'DIARY_READ',
    'DIARY_WRITE',
    'DIARY_CREATE',
    'DIARY_APPROVE',
    'ALERT_READ',
    'ALERT_RESOLVE',
    'WEATHER_READ',
    'REPORT_READ',
    'PLAN_READ',
    'PLAN_WRITE',
    'DASHBOARD_READ',
    'TASK_READ',
    'TASK_WRITE',
    'ADMIN_ACCESS',
    'USER_MANAGE',
    'DEVICE_MANAGE',
  ],
}

const mockAuthState = {
  accessToken: 'test-token',
  user: mockUser,
  isAuthenticated: true,
  setAuth: vi.fn(),
  clearAuth: vi.fn(),
  updateToken: vi.fn(),
  hasPermission: (_permission: string) => true,
}

// Mock authStore — supports both hook call useAuthStore() and apiClient getState()
vi.mock('../shared/stores/authStore', () => ({
  useAuthStore: Object.assign(() => mockAuthState, {
    getState: () => mockAuthState,
  }),
}))

// MSW lifecycle
beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }))
afterEach(() => {
  server.resetHandlers()
  cleanup()
})
afterAll(() => server.close())
