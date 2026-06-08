import { z } from 'zod';

export const PLAN_TYPE_VALUES = ['SPRAY', 'FERTILIZE', 'HARVEST', 'PRUNE', 'INSPECT', 'WEED'] as const;
export type PlanType = typeof PLAN_TYPE_VALUES[number];

export const PLAN_TYPE_LABELS: Record<PlanType, string> = {
  SPRAY: 'Phun thuốc',
  FERTILIZE: 'Bón phân',
  HARVEST: 'Thu hái',
  PRUNE: 'Đốn tỉa',
  INSPECT: 'Kiểm tra',
  WEED: 'Làm cỏ',
};

export const createPlanSchema = z.object({
  planType: z.string().min(1, { message: 'Vui lòng chọn loại kế hoạch.' }),
  name: z.string().min(3, { message: 'Tên kế hoạch phải có ít nhất 3 ký tự.' }).max(200),
  description: z.string().max(500).optional().or(z.literal('')),
  orgId: z.number({ invalid_type_error: 'Vui lòng chọn đơn vị.' }).positive(),
  plotIds: z.array(z.number()).min(1, { message: 'Vui lòng chọn ít nhất một lô chè.' }),
  assigneeIds: z.array(z.number()).min(1, { message: 'Vui lòng chọn ít nhất một người thực hiện.' }),
  plannedDate: z.string().min(1, { message: 'Vui lòng chọn ngày thực hiện.' }).optional(),
  startDate: z.string().min(1, { message: 'Vui lòng chọn ngày bắt đầu.' }),
  endDate: z.string().min(1, { message: 'Vui lòng chọn ngày kết thúc.' }),
  notes: z.string().max(1000).optional().or(z.literal('')),
}).refine((d) => d.startDate <= d.endDate, {
  message: 'Ngày kết thúc phải sau ngày bắt đầu.',
  path: ['endDate'],
});

export type CreatePlanFormValues = z.infer<typeof createPlanSchema>;
