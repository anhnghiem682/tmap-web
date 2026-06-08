import { z } from 'zod';

export const createUserSchema = z.object({
  username: z.string().min(3, { message: 'Tên đăng nhập phải có ít nhất 3 ký tự.' }).max(50),
  email: z.string().email({ message: 'Địa chỉ email không hợp lệ.' }),
  fullName: z.string().min(2, { message: 'Họ và tên phải có ít nhất 2 ký tự.' }).max(100),
  phone: z
    .string()
    .regex(/^(0|\+84)[3-9][0-9]{8}$/, { message: 'Số điện thoại không đúng định dạng Việt Nam.' })
    .optional()
    .or(z.literal('')),
  password: z.string().min(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự.' }),
  organizationId: z.number({ invalid_type_error: 'Vui lòng chọn đơn vị.' }).positive(),
  roleCodes: z.array(z.string()).min(1, { message: 'Vui lòng chọn ít nhất một vai trò.' }),
});

export type CreateUserFormValues = z.infer<typeof createUserSchema>;

export const updateUserSchema = createUserSchema.omit({ username: true, password: true });
export type UpdateUserFormValues = z.infer<typeof updateUserSchema>;

export const resetPasswordSchema = z
  .object({
    newPassword: z.string().min(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự.' }),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp.',
    path: ['confirmPassword'],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
