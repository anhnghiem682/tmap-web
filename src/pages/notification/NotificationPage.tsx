import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import {
  Bell,
  AlertCircle,
  Activity,
  CloudSun,
  Settings,
  CheckCheck,
} from 'lucide-react'
import PageHeader from '../../shared/components/PageHeader'
import Button from '../../shared/components/Button'
import Tabs from '../../shared/components/Tabs'
import {
  useNotifications,
  useReadAllNotifications,
  useMarkNotificationRead,
} from '../../features/admin/notifications/api/useNotifications'
import type {
  Notification,
  NotificationCategory,
  NotificationSeverity,
} from '../../features/admin/notifications/types'

// ─────────────────────────────────────────────
// Category icon mapping
// ─────────────────────────────────────────────

const CATEGORY_ICONS: Record<NotificationCategory, React.ReactNode> = {
  ALERT: <AlertCircle size={16} />,
  ACTIVITY: <Activity size={16} />,
  SYSTEM: <Settings size={16} />,
  WEATHER: <CloudSun size={16} />,
}

const SEVERITY_ICON_CLASS: Record<NotificationSeverity, string> = {
  INFO: 'text-weather-600 bg-weather-50',
  WARNING: 'text-status-warning bg-orange-50',
  CRITICAL: 'text-status-critical bg-red-50',
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

function formatRelativeTime(iso: string, t: TFunction): string {
  const diff = Date.now() - new Date(iso).getTime()
  const minutes = Math.floor(diff / 60_000)
  const hours = Math.floor(diff / 3_600_000)
  const days = Math.floor(diff / 86_400_000)

  if (minutes < 1) return t('notifications.relativeTime.justNow')
  if (minutes < 60) return t('notifications.relativeTime.minutesAgo', { count: minutes })
  if (hours < 24) return t('notifications.relativeTime.hoursAgo', { count: hours })
  return t('notifications.relativeTime.daysAgo', { count: days })
}

// Phân loại mốc thời gian cho nhóm
type TimeGroup = 'today' | 'yesterday' | 'thisWeek' | 'older'

function getTimeGroup(iso: string): TimeGroup {
  const now = new Date()
  const date = new Date(iso)

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfYesterday = new Date(startOfToday)
  startOfYesterday.setDate(startOfYesterday.getDate() - 1)
  const startOfWeek = new Date(startOfToday)
  startOfWeek.setDate(startOfWeek.getDate() - 6) // 7 ngày qua (bao gồm hôm nay)

  if (date >= startOfToday) return 'today'
  if (date >= startOfYesterday) return 'yesterday'
  if (date >= startOfWeek) return 'thisWeek'
  return 'older'
}

const TIME_GROUP_ORDER: TimeGroup[] = ['today', 'yesterday', 'thisWeek', 'older']

interface GroupedNotifications {
  group: TimeGroup
  label: string
  items: Notification[]
}

function groupNotificationsByTime(notifications: Notification[], t: TFunction): GroupedNotifications[] {
  const TIME_GROUP_LABELS: Record<TimeGroup, string> = {
    today: t('notifications.groups.today'),
    yesterday: t('notifications.groups.yesterday'),
    thisWeek: t('notifications.groups.thisWeek'),
    older: t('notifications.groups.older'),
  }

  const map = new Map<TimeGroup, Notification[]>()
  for (const n of notifications) {
    const g = getTimeGroup(n.createdAt)
    const existing = map.get(g)
    if (existing) {
      existing.push(n)
    } else {
      map.set(g, [n])
    }
  }
  return TIME_GROUP_ORDER
    .filter((g) => map.has(g))
    .map((g) => ({
      group: g,
      label: TIME_GROUP_LABELS[g],
      items: map.get(g)!,
    }))
}

// Điều hướng theo entityType + entityId
// Per-item mark-read cần BE — defer, ghi chú TODO
function resolveNotificationRoute(entityType: string | null, entityId: number | null): string {
  switch (entityType) {
    case 'ALERT':
      return entityId != null ? `/alerts?alertId=${entityId}` : '/alerts'
    case 'ACTIVITY':
      return entityId != null ? `/diary/${entityId}` : '/diary'
    case 'WEATHER':
      return '/weather'
    default:
      return '/notifications'
  }
}

// ─────────────────────────────────────────────
// NotificationItem
// ─────────────────────────────────────────────

interface NotificationItemProps {
  notification: Notification
  onClick?: () => void
}

function NotificationItem({ notification, onClick }: NotificationItemProps) {
  const { t } = useTranslation()
  const iconClass = SEVERITY_ICON_CLASS[notification.severity]

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick?.()
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className={`flex items-start gap-3 px-5 py-4 cursor-pointer transition-colors duration-150 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-tea-600/40 ${
        !notification.isRead
          ? 'bg-tea-50 border-l-2 border-tea-400'
          : 'bg-white border-l-2 border-transparent'
      }`}
    >
      {/* Icon */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${iconClass}`}
      >
        {CATEGORY_ICONS[notification.category]}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p
            className={`text-sm leading-snug ${
              !notification.isRead
                ? 'font-semibold text-gray-900'
                : 'font-medium text-gray-800'
            }`}
          >
            {notification.title}
          </p>
          <span className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">
            {formatRelativeTime(notification.createdAt, t)}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{notification.message}</p>
      </div>

      {/* Unread dot */}
      {!notification.isRead && (
        <div className="w-2 h-2 rounded-full bg-tea-500 flex-shrink-0 mt-2" />
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────

export default function NotificationPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('all')
  const [page] = useState(0)

  const { data, isLoading } = useNotifications(page)
  const readAll = useReadAllNotifications()
  const markRead = useMarkNotificationRead()

  const allNotifications: Notification[] = data?.content ?? []
  const filteredNotifications =
    activeTab === 'unread'
      ? allNotifications.filter((n) => !n.isRead)
      : allNotifications

  const unreadCount = allNotifications.filter((n) => !n.isRead).length

  // Gom nhóm theo thời gian
  const groupedNotifications = useMemo(
    () => groupNotificationsByTime(filteredNotifications, t),
    [filteredNotifications, t],
  )

  // Click item → mark read rồi điều hướng theo entityType/entityId
  const handleItemClick = (notification: Notification) => {
    if (!notification.isRead) {
      markRead.mutate(notification.id)
    }
    const route = resolveNotificationRoute(notification.entityType, notification.entityId)
    navigate(route)
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <PageHeader
        title={t('notifications.pageHeaderTitle')}
        subtitle={
          unreadCount > 0
            ? t('notifications.unreadSubtitle', { count: unreadCount })
            : t('notifications.allReadSubtitle')
        }
        actions={
          unreadCount > 0 ? (
            <Button
              variant="secondary"
              size="sm"
              loading={readAll.isPending}
              onClick={() => readAll.mutate()}
            >
              <CheckCheck size={14} className="mr-1.5" />
              {t('notifications.markAllRead')}
            </Button>
          ) : undefined
        }
      />

      {/* Tabs: Tất cả / Chưa đọc */}
      <Tabs
        tabs={[
          { id: 'all', label: t('notifications.tabAll'), count: allNotifications.length },
          { id: 'unread', label: t('notifications.tabUnread'), count: unreadCount },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mb-4"
      />

      {/* Notification list */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-card overflow-hidden">
        {isLoading ? (
          <div className="divide-y divide-gray-100">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3 px-5 py-4">
                <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Bell size={40} className="text-gray-300 mb-3" />
            <p className="text-base font-medium text-gray-500">
              {activeTab === 'unread'
                ? t('notifications.emptyUnreadTitle')
                : t('notifications.emptyAllTitle')}
            </p>
            <p className="text-sm text-gray-400 mt-1">
              {activeTab === 'unread'
                ? t('notifications.emptyUnreadDesc')
                : t('notifications.emptyAllDesc')}
            </p>
          </div>
        ) : (
          <div>
            {groupedNotifications.map((group, gi) => (
              <div key={group.group}>
                {/* Time group header */}
                <div
                  className={`px-5 py-2 bg-gray-50 border-b border-gray-100 ${
                    gi > 0 ? 'border-t border-gray-100' : ''
                  }`}
                >
                  <span className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                    {group.label}
                  </span>
                </div>
                {/* Items trong nhóm */}
                <div className="divide-y divide-gray-100">
                  {group.items.map((notification) => (
                    <NotificationItem
                      key={notification.id}
                      notification={notification}
                      onClick={() => handleItemClick(notification)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
