export type NodeType = 'start' | 'agent' | 'tool' | 'condition';
export type AgentNodeConfig = {
    name: string;
    systemPrompt: string;
    temperature: number;
    model: string;
    memory: boolean;
    inputMapping: Record<string, string>;
};
export type ToolNodeConfig = {
    name: string;
    url: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    headers: Record<string, string>;
    bodyTemplate: string;
    timeout: number;
};
export type ConditionNodeConfig = {
    name: string;
    condition: string;
};
export type StartNodeConfig = {
    name: string;
    trigger: string;
};
export type NodeConfig = AgentNodeConfig | ToolNodeConfig | ConditionNodeConfig | StartNodeConfig;
export interface WorkflowNode {
    id: string;
    type: NodeType;
    position: {
        x: number;
        y: number;
    };
    data: NodeConfig;
}
export interface WorkflowEdge {
    id: string;
    source: string;
    target: string;
    sourceHandle?: string;
    targetHandle?: string;
}
export interface Workflow {
    id: string;
    name: string;
    description?: string;
    nodes: WorkflowNode[];
    edges: WorkflowEdge[];
    createdAt: string;
    updatedAt: string;
}
export type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
export interface ExecutionStep {
    id: string;
    executionId: string;
    nodeId: string;
    nodeName: string;
    status: ExecutionStatus;
    inputs: Record<string, unknown>;
    outputs: Record<string, unknown>;
    error?: string;
    startedAt: string;
    completedAt?: string;
    duration?: number;
}
export interface Execution {
    id: string;
    workflowId: string;
    status: ExecutionStatus;
    startedAt: string;
    completedAt?: string;
    duration?: number;
    steps: ExecutionStep[];
}
export interface NodeResult {
    success: boolean;
    outputs: Record<string, unknown>;
    error?: string;
}
export interface NodeExecutionContext {
    workflowId: string;
    executionId: string;
    nodeId: string;
    previousOutputs: Record<string, Record<string, unknown>>;
    inputs: Record<string, unknown>;
}
export interface LLMMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}
export interface LLMResponse {
    content: string;
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
}
export interface LLMProvider {
    generate(messages: LLMMessage[], options: {
        model: string;
        temperature: number;
    }): Promise<LLMResponse>;
}
export interface CreateWorkflowRequest {
    name: string;
    description?: string;
}
export interface SaveWorkflowRequest {
    name?: string;
    description?: string;
    nodes: WorkflowNode[];
    edges: WorkflowEdge[];
}
export interface RunWorkflowRequest {
    inputs?: Record<string, unknown>;
}
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}
//# sourceMappingURL=types.d.ts.map