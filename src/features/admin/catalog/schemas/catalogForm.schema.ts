import { z } from 'zod';

export const catalogFormSchema = z.object({
  code: z
    .string()
    .min(1, { message: 'Mã không được để trống.' })
    .max(50, { message: 'Mã tối đa 50 ký tự.' }),
  name: z
    .string()
    .min(1, { message: 'Tên không được để trống.' })
    .max(200, { message: 'Tên tối đa 200 ký tự.' }),
});

export type CatalogFormValues = z.infer<typeof catalogFormSchema>;
