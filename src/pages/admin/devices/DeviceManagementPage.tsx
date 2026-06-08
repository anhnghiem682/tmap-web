import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Radio } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '../../../shared/stores/authStore';
import PageHeader from '../../../shared/components/PageHeader';
import DataTable, { type Column } from '../../../shared/components/DataTable';
import Pagination from '../../../shared/components/Pagination';
import StatusBadge from '../../../shared/components/StatusBadge';
import Button from '../../../shared/components/Button';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import { inputStyle } from '../../../shared/components/inputStyle';
import {
  useDevices,
  useCreateDevice,
  usePatchDeviceStatus,
  useDeleteDevice,
} from '../../../features/admin/devices/api/useDevices';
import { createDeviceSchema, type CreateDeviceFormValues } from '../../../features/admin/devices/schemas/createDevice.schema';
import type { Device, DeviceListParams, DeviceStatus, IotStatus } from '../../../features/admin/devices/types';
import { formatDateTime } from '../../../shared/utils/formatDate';
import tokens from '../../../design-system/tokens';

const DEVICE_TYPE_LABELS: Record<string, string> = {
  TABLET: 'Máy tính bảng',
  PHONE: 'Điện thoại',
  WEATHER_STATION: 'Trạm quan trắc',
  SENSOR: 'Cảm biến',
  GATEWAY: 'Gateway',
  OTHER: 'Khác',
};

const DEVICE_STATUS_LABELS: Record<DeviceStatus, string> = {
  ACTIVE: 'Hoạt động',
  INACTIVE: 'Không hoạt động',
  MAINTENANCE: 'Bảo trì',
  LOST: 'Mất thiết bị',
};

const DEVICE_STATUS_VARIANT: Record<DeviceStatus, 'success' | 'warning' | 'error' | 'default'> = {
  ACTIVE: 'success',
  INACTIVE: 'default',
  MAINTENANCE: 'warning',
  LOST: 'error',
};

const IOT_STATUS_LABELS: Record<IotStatus, string> = {
  ONLINE: 'Trực tuyến',
  OFFLINE: 'Ngoại tuyến',
  WARNING: 'Cảnh báo',
  ERROR: 'Lỗi',
};

const IOT_STATUS_VARIANT: Record<IotStatus, 'success' | 'warning' | 'error' | 'default'> = {
  ONLINE: 'success',
  WARNING: 'warning',
  ERROR: 'error',
  OFFLINE: 'default',
};

const STATUS_OPTIONS: { value: DeviceStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Đang hoạt động' },
  { value: 'INACTIVE', label: 'Không hoạt động' },
  { value: 'MAINTENANCE', label: 'Bảo trì' },
  { value: 'LOST', label: 'Mất thiết bị' },
];

const STATUS_FILTER_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'ACTIVE', label: 'Hoạt động' },
  { value: 'INACTIVE', label: 'Không hoạt động' },
  { value: 'MAINTENANCE', label: 'Bảo trì' },
  { value: 'LOST', label: 'Mất thiết bị' },
];

