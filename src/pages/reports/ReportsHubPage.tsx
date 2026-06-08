import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Layers, ClipboardList, AlertCircle, CloudSun, Users, ArrowRight } from 'lucide-react'
import { useAuthStore } from '../../shared/stores/authStore'
import PageHeader from '../../shared/components/PageHeader'
import { REPORT_CARDS } from '../../features/report/types'
import type { ReportType } from '../../features/report/types'

// Icon mapping — lucide-react only, no emoji
const REPORT_ICONS: Record<ReportType, React.ReactNode> = {
  plot: <Layers size={28} className="text-tea-600" />,
  activity: <ClipboardList size={28} className="text-weather-600" />,
  alert: <AlertCircle size={28} className="text-status-critical" />,
  weather: <CloudSun size={28} className="text-weather-500" />,
  user: <Users size={28} className="text-gray-500" />,
}

export default function ReportsHubPage() {
  const { t } = useTranslation()
  const { hasPermission } = useAuthStore()

  if (!hasPermission('REPORT_READ') && !hasPermission('ADMIN_ACCESS')) {
    return (
      <div className="p-6">
        <p className="text-status-critical text-sm">{t('error.unauthorized')}</p>
      </div>
    )
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <PageHeader title={t('report.hub.title')} subtitle={t('report.hub.subtitle')} />

      {/* 3-column grid of report category cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {REPORT_CARDS.map((card) => (
          <Link
            key={card.type}
            to={`/reports/${card.type}`}
            style={{ textDecoration: 'none' }}
            aria-label={t(card.titleKey)}
          >
            <div className="bg-white rounded-xl border border-gray-200 shadow-card p-5 cursor-pointer hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 group">
              {/* Icon area */}
              <div className="w-14 h-14 rounded-xl bg-gray-50 flex items-center justify-center mb-4">
                {REPORT_ICONS[card.type]}
              </div>

              {/* Title */}
              <h3 className="text-base font-semibold text-gray-900 mb-1">
                {t(card.titleKey)}
              </h3>

              {/* Description */}
              <p className="text-sm text-gray-500 mb-4 leading-relaxed">
                {t(card.descriptionKey)}
              </p>

              {/* CTA */}
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-weather-700 group-hover:gap-2.5 transition-all duration-200">
                {t('report.hub.viewReport')}
                <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
