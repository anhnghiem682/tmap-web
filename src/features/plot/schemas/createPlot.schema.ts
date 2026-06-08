import { z } from 'zod'

/**
 * Zod schema cho Create/Edit Plot form (MVP — không vẽ polygon trên map)
 * Fields theo CreatePlotRequest backend
 */

const PLOT_CODE_PATTERN = /^[A-Za-z0-9_\-./]+$/

export const createPlotSchema = z.object({
  code: z
    .string({ required_error: 'Vui lòng nhập mã lô' })
    .min(1, 'Mã lô không được để trống')
    .max(50, 'Mã lô tối đa 50 ký tự')
    .regex(PLOT_CODE_PATTERN, 'Mã lô chỉ được chứa chữ cái, số, dấu gạch ngang, gạch dưới, dấu chấm'),

  name: z
    .string({ required_error: 'Vui lòng nhập tên lô' })
    .min(1, 'Tên lô không được để trống')
    .max(200, 'Tên lô tối đa 200 ký tự'),

  organizationId: z
    .number({
      required_error: 'Vui lòng nhập ID đơn vị',
      invalid_type_error: 'ID đơn vị phải là số nguyên',
    })
    .int('ID đơn vị phải là số nguyên')
    .positive('ID đơn vị không hợp lệ'),

  teaVarietyId: z
    .number({ invalid_type_error: 'ID giống chè phải là số nguyên' })
    .int()
    .positive('ID giống chè không hợp lệ')
    .optional()
    .nullable(),

  areaHa: z
    .number({ invalid_type_error: 'Diện tích phải là số' })
    .positive('Diện tích phải lớn hơn 0')
    .max(9999, 'Diện tích tối đa 9999 ha')
    .optional()
    .nullable(),

  yearPlanted: z
    .number({ invalid_type_error: 'Năm trồng phải là số nguyên' })
    .int()
    .min(1900, 'Năm trồng không hợp lệ')
    .max(new Date().getFullYear(), `Năm trồng không được vượt quá ${new Date().getFullYear()}`)
    .optional()
    .nullable(),

  densityPerHa: z
    .number({ invalid_type_error: 'Mật độ phải là số nguyên' })
    .int()
    .positive('Mật độ phải lớn hơn 0')
    .max(999999, 'Mật độ quá lớn')
    .optional()
    .nullable(),

  centroidLat: z
    .number({ invalid_type_error: 'Vĩ độ phải là số' })
    .min(-90, 'Vĩ độ không hợp lệ')
    .max(90, 'Vĩ độ không hợp lệ')
    .optional()
    .nullable(),

  centroidLng: z
    .number({ invalid_type_error: 'Kinh độ phải là số' })
    .min(-180, 'Kinh độ không hợp lệ')
    .max(180, 'Kinh độ không hợp lệ')
    .optional()
    .nullable(),

  boundary: z
    .string()
    .optional()
    .nullable()
    .refine((val) => {
      if (!val || val.trim() === '') return true
      try {
        const parsed = JSON.parse(val) as unknown
        if (
          typeof parsed === 'object' &&
          parsed !== null &&
          'type' in parsed &&
          (parsed as { type: unknown }).type === 'Polygon'
        ) {
          return true
        }
        return false
      } catch {
        return false
      }
    }, 'Ranh giới phải là GeoJSON Polygon hợp lệ ({"type":"Polygon","coordinates":[...]})'),

  notes: z
    .string()
    .max(2000, 'Ghi chú tối đa 2000 ký tự')
    .optional()
    .nullable(),
})

export type CreatePlotFormValues = z.infer<typeof createPlotSchema>
