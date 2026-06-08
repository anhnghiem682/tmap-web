import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, Search } from 'lucide-react';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { useAuthStore } from '../../../shared/stores/authStore';
import PageHeader from '../../../shared/components/PageHeader';
import DataTable, { type Column } from '../../../shared/components/DataTable';
import Pagination from '../../../shared/components/Pagination';
import StatusBadge from '../../../shared/components/StatusBadge';
import Button from '../../../shared/components/Button';
import UserFormModal from '../../../features/admin/users/components/UserFormModal';
import ResetPasswordModal from '../../../features/admin/users/components/ResetPasswordModal';
import { useAdminUsers, useToggleUserStatus } from '../../../features/admin/users/api/useAdminUsers';
import type { AdminUser, AdminUserListParams } from '../../../features/admin/users/types';
import tokens from '../../../design-system/tokens';

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Quản trị viên',
  MANAGER: 'Quản lý',
  ORG_ADMIN: 'Quản lý đơn vị',
  AGRONOMIST: 'Kỹ sư nông nghiệp',
  TECHNICIAN: 'Kỹ thuật viên',
  FIELD_WORKER: 'Cán bộ hiện trường',
};

// Backend có thể trả `roles`+`isActive` (real BE) hoặc `roleCodes`+`status` (MSW mock)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getRoleCodes = (u: any): string[] => u.roleCodes ?? u.roles ?? [];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isUserActive = (u: any): boolean => u.status === 'ACTIVE' || u.isActive === true;

const roleBadgeClass = (role: string): string => {
  switch (role) {
    case 'SUPER_ADMIN':
      return 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-100 text-red-700';
    case 'MANAGER':
      return 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-purple-100 text-purple-700';
    case 'AGRONOMIST':
      return 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-100 text-blue-700';
    default:
      return 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-600';
  }
};

export default function UserManagementPage() {
  const { t } = useTranslation();
  const { hasPermission } = useAuthStore();
  const [params, setParams] = useState<AdminUserListParams>({ page: 0, size: 20 });
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 500);
  const [createOpen, setCreateOpen] = useState(false);
  const [resetTarget, setResetTarget] = useState<{ id: number; fullName: string } | null>(null);

  // Wire debounced search into query params and reset page
  useEffect(() => {
    setParams((p) => ({
      ...p,
      keyword: debouncedSearch || undefined,
      page: 0,
    }));
  }, [debouncedSearch]);

  const { data, isLoading, isError } = useAdminUsers(params);
  const toggleStatus = useToggleUserStatus();

  if (!hasPermission('USER_MANAGE') && !hasPermission('ADMIN_USER') && !hasPermission('ADMIN_ACCESS')) {
    return (
      <div className="p-6">
        <p style={{ color: tokens.color.alert.critical }}>{t('error.unauthorized')}</p>
      </div>
    );
  }

  const columns: Column<AdminUser>[] = [
    {
      key: 'username',
      header: t('admin.users.fields.username'),
      render: (u) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-tea-100 text-tea-700 flex items-center justify-center text-sm font-medium flex-shrink-0">
            {u.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="text-sm font-medium text-gray-900">{u.username}</div>
            <div className="text-xs text-gray-500">{u.fullName}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: t('admin.users.fields.email'),
      render: (u) => <span className="text-sm text-gray-600">{u.email}</span>,
    },
    {
      key: 'organization',
      header: t('admin.users.fields.organization'),
      render: (u) => <span className="text-sm text-gray-600">{u.organizationName}</span>,
    },
    {
      key: 'roles',
      header: t('admin.users.fields.roles'),
      render: (u) => (
        <div className="flex gap-1 flex-wrap">
          {getRoleCodes(u).map((r) => (
            <span key={r} className={roleBadgeClass(r)}>
              {ROLE_LABELS[r] ?? r}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'status',
      header: t('common.status'),
      render: (u) => (
        <StatusBadge
          label={isUserActive(u) ? t('admin.users.status.active') : t('admin.users.status.inactive')}
          variant={isUserActive(u) ? 'success' : 'default'}
        />
      ),
    },
    {
      key: 'actions',
      header: t('common.action'),
      width: '200px',
      render: (u) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={isUserActive(u) ? 'secondary' : 'primary'}
            loading={toggleStatus.isPending}
            onClick={() => toggleStatus.mutate({ id: u.id, activate: !isUserActive(u) })}
          >
            {isUserActive(u) ? t('admin.users.actions.deactivate') : t('admin.users.actions.activate')}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setResetTarget({ id: u.id, fullName: u.fullName })}
          >
            {t('admin.users.actions.resetPassword')}
          </Button>
        </div>
      ),
    },
  ];

  if (isError) {
    return (
      <div className="p-6">
        <p style={{ color: tokens.color.alert.critical }}>{t('error.serverError')}</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      <PageHeader
        title={t('admin.users.title')}
        subtitle={data ? t('admin.users.total', { count: data.total }) : undefined}
        actions={
          <Button leftIcon={<Users size={16} />} onClick={() => setCreateOpen(true)}>
            {t('admin.users.createButton')}
          </Button>
        }
      />

      {/* Filter bar */}
      <div className="bg-white rounded-xl shadow-card border border-gray-200 p-4 mb-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={t('common.search')}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600"
          />
        </div>
        <select
          aria-label={t('admin.users.filter.status')}
          className="px-3 py-2 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600 bg-white"
          onChange={(e) => setParams((p) => ({ ...p, status: (e.target.value as AdminUserListParams['status']) || undefined, page: 0 }))}
        >
          <option value="">{t('common.all')}</option>
          <option value="ACTIVE">{t('admin.users.status.active')}</option>
          <option value="INACTIVE">{t('admin.users.status.inactive')}</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-card border border-gray-200 overflow-hidden">
        <DataTable
          columns={columns}
          data={data?.content ?? []}
          loading={isLoading}
          emptyText={t('common.noData')}
          keyExtractor={(u) => u.id}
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

      <UserFormModal open={createOpen} onClose={() => setCreateOpen(false)} />
      {resetTarget && (
        <ResetPasswordModal
          userId={resetTarget.id}
          userFullName={resetTarget.fullName}
          open={Boolean(resetTarget)}
          onClose={() => setResetTarget(null)}
        />
      )}
    </div>
  );
}
