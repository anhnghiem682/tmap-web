/**
 * Organization Tree types
 * Source: sprint-3-backend-spec → /api/v1/admin/organizations
 */

export type OrgLevel = 1 | 2 | 3 | 4 | 5;

export const ORG_LEVEL_LABELS: Record<OrgLevel, string> = {
  1: 'Tổng công ty',
  2: 'Đơn vị',
  3: 'Nông trường',
  4: 'Khu vực',
  5: 'Lô chè',
};

export interface OrgNode {
  id: number;
  code: string;
  name: string;
  level: OrgLevel;
  parentId: number | null;
  orgPath: string;
  children: OrgNode[];
  userCount?: number;
}

export interface CreateOrgRequest {
  code: string;
  name: string;
  level: OrgLevel;
  parentId: number | null;
}

export interface UpdateOrgRequest {
  code: string;
  name: string;
}
