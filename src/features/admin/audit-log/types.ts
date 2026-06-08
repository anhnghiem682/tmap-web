/**
 * Audit Log types
 * Source: sprint-3-backend-spec → /api/v1/admin/audit-logs
 */

export type AuditEntityType = 'USER' | 'ORG' | 'DEVICE' | 'PLOT' | 'ACTIVITY' | 'ALERT';
export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'ACTIVATE' | 'DEACTIVATE' | 'LOGIN' | 'LOGOUT';

export interface AuditLog {
  id: number;
  userId: number;
  userFullName: string;
  entityType: AuditEntityType;
  entityId: number;
  action: AuditAction;
  oldValue: Record<string, unknown> | null;
  newValue: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface AuditLogListParams {
  page?: number;
  size?: number;
  userId?: number;
  entityType?: AuditEntityType;
  action?: AuditAction;
  from?: string;
  to?: string;
}
