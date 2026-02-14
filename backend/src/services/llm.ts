import type { LLMProvider, LLMMessage, LLMResponse } from '../../../shared/types';

export class OpenAIProvider implements LLMProvider {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl: string = 'https://api.openai.com/v1') {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  async generate(messages: LLMMessage[], options: {
    model: string;
    temperature: number;
  }): Promise<LLMResponse> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: options.model,
        messages,
        temperature: options.temperature,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenAI API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as {
      choices: Array<{ message: { content: string } }>;
      usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
    };

    const choice = data.choices[0];
    if (!choice) {
      throw new Error('No completion choices returned');
    }

    return {
      content: choice.message.content,
      usage: data.usage ? {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens,
      } : undefined,
    };
  }
}

export class MockLLMProvider implements LLMProvider {
  async generate(messages: LLMMessage[], options: {
    model: string;
    temperature: number;
  }): Promise<LLMResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const lastMessage = messages[messages.length - 1]?.content || '';
    
    return {
      content: `Mock response to: ${lastMessage.substring(0, 50)}...`,
      usage: {
        promptTokens: 100,
        completionTokens: 50,
        totalTokens: 150,
      },
    };
  }
}

export function createLLMProvider(apiKey?: string, baseUrl?: string): LLMProvider {
  if (apiKey) {
    return new OpenAIProvider(apiKey, baseUrl);
  }
  return new MockLLMProvider();
}
