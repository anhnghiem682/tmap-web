/**
 * Planning types
 * NOTE: BE /api/v1/plans not yet implemented.
 *       Using MSW mock data. TODO: wire when BE exposes endpoint.
 */

export type PlanStatus = 'DRAFT' | 'APPROVED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface Plan {
  id: number;
  code: string;
  name: string;
  description: string | null;
  status: PlanStatus;
  planType?: string;
  orgId: number;
  orgName: string;
  plotIds: number[];
  assigneeIds: number[];
  startDate: string;
  endDate: string;
  plannedDate?: string;
  notes?: string;
  createdAt: string;
}

export interface CreatePlanRequest {
  planType?: string;
  name: string;
  description?: string;
  orgId: number;
  plotIds: number[];
  assigneeIds: number[];
  startDate: string;
  endDate: string;
  plannedDate?: string;
  notes?: string;
}

export interface PlanStep {
  step: 1 | 2 | 3 | 4;
  label: string;
}

export const PLAN_STEPS: PlanStep[] = [
  { step: 1, label: 'Thông tin chung' },
  { step: 2, label: 'Chọn lô chè' },
  { step: 3, label: 'Phân công' },
  { step: 4, label: 'Xem lại' },
];
