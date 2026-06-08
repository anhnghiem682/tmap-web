/**
 * Reports Hub types
 * NOTE: BE /api/v1/reports/{type} not yet implemented.
 *       Using MSW mock data. TODO: wire when BE exposes endpoint.
 */

export type ReportType = 'plot' | 'activity' | 'alert' | 'weather' | 'user';

export interface ReportCard {
  type: ReportType;
  titleKey: string;
  descriptionKey: string;
  icon: string;
}

export interface ReportDataParams {
  type: ReportType;
  from: string;
  to: string;
  orgId?: number;
  page?: number;
  size?: number;
}

export interface ReportDataRow {
  [key: string]: string | number | null;
}

export interface ReportData {
  type: ReportType;
  columns: Array<{ key: string; label: string }>;
  rows: ReportDataRow[];
  summary: Record<string, number | string>;
  total: number;
}

export const REPORT_CARDS: ReportCard[] = [
  { type: 'plot', titleKey: 'report.cards.plot.title', descriptionKey: 'report.cards.plot.description', icon: '🌿' },
  { type: 'activity', titleKey: 'report.cards.activity.title', descriptionKey: 'report.cards.activity.description', icon: '📋' },
  { type: 'alert', titleKey: 'report.cards.alert.title', descriptionKey: 'report.cards.alert.description', icon: '🚨' },
  { type: 'weather', titleKey: 'report.cards.weather.title', descriptionKey: 'report.cards.weather.description', icon: '🌤' },
  { type: 'user', titleKey: 'report.cards.user.title', descriptionKey: 'report.cards.user.description', icon: '👥' },
];
