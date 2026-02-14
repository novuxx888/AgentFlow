import type { NodeResult, NodeExecutionContext, NodeConfig, NodeType } from '../../../shared/types';

export interface NodeHandler {
  type: NodeType;
  execute(context: NodeExecutionContext, config: NodeConfig): Promise<NodeResult>;
  validate?(config: NodeConfig): { valid: boolean; errors: string[] };
}

class NodeRegistry {
  private handlers: Map<NodeType, NodeHandler> = new Map();

  register(handler: NodeHandler): void {
    if (this.handlers.has(handler.type)) {
      console.warn(`Overriding existing handler for node type: ${handler.type}`);
    }
    this.handlers.set(handler.type, handler);
  }

  get(type: NodeType): NodeHandler | undefined {
    return this.handlers.get(type);
  }

  has(type: NodeType): boolean {
    return this.handlers.has(type);
  }

  getAllTypes(): NodeType[] {
    return Array.from(this.handlers.keys());
  }
}

export const nodeRegistry = new NodeRegistry();
