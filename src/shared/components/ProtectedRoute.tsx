import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'

interface ProtectedRouteProps {
  requiredPermission?: string
  children: React.ReactNode
}

export default function ProtectedRoute({ requiredPermission, children }: ProtectedRouteProps) {
  const { isAuthenticated, isInitializing, user } = useAuthStore()

  // Đang restore session (AuthInitializer chưa xong) → chờ, không redirect vội
  if (isInitializing) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-tea-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-gray-500">Đang khởi động...</span>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (requiredPermission && !user?.permissions.includes(requiredPermission)) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
