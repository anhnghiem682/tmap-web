import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import Modal from '../../../../shared/components/Modal';
import FormField from '../../../../shared/components/FormField';
import { inputStyle } from '../../../../shared/components/inputStyle';
import Button from '../../../../shared/components/Button';
import { resetPasswordSchema, type ResetPasswordFormValues } from '../schemas/createUser.schema';
import { useResetPassword } from '../api/useAdminUsers';

interface ResetPasswordModalProps {
  userId: number;
  userFullName: string;
  open: boolean;
  onClose: () => void;
}

export default function ResetPasswordModal({ userId, userFullName, open, onClose }: ResetPasswordModalProps) {
  const { t } = useTranslation();
  const resetPwd = useResetPassword();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = handleSubmit(async (data) => {
    await resetPwd.mutateAsync({ id: userId, body: { newPassword: data.newPassword } });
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
      title={t('admin.users.resetPasswordTitle')}
      onClose={handleClose}
      width={440}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose}>
            {t('common.cancel')}
          </Button>
          <Button variant="danger" loading={resetPwd.isPending} onClick={() => void onSubmit()}>
            {t('admin.users.actions.resetPassword')}
          </Button>
        </>
      }
    >
      <p style={{ marginBottom: '16px', color: '#424242' }}>
        {t('admin.users.resetPasswordConfirm', { name: userFullName })}
      </p>
      <form onSubmit={(e) => void onSubmit(e)}>
        <FormField label={t('admin.users.fields.newPassword')} error={errors.newPassword?.message} required>
          <input type="password" style={inputStyle} {...register('newPassword')} />
        </FormField>
        <FormField label={t('admin.users.fields.confirmPassword')} error={errors.confirmPassword?.message} required>
          <input type="password" style={inputStyle} {...register('confirmPassword')} />
        </FormField>
      </form>
    </Modal>
  );
}
