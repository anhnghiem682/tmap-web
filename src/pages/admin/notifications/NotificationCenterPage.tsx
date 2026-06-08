import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BellRing, CheckCheck } from 'lucide-react';
import PageHeader from '../../../shared/components/PageHeader';
import Button from '../../../shared/components/Button';
import StatusBadge from '../../../shared/components/StatusBadge';
import DataTable, { type Column } from '../../../shared/components/DataTable';
import Pagination from '../../../shared/components/Pagination';
import { useNotifications, useReadAllNotifications } from '../../../features/admin/notifications/api/useNotifications';
import { useNotificationSocket } from '../../../features/admin/notifications/websocket/useNotificationSocket';
import { useAuthStore } from '../../../shared/stores/authStore';
import type { Notification, WsAlertMessage } from '../../../features/admin/notifications/types';
import tokens from '../../../design-system/tokens';

const SEVERITY_VARIANT: Record<string, 'success' | 'warning' | 'error' | 'info'> = {
  INFO: 'info',
  WARNING: 'warning',
  CRITICAL: 'error',
};

const NOTIFICATION_SEVERITY_LABELS: Record<string, string> = {
  INFO: 'Thông tin',
  WARNING: 'Cảnh báo',
  CRITICAL: 'Nghiêm trọng',
};

const NOTIFICATION_CATEGORY_LABELS: Record<string, string> = {
  ALERT: 'Cảnh báo',
  ACTIVITY: 'Hoạt động',
  SYSTEM: 'Hệ thống',
  WEATHER: 'Thời tiết',
};

export default function NotificationCenterPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(0);
  const [realtimeItems, setRealtimeItems] = useState<WsAlertMessage[]>([]);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const { data, isLoading, isError, refetch } = useNotifications(page);
  const readAll = useReadAllNotifications();

  const handleWsMessage = (msg: WsAlertMessage) => {
    setRealtimeItems((prev) => [msg, ...prev]);
    void refetch();
  };

  // B-18: guard — only connect WebSocket when authenticated
  useNotificationSocket({ onMessage: handleWsMessage, enabled: isAuthenticated });

  const columns: Column<Notification>[] = [
    {
      key: 'createdAt',
      header: t('common.createdAt'),
      render: (n) => <span className="text-xs text-gray-500">{new Date(n.createdAt).toLocaleString('vi-VN')}</span>,
    },
    {
      key: 'severity',
      header: t('notifications.fields.severity'),
      render: (n) => <StatusBadge label={NOTIFICATION_SEVERITY_LABELS[n.severity] ?? n.severity} variant={SEVERITY_VARIANT[n.severity] ?? 'info'} />,
    },
    {
      key: 'category',
      header: t('notifications.fields.category'),
      render: (n) => <StatusBadge label={NOTIFICATION_CATEGORY_LABELS[n.category] ?? n.category} variant="default" />,
    },
    {
      key: 'title',
      header: t('notifications.fields.title'),
      render: (n) => (
        <span className={`text-sm ${n.isRead ? 'text-gray-600 font-normal' : 'text-gray-900 font-medium'}`}>
          {n.title}
        </span>
      ),
    },
    {
      key: 'message',
      header: t('notifications.fields.message'),
      render: (n) => <span className="text-sm text-gray-600">{n.message}</span>,
    },
    {
      key: 'isRead',
      header: t('notifications.fields.status'),
      render: (n) => (
        <StatusBadge
          label={n.isRead ? t('notifications.status.read') : t('notifications.status.unread')}
          variant={n.isRead ? 'default' : 'info'}
        />
      ),
    },
  ];

  if (isError) return <div className="p-6"><p style={{ color: tokens.color.alert.critical }}>{t('error.serverError')}</p></div>;

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      <PageHeader
        title={t('notifications.pageTitle')}
        subtitle={realtimeItems.length > 0 ? t('notifications.realtimeCount', { count: realtimeItems.length }) : undefined}
        actions={
          <Button
            variant="secondary"
            leftIcon={<CheckCheck size={16} />}
            loading={readAll.isPending}
            onClick={() => readAll.mutate()}
          >
            {t('notifications.readAll')}
          </Button>
        }
      />

      {/* Realtime alert banner */}
      {realtimeItems.length > 0 && (
        <div className="mb-4 p-4 rounded-xl border border-red-200 bg-red-50">
          <div className="flex items-center gap-2 mb-2">
            <BellRing size={16} className="text-red-600" />
            <p className="text-sm font-semibold text-red-700">
              {t('notifications.realtimeCount', { count: realtimeItems.length })}
            </p>
          </div>
          {realtimeItems.slice(0, 3).map((msg) => (
            <div key={`ws-${msg.alertId}`} className="mt-1.5 text-sm text-red-600">
              <strong>{msg.title}</strong> — {msg.message}
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-card border border-gray-200 overflow-hidden">
        <DataTable
          columns={columns}
          data={data?.content ?? []}
          loading={isLoading}
          emptyText={t('notifications.empty')}
          keyExtractor={(n) => n.id}
        />
      </div>

      <div className="mt-4">
        <Pagination
          page={page}
          size={20}
          total={data?.total ?? 0}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
