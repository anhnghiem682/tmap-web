import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import Modal from '../../../../shared/components/Modal';
import FormField from '../../../../shared/components/FormField';
import { inputStyle } from '../../../../shared/components/inputStyle';
import Button from '../../../../shared/components/Button';
import { createUserSchema, type CreateUserFormValues } from '../schemas/createUser.schema';
import { useCreateUser } from '../api/useAdminUsers';
import tokens from '../../../../design-system/tokens';

interface UserFormModalProps {
  open: boolean;
  onClose: () => void;
}

const ROLE_OPTIONS = [
  { value: 'SUPER_ADMIN', label: 'Quản trị viên hệ thống' },
  { value: 'ORG_ADMIN', label: 'Quản trị tổ chức' },
  { value: 'MANAGER', label: 'Quản lý' },
  { value: 'TECHNICIAN', label: 'Kỹ thuật viên' },
  { value: 'FIELD_WORKER', label: 'Cán bộ hiện trường' },
];

export default function UserFormModal({ open, onClose }: UserFormModalProps) {
  const { t } = useTranslation();
  const createUser = useCreateUser();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { roleCodes: [], organizationId: 0 },
  });

  const onSubmit = handleSubmit(async (data) => {
    await createUser.mutateAsync({
      ...data,
      phone: data.phone || undefined,
    });
    reset();
    onClose();
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal
      open={open}
      title={t('admin.users.createTitle')}
      onClose={handleClose}
      width={560}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose}>
            {t('common.cancel')}
          </Button>
          <Button loading={createUser.isPending} onClick={() => void onSubmit()}>
            {t('common.create')}
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void onSubmit(e)}>
        <FormField label={t('admin.users.fields.username')} error={errors.username?.message} required>
          <input style={inputStyle} {...register('username')} placeholder="Tối thiểu 3 ký tự" />
        </FormField>
        <FormField label={t('admin.users.fields.email')} error={errors.email?.message} required>
          <input style={inputStyle} type="email" {...register('email')} placeholder="user@vinatea.vn" />
        </FormField>
        <FormField label={t('admin.users.fields.fullName')} error={errors.fullName?.message} required>
          <input style={inputStyle} {...register('fullName')} />
        </FormField>
        <FormField label={t('admin.users.fields.phone')} error={errors.phone?.message}>
          <input style={inputStyle} {...register('phone')} placeholder="09xxxxxxxx" />
        </FormField>
        <FormField label={t('admin.users.fields.password')} error={errors.password?.message} required>
          <input style={inputStyle} type="password" {...register('password')} />
        </FormField>
        <FormField label={t('admin.users.fields.organization')} error={errors.organizationId?.message} required>
          <input
            style={inputStyle}
            type="number"
            {...register('organizationId', { valueAsNumber: true })}
            placeholder="ID đơn vị"
          />
        </FormField>
        <FormField label={t('admin.users.fields.roles')} error={errors.roleCodes?.message} required>
          <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing[2] }}>
            {ROLE_OPTIONS.map((role) => (
              <label key={role.value} style={{ display: 'flex', alignItems: 'center', gap: tokens.spacing[2], cursor: 'pointer' }}>
                <input type="checkbox" value={role.value} {...register('roleCodes')} />
                <span style={{ fontSize: tokens.typography.fontSize.base }}>{role.label}</span>
              </label>
            ))}
          </div>
        </FormField>
      </form>
    </Modal>
  );
}
