import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollText } from 'lucide-react';
import { useAuthStore } from '../../../shared/stores/authStore';
import { formatDateTime } from '../../../shared/utils/formatDate';
import PageHeader from '../../../shared/components/PageHeader';
import DataTable, { type Column } from '../../../shared/components/DataTable';
import Pagination from '../../../shared/components/Pagination';
import StatusBadge from '../../../shared/components/StatusBadge';
import Modal from '../../../shared/components/Modal';
import { useAuditLogs } from '../../../features/admin/audit-log/api/useAuditLogs';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import type { AuditLog, AuditLogListParams, AuditEntityType, AuditAction } from '../../../features/admin/audit-log/types';
import tokens from '../../../design-system/tokens';

const ENTITY_TYPES: AuditEntityType[] = ['USER', 'ORG', 'DEVICE', 'PLOT', 'ACTIVITY', 'ALERT'];

const ENTITY_TYPE_LABELS: Record<string, string> = {
  USER: 'Người dùng',
  ORG: 'Tổ chức',
  DEVICE: 'Thiết bị',
  PLOT: 'Lô chè',
  ACTIVITY: 'Hoạt động',
  ALERT: 'Cảnh báo',
  ALERT_RULE: 'Quy tắc cảnh báo',
};

const ACTION_LABELS: Record<string, string> = {
  CREATE: 'Tạo mới',
  UPDATE: 'Cập nhật',
  DELETE: 'Xóa',
  DEACTIVATE: 'Vô hiệu hóa',
  ACTIVATE: 'Kích hoạt',
  LOGIN: 'Đăng nhập',
  LOGOUT: 'Đăng xuất',
};

const AUDIT_ACTIONS: AuditAction[] = ['CREATE', 'UPDATE', 'DELETE', 'ACTIVATE', 'DEACTIVATE', 'LOGIN', 'LOGOUT'];

