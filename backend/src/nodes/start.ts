import type { NodeResult, NodeExecutionContext, NodeConfig } from '../../../shared/types';
import type { NodeHandler } from './registry';
import type { StartNodeConfig } from '../../../shared/types';

export class StartNodeHandler implements NodeHandler {
  type = 'start' as const;

  async execute(context: NodeExecutionContext, config: NodeConfig): Promise<NodeResult> {
    const startConfig = config as StartNodeConfig;

    // Start node just passes through its trigger or any initial inputs
    return {
      success: true,
      outputs: {
        triggered: true,
        workflow: startConfig.name || 'workflow',
        initialInput: context.inputs,
      },
    };
  }

  validate(config: NodeConfig): { valid: boolean; errors: string[] } {
    const startConfig = config as StartNodeConfig;
    const errors: string[] = [];

    if (!startConfig.name?.trim()) {
      errors.push('Start node name is required');
    }

    return { valid: errors.length === 0, errors };
  }
}
