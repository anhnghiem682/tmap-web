import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Building2, Factory, TreePine, Layers, ChevronDown, ChevronRight } from 'lucide-react';
import { useAuthStore } from '../../../shared/stores/authStore';
import PageHeader from '../../../shared/components/PageHeader';
import Button from '../../../shared/components/Button';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import { inputStyle } from '../../../shared/components/inputStyle';
import {
  useOrganizationTree,
  useCreateOrg,
  useUpdateOrg,
  useDeleteOrg,
} from '../../../features/admin/organization/api/useOrganizations';
import type { OrgNode } from '../../../features/admin/organization/types';
import { ORG_LEVEL_LABELS } from '../../../features/admin/organization/types';
import { orgFormSchema, type OrgFormValues } from '../../../features/admin/organization/schemas/orgForm.schema';
import tokens from '../../../design-system/tokens';

const LEVEL_ICONS: Record<number, React.ReactNode> = {
  1: <Building2 size={16} className="text-tea-600" />,
  2: <Factory size={16} className="text-weather-600" />,
  3: <TreePine size={16} className="text-green-600" />,
  4: <Layers size={16} className="text-gray-500" />,
  5: <Layers size={14} className="text-gray-400" />,
};

const LEVEL_BADGE_CLASS: Record<number, string> = {
  1: 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-tea-100 text-tea-700',
  2: 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-weather-100 text-weather-700',
  3: 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-green-100 text-green-700',
  4: 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-600',
  5: 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-500',
};

interface OrgTreeNodeProps {
  node: OrgNode;
  depth: number;
  selectedId: number | null;
  onSelect: (node: OrgNode) => void;
  onEdit: (node: OrgNode) => void;
  onDelete: (node: OrgNode) => void;
  onAddChild: (parent: OrgNode) => void;
}

function OrgTreeNode({ node, depth, selectedId, onSelect, onEdit, onDelete, onAddChild }: OrgTreeNodeProps) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(true);
  const safeChildren = node.children ?? [];
  const hasChildren = safeChildren.length > 0;
  const isSelected = selectedId === node.id;

  return (
    <div>
      <div
        className={`flex items-center gap-2 py-2 pr-3 rounded-lg cursor-pointer transition-colors group ${
          isSelected ? 'bg-tea-50' : 'hover:bg-gray-50'
        }`}
        style={{ paddingLeft: `${12 + depth * 20}px` }}
        onClick={() => onSelect(node)}
      >
        {/* Expand/collapse toggle */}
        <button
          onClick={(e) => { e.stopPropagation(); if (hasChildren) setExpanded((v) => !v); }}
          className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-600"
          aria-label={expanded ? 'Thu gọn' : 'Mở rộng'}
        >
          {hasChildren
            ? (expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />)
            : <span className="w-3.5 h-3.5" />}
        </button>

        {/* Level icon */}
        <span className="flex-shrink-0">{LEVEL_ICONS[node.level] ?? <Layers size={14} />}</span>

        {/* Level label badge */}
        <span className={LEVEL_BADGE_CLASS[node.level] ?? 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-500'}>
          {ORG_LEVEL_LABELS[node.level]}
        </span>

        {/* Node name */}
        <span className={`text-sm flex-1 truncate ${isSelected ? 'text-tea-700 font-medium' : 'text-gray-700'}`}>
          [{node.code}] {node.name}
        </span>

        {/* Actions — visible on hover or selected */}
        <div
          className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ opacity: isSelected ? 1 : undefined }}
          onClick={(e) => e.stopPropagation()}
        >
          {node.level < 5 && (
            <Button size="sm" variant="ghost" onClick={() => onAddChild(node)}>
              {t('admin.organization.addChild')}
            </Button>
          )}
          <Button size="sm" variant="secondary" onClick={() => onEdit(node)}>
            {t('admin.organization.edit')}
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => onDelete(node)}
            disabled={hasChildren}
          >
            {t('admin.organization.delete')}
          </Button>
        </div>
      </div>

      {expanded && safeChildren.map((child) => (
        <OrgTreeNode
          key={child.id}
          node={child}
          depth={depth + 1}
          selectedId={selectedId}
          onSelect={onSelect}
          onEdit={onEdit}
          onDelete={onDelete}
          onAddChild={onAddChild}
        />
      ))}
    </div>
  );
}

