import { useState } from 'react';
import { useStore } from '@/store';
import type { ExecutionStep } from '@/types';

interface ExecutionPanelProps {
  onClose: () => void;
}

export default function ExecutionPanel({ onClose }: ExecutionPanelProps) {
  const { executionSteps, currentExecution, playbackIndex, setPlaybackIndex, isPlaying, setIsPlaying } = useStore();
  const [selectedStep, setSelectedStep] = useState<ExecutionStep | null>(null);

  const handlePlay = () => {
    setPlaybackIndex(-1);
    setIsPlaying(true);
  };

  const handleStep = (index: number) => {
    setPlaybackIndex(index);
    if (index >= 0 && index < executionSteps.length) {
      setSelectedStep(executionSteps[index]);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'running': return 'bg-yellow-500 animate-pulse';
      case 'failed': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="fixed right-0 top-12 h-[calc(100vh-3rem)] w-96 bg-white shadow-lg border-l border-gray-200 z-40 flex flex-col">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Execution</h2>
          {currentExecution && (
            <span className={`text-xs px-2 py-0.5 rounded ${
              currentExecution.status === 'completed' ? 'bg-green-100 text-green-800' :
              currentExecution.status === 'failed' ? 'bg-red-100 text-red-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {currentExecution.status}
            </span>
          )}
        </div>
        <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {executionSteps.length > 0 && (
        <div className="p-4 border-b border-gray-200">
          <div className="flex gap-2">
            <button
              onClick={handlePlay}
              disabled={isPlaying}
              className="flex-1 px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded text-sm disabled:opacity-50"
            >
              {isPlaying ? 'Playing...' : '▶ Play All'}
            </button>
            <button
              onClick={() => setIsPlaying(false)}
              className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-sm"
            >
              ⏹ Stop
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {executionSteps.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p>No execution yet</p>
            <p className="text-sm mt-1">Run the workflow to see results</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {executionSteps.map((step, index) => (
              <div
                key={step.id}
                className={`p-3 cursor-pointer hover:bg-gray-50 ${playbackIndex === index ? 'bg-primary-50 border-l-4 border-primary-500' : ''}`}
                onClick={() => handleStep(index)}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${getStatusColor(step.status)}`} />
                  <span className="font-medium text-sm text-gray-800">{step.nodeName}</span>
                  {step.duration && (
                    <span className="text-xs text-gray-400 ml-auto">{step.duration}ms</span>
                  )}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Step {index + 1} of {executionSteps.length}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedStep && (
        <div className="border-t border-gray-200 p-4 max-h-64 overflow-y-auto">
          <h3 className="font-medium text-sm text-gray-800 mb-2">{selectedStep.nodeName}</h3>
          
          {selectedStep.error ? (
            <div className="bg-red-50 text-red-700 p-2 rounded text-xs font-mono">
              {selectedStep.error}
            </div>
          ) : (
            <>
              <div className="mb-2">
                <div className="text-xs font-medium text-gray-500 mb-1">Inputs:</div>
                <pre className="bg-gray-50 p-2 rounded text-xs font-mono overflow-x-auto">
                  {JSON.stringify(selectedStep.inputs, null, 2)}
                </pre>
              </div>
              <div>
                <div className="text-xs font-medium text-gray-500 mb-1">Outputs:</div>
                <pre className="bg-gray-50 p-2 rounded text-xs font-mono overflow-x-auto">
                  {JSON.stringify(selectedStep.outputs, null, 2)}
                </pre>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
