import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { ConditionNodeConfig } from '@/types';

interface ConditionNodeData {
  label: string;
  config: ConditionNodeConfig;
}

function ConditionNode({ data, selected }: NodeProps) {
  const nodeData = data as ConditionNodeData;
  const { config } = nodeData;

  return (
    <div
      className={`
        px-4 py-3 rounded-lg shadow-md min-w-[180px] border-2 transition-all
        ${selected 
          ? 'border-purple-500 bg-purple-50' 
          : 'border-gray-200 bg-white hover:border-purple-300'
        }
      `}
    >
      <Handle 
        type="target" 
        position={Position.Top} 
        className="w-3 h-3 bg-purple-400 border-2 border-white"
      />
      
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
          <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
          </svg>
        </div>
        <div className="font-semibold text-gray-800 text-sm">{config.name || 'Condition'}</div>
      </div>

      <div className="text-xs text-gray-600 line-clamp-2">
        {config.condition || 'No condition'}
      </div>

      <div className="flex gap-2 mt-2">
        <div className="flex-1 text-center text-xs bg-green-100 text-green-700 py-1 rounded">
          True
        </div>
        <div className="flex-1 text-center text-xs bg-red-100 text-red-700 py-1 rounded">
          False
        </div>
      </div>

      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="true"
        className="w-3 h-3 !left-1/4 bg-green-400 border-2 border-white"
        style={{ left: '25%' }}
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="false"
        className="w-3 h-3 !left-3/4 bg-red-400 border-2 border-white"
        style={{ left: '75%' }}
      />
    </div>
  );
}

export default memo(ConditionNode);