export default function OrganizationTreePage() {
  const { t } = useTranslation();
  const { hasPermission } = useAuthStore();
  const { data, isLoading, isError } = useOrganizationTree();
  const createOrg = useCreateOrg();
  const updateOrg = useUpdateOrg();
  const deleteOrg = useDeleteOrg();

  const [editTarget, setEditTarget] = useState<OrgNode | null>(null);
  const [addParent, setAddParent] = useState<OrgNode | null>(null);
  const [selectedNode, setSelectedNode] = useState<OrgNode | null>(null);

  const editForm = useForm<OrgFormValues>({
    resolver: zodResolver(orgFormSchema),
    defaultValues: { code: '', name: '' },
  });

  const createForm = useForm<OrgFormValues>({
    resolver: zodResolver(orgFormSchema),
    defaultValues: { code: '', name: '' },
  });

  useEffect(() => {
    if (editTarget) {
      editForm.reset({ code: editTarget.code, name: editTarget.name });
    }
  }, [editTarget, editForm]);

  useEffect(() => {
    if (addParent) {
      createForm.reset({ code: '', name: '' });
    }
  }, [addParent, createForm]);

  if (!hasPermission('ORG_MANAGE') && !hasPermission('ADMIN_ORG') && !hasPermission('ADMIN_ACCESS')) {
    return <div className="p-6"><p style={{ color: tokens.color.alert.critical }}>{t('error.unauthorized')}</p></div>;
  }

  const handleEdit = (node: OrgNode) => setEditTarget(node);

  const handleDelete = (node: OrgNode) => {
    if (window.confirm(t('admin.organization.deleteConfirm', { name: node.name }))) {
      deleteOrg.mutate(node.id);
    }
  };

  const handleAddChild = (parent: OrgNode) => setAddParent(parent);

  const handleSaveEdit = editForm.handleSubmit(async (formData) => {
    if (!editTarget) return;
    await updateOrg.mutateAsync({ id: editTarget.id, body: { code: formData.code, name: formData.name } });
    setEditTarget(null);
    editForm.reset();
  });

  const handleSaveCreate = createForm.handleSubmit(async (formData) => {
    if (!addParent) return;
    await createOrg.mutateAsync({
      code: formData.code,
      name: formData.name,
      level: (addParent.level + 1) as OrgNode['level'],
      parentId: addParent.id,
    });
    setAddParent(null);
    createForm.reset();
  });

  if (isError) return <div className="p-6"><p style={{ color: tokens.color.alert.critical }}>{t('error.serverError')}</p></div>;

  const nodes = data ?? [];

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      <PageHeader title={t('admin.organization.title')} />

      <div className="flex gap-5" style={{ minHeight: 600 }}>
        {/* Left: Tree panel — 35% */}
        <div className="bg-white rounded-xl shadow-card border border-gray-200 overflow-hidden flex-shrink-0" style={{ width: '35%' }}>
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center gap-2">
              <div className="w-1 h-5 bg-tea-500 rounded-full flex-shrink-0" />
              <h3 className="text-base font-bold text-gray-900">{t('admin.organization.treeTitle', { defaultValue: 'Cấu trúc tổ chức' })}</h3>
            </div>
          </div>
          <div className="p-2 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 260px)' }}>
            {isLoading ? (
              <p className="text-sm text-gray-400 p-4">{t('common.loading')}</p>
            ) : nodes.length === 0 ? (
              <p className="text-sm text-gray-400 p-4">{t('common.noData')}</p>
            ) : (
              nodes.map((node) => (
                <OrgTreeNode
                  key={node.id}
                  node={node}
                  depth={0}
                  selectedId={selectedNode?.id ?? null}
                  onSelect={setSelectedNode}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onAddChild={handleAddChild}
                />
              ))
            )}
          </div>
        </div>

        {/* Right: Detail panel — 65% */}
        <div className="flex-1 bg-white rounded-xl shadow-card border border-gray-200 overflow-hidden">
          {selectedNode ? (
            <div>
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex-shrink-0">{LEVEL_ICONS[selectedNode.level]}</span>
                  <div>
                    <h2 className="text-base font-bold text-gray-900">{selectedNode.name}</h2>
                    <p className="text-xs text-gray-500 mt-0.5">{ORG_LEVEL_LABELS[selectedNode.level]} · {selectedNode.code}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {selectedNode.level < 5 && (
                    <Button size="sm" variant="ghost" onClick={() => handleAddChild(selectedNode)}>
                      {t('admin.organization.addChild')}
                    </Button>
                  )}
                  <Button size="sm" variant="secondary" onClick={() => handleEdit(selectedNode)}>
                    {t('admin.organization.edit')}
                  </Button>
                </div>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Mã đơn vị</p>
                    <p className="text-sm text-gray-900 font-medium">{selectedNode.code}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Tên đơn vị</p>
                    <p className="text-sm text-gray-900">{selectedNode.name}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Cấp</p>
                    <span className={LEVEL_BADGE_CLASS[selectedNode.level] ?? 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-600'}>
                      {ORG_LEVEL_LABELS[selectedNode.level]}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Đơn vị con</p>
                    <p className="text-sm text-gray-900">{(selectedNode.children ?? []).length} đơn vị</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-12 text-center">
              <Building2 size={48} className="text-gray-200 mb-4" />
              <p className="text-base font-medium text-gray-400">{t('admin.organization.selectHint', { defaultValue: 'Chọn một đơn vị từ cây bên trái' })}</p>
              <p className="text-sm text-gray-300 mt-1">để xem chi tiết và thực hiện thao tác</p>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editTarget)}
        title={t('admin.organization.editTitle')}
        onClose={() => { setEditTarget(null); editForm.reset(); }}
        width={440}
        footer={
          <>
            <Button variant="secondary" onClick={() => { setEditTarget(null); editForm.reset(); }}>{t('common.cancel')}</Button>
            <Button loading={updateOrg.isPending} onClick={() => void handleSaveEdit()}>{t('common.save')}</Button>
          </>
        }
      >
        <form onSubmit={(e) => void handleSaveEdit(e)}>
          <FormField label={t('admin.organization.fields.code')} error={editForm.formState.errors.code?.message} required>
            <input style={inputStyle} {...editForm.register('code')} />
          </FormField>
          <FormField label={t('admin.organization.fields.name')} error={editForm.formState.errors.name?.message} required>
            <input style={inputStyle} {...editForm.register('name')} />
          </FormField>
        </form>
      </Modal>

      {/* Add Child Modal */}
      <Modal
        open={Boolean(addParent)}
        title={t('admin.organization.addChildTitle', { parent: addParent?.name ?? '' })}
        onClose={() => { setAddParent(null); createForm.reset(); }}
        width={440}
        footer={
          <>
            <Button variant="secondary" onClick={() => { setAddParent(null); createForm.reset(); }}>{t('common.cancel')}</Button>
            <Button loading={createOrg.isPending} onClick={() => void handleSaveCreate()}>{t('common.create')}</Button>
          </>
        }
      >
        <form onSubmit={(e) => void handleSaveCreate(e)}>
          <FormField label={t('admin.organization.fields.code')} error={createForm.formState.errors.code?.message} required>
            <input style={inputStyle} {...createForm.register('code')} />
          </FormField>
          <FormField label={t('admin.organization.fields.name')} error={createForm.formState.errors.name?.message} required>
            <input style={inputStyle} {...createForm.register('name')} />
          </FormField>
        </form>
      </Modal>
    </div>
  );
}
