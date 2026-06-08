import { z } from 'zod';

export const orgFormSchema = z.object({
  code: z
    .string()
    .min(1, { message: 'Mã không được để trống.' })
    .max(20, { message: 'Mã tối đa 20 ký tự.' }),
  name: z
    .string()
    .min(1, { message: 'Tên không được để trống.' })
    .max(200, { message: 'Tên tối đa 200 ký tự.' }),
});

export type OrgFormValues = z.infer<typeof orgFormSchema>;
