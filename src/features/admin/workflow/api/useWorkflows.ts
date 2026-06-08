import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../../shared/lib/api';
import type { UpdateWorkflowConfigRequest, WorkflowConfigResponse } from '../types';

/**
 * Note: apiClient response interceptor already unwraps ApiResponse<T>,
 * so res.data is T directly (not ApiResponse<T>).
 */

const QUERY_KEY = 'admin-workflows';

/** GET /api/v1/admin/workflows — fetch all workflow configs from BE. */
export function useWorkflows() {
  return useQuery({
    queryKey: [QUERY_KEY],
    queryFn: async () => {
      const res = await apiClient.get<WorkflowConfigResponse[]>('/admin/workflows');
      return (res.data as WorkflowConfigResponse[] | null) ?? [];
    },
  });
}

/** GET /api/v1/admin/workflows/{type} — fetch single workflow config by type. */
export function useWorkflowByType(workflowType: string) {
  return useQuery({
    queryKey: [QUERY_KEY, workflowType],
    queryFn: async () => {
      const res = await apiClient.get<WorkflowConfigResponse>(
        `/admin/workflows/${workflowType}`,
      );
      return res.data as WorkflowConfigResponse;
    },
    enabled: Boolean(workflowType),
  });
}

/** PUT /api/v1/admin/workflows/{id} — update a workflow config. */
export function useUpdateWorkflow() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateWorkflowConfigRequest;
    }) => {
      const res = await apiClient.put<WorkflowConfigResponse>(
        `/admin/workflows/${id}`,
        payload,
      );
      return res.data as WorkflowConfigResponse;
    },
    onSuccess: () => {
      // Invalidate list so WorkflowConfigPage re-fetches updated data
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}
