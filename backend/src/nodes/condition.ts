import type { NodeResult, NodeExecutionContext, NodeConfig } from '../../../shared/types';
import type { NodeHandler } from './registry';
import type { ConditionNodeConfig } from '../../../shared/types';

export class ConditionNodeHandler implements NodeHandler {
  type = 'condition' as const;

  private evaluateCondition(condition: string, context: NodeExecutionContext): boolean {
    try {
      // Simple condition evaluation
      // Supports patterns like:
      // - input.field == value
      // - input.field > value
      // - input.field < value
      // - input.field contains value
      // - input.field exists
      // - prevNode.output == value

      const trimmed = condition.trim();
      
      // Check for equality
      if (trimmed.includes('==')) {
        const [left, right] = trimmed.split('==').map(s => s.trim());
        const leftValue = this.resolveValue(left, context);
        const rightValue = this.unquote(right);
        return String(leftValue) === String(rightValue);
      }

      // Check for inequality
      if (trimmed.includes('!=')) {
        const [left, right] = trimmed.split('!=').map(s => s.trim());
        const leftValue = this.resolveValue(left, context);
        const rightValue = this.unquote(right);
        return String(leftValue) !== String(rightValue);
      }

      // Check for greater than
      if (trimmed.includes('>')) {
        const [left, right] = trimmed.split('>').map(s => s.trim());
        const leftValue = Number(this.resolveValue(left, context));
        const rightValue = Number(right);
        return leftValue > rightValue;
      }

      // Check for less than
      if (trimmed.includes('<')) {
        const [left, right] = trimmed.split('<').map(s => s.trim());
        const leftValue = Number(this.resolveValue(left, context));
        const rightValue = Number(right);
        return leftValue < rightValue;
      }

      // Check for contains
      if (trimmed.toLowerCase().includes(' contains ')) {
        const [left, right] = trimmed.toLowerCase().split(' contains ').map(s => s.trim());
        const leftValue = String(this.resolveValue(left, context));
        const rightValue = this.unquote(right);
        return leftValue.includes(rightValue);
      }

      // Check for exists
      if (trimmed.toLowerCase().endsWith(' exists')) {
        const field = trimmed.slice(0, -7).trim();
        const value = this.resolveValue(field, context);
        return value !== undefined && value !== null;
      }

      // Default: treat as boolean
      return Boolean(this.resolveValue(trimmed, context));
    } catch {
      return false;
    }
  }

  private resolveValue(path: string, context: NodeExecutionContext): unknown {
    const trimmed = path.trim();
    
    // Handle input.field
    if (trimmed.startsWith('input.')) {
      const key = trimmed.slice(6);
      return context.inputs[key];
    }

    // Handle prevNode.output
    if (trimmed.includes('.')) {
      const [nodeId, outputKey] = trimmed.split('.');
      if (nodeId && outputKey) {
        const prevOutputs = context.previousOutputs[nodeId];
        return prevOutputs?.[outputKey];
      }
    }

    // Try as direct input
    return context.inputs[trimmed];
  }

  private unquote(value: string): string {
    const trimmed = value.trim();
    if ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
        (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
      return trimmed.slice(1, -1);
    }
    return trimmed;
  }

  async execute(context: NodeExecutionContext, config: NodeConfig): Promise<NodeResult> {
    const conditionConfig = config as ConditionNodeConfig;

    try {
      const result = this.evaluateCondition(conditionConfig.condition, context);

      return {
        success: true,
        outputs: {
          result,
          trueBranch: result,
          falseBranch: !result,
        },
      };
    } catch (error) {
      return {
        success: false,
        outputs: {},
        error: error instanceof Error ? error.message : 'Unknown error in condition evaluation',
      };
    }
  }

  validate(config: NodeConfig): { valid: boolean; errors: string[] } {
    const conditionConfig = config as ConditionNodeConfig;
    const errors: string[] = [];

    if (!conditionConfig.name?.trim()) {
      errors.push('Condition name is required');
    }
    if (!conditionConfig.condition?.trim()) {
      errors.push('Condition expression is required');
    }

    return { valid: errors.length === 0, errors };
  }
}
