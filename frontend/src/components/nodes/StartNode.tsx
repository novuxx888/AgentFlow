import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { StartNodeConfig } from '@/types';

interface StartNodeData {
  label: string;
  config: StartNodeConfig;
}

function StartNode({ data, selected }: NodeProps) {
  const nodeData = data as StartNodeData;
  const { config } = nodeData;

  return (
    <div
      className={`
        px-4 py-3 rounded-lg shadow-md min-w-[150px] border-2 transition-all
        ${selected 
          ? 'border-green-500 bg-green-50' 
          : 'border-gray-200 bg-white hover:border-green-300'
        }
      `}
    >
      <Handle 
        type="target" 
        position={Position.Top} 
        className="w-3 h-3 bg-gray-300 border-2 border-white"
        style={{ visibility: 'hidden' }}
      />
      
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
          <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <div className="font-semibold text-gray-800 text-sm">{config.name || 'Start'}</div>
          <div className="text-xs text-gray-500">Trigger node</div>
        </div>
      </div>

      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="w-3 h-3 bg-green-400 border-2 border-white"
      />
    </div>
  );
}

export default memo(StartNode);
