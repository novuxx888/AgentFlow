import type { Workflow, WorkflowNode, WorkflowEdge, NodeExecutionContext, Execution, ExecutionStep, ExecutionStatus } from '../../../shared/types';
import { nodeRegistry } from '../nodes';
import db from '../db';

interface GraphAdjacency {
  [nodeId: string]: string[];
}

interface InDegree {
  [nodeId: string]: number;
}

export class ExecutionEngine {
  private workflow: Workflow;
  private adjacencyList: GraphAdjacency = {};
  private inDegree: InDegree = {};
  private nodeMap: Map<string, WorkflowNode> = new Map();
  private executionId: string = '';
  private onStepUpdate?: (step: ExecutionStep) => void;

  constructor(workflow: Workflow) {
    this.workflow = workflow;
    this.buildGraph();
  }

  private buildGraph(): void {
    // Initialize adjacency list and in-degree for all nodes
    for (const node of this.workflow.nodes) {
      this.adjacencyList[node.id] = [];
      this.inDegree[node.id] = 0;
      this.nodeMap.set(node.id, node);
    }

    // Build edges
    for (const edge of this.workflow.edges) {
      if (this.adjacencyList[edge.source]) {
        this.adjacencyList[edge.source].push(edge.target);
        this.inDegree[edge.target] = (this.inDegree[edge.target] || 0) + 1;
      }
    }
  }

