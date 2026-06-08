import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import Modal from '../../../../shared/components/Modal';
import FormField from '../../../../shared/components/FormField';
import { inputStyle } from '../../../../shared/components/inputStyle';
import Button from '../../../../shared/components/Button';
import { catalogFormSchema, type CatalogFormValues } from '../schemas/catalogForm.schema';
import { useCreateCatalogItem, useUpdateCatalogItem } from '../api/useCatalog';
import type { CatalogItem, CatalogType } from '../types';

interface CatalogFormModalProps {
  open: boolean;
  catalogType: CatalogType;
  editItem?: CatalogItem | null;
  onClose: () => void;
}

export default function CatalogFormModal({ open, catalogType, editItem, onClose }: CatalogFormModalProps) {
  const { t } = useTranslation();
  const isEdit = Boolean(editItem);
  const createItem = useCreateCatalogItem(catalogType);
  const updateItem = useUpdateCatalogItem(catalogType);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CatalogFormValues>({
    resolver: zodResolver(catalogFormSchema),
    defaultValues: { code: '', name: '' },
  });

  useEffect(() => {
    if (open && editItem) {
      const code = 'code' in editItem ? String(editItem.code) : '';
      reset({ code, name: editItem.name });
    } else if (open && !editItem) {
      reset({ code: '', name: '' });
    }
  }, [open, editItem, reset]);

  const onSubmit = handleSubmit(async (data) => {
    if (isEdit && editItem) {
      await updateItem.mutateAsync({ id: editItem.id, body: data });
    } else {
      await createItem.mutateAsync(data);
    }
    reset();
    onClose();
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const isPending = createItem.isPending || updateItem.isPending;

  return (
    <Modal
      open={open}
      title={isEdit ? t('admin.catalog.editTitle') : t('admin.catalog.createTitle')}
      onClose={handleClose}
      width={480}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose}>
            {t('common.cancel')}
          </Button>
          <Button loading={isPending} onClick={() => void onSubmit()}>
            {isEdit ? t('common.save') : t('common.create')}
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void onSubmit(e)}>
        <FormField label={t('admin.catalog.fields.code')} error={errors.code?.message} required>
          <input style={inputStyle} {...register('code')} placeholder="VD: TV-001" />
        </FormField>
        <FormField label={t('admin.catalog.fields.name')} error={errors.name?.message} required>
          <input style={inputStyle} {...register('name')} />
        </FormField>
      </form>
    </Modal>
  );
}
