/**
 * Mock authStore for test environment.
 * - apiClient lazy-requires this module via CJS require() in interceptors (getState)
 * - Component code calls useAuthStore() as a hook — mock returns ADMIN_ACCESS user
 */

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
    'ADMIN_USER',
    'ADMIN_ORG',
    'ADMIN_CATALOG',
    'ADMIN_ALERT_RULE',
    'ADMIN_DEVICE',
    'ADMIN_SYSTEM',
    'ADMIN_WORKFLOW',
    'ORG_MANAGE',
  ],
}

const hasPermission = (_permission: string) => true

export const useAuthStore = Object.assign(
  () => ({
    accessToken: 'test-token',
    user: mockUser,
    isAuthenticated: true,
    isInitializing: false,
    setAuth: () => undefined,
    clearAuth: () => undefined,
    updateToken: (_token: string) => undefined,
    setInitializing: (_v: boolean) => undefined,
    hasPermission,
  }),
  {
    getState: () => ({
      accessToken: 'test-token',
      user: mockUser,
      isAuthenticated: true,
      isInitializing: false,
      updateToken: (_token: string) => undefined,
      clearAuth: () => undefined,
      setInitializing: (_v: boolean) => undefined,
      hasPermission,
    }),
  },
)
