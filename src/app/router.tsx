import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy } from 'react'
import ProtectedRoute from '../shared/components/ProtectedRoute'

const LoginPage = lazy(() => import('../pages/auth/LoginPage'))
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage'))
const MapPage = lazy(() => import('../pages/map/MapPage'))
const PlotListPage = lazy(() => import('../pages/plot/PlotListPage'))
const PlotDetailPage = lazy(() => import('../pages/plot/PlotDetailPage'))
const DiaryListPage = lazy(() => import('../pages/diary/DiaryListPage'))
const DiaryDetailPage = lazy(() => import('../pages/diary/DiaryDetailPage'))
const WeatherPage = lazy(() => import('../pages/weather/WeatherPage'))
const AlertPage = lazy(() => import('../pages/alert/AlertPage'))
const PlanningPage = lazy(() => import('../pages/planning/PlanningPage'))
const ReportPage = lazy(() => import('../pages/report/ReportPage'))
const NotificationPage = lazy(() => import('../pages/notification/NotificationPage'))
const AdminRoutes = lazy(() => import('../pages/admin/AdminRoutes'))

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'map', element: <MapPage /> },
      { path: 'plots', element: <PlotListPage /> },
      { path: 'plots/:plotId', element: <PlotDetailPage /> },
      { path: 'diary', element: <DiaryListPage /> },
      { path: 'diary/:activityId', element: <DiaryDetailPage /> },
      { path: 'weather', element: <WeatherPage /> },
      { path: 'alerts', element: <AlertPage /> },
      { path: 'planning', element: <PlanningPage /> },
      { path: 'reports', element: <ReportPage /> },
      { path: 'notifications', element: <NotificationPage /> },
      { path: 'admin/*', element: <AdminRoutes /> },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
])
