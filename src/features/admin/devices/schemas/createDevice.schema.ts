import { z } from 'zod';

export const createDeviceSchema = z.object({
  code: z.string().min(1, { message: 'Mã thiết bị là bắt buộc.' }).max(50),
  name: z.string().min(2, { message: 'Tên thiết bị phải có ít nhất 2 ký tự.' }).max(100),
  deviceType: z.enum(['MOBILE', 'TABLET', 'WEATHER_STATION', 'SENSOR'], {
    errorMap: () => ({ message: 'Vui lòng chọn loại thiết bị.' }),
  }),
  deviceCategory: z.enum(['FIELD', 'OFFICE', 'IOT'], {
    errorMap: () => ({ message: 'Vui lòng chọn danh mục thiết bị.' }),
  }),
  organizationId: z.number({ invalid_type_error: 'Vui lòng chọn đơn vị.' }).positive(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  imetosStationId: z.string().max(100).optional().or(z.literal('')),
});

export type CreateDeviceFormValues = z.infer<typeof createDeviceSchema>;
