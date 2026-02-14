import type { WorkflowNode, WorkflowEdge, Workflow, Execution, ExecutionStep } from '../../../shared/types';

export interface WorkflowRow {
  id: string;
  name: string;
  description: string | null;
  nodes: string;
  edges: string;
  created_at: string;
  updated_at: string;
}

export interface ExecutionRow {
  id: string;
  workflow_id: string;
  status: string;
  started_at: string;
  completed_at: string | null;
  duration: number | null;
}

export interface ExecutionStepRow {
  id: string;
  execution_id: string;
  node_id: string;
  node_name: string;
  status: string;
  inputs: string;
  outputs: string;
  error: string | null;
  started_at: string;
  completed_at: string | null;
  duration: number | null;
}

export function parseWorkflow(row: WorkflowRow): Workflow {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? undefined,
    nodes: JSON.parse(row.nodes) as WorkflowNode[],
    edges: JSON.parse(row.edges) as WorkflowEdge[],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function serializeWorkflow(workflow: Partial<Workflow>): Pick<WorkflowRow, 'nodes' | 'edges'> {
  return {
    nodes: JSON.stringify(workflow.nodes ?? []),
    edges: JSON.stringify(workflow.edges ?? []),
  };
}

export function parseExecution(row: ExecutionRow): Execution {
  return {
    id: row.id,
    workflowId: row.workflow_id,
    status: row.status as Execution['status'],
    startedAt: row.started_at,
    completedAt: row.completed_at ?? undefined,
    duration: row.duration ?? undefined,
    steps: [],
  };
}

export function parseExecutionStep(row: ExecutionStepRow): ExecutionStep {
  return {
    id: row.id,
    executionId: row.execution_id,
    nodeId: row.node_id,
    nodeName: row.node_name,
    status: row.status as ExecutionStep['status'],
    inputs: JSON.parse(row.inputs),
    outputs: JSON.parse(row.outputs),
    error: row.error ?? undefined,
    startedAt: row.started_at,
    completedAt: row.completed_at ?? undefined,
    duration: row.duration ?? undefined,
  };
}
