/**
 * Common domain enums and types used across features
 */

/** Plot / lô chè alert status */
export type PlotStatus = 'NORMAL' | 'WATCH' | 'ALERT' | 'CRITICAL' | 'OFFLINE';

/** Alert severity */
export type AlertSeverity = 'NORMAL' | 'MONITOR' | 'WARNING' | 'CRITICAL';

/** Farming activity status — source: 11-tmap-sop-operation-workflow.md */
export type ActivityStatus =
  | 'DRAFT'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

/** Organization level (5 cấp tổ chức) */
export type OrgLevel = 1 | 2 | 3 | 4 | 5;

/** GeoJSON Polygon type (no PostGIS, stored as JSONB) */
export interface GeoJsonPolygon {
  type: 'Polygon';
  coordinates: number[][][];
}
