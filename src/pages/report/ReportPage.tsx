import { Navigate } from 'react-router-dom'

/**
 * ReportPage — legacy route redirect to ReportsHubPage.
 * The primary reports entry point is /reports (ReportsHubPage).
 */
export default function ReportPage() {
  return <Navigate to="/reports" replace />
}
