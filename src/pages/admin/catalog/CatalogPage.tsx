/**
 * S26 Catalog — master data CRUD
 * NOTE: BE /api/v1/admin/catalogs/{type} not yet implemented.
 * Using MSW mock data. TODO: wire when BE exposes endpoint.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { useAuthStore } from '../../../shared/stores/authStore';
import PageHeader from '../../../shared/components/PageHeader';
import DataTable, { type Column } from '../../../shared/components/DataTable';
import Button from '../../../shared/components/Button';
import CatalogFormModal from '../../../features/admin/catalog/components/CatalogFormModal';
import { useCatalogList, useDeleteCatalogItem } from '../../../features/admin/catalog/api/useCatalog';
import type { CatalogItem, CatalogType } from '../../../features/admin/catalog/types';
import tokens from '../../../design-system/tokens';

type TabKey = CatalogType;

const TABS: { key: TabKey; labelKey: string }[] = [
  { key: 'tea-varieties', labelKey: 'admin.catalog.tabs.teaVarieties' },
  { key: 'materials', labelKey: 'admin.catalog.tabs.materials' },
  { key: 'activity-types', labelKey: 'admin.catalog.tabs.activityTypes' },
  { key: 'pests', labelKey: 'admin.catalog.tabs.pests' },
];

export default function CatalogPage() {
  const { t } = useTranslation();
  const { hasPermission } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabKey>('tea-varieties');
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<CatalogItem | null>(null);

  const { data, isLoading } = useCatalogList(activeTab);
  const deleteItem = useDeleteCatalogItem(activeTab);

  if (!hasPermission('ADMIN_CATALOG') && !hasPermission('ADMIN_ACCESS')) {
    return <div className="p-6"><p style={{ color: tokens.color.alert.critical }}>{t('error.unauthorized')}</p></div>;
  }

  const handleEdit = (item: CatalogItem) => {
    setEditTarget(item);
    setFormOpen(true);
  };

  const handleDelete = (item: CatalogItem) => {
    if (window.confirm(t('admin.catalog.deleteConfirm', { name: item.name }))) {
      deleteItem.mutate(item.id);
    }
  };

  const handleCreate = () => {
    setEditTarget(null);
    setFormOpen(true);
  };

  const handleCloseModal = () => {
    setFormOpen(false);
    setEditTarget(null);
  };

  const columns: Column<CatalogItem>[] = [
    {
      key: 'code',
      header: t('admin.catalog.fields.code'),
      render: (item) => (
        <span className="text-sm font-mono font-medium text-gray-700">
          {'code' in item ? String(item.code) : '-'}
        </span>
      ),
    },
    {
      key: 'name',
      header: t('admin.catalog.fields.name'),
      render: (item) => <span className="text-sm text-gray-900">{String(item.name)}</span>,
    },
    {
      key: 'createdAt',
      header: t('common.createdAt'),
      render: (item) => <span className="text-xs text-gray-500">{new Date(item.createdAt).toLocaleDateString('vi-VN')}</span>,
    },
    {
      key: 'actions',
      header: t('common.action'),
      width: '120px',
      render: (item) => (
        <div className="flex gap-1">
          <Button size="sm" variant="secondary" onClick={() => handleEdit(item)}>{t('common.edit')}</Button>
          <Button
            size="sm"
            variant="danger"
            loading={deleteItem.isPending}
            onClick={() => handleDelete(item)}
          >
            {t('common.delete')}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      <PageHeader
        title={t('admin.catalog.title')}
        actions={
          <Button leftIcon={<Plus size={16} />} onClick={handleCreate}>
            {t('admin.catalog.createButton')}
          </Button>
        }
      />

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-card border border-gray-200 overflow-hidden">
        {/* Tab header */}
        <div className="flex border-b border-gray-200 px-4">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
                activeTab === tab.key
                  ? 'border-tea-600 text-tea-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-200'
              }`}
            >
              {t(tab.labelKey)}
            </button>
          ))}
        </div>

        <DataTable
          columns={columns}
          data={data?.content ?? []}
          loading={isLoading}
          emptyText={t('common.noData')}
          keyExtractor={(item) => item.id}
        />
      </div>

      <CatalogFormModal
        open={formOpen}
        catalogType={activeTab}
        editItem={editTarget}
        onClose={handleCloseModal}
      />
    </div>
  );
}
