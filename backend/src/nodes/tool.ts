import type { NodeResult, NodeExecutionContext, NodeConfig } from '../../../shared/types';
import type { NodeHandler } from './registry';
import type { ToolNodeConfig } from '../../../shared/types';

export class ToolNodeHandler implements NodeHandler {
  type = 'tool' as const;

  async execute(context: NodeExecutionContext, config: NodeConfig): Promise<NodeResult> {
    const toolConfig = config as ToolNodeConfig;
    
    const url = toolConfig.url;
    const method = toolConfig.method;
    const headers = toolConfig.headers || {};
    const timeout = toolConfig.timeout || 30000;

    // Replace template variables in body
    let body = toolConfig.bodyTemplate || '';
    for (const [key, value] of Object.entries(context.inputs)) {
      body = body.replace(new RegExp(`{{${key}}}`, 'g'), String(value));
    }
    for (const [nodeId, outputs] of Object.entries(context.previousOutputs)) {
      for (const [key, value] of Object.entries(outputs)) {
        body = body.replace(new RegExp(`{{${nodeId}.${key}}}`, 'g'), String(value));
      }
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const fetchOptions: RequestInit = {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        signal: controller.signal,
      };

      if (['POST', 'PUT', 'PATCH'].includes(method) && body) {
        fetchOptions.body = body;
      }

      const response = await fetch(url, fetchOptions);
      clearTimeout(timeoutId);

      const contentType = response.headers.get('content-type') || '';
      let data: unknown;
      
      if (contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      return {
        success: response.ok,
        outputs: {
          status: response.status,
          statusText: response.statusText,
          data,
          headers: Object.fromEntries(response.headers.entries()),
        },
        error: response.ok ? undefined : `HTTP ${response.status}: ${response.statusText}`,
      };
    } catch (error) {
      return {
        success: false,
        outputs: {},
        error: error instanceof Error ? error.message : 'Unknown error in tool execution',
      };
    }
  }

  validate(config: NodeConfig): { valid: boolean; errors: string[] } {
    const toolConfig = config as ToolNodeConfig;
    const errors: string[] = [];

    if (!toolConfig.name?.trim()) {
      errors.push('Tool name is required');
    }
    if (!toolConfig.url?.trim()) {
      errors.push('URL is required');
    }
    try {
      new URL(toolConfig.url);
    } catch {
      errors.push('URL must be a valid URL');
    }
    if (!['GET', 'POST', 'PUT', 'DELETE'].includes(toolConfig.method)) {
      errors.push('Method must be GET, POST, PUT, or DELETE');
    }

    return { valid: errors.length === 0, errors };
  }
}
