import { useState } from 'react';
import { useStore } from '@/store';
import { saveWorkflow, runWorkflow } from '@/lib/api';
import type { Workflow } from '@/types';

interface ToolbarProps {
  workflow: Workflow;
  onSaved: (workflow: Workflow) => void;
}

export default function Toolbar({ workflow, onSaved }: ToolbarProps) {
  const { nodes, edges, isRunning, setIsRunning, setCurrentExecution, setExecutionSteps } = useStore();
  const [saving, setSaving] = useState(false);
  const [showRunModal, setShowRunModal] = useState(false);
  const [runInputs, setRunInputs] = useState('');

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await saveWorkflow(workflow.id, {
        name: workflow.name,
        description: workflow.description,
        nodes,
        edges,
      });
      onSaved(saved);
    } catch (error) {
      console.error('Failed to save workflow:', error);
      alert('Failed to save workflow');
    } finally {
      setSaving(false);
    }
  };

  const handleRun = async () => {
    setIsRunning(true);
    setShowRunModal(false);
    setCurrentExecution(null);
    setExecutionSteps([]);
    
    try {
      let inputs = {};
      if (runInputs.trim()) {
        try {
          inputs = JSON.parse(runInputs);
        } catch {
          alert('Invalid JSON in inputs');
          setIsRunning(false);
          return;
        }
      }

      const execution = await runWorkflow(workflow.id, inputs);
      setCurrentExecution(execution);
      setExecutionSteps(execution.steps);
    } catch (error) {
      console.error('Failed to run workflow:', error);
      alert('Failed to run workflow');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
        
        <button
          onClick={() => setShowRunModal(true)}
          disabled={isRunning}
          className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {isRunning ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Running...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              </svg>
              Run
            </>
          )}
        </button>
      </div>

      <div className="text-sm text-gray-500">
        {nodes.length} nodes • {edges.length} connections
      </div>

      {showRunModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Run Workflow</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Initial Inputs (JSON)
              </label>
              <textarea
                value={runInputs}
                onChange={(e) => setRunInputs(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md font-mono text-sm"
                placeholder='{"key": "value"}'
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowRunModal(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleRun}
                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg"
              >
                Run
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
