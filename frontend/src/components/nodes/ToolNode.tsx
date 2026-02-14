import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { ToolNodeConfig } from '@/types';

interface ToolNodeData {
  label: string;
  config: ToolNodeConfig;
}

function ToolNode({ data, selected }: NodeProps) {
  const nodeData = data as ToolNodeData;
  const { config } = nodeData;

  const methodColors: Record<string, string> = {
    GET: 'bg-green-100 text-green-700',
    POST: 'bg-blue-100 text-blue-700',
    PUT: 'bg-yellow-100 text-yellow-700',
    DELETE: 'bg-red-100 text-red-700',
  };

  return (
    <div
      className={`
        px-4 py-3 rounded-lg shadow-md min-w-[180px] border-2 transition-all
        ${selected 
          ? 'border-orange-500 bg-orange-50' 
          : 'border-gray-200 bg-white hover:border-orange-300'
        }
      `}
    >
      <Handle 
        type="target" 
        position={Position.Top} 
        className="w-3 h-3 bg-orange-400 border-2 border-white"
      />
      
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
          <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
        </div>
        <div>
          <div className="font-semibold text-gray-800 text-sm">{config.name || 'Tool'}</div>
          <span className={`text-xs px-1.5 py-0.5 rounded ${methodColors[config.method] || 'bg-gray-100 text-gray-700'}`}>
            {config.method || 'GET'}
          </span>
        </div>
      </div>

      <div className="text-xs text-gray-600 truncate">
        {config.url || 'No URL set'}
      </div>

      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="w-3 h-3 bg-orange-400 border-2 border-white"
      />
    </div>
  );
}

export default memo(ToolNode);
