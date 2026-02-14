import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { AgentNodeConfig } from '@/types';

interface AgentNodeData {
  label: string;
  config: AgentNodeConfig;
}

function AgentNode({ data, selected }: NodeProps) {
  const nodeData = data as AgentNodeData;
  const { config } = nodeData;

  return (
    <div
      className={`
        px-4 py-3 rounded-lg shadow-md min-w-[200px] border-2 transition-all
        ${selected 
          ? 'border-primary-500 bg-primary-50' 
          : 'border-gray-200 bg-white hover:border-primary-300'
        }
      `}
    >
      <Handle 
        type="target" 
        position={Position.Top} 
        className="w-3 h-3 bg-primary-400 border-2 border-white"
      />
      
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
          <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div>
          <div className="font-semibold text-gray-800 text-sm">{config.name || 'Agent'}</div>
          <div className="text-xs text-gray-500">{config.model || 'gpt-4'}</div>
        </div>
      </div>

      <div className="text-xs text-gray-600 line-clamp-2">
        {config.systemPrompt?.substring(0, 60) || 'No prompt set'}...
      </div>

      <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
        <span>Temp: {config.temperature ?? 0.7}</span>
        {config.memory && <span className="text-primary-600">• Memory</span>}
      </div>

      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="w-3 h-3 bg-primary-400 border-2 border-white"
      />
    </div>
  );
}

export default memo(AgentNode);
