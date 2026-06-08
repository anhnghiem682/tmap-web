/**
 * Workflow Config types
 * BE endpoint: GET/PUT /api/v1/admin/workflows — WorkflowConfig module (V24 migration).
 * Library decision: using simple custom state/transition visualization
 * instead of reactflow to avoid heavy dependency for MVP.
 */

export type WorkflowType = 'ACTIVITY' | 'ALERT' | 'TASK' | 'DEVICE';

export interface WorkflowState {
  id: string;
  label: string;
  isInitial: boolean;
  isFinal: boolean;
  x?: number;
  y?: number;
}

export interface WorkflowTransition {
  id: string;
  from: string;
  to: string;
  label: string;
  action: string;
}

export interface Workflow {
  id: number;
  name: string;
  workflowType: WorkflowType;
  states: WorkflowState[];
  transitions: WorkflowTransition[];
  updatedAt: string;
}

/** Raw config JSON structure stored in BE (workflow_config.config_json). */
export interface WorkflowConfigJson {
  states: string[];
  transitions: Array<{
    from: string;
    to: string;
    roles?: string[];
  }>;
}

/** BE WorkflowConfigResponse shape (GET /api/v1/admin/workflows). */
export interface WorkflowConfigResponse {
  id: number;
  workflowType: WorkflowType;
  displayName: string;
  description: string | null;
  configJson: WorkflowConfigJson;
  isActive: boolean;
  updatedAt: string;
}

/** Request body for PUT /api/v1/admin/workflows/{id}. */
export interface UpdateWorkflowConfigRequest {
  displayName?: string;
  description?: string;
  /** Send as JSON string — BE stores as JSONB. */
  configJson?: string;
  isActive?: boolean;
}
