import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import LoadingSpinner from '../../shared/components/LoadingSpinner'
import ProtectedRoute from '../../shared/components/ProtectedRoute'

const UserManagementPage = lazy(() => import('./users/UserManagementPage'))
const OrganizationTreePage = lazy(() => import('./organization/OrganizationTreePage'))
const CatalogPage = lazy(() => import('./catalog/CatalogPage'))
const AlertRulesPage = lazy(() => import('./alert-rules/AlertRulesPage'))
const DeviceManagementPage = lazy(() => import('./devices/DeviceManagementPage'))
const AuditLogPage = lazy(() => import('./audit-log/AuditLogPage'))
const WorkflowConfigPage = lazy(() => import('./workflow/WorkflowConfigPage'))
const NotificationCenterPage = lazy(() => import('./notifications/NotificationCenterPage'))

export default function AdminRoutes() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <ProtectedRoute requiredPermission="ADMIN_ACCESS">
        <Routes>
          <Route index element={<Navigate to="users" replace />} />
          <Route path="users" element={<UserManagementPage />} />
          <Route path="organization" element={<OrganizationTreePage />} />
          <Route path="catalog" element={<CatalogPage />} />
          <Route path="alert-rules" element={<AlertRulesPage />} />
          <Route path="devices" element={<DeviceManagementPage />} />
          <Route path="audit-log" element={<AuditLogPage />} />
          <Route path="workflow" element={<WorkflowConfigPage />} />
          <Route path="notifications" element={<NotificationCenterPage />} />
          {/* Legacy routes kept for backward compatibility */}
          <Route path="orgs" element={<Navigate to="../organization" replace />} />
          <Route path="audit" element={<Navigate to="../audit-log" replace />} />
          <Route path="settings" element={<Navigate to="../workflow" replace />} />
        </Routes>
      </ProtectedRoute>
    </Suspense>
  )
}
