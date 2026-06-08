/**
 * Notification Center types
 * Source: sprint-3-backend-spec → WebSocket /ws + /api/v1/notifications
 */

export type NotificationCategory = 'ALERT' | 'ACTIVITY' | 'SYSTEM' | 'WEATHER';
export type NotificationSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export interface Notification {
  id: number;
  category: NotificationCategory;
  severity: NotificationSeverity;
  title: string;
  message: string;
  entityType: string | null;
  entityId: number | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationSettings {
  enableAlert: boolean;
  enableActivity: boolean;
  enableSystem: boolean;
  enableWeather: boolean;
}

export interface WsAlertMessage {
  alertId: number;
  severity: NotificationSeverity;
  title: string;
  message: string;
  plotId: number | null;
  plotCode: string | null;
  createdAt: string;
}