  validateGraph(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check for cycles using DFS
    if (this.hasCycle()) {
      errors.push('Workflow contains a cycle');
    }

    // Check for disconnected nodes (optional warning)
    const reachable = this.getReachableNodes();
    for (const node of this.workflow.nodes) {
      if (!reachable.has(node.id) && node.type !== 'start') {
        // Skip warning for non-start nodes that aren't reachable
      }
    }

    // Check for start node
    const startNodes = this.workflow.nodes.filter(n => n.type === 'start');
    if (startNodes.length === 0) {
      errors.push('Workflow must have a start node');
    } else if (startNodes.length > 1) {
      errors.push('Workflow can only have one start node');
    }

    // Validate node configurations
    for (const node of this.workflow.nodes) {
      const handler = nodeRegistry.get(node.type);
      if (!handler) {
        errors.push(`Unknown node type: ${node.type}`);
        continue;
      }

      if (handler.validate) {
        const validation = handler.validate(node.data);
        if (!validation.valid) {
          errors.push(`Node "${node.id}" validation failed: ${validation.errors.join(', ')}`);
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }

  private hasCycle(): boolean {
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const dfs = (nodeId: string): boolean => {
      visited.add(nodeId);
      recursionStack.add(nodeId);

      const neighbors = this.adjacencyList[nodeId] || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          if (dfs(neighbor)) return true;
        } else if (recursionStack.has(neighbor)) {
          return true;
        }
      }

      recursionStack.delete(nodeId);
      return false;
    };

    for (const nodeId of Object.keys(this.adjacencyList)) {
      if (!visited.has(nodeId)) {
        if (dfs(nodeId)) return true;
      }
    }

    return false;
  }

  private getReachableNodes(): Set<string> {
    const startNodes = this.workflow.nodes.filter(n => n.type === 'start');
    const reachable = new Set<string>();
    const queue: string[] = startNodes.map(n => n.id);

    while (queue.length > 0) {
      const nodeId = queue.shift()!;
      if (reachable.has(nodeId)) continue;
      reachable.add(nodeId);

      const neighbors = this.adjacencyList[nodeId] || [];
      for (const neighbor of neighbors) {
        if (!reachable.has(neighbor)) {
          queue.push(neighbor);
        }
      }
    }

    return reachable;
  }

  topologicalSort(): string[] {
    const result: string[] = [];
    const inDegreeCopy = { ...this.inDegree };
    const queue: string[] = [];

    // Start with nodes that have no incoming edges
    for (const [nodeId, degree] of Object.entries(inDegreeCopy)) {
      if (degree === 0) {
        queue.push(nodeId);
      }
    }

    while (queue.length > 0) {
      const nodeId = queue.shift()!;
      result.push(nodeId);

      const neighbors = this.adjacencyList[nodeId] || [];
      for (const neighbor of neighbors) {
        inDegreeCopy[neighbor]--;
        if (inDegreeCopy[neighbor] === 0) {
          queue.push(neighbor);
        }
      }
    }

    // If result doesn't include all nodes, there's a cycle
    if (result.length !== this.workflow.nodes.length) {
      throw new Error('Cannot perform topological sort: graph contains a cycle');
    }

    return result;
  }

  async run(inputs: Record<string, unknown> = {}, onStepUpdate?: (step: ExecutionStep) => void): Promise<Execution> {
    this.onStepUpdate = onStepUpdate;
    
    // Generate execution ID
    this.executionId = `exec_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    // Validate before running
    const validation = this.validateGraph();
    if (!validation.valid) {
      throw new Error(`Invalid workflow: ${validation.errors.join(', ')}`);
    }

    // Create execution record in database
    const startTime = Date.now();
    db.prepare(`
      INSERT INTO executions (id, workflow_id, status, started_at)
      VALUES (?, ?, 'running', datetime('now'))
    `).run(this.executionId, this.workflow.id);

    try {
      // Get execution order
      const executionOrder = this.topologicalSort();
      
      // Track outputs from each node
      const previousOutputs: Record<string, Record<string, unknown>> = {};
      const executionSteps: ExecutionStep[] = [];

      // Execute each node in order
      for (const nodeId of executionOrder) {
        const node = this.nodeMap.get(nodeId)!;
        
        // Determine inputs for this node
        const nodeInputs = this.gatherNodeInputs(node, previousOutputs, inputs);

        // Create step record
        const stepId = `step_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        const step: ExecutionStep = {
          id: stepId,
          executionId: this.executionId,
          nodeId: node.id,
          nodeName: (node.data as { name?: string }).name || node.type,
          status: 'running',
          inputs: nodeInputs,
          outputs: {},
          startedAt: new Date().toISOString(),
        };

        // Save step to database
        db.prepare(`
          INSERT INTO execution_steps (id, execution_id, node_id, node_name, status, inputs, started_at)
          VALUES (?, ?, ?, ?, 'running', ?, ?)
        `).run(stepId, this.executionId, node.id, step.nodeName, JSON.stringify(nodeInputs), step.startedAt);

        // Notify step start
        if (this.onStepUpdate) {
          this.onStepUpdate(step);
        }

        // Execute the node
        const handler = nodeRegistry.get(node.type);
        let result;
        
        if (handler) {
          const context: NodeExecutionContext = {
            workflowId: this.workflow.id,
            executionId: this.executionId,
            nodeId: node.id,
            previousOutputs,
            inputs: nodeInputs,
          };
          
          result = await handler.execute(context, node.data);
        } else {
          result = {
            success: false,
            outputs: {},
            error: `No handler for node type: ${node.type}`,
          };
        }

        // Update step with results
        const completedAt = new Date().toISOString();
        step.status = result.success ? 'completed' : 'failed';
        step.outputs = result.outputs;
        step.error = result.error;
        step.completedAt = completedAt;
        step.duration = new Date(completedAt).getTime() - new Date(step.startedAt).getTime();

        // Save step to database
        db.prepare(`
          UPDATE execution_steps 
          SET status = ?, outputs = ?, error = ?, completed_at = ?, duration = ?
          WHERE id = ?
        `).run(
          step.status,
          JSON.stringify(step.outputs),
          step.error || null,
          step.completedAt,
          step.duration,
          stepId
        );

        executionSteps.push(step);

        // Notify step complete
        if (this.onStepUpdate) {
          this.onStepUpdate(step);
        }

        // Store outputs for dependent nodes
        previousOutputs[node.id] = result.outputs;

        // If node failed, stop execution
        if (!result.success) {
          break;
        }
      }

      // Update execution status
      const allSuccess = executionSteps.every(s => s.status === 'completed');
      const finalStatus: ExecutionStatus = allSuccess ? 'completed' : 'failed';
      const completedAt = new Date().toISOString();
      const duration = Date.now() - startTime;

      db.prepare(`
        UPDATE executions 
        SET status = ?, completed_at = ?, duration = ?
        WHERE id = ?
      `).run(finalStatus, completedAt, duration, this.executionId);

      return {
        id: this.executionId,
        workflowId: this.workflow.id,
        status: finalStatus,
        startedAt: new Date(startTime).toISOString(),
        completedAt,
        duration,
        steps: executionSteps,
      };
    } catch (error) {
      // Update execution status to failed
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      db.prepare(`
        UPDATE executions 
        SET status = 'failed', completed_at = datetime('now')
        WHERE id = ?
      `).run(this.executionId);

      return {
        id: this.executionId,
        workflowId: this.workflow.id,
        status: 'failed',
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        steps: [],
      };
    }
  }

  private gatherNodeInputs(
    node: WorkflowNode,
    previousOutputs: Record<string, Record<string, unknown>>,
    initialInputs: Record<string, unknown>
  ): Record<string, unknown> {
    // Find edges that point to this node
    const incomingEdges = this.workflow.edges.filter(e => e.target === node.id);
    
    const inputs: Record<string, unknown> = {};

    // Add initial inputs
    for (const [key, value] of Object.entries(initialInputs)) {
      inputs[key] = value;
    }

    // Add outputs from connected previous nodes
    for (const edge of incomingEdges) {
      const prevOutputs = previousOutputs[edge.source];
      if (prevOutputs) {
        // Merge all outputs from previous node
        for (const [key, value] of Object.entries(prevOutputs)) {
          // Use source node ID as prefix to avoid conflicts
          inputs[`${edge.source}.${key}`] = value;
          // Also add without prefix if not already set
          if (!inputs[key]) {
            inputs[key] = value;
          }
        }
      }
    }

    return inputs;
  }
}
