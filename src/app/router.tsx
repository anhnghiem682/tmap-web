import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy } from 'react'
import ProtectedRoute from '../shared/components/ProtectedRoute'
import AppLayout from '../shared/components/AppLayout'
import { RouteErrorBoundary } from '../shared/components/RouteErrorBoundary'

const LoginPage = lazy(() => import('../pages/auth/LoginPage'))
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'))
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage'))
const MapPage = lazy(() => import('../pages/map/MapPage'))
const PlotListPage = lazy(() => import('../pages/plot/PlotListPage'))
const PlotDetailPage = lazy(() => import('../pages/plot/PlotDetailPage'))
// S07a Plot Create/Edit (MVP form — no GIS draw)
const PlotCreateEditPage = lazy(() => import('../pages/plot/PlotCreateEditPage'))
const DiaryListPage = lazy(() => import('../pages/diary/DiaryListPage'))
const DiaryDetailPage = lazy(() => import('../pages/diary/DiaryDetailPage'))
const DiaryCreatePage = lazy(() => import('../pages/diary/DiaryCreatePage'))
const DiaryPlotDetailPage = lazy(() => import('../pages/diary/DiaryPlotDetailPage'))
// S06 Weather Dashboard (Sprint 3 full implementation replaces placeholder)
const WeatherDashboardPage = lazy(() => import('../pages/weather/WeatherDashboardPage'))
const AlertPage = lazy(() => import('../pages/alert/AlertPage'))
const AlertInspectionPage = lazy(() => import('../pages/alert/AlertInspectionPage'))
// S10 Planning list + Wizard (Sprint 3)
const PlanningPage = lazy(() => import('../pages/planning/PlanningPage'))
const PlanningWizardPage = lazy(() => import('../pages/planning/PlanningWizardPage'))
// S11 Task Assignment (Sprint 3)
const TaskAssignmentPage = lazy(() => import('../pages/tasks/TaskAssignmentPage'))
// S12 Progress Tracking (Sprint 3)
const ProgressTrackingPage = lazy(() => import('../pages/progress/ProgressTrackingPage'))
// S13 Reports Hub (Sprint 3 full implementation replaces placeholder)
const ReportsHubPage = lazy(() => import('../pages/reports/ReportsHubPage'))
// S14 Report Detail (Sprint 3)
const ReportDetailPage = lazy(() => import('../pages/reports/ReportDetailPage'))
const NotificationPage = lazy(() => import('../pages/notification/NotificationPage'))
const AdminRoutes = lazy(() => import('../pages/admin/AdminRoutes'))

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: '/auth/forgot-password',
    element: <ForgotPasswordPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: '/auth/reset-password',
    element: <ResetPasswordPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: '/',
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage />, errorElement: <RouteErrorBoundary /> },
      { path: 'map', element: <MapPage />, errorElement: <RouteErrorBoundary /> },
      { path: 'plots', element: <PlotListPage />, errorElement: <RouteErrorBoundary /> },
      { path: 'plots/new', element: <PlotCreateEditPage />, errorElement: <RouteErrorBoundary /> },
      { path: 'plots/:plotId/edit', element: <PlotCreateEditPage />, errorElement: <RouteErrorBoundary /> },
      { path: 'plots/:plotId', element: <PlotDetailPage />, errorElement: <RouteErrorBoundary /> },
      { path: 'diary', element: <DiaryListPage />, errorElement: <RouteErrorBoundary /> },
      { path: 'diary/create', element: <DiaryCreatePage />, errorElement: <RouteErrorBoundary /> },
      { path: 'diary/plots/:plotId', element: <DiaryPlotDetailPage />, errorElement: <RouteErrorBoundary /> },
      { path: 'diary/:activityId', element: <DiaryDetailPage />, errorElement: <RouteErrorBoundary /> },
      // S06 Weather Dashboard
      { path: 'weather', element: <WeatherDashboardPage />, errorElement: <RouteErrorBoundary /> },
      { path: 'alerts', element: <AlertPage />, errorElement: <RouteErrorBoundary /> },
      { path: 'alerts/inspection', element: <AlertInspectionPage />, errorElement: <RouteErrorBoundary /> },
      // S10 Planning list + Wizard
      { path: 'planning', element: <PlanningPage />, errorElement: <RouteErrorBoundary /> },
      { path: 'planning/new', element: <PlanningWizardPage />, errorElement: <RouteErrorBoundary /> },
      // S11 Task Assignment
      { path: 'tasks/assign', element: <TaskAssignmentPage />, errorElement: <RouteErrorBoundary /> },
      // S12 Progress Tracking
      { path: 'progress', element: <ProgressTrackingPage />, errorElement: <RouteErrorBoundary /> },
      // S13 Reports Hub
      { path: 'reports', element: <ReportsHubPage />, errorElement: <RouteErrorBoundary /> },
      // S14 Report Detail
      { path: 'reports/:type', element: <ReportDetailPage />, errorElement: <RouteErrorBoundary /> },
      { path: 'notifications', element: <NotificationPage />, errorElement: <RouteErrorBoundary /> },
      // Admin (S24–S31)
      { path: 'admin/*', element: <AdminRoutes />, errorElement: <RouteErrorBoundary /> },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
])