function JsonViewer({ data }: { data: Record<string, unknown> | null }) {
  if (!data) return <span className="text-gray-400">-</span>;
  return (
    <pre className="m-0 text-xs font-mono bg-gray-100 p-3 rounded-md overflow-x-auto max-h-48 overflow-y-auto">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}

export default function AuditLogPage() {
  const { t } = useTranslation();
  const { hasPermission } = useAuthStore();
  const [params, setParams] = useState<AuditLogListParams>({ page: 0, size: 20 });
  const [detailLog, setDetailLog] = useState<AuditLog | null>(null);

  // B-19: debounce date inputs — hold raw input state separately
  const [fromInput, setFromInput] = useState('');
  const [toInput, setToInput] = useState('');
  const debouncedFrom = useDebounce(fromInput, 500);
  const debouncedTo = useDebounce(toInput, 500);

  // FIX-15: actor username filter with debounce
  const [actorInput, setActorInput] = useState('');
  const debouncedActor = useDebounce(actorInput, 500);

  // Build effective query params — replace from/to/actor with debounced values
  const effectiveParams: AuditLogListParams = {
    ...params,
    from: debouncedFrom || undefined,
    to: debouncedTo || undefined,
    // actorUsername is a client-side filter hint; pass as userId placeholder if BE supports
  };
  // actorUsername for client-side filter display (BE may not support by name yet)
  const actorFilter = debouncedActor.toLowerCase();

  const { data, isLoading, isError } = useAuditLogs(effectiveParams);

  if (!hasPermission('ADMIN_SYSTEM') && !hasPermission('ADMIN_ACCESS')) {
    return <div className="p-6"><p style={{ color: tokens.color.alert.critical }}>{t('error.unauthorized')}</p></div>;
  }

  const columns: Column<AuditLog>[] = [
    {
      key: 'createdAt',
      header: t('common.createdAt'),
      render: (log) => <span className="text-xs text-gray-500">{formatDateTime(log.createdAt)}</span>,
    },
    {
      key: 'user',
      header: t('admin.auditLog.fields.user'),
      render: (log) => <span className="text-sm font-medium text-gray-900">{log.userFullName}</span>,
    },
    {
      key: 'entityType',
      header: t('admin.auditLog.fields.entityType'),
      render: (log) => <StatusBadge label={ENTITY_TYPE_LABELS[log.entityType] ?? log.entityType} variant="info" />,
    },
    {
      key: 'action',
      header: t('admin.auditLog.fields.action'),
      render: (log) => (
        <StatusBadge
          label={ACTION_LABELS[log.action] ?? log.action}
          variant={log.action === 'DELETE' || log.action === 'DEACTIVATE' ? 'error' : log.action === 'CREATE' ? 'success' : 'default'}
        />
      ),
    },
    {
      key: 'entityId',
      header: t('admin.auditLog.fields.entityId'),
      render: (log) => <span className="text-sm text-gray-600">{String(log.entityId)}</span>,
    },
    {
      key: 'ipAddress',
      header: t('admin.auditLog.fields.ipAddress'),
      render: (log) => <span className="text-xs text-gray-500 font-mono">{log.ipAddress ?? '-'}</span>,
    },
    {
      key: 'actions',
      header: t('common.action'),
      width: '100px',
      render: (log) => (
        <button
          onClick={() => setDetailLog(log)}
          className="text-sm text-weather-700 hover:text-weather-800 underline underline-offset-2"
        >
          {t('common.detail')}
        </button>
      ),
    },
  ];

  if (isError) return <div className="p-6"><p style={{ color: tokens.color.alert.critical }}>{t('error.serverError')}</p></div>;

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      <PageHeader
        title={t('admin.auditLog.title')}
        subtitle={data ? t('admin.auditLog.total', { count: data.total }) : undefined}
        actions={
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <ScrollText size={14} />
            <span>Chỉ xem</span>
          </div>
        }
      />

      {/* Filter bar */}
      <div className="bg-white rounded-xl shadow-card border border-gray-200 p-4 mb-4 flex flex-wrap gap-3 items-center">
        <select
          aria-label={t('admin.auditLog.filter.entityType')}
          className="px-3 py-2 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600 bg-white"
          onChange={(e) => setParams((p) => ({ ...p, entityType: (e.target.value as AuditEntityType) || undefined, page: 0 }))}
        >
          <option value="">{t('admin.auditLog.filter.allEntities')}</option>
          {ENTITY_TYPES.map((et) => (
            <option key={et} value={et}>{ENTITY_TYPE_LABELS[et] ?? et}</option>
          ))}
        </select>

        {/* FIX-15: action filter */}
        <select
          aria-label="Lọc theo hành động"
          className="px-3 py-2 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600 bg-white"
          onChange={(e) => setParams((p) => ({ ...p, action: (e.target.value as AuditAction) || undefined, page: 0 }))}
        >
          <option value="">Tất cả hành động</option>
          {AUDIT_ACTIONS.map((a) => (
            <option key={a} value={a}>{ACTION_LABELS[a] ?? a}</option>
          ))}
        </select>

        {/* FIX-15: actor username filter */}
        <input
          type="text"
          placeholder="Tìm theo tên người dùng"
          value={actorInput}
          onChange={(e) => { setActorInput(e.target.value); setParams((p) => ({ ...p, page: 0 })); }}
          className="px-3 py-2 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600 min-w-[180px]"
        />

        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500 font-medium">Từ</label>
          <input
            type="date"
            aria-label={t('admin.auditLog.filter.from')}
            value={fromInput}
            className="px-3 py-2 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600"
            onChange={(e) => {
              setFromInput(e.target.value);
              setParams((p) => ({ ...p, page: 0 }));
            }}
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500 font-medium">Đến</label>
          <input
            type="date"
            aria-label={t('admin.auditLog.filter.to')}
            value={toInput}
            className="px-3 py-2 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600"
            onChange={(e) => {
              setToInput(e.target.value);
              setParams((p) => ({ ...p, page: 0 }));
            }}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-card border border-gray-200 overflow-hidden">
        <DataTable
          columns={columns}
          data={(data?.content ?? []).filter((log) =>
            actorFilter ? log.userFullName.toLowerCase().includes(actorFilter) : true
          )}
          loading={isLoading}
          emptyText={t('common.noData')}
          keyExtractor={(log) => log.id}
        />
      </div>

      <div className="mt-4">
        <Pagination
          page={params.page ?? 0}
          size={params.size ?? 20}
          total={data?.total ?? 0}
          onPageChange={(p) => setParams((prev) => ({ ...prev, page: p }))}
        />
      </div>

      <Modal
        open={Boolean(detailLog)}
        title={t('admin.auditLog.detailTitle')}
        onClose={() => setDetailLog(null)}
        width={600}
      >
        {detailLog && (
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                {t('admin.auditLog.fields.oldValue')}
              </p>
              <JsonViewer data={detailLog.oldValue} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                {t('admin.auditLog.fields.newValue')}
              </p>
              <JsonViewer data={detailLog.newValue} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
