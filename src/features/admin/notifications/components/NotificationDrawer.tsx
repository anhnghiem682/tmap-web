import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNotifications, useReadAllNotifications } from '../api/useNotifications';
import { useNotificationSocket } from '../websocket/useNotificationSocket';
import type { Notification, WsAlertMessage } from '../types';
import Button from '../../../../shared/components/Button';
import StatusBadge from '../../../../shared/components/StatusBadge';
import tokens from '../../../../design-system/tokens';

interface NotificationDrawerProps {
  open: boolean;
  onClose: () => void;
}

const SEVERITY_VARIANT: Record<string, 'success' | 'warning' | 'error' | 'info'> = {
  INFO: 'info',
  WARNING: 'warning',
  CRITICAL: 'error',
};

export default function NotificationDrawer({ open, onClose }: NotificationDrawerProps) {
  const { t } = useTranslation();
  const { data, refetch } = useNotifications(0);
  const readAll = useReadAllNotifications();
  const [realtimeItems, setRealtimeItems] = useState<WsAlertMessage[]>([]);
  const listRef = useRef<HTMLDivElement>(null);

  const handleWsMessage = (msg: WsAlertMessage) => {
    setRealtimeItems((prev) => [msg, ...prev]);
  };

  useNotificationSocket({ onMessage: handleWsMessage, enabled: open });

  useEffect(() => {
    if (open) {
      void refetch();
    }
  }, [open, refetch]);

  const handleReadAll = async () => {
    await readAll.mutateAsync();
    setRealtimeItems([]);
  };

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: tokens.zIndex.modal - 1,
            backgroundColor: 'rgba(0,0,0,0.3)',
          }}
          onClick={onClose}
        />
      )}
      {/* Drawer */}
      <div
        role="dialog"
        aria-label={t('notifications.drawerTitle')}
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 400,
          zIndex: tokens.zIndex.modal,
          backgroundColor: tokens.color.background.surface,
          boxShadow: tokens.shadow['2xl'],
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: `transform ${tokens.transition.slow}`,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: `${tokens.spacing[4]} ${tokens.spacing[5]}`,
            borderBottom: `1px solid ${tokens.color.border.default}`,
          }}
        >
          <h2 style={{ margin: 0, fontSize: tokens.typography.fontSize.md, fontWeight: tokens.typography.fontWeight.semibold }}>
            {t('notifications.drawerTitle')}
          </h2>
          <div style={{ display: 'flex', gap: tokens.spacing[2] }}>
            <Button size="sm" variant="ghost" onClick={() => void handleReadAll()} loading={readAll.isPending}>
              {t('notifications.readAll')}
            </Button>
            <button
              onClick={onClose}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: tokens.color.text.tertiary }}
              aria-label={t('common.close')}
            >
              &times;
            </button>
          </div>
        </div>

        {/* List */}
        <div ref={listRef} style={{ flex: 1, overflowY: 'auto', padding: tokens.spacing[2] }}>
          {/* Realtime items from WebSocket */}
          {realtimeItems.map((msg) => (
            <div
              key={`ws-${msg.alertId}`}
              style={{
                padding: tokens.spacing[3],
                marginBottom: tokens.spacing[2],
                borderRadius: tokens.borderRadius.md,
                backgroundColor: tokens.color.alertBg.critical,
                border: `1px solid ${tokens.color.alert.critical}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacing[2], marginBottom: tokens.spacing[1] }}>
                <StatusBadge label="REALTIME" variant="error" />
                <span style={{ fontSize: tokens.typography.fontSize.sm, fontWeight: tokens.typography.fontWeight.medium }}>
                  {msg.title}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: tokens.typography.fontSize.sm, color: tokens.color.text.secondary }}>
                {msg.message}
              </p>
            </div>
          ))}

          {/* Persisted notifications */}
          {(data?.content ?? []).map((n: Notification) => (
            <div
              key={n.id}
              style={{
                padding: tokens.spacing[3],
                marginBottom: tokens.spacing[2],
                borderRadius: tokens.borderRadius.md,
                backgroundColor: n.isRead ? tokens.color.background.surface : tokens.color.background.elevated,
                border: `1px solid ${tokens.color.border.default}`,
                opacity: n.isRead ? 0.75 : 1,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacing[2], marginBottom: tokens.spacing[1] }}>
                <StatusBadge label={n.severity} variant={SEVERITY_VARIANT[n.severity] ?? 'info'} />
                {!n.isRead && (
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: tokens.color.primary[600],
                      display: 'inline-block',
                    }}
                  />
                )}
                <span style={{ fontSize: tokens.typography.fontSize.sm, fontWeight: tokens.typography.fontWeight.medium, flex: 1 }}>
                  {n.title}
                </span>
                <span style={{ fontSize: tokens.typography.fontSize.xs, color: tokens.color.text.tertiary }}>
                  {new Date(n.createdAt).toLocaleString('vi-VN')}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: tokens.typography.fontSize.sm, color: tokens.color.text.secondary }}>
                {n.message}
              </p>
            </div>
          ))}

          {realtimeItems.length === 0 && (data?.content ?? []).length === 0 && (
            <p style={{ textAlign: 'center', color: tokens.color.text.tertiary, padding: tokens.spacing[8] }}>
              {t('notifications.empty')}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
