/**
 * Device Management types
 * Source: sprint-3-backend-spec → /api/v1/admin/devices
 */

export type DeviceType = 'MOBILE' | 'TABLET' | 'WEATHER_STATION' | 'SENSOR';
export type DeviceCategory = 'FIELD' | 'OFFICE' | 'IOT';
export type DeviceStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'LOST';

export type IotStatus = 'ONLINE' | 'OFFLINE' | 'WARNING' | 'ERROR';

export interface Device {
  id: number;
  code: string;
  name: string;
  deviceType: DeviceType;
  deviceCategory: DeviceCategory;
  status: DeviceStatus;
  iotStatus?: IotStatus | null;
  organizationId: number;
  organizationName: string;
  assignedUserId: number | null;
  assignedUserName: string | null;
  lat: number | null;
  lng: number | null;
  imetosStationId: string | null;
  lastSyncAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DeviceListParams {
  page?: number;
  size?: number;
  keyword?: string;
  deviceType?: DeviceType;
  status?: DeviceStatus;
  orgId?: number;
}

export interface CreateDeviceRequest {
  code: string;
  name: string;
  deviceType: DeviceType;
  deviceCategory: DeviceCategory;
  organizationId: number;
  lat?: number;
  lng?: number;
  imetosStationId?: string;
}

export interface UpdateDeviceRequest extends CreateDeviceRequest {
  id: number;
}

export interface PatchDeviceStatusRequest {
  status: DeviceStatus;
}
