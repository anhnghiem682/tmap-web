import { z } from 'zod'

export const createActivitySchema = z.object({
  plotId: z
    .number({ required_error: 'Vui lòng nhập ID lô chè', invalid_type_error: 'ID lô chè phải là số' })
    .int('ID lô chè phải là số nguyên')
    .positive('ID lô chè không hợp lệ'),
  organizationId: z
    .number({ required_error: 'Vui lòng nhập ID đơn vị', invalid_type_error: 'ID đơn vị phải là số' })
    .int()
    .positive('ID đơn vị không hợp lệ'),
  activityType: z.enum(['SPRAY', 'FERTILIZE', 'WEED', 'PRUNE', 'HARVEST', 'OTHER'], {
    required_error: 'Vui lòng chọn loại hoạt động',
  }),
  plannedAt: z.string().optional(),
  notes: z.string().max(2000, 'Ghi chú tối đa 2000 ký tự').optional(),
  assignedTo: z.number().int().positive().optional(),
  materialName: z.string().optional(),
  quantity: z.number().optional(),
  unit: z.string().optional(),
})

export type CreateActivityFormValues = z.infer<typeof createActivitySchema>