export default function DeviceManagementPage() {
  const { t } = useTranslation();
  const { hasPermission } = useAuthStore();
  const [params, setParams] = useState<DeviceListParams>({ page: 0, size: 20 });
  const [createOpen, setCreateOpen] = useState(false);
  const [statusTarget, setStatusTarget] = useState<Device | null>(null);
  const [pendingStatus, setPendingStatus] = useState<DeviceStatus>('ACTIVE');

  const { data, isLoading, isError } = useDevices(params);
  const createDevice = useCreateDevice();
  const patchStatus = usePatchDeviceStatus();
  const deleteDevice = useDeleteDevice();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateDeviceFormValues>({
    resolver: zodResolver(createDeviceSchema),
    defaultValues: { organizationId: 0 },
  });

  if (!hasPermission('DEVICE_MANAGE') && !hasPermission('ADMIN_DEVICE') && !hasPermission('ADMIN_ACCESS')) {
    return <div className="p-6"><p style={{ color: tokens.color.alert.critical }}>{t('error.unauthorized')}</p></div>;
  }

  const onCreateSubmit = handleSubmit(async (formData) => {
    await createDevice.mutateAsync({ ...formData, imetosStationId: formData.imetosStationId || undefined });
    reset();
    setCreateOpen(false);
  });

  const handleStatusChange = async () => {
    if (!statusTarget) return;
    await patchStatus.mutateAsync({ id: statusTarget.id, body: { status: pendingStatus } });
    setStatusTarget(null);
  };

  const columns: Column<Device>[] = [
    {
      key: 'code',
      header: t('admin.devices.fields.code'),
      render: (d) => (
        <div className="flex items-center gap-2">
          <Radio size={14} className="text-gray-400 flex-shrink-0" />
          <span className="text-sm font-medium text-gray-900">{d.code}</span>
        </div>
      ),
    },
    { key: 'name', header: t('admin.devices.fields.name'), render: (d) => <span className="text-sm text-gray-700">{d.name}</span> },
    {
      key: 'deviceType',
      header: t('admin.devices.fields.type'),
      render: (d) => <StatusBadge label={DEVICE_TYPE_LABELS[d.deviceType] ?? d.deviceType} variant="info" />,
    },
    {
      key: 'status',
      header: t('common.status'),
      render: (d) => (
        <StatusBadge
          label={DEVICE_STATUS_LABELS[d.status] ?? d.status}
          variant={DEVICE_STATUS_VARIANT[d.status]}
        />
      ),
    },
    {
      key: 'iotStatus',
      header: t('admin.devices.fields.iotStatus', { defaultValue: 'Kết nối IoT' }),
      render: (d) =>
        d.iotStatus ? (
          <StatusBadge
            label={IOT_STATUS_LABELS[d.iotStatus] ?? d.iotStatus}
            variant={IOT_STATUS_VARIANT[d.iotStatus] ?? 'default'}
          />
        ) : (
          <span className="text-sm text-gray-400">-</span>
        ),
    },
    { key: 'assignedUser', header: t('admin.devices.fields.assignedUser'), render: (d) => <span className="text-sm text-gray-600">{d.assignedUserName ?? '-'}</span> },
    {
      key: 'lastSyncAt',
      header: t('admin.devices.fields.lastSyncAt'),
      render: (d) => <span className="text-sm text-gray-500">{d.lastSyncAt ? formatDateTime(d.lastSyncAt) : '-'}</span>,
    },
    {
      key: 'actions',
      header: t('common.action'),
      width: '160px',
      render: (d) => (
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setStatusTarget(d);
              setPendingStatus(d.status);
            }}
          >
            {t('admin.devices.actions.changeStatus')}
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => {
              if (window.confirm(t('admin.devices.deleteConfirm', { name: d.name }))) {
                deleteDevice.mutate(d.id);
              }
            }}
          >
            {t('common.delete')}
          </Button>
        </div>
      ),
    },
  ];

  if (isError) return <div className="p-6"><p style={{ color: tokens.color.alert.critical }}>{t('error.serverError')}</p></div>;

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      <PageHeader
        title={t('admin.devices.title')}
        subtitle={data ? t('admin.devices.total', { count: data.total }) : undefined}
        actions={
          <Button leftIcon={<Radio size={16} />} onClick={() => setCreateOpen(true)}>
            {t('admin.devices.createButton')}
          </Button>
        }
      />

      {/* Status filter */}
      <div className="bg-white rounded-xl shadow-card border border-gray-200 p-4 mb-4 flex flex-wrap gap-3 items-center">
        {STATUS_FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setParams((p) => ({ ...p, status: (opt.value as DeviceStatus) || undefined, page: 0 }))}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              (params.status ?? '') === opt.value
                ? 'bg-tea-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-card border border-gray-200 overflow-hidden">
        <DataTable
          columns={columns}
          data={data?.content ?? []}
          loading={isLoading}
          emptyText={t('common.noData')}
          keyExtractor={(d) => d.id}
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

      {/* Create Device Modal */}
      <Modal
        open={createOpen}
        title={t('admin.devices.createTitle')}
        onClose={() => { reset(); setCreateOpen(false); }}
        width={520}
        footer={
          <>
            <Button variant="secondary" onClick={() => { reset(); setCreateOpen(false); }}>{t('common.cancel')}</Button>
            <Button loading={createDevice.isPending} onClick={() => void onCreateSubmit()}>{t('common.create')}</Button>
          </>
        }
      >
        <form onSubmit={(e) => void onCreateSubmit(e)}>
          <FormField label={t('admin.devices.fields.code')} error={errors.code?.message} required>
            <input style={inputStyle} {...register('code')} />
          </FormField>
          <FormField label={t('admin.devices.fields.name')} error={errors.name?.message} required>
            <input style={inputStyle} {...register('name')} />
          </FormField>
          <FormField label={t('admin.devices.fields.type')} error={errors.deviceType?.message} required>
            <select style={inputStyle} {...register('deviceType')}>
              <option value="">-- Chọn loại --</option>
              <option value="MOBILE">Mobile</option>
              <option value="TABLET">Tablet</option>
              <option value="WEATHER_STATION">Trạm thời tiết</option>
              <option value="SENSOR">Cảm biến</option>
            </select>
          </FormField>
          <FormField label={t('admin.devices.fields.category')} error={errors.deviceCategory?.message} required>
            <select style={inputStyle} {...register('deviceCategory')}>
              <option value="">-- Chọn danh mục --</option>
              <option value="FIELD">Hiện trường</option>
              <option value="OFFICE">Văn phòng</option>
              <option value="IOT">IoT</option>
            </select>
          </FormField>
          <FormField label={t('admin.devices.fields.organization')} error={errors.organizationId?.message} required>
            <input style={inputStyle} type="number" {...register('organizationId', { valueAsNumber: true })} />
          </FormField>
          <FormField label={t('admin.devices.fields.imetosStationId')} error={errors.imetosStationId?.message}>
            <input style={inputStyle} {...register('imetosStationId')} placeholder="IMETOS-XX-001" />
          </FormField>
        </form>
      </Modal>

      {/* Change Status Modal */}
      <Modal
        open={Boolean(statusTarget)}
        title={t('admin.devices.changeStatusTitle')}
        onClose={() => setStatusTarget(null)}
        width={360}
        footer={
          <>
            <Button variant="secondary" onClick={() => setStatusTarget(null)}>{t('common.cancel')}</Button>
            <Button loading={patchStatus.isPending} onClick={() => void handleStatusChange()}>{t('common.confirm')}</Button>
          </>
        }
      >
        <p className="text-sm text-gray-700 mb-3">{statusTarget?.name}</p>
        <select
          aria-label={t('admin.devices.fields.status')}
          style={inputStyle}
          value={pendingStatus}
          onChange={(e) => setPendingStatus(e.target.value as DeviceStatus)}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </Modal>
    </div>
  );
}
