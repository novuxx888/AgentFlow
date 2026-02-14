import type { Workflow, Execution, ExecutionStep, WorkflowNode, WorkflowEdge } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/workflows';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function getWorkflows(): Promise<Workflow[]> {
  const response = await request<ApiResponse<Workflow[]>>(API_BASE);
  return response.data || [];
}

export async function getWorkflow(id: string): Promise<Workflow> {
  const response = await request<ApiResponse<Workflow>>(`${API_BASE}/${id}`);
  if (!response.data) throw new Error(response.error || 'Workflow not found');
  return response.data;
}

export async function createWorkflow(name: string, description?: string): Promise<Workflow> {
  const response = await request<ApiResponse<Workflow>>(API_BASE, {
    method: 'POST',
    body: JSON.stringify({ name, description }),
  });
  if (!response.data) throw new Error(response.error || 'Failed to create workflow');
  return response.data;
}

export async function saveWorkflow(
  id: string,
  data: { name?: string; description?: string; nodes: WorkflowNode[]; edges: WorkflowEdge[] }
): Promise<Workflow> {
  const response = await request<ApiResponse<Workflow>>(`${API_BASE}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  if (!response.data) throw new Error(response.error || 'Failed to save workflow');
  return response.data;
}

export async function deleteWorkflow(id: string): Promise<void> {
  await request<ApiResponse<void>>(`${API_BASE}/${id}`, {
    method: 'DELETE',
  });
}

export async function runWorkflow(id: string, inputs?: Record<string, unknown>): Promise<Execution> {
  const response = await request<ApiResponse<Execution>>(`${API_BASE}/${id}/run`, {
    method: 'POST',
    body: JSON.stringify({ inputs }),
  });
  if (!response.data) throw new Error(response.error || 'Failed to run workflow');
  return response.data;
}

export async function getExecutions(workflowId: string): Promise<Execution[]> {
  const response = await request<ApiResponse<Execution[]>>(`${API_BASE}/${workflowId}/executions`);
  return response.data || [];
}

export async function getExecution(executionId: string): Promise<Execution> {
  const response = await request<ApiResponse<Execution>>(`${API_BASE}/executions/${executionId}`);
  if (!response.data) throw new Error(response.error || 'Execution not found');
  return response.data;
}
