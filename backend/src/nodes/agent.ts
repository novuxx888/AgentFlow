import type { NodeResult, NodeExecutionContext, NodeConfig } from '../../../shared/types';
import type { NodeHandler } from './registry';
import { createLLMProvider } from '../services/llm';
import type { AgentNodeConfig, LLMMessage } from '../../../shared/types';

export class AgentNodeHandler implements NodeHandler {
  type = 'agent' as const;

  private llm = createLLMProvider(
    process.env.OPENAI_API_KEY,
    process.env.OPENAI_BASE_URL
  );

  async execute(context: NodeExecutionContext, config: NodeConfig): Promise<NodeResult> {
    const agentConfig = config as AgentNodeConfig;
    
    const messages: LLMMessage[] = [
      { role: 'system', content: agentConfig.systemPrompt }
    ];

    // Gather inputs from previous nodes based on input mapping
    if (agentConfig.inputMapping && Object.keys(agentConfig.inputMapping).length > 0) {
      for (const [inputKey, prevNodeOutput] of Object.entries(agentConfig.inputMapping)) {
        const [prevNodeId, outputKey] = prevNodeOutput.split('.');
        if (prevNodeId && outputKey) {
          const prevOutputs = context.previousOutputs[prevNodeId];
          if (prevOutputs && prevOutputs[outputKey] !== undefined) {
            messages.push({
              role: 'user',
              content: String(prevOutputs[outputKey])
            });
          }
        }
      }
    }

    // Add any direct inputs
    if (context.inputs) {
      const inputContent = Object.values(context.inputs).join('\n');
      if (inputContent) {
        messages.push({ role: 'user', content: inputContent });
      }
    }

    // If no messages from mapping, add a default prompt
    if (messages.length === 1) {
      messages.push({ role: 'user', content: 'Process this workflow request.' });
    }

    try {
      const response = await this.llm.generate(messages, {
        model: agentConfig.model,
        temperature: agentConfig.temperature,
      });

      return {
        success: true,
        outputs: {
          response: response.content,
          usage: response.usage,
        },
      };
    } catch (error) {
      return {
        success: false,
        outputs: {},
        error: error instanceof Error ? error.message : 'Unknown error in agent execution',
      };
    }
  }

  validate(config: NodeConfig): { valid: boolean; errors: string[] } {
    const agentConfig = config as AgentNodeConfig;
    const errors: string[] = [];

    if (!agentConfig.name?.trim()) {
      errors.push('Agent name is required');
    }
    if (!agentConfig.systemPrompt?.trim()) {
      errors.push('System prompt is required');
    }
    if (agentConfig.temperature < 0 || agentConfig.temperature > 2) {
      errors.push('Temperature must be between 0 and 2');
    }
    if (!agentConfig.model?.trim()) {
      errors.push('Model is required');
    }

    return { valid: errors.length === 0, errors };
  }
}
