/**
 * Auth & RBAC types
 * Source: roadmap/04-cross-cutting.md section 1.4
 */

export interface UserInfo {
  id: number;
  username: string;
  fullName: string;
  email: string;
  orgId: number;
  orgPath: string;
  roles: string[];
  permissions: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  userInfo: UserInfo;
}

export interface RefreshResponse {
  accessToken: string;
}

/** RBAC role codes — source: 04-cross-cutting.md table 1.4 */
export type RoleCode =
  | 'SUPER_ADMIN'
  | 'ORG_ADMIN'
  | 'MANAGER'
  | 'TECHNICIAN'
  | 'FIELD_WORKER';

/** Permission string format: <MODULE>_<ACTION> */
export type Permission =
  | 'PLOT_READ'
  | 'PLOT_WRITE'
  | 'DIARY_READ'
  | 'DIARY_CREATE'
  | 'DIARY_APPROVE'
  | 'ALERT_READ'
  | 'ALERT_RESOLVE'
  | 'WEATHER_READ'
  | 'REPORT_READ'
  | 'ADMIN_ACCESS'
  | 'USER_MANAGE'
  | 'DEVICE_MANAGE';
