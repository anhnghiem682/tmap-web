/**
 * S27 Alert Rules Config
 * BE available at /api/v1/admin/alert-rules
 * Authority required: ADMIN_ALERT_RULE or ADMIN_ACCESS
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useAuthStore } from '../../../shared/stores/authStore';
import PageHeader from '../../../shared/components/PageHeader';
import StatusBadge from '../../../shared/components/StatusBadge';
import Button from '../../../shared/components/Button';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import { inputStyle } from '../../../shared/components/inputStyle';
import tokens from '../../../design-system/tokens';
import type { AlertRule, CreateAlertRuleRequest, AlertRuleSeverity, AlertRuleOperator } from '../../../features/admin/alert-rules/types';
import {
  useAlertRules,
  useCreateAlertRule,
  useUpdateAlertRule,
  useDeleteAlertRule,
} from '../../../features/admin/alert-rules/api/useAlertRules';

// ── Constants ───────────────────────────────────────────────────

const ALERT_TYPES = ['WEATHER', 'PEST', 'ACTIVITY_OVERDUE', 'DEVICE_OFFLINE'] as const;
const ALERT_TYPE_LABELS: Record<string, string> = {
  WEATHER: 'Thời tiết',
  PEST: 'Sâu bệnh',
  ACTIVITY_OVERDUE: 'Hoạt động quá hạn',
  DEVICE_OFFLINE: 'Thiết bị offline',
};

const SEVERITIES: AlertRuleSeverity[] = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
const SEVERITY_LABELS: Record<string, string> = {
  CRITICAL: 'Nghiêm trọng',
  HIGH: 'Cao',
  MEDIUM: 'Trung bình',
  LOW: 'Thấp',
};
const SEVERITY_VARIANT: Record<string, 'success' | 'warning' | 'error' | 'info' | 'default'> = {
  CRITICAL: 'error',
  HIGH: 'error',
  MEDIUM: 'warning',
  LOW: 'default',
};

const OPERATORS: AlertRuleOperator[] = ['GT', 'GTE', 'LT', 'LTE', 'EQ', 'NEQ'];
const OPERATOR_LABELS: Record<string, string> = {
  GT: '> (lớn hơn)',
  GTE: '>= (lớn hơn hoặc bằng)',
  LT: '< (nhỏ hơn)',
  LTE: '<= (nhỏ hơn hoặc bằng)',
  EQ: '= (bằng)',
  NEQ: '≠ (khác)',
};

// ── AlertSeverityBadge ──────────────────────────────────────────

function AlertSeverityBadge({ severity }: { severity: string }) {
  const variant = SEVERITY_VARIANT[severity] ?? 'default';
  const label = SEVERITY_LABELS[severity] ?? severity;
  return <StatusBadge label={label} variant={variant} />;
}

// ── RuleFormFields ──────────────────────────────────────────────

interface RuleFormFieldsProps {
  reg: ReturnType<typeof useForm<CreateAlertRuleRequest>>['register'];
  errs: ReturnType<typeof useForm<CreateAlertRuleRequest>>['formState']['errors'];
  t: (key: string) => string;
}

function RuleFormFields({ reg, errs, t }: RuleFormFieldsProps) {
  return (
    <>
      <FormField label={t('admin.alertRules.fields.ruleCode')} error={errs.ruleCode?.message} required>
        <input
          style={inputStyle}
          placeholder="TEMP_HIGH_ALERT"
          {...reg('ruleCode', {
            required: t('validation.required'),
            pattern: { value: /^[A-Z0-9_]+$/, message: 'Chỉ dùng chữ HOA, số, gạch dưới' },
          })}
        />
      </FormField>
      <FormField label={t('admin.alertRules.fields.name')} error={errs.name?.message} required>
        <input style={inputStyle} {...reg('name', { required: t('validation.required') })} />
      </FormField>
      <FormField label={t('admin.alertRules.fields.alertType')} error={errs.alertType?.message} required>
        <select style={inputStyle} {...reg('alertType', { required: t('validation.required') })}>
          <option value="">-- {t('common.select')} --</option>
          {ALERT_TYPES.map((at) => (
            <option key={at} value={at}>{ALERT_TYPE_LABELS[at] ?? at}</option>
          ))}
        </select>
      </FormField>
      <FormField label={t('admin.alertRules.fields.severity')} error={errs.severity?.message} required>
        <select style={inputStyle} {...reg('severity', { required: t('validation.required') })}>
          <option value="">-- {t('common.select')} --</option>
          {SEVERITIES.map((s) => (
            <option key={s} value={s}>{SEVERITY_LABELS[s] ?? s}</option>
          ))}
        </select>
      </FormField>
      <FormField label={t('admin.alertRules.fields.conditionField')} error={errs.conditionField?.message} required>
        <input
          style={inputStyle}
          placeholder="temperature / humidity / rainfall / wind_speed"
          {...reg('conditionField', { required: t('validation.required') })}
        />
      </FormField>
      <FormField label={t('admin.alertRules.fields.operator')} error={errs.operator?.message} required>
        <select style={inputStyle} {...reg('operator', { required: t('validation.required') })}>
          <option value="">-- {t('common.select')} --</option>
          {OPERATORS.map((op) => (
            <option key={op} value={op}>{OPERATOR_LABELS[op] ?? op}</option>
          ))}
        </select>
      </FormField>
      <FormField label={t('admin.alertRules.fields.thresholdValue')} error={errs.thresholdValue?.message} required>
        <input
          style={inputStyle}
          type="number"
          step="0.001"
          min="0"
          {...reg('thresholdValue', { required: t('validation.required'), valueAsNumber: true, min: { value: 0, message: 'Ngưỡng phải >= 0' } })}
        />
      </FormField>
      <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
        <input
          type="checkbox"
          className="rounded border-gray-300 text-tea-600 focus:ring-tea-600"
          {...reg('isActive')}
        />
        <span>{t('admin.alertRules.fields.isActive')}</span>
      </label>
    </>
  );
}

// ── Main page ───────────────────────────────────────────────────

export default function AlertRulesPage() {
  const { t } = useTranslation();
  const { hasPermission } = useAuthStore();
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AlertRule | null>(null);

  const { data, isLoading } = useAlertRules();
  const rules: AlertRule[] = data?.content ?? [];

  const createRule = useCreateAlertRule();
  const updateRule = useUpdateAlertRule(editTarget?.id ?? 0);
  const deleteRule = useDeleteAlertRule();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateAlertRuleRequest>({ defaultValues: { isActive: true } });

  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    reset: resetEdit,
    formState: { errors: errorsEdit },
  } = useForm<CreateAlertRuleRequest>({ defaultValues: { isActive: true } });

  if (!hasPermission('ADMIN_ALERT_RULE') && !hasPermission('ADMIN_ACCESS')) {
    return (
      <div className="p-6">
        <p style={{ color: tokens.color.alert.critical }}>{t('error.unauthorized')}</p>
      </div>
    );
  }

  const onSubmit = handleSubmit(async (formData) => {
    await createRule.mutateAsync(formData);
    reset();
    setCreateOpen(false);
  });

  const handleOpenEdit = (rule: AlertRule) => {
    setEditTarget(rule);
    resetEdit({
      name: rule.name,
      alertType: rule.alertType,
      severity: rule.severity,
      conditionField: rule.conditionField,
      operator: rule.operator,
      thresholdValue: rule.thresholdValue,
      isActive: rule.isActive,
    });
  };

  const onEditSubmit = handleSubmitEdit(async (formData) => {
    if (!editTarget) return;
    await updateRule.mutateAsync(formData);
    resetEdit();
    setEditTarget(null);
  });

  const handleDelete = (rule: AlertRule) => {
    if (window.confirm(t('admin.alertRules.deleteConfirm', { name: rule.name }))) {
      deleteRule.mutate(rule.id);
    }
  };

  // ── Skeleton rows ──
  const skeletonRows = [1, 2, 3].map((i) => (
    <tr key={i} className="animate-pulse">
      {[1, 2, 3, 4, 5, 6].map((j) => (
        <td key={j} className="px-4 py-3">
          <div className="h-3.5 bg-gray-200 rounded w-full" />
        </td>
      ))}
    </tr>
  ));

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      <PageHeader
        title={t('admin.alertRules.title')}
        actions={
          <Button leftIcon={<Plus size={16} />} onClick={() => setCreateOpen(true)}>
            {t('admin.alertRules.createButton')}
          </Button>
        }
      />

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Mã / Tên
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Loại
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Mức độ
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Điều kiện
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Trạng thái
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                skeletonRows
              ) : rules.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">
                    Chưa có quy tắc cảnh báo nào.
                  </td>
                </tr>
              ) : (
                rules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-gray-50 transition-colors">
                    {/* Mã / Tên */}
                    <td className="px-4 py-3 font-medium text-gray-900 max-w-[180px]">
                      <span className="truncate block" title={rule.name}>{rule.name}</span>
                      <span className="text-xs text-gray-400 font-mono block">{rule.ruleCode}</span>
                    </td>

                    {/* Loại */}
                    <td className="px-4 py-3 text-gray-600">
                      {ALERT_TYPE_LABELS[rule.alertType] ?? rule.alertType}
                    </td>

                    {/* Mức độ */}
                    <td className="px-4 py-3">
                      <AlertSeverityBadge severity={rule.severity} />
                    </td>

                    {/* Điều kiện */}
                    <td className="px-4 py-3 text-gray-600 max-w-[200px]">
                      <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">
                        {rule.conditionField} {rule.operator} {rule.thresholdValue}
                      </span>
                    </td>

                    {/* Trạng thái */}
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={rule.isActive ? t('admin.alertRules.status.enabled') : t('admin.alertRules.status.disabled')}
                        variant={rule.isActive ? 'success' : 'default'}
                      />
                    </td>

                    {/* Hành động */}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="secondary"
                          leftIcon={<Pencil size={13} />}
                          onClick={() => handleOpenEdit(rule)}
                        >
                          {t('common.edit')}
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          leftIcon={<Trash2 size={13} />}
                          onClick={() => handleDelete(rule)}
                        >
                          {t('common.delete')}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      <Modal
        open={createOpen}
        title={t('admin.alertRules.createTitle')}
        onClose={() => { reset(); setCreateOpen(false); }}
        width={520}
        footer={
          <>
            <Button variant="secondary" onClick={() => { reset(); setCreateOpen(false); }}>
              {t('common.cancel')}
            </Button>
            <Button loading={createRule.isPending} onClick={() => void onSubmit()}>
              {t('common.create')}
            </Button>
          </>
        }
      >
        <form onSubmit={(e) => void onSubmit(e)}>
          <RuleFormFields reg={register} errs={errors} t={t} />
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editTarget)}
        title={t('admin.alertRules.editTitle')}
        onClose={() => { resetEdit(); setEditTarget(null); }}
        width={520}
        footer={
          <>
            <Button variant="secondary" onClick={() => { resetEdit(); setEditTarget(null); }}>
              {t('common.cancel')}
            </Button>
            <Button loading={updateRule.isPending} onClick={() => void onEditSubmit()}>
              {t('common.save')}
            </Button>
          </>
        }
      >
        <form onSubmit={(e) => void onEditSubmit(e)}>
          <RuleFormFields reg={registerEdit} errs={errorsEdit} t={t} />
        </form>
      </Modal>
    </div>
  );
}
