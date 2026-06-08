/**
 * Progress Tracking types
 * Source: /api/v1/dashboard/activity-summary (Sprint 2)
 */

export interface ProgressSummary {
  totalPlanned: number;
  totalCompleted: number;
  totalInProgress: number;
  completionRate: number;
  byType: Array<{
    type: string;
    planned: number;
    completed: number;
  }>;
}

export interface GanttTask {
  id: number;
  name: string;
  plotCode: string;
  startDate: string;
  endDate: string;
  status: string;
  progress: number;
}
