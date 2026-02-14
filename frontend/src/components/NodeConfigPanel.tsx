import { useState, useEffect } from 'react';
import { useStore } from '@/store';
import type { 
  AgentNodeConfig, 
  ToolNodeConfig, 
  ConditionNodeConfig, 
  StartNodeConfig,
  NodeType 
} from '@/types';

interface NodeConfigPanelProps {
  nodeId: string;
  nodeType: NodeType;
  config: AgentNodeConfig | ToolNodeConfig | ConditionNodeConfig | StartNodeConfig;
  onConfigChange: (config: AgentNodeConfig | ToolNodeConfig | ConditionNodeConfig | StartNodeConfig) => void;
  onClose: () => void;
}

type AllNodeConfigs = AgentNodeConfig | ToolNodeConfig | ConditionNodeConfig | StartNodeConfig;

function AgentConfigForm({ 
  config, 
  onChange 
}: { 
  config: AgentNodeConfig; 
  onChange: (config: AgentNodeConfig) => void;
}) {
  const handleChange = (field: keyof AgentNodeConfig, value: unknown) => {
    onChange({ ...config, [field]: value });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
        <input
          type="text"
          value={config.name || ''}
          onChange={(e) => handleChange('name', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="My Agent"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">System Prompt</label>
        <textarea
          value={config.systemPrompt || ''}
          onChange={(e) => handleChange('systemPrompt', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="You are a helpful AI assistant..."
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
        <select
          value={config.model || 'gpt-4'}
          onChange={(e) => handleChange('model', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="gpt-4">GPT-4</option>
          <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
          <option value="gpt-4-turbo">GPT-4 Turbo</option>
        </select>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Temperature: {config.temperature ?? 0.7}
        </label>
        <input
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={config.temperature ?? 0.7}
          onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
          className="w-full"
        />
      </div>
      
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="memory"
          checked={config.memory || false}
          onChange={(e) => handleChange('memory', e.target.checked)}
          className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
        />
        <label htmlFor="memory" className="text-sm text-gray-700">Enable Memory</label>
      </div>
    </div>
  );
}

function ToolConfigForm({ 
  config, 
  onChange 
}: { 
  config: ToolNodeConfig; 
  onChange: (config: ToolNodeConfig) => void;
}) {
  const handleChange = (field: keyof ToolNodeConfig, value: unknown) => {
    onChange({ ...config, [field]: value });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
        <input
          type="text"
          value={config.name || ''}
          onChange={(e) => handleChange('name', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
          placeholder="Fetch API"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">URL</label>
        <input
          type="url"
          value={config.url || ''}
          onChange={(e) => handleChange('url', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
          placeholder="https://api.example.com/data"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Method</label>
        <select
          value={config.method || 'GET'}
          onChange={(e) => handleChange('method', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="DELETE">DELETE</option>
        </select>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Body Template</label>
        <textarea
          value={config.bodyTemplate || ''}
          onChange={(e) => handleChange('bodyTemplate', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
          placeholder='{"key": "{{input}}"}'
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Timeout (ms)</label>
        <input
          type="number"
          value={config.timeout || 30000}
          onChange={(e) => handleChange('timeout', parseInt(e.target.value))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
      </div>
    </div>
  );
}

function ConditionConfigForm({ 
  config, 
  onChange 
}: { 
  config: ConditionNodeConfig; 
  onChange: (config: ConditionNodeConfig) => void;
}) {
  const handleChange = (field: keyof ConditionNodeConfig, value: unknown) => {
    onChange({ ...config, [field]: value });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
        <input
          type="text"
          value={config.name || ''}
          onChange={(e) => handleChange('name', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="Check Value"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
        <textarea
          value={config.condition || ''}
          onChange={(e) => handleChange('condition', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="input.value == 'success'"
        />
        <p className="text-xs text-gray-500 mt-1">
          Supports: ==, !=, &gt;, &lt;, contains, exists
        </p>
      </div>
    </div>
  );
}

function StartConfigForm({ 
  config, 
  onChange 
}: { 
  config: StartNodeConfig; 
  onChange: (config: StartNodeConfig) => void;
}) {
  const handleChange = (field: keyof StartNodeConfig, value: unknown) => {
    onChange({ ...config, [field]: value });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
        <input
          type="text"
          value={config.name || ''}
          onChange={(e) => handleChange('name', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Start"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Trigger</label>
        <input
          type="text"
          value={config.trigger || ''}
          onChange={(e) => handleChange('trigger', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="manual"
        />
      </div>
    </div>
  );
}

export default function NodeConfigPanel({ 
  nodeId, 
  nodeType, 
  config, 
  onConfigChange,
  onClose 
}: NodeConfigPanelProps) {
  const renderForm = () => {
    switch (nodeType) {
      case 'agent':
        return <AgentConfigForm config={config as AgentNodeConfig} onChange={onConfigChange} />;
      case 'tool':
        return <ToolConfigForm config={config as ToolNodeConfig} onChange={onConfigChange} />;
      case 'condition':
        return <ConditionConfigForm config={config as ConditionNodeConfig} onChange={onConfigChange} />;
      case 'start':
        return <StartConfigForm config={config as StartNodeConfig} onChange={onConfigChange} />;
      default:
        return <div className="text-gray-500">Unknown node type</div>;
    }
  };

  const typeLabels: Record<NodeType, string> = {
    agent: 'Agent Node',
    tool: 'Tool Node',
    condition: 'Condition Node',
    start: 'Start Node',
  };

  const typeColors: Record<NodeType, string> = {
    agent: 'bg-primary-100 text-primary-800',
    tool: 'bg-orange-100 text-orange-800',
    condition: 'bg-purple-100 text-purple-800',
    start: 'bg-green-100 text-green-800',
  };

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-white shadow-lg border-l border-gray-200 z-50 flex flex-col">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Configure Node</h2>
          <span className={`text-xs px-2 py-0.5 rounded ${typeColors[nodeType]}`}>
            {typeLabels[nodeType]}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        {renderForm()}
      </div>
    </div>
  );
}
