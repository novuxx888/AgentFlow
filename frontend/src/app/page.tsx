'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { getWorkflows, createWorkflow, getWorkflow } from '@/lib/api';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import Toolbar from '@/components/Toolbar';
import NodeConfigPanel from '@/components/NodeConfigPanel';
import ExecutionPanel from '@/components/ExecutionPanel';
import type { Workflow, WorkflowNode, NodeType, AgentNodeConfig, ToolNodeConfig, ConditionNodeConfig, StartNodeConfig } from '@/types';

// Dynamic import for Canvas (client-side only)
const Canvas = dynamic(() => import('@/components/Canvas'), { ssr: false });

function generateId(): string {
  return `node_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

function getDefaultConfig(type: NodeType): AgentNodeConfig | ToolNodeConfig | ConditionNodeConfig | StartNodeConfig {
  switch (type) {
    case 'agent':
      return {
        name: 'New Agent',
        systemPrompt: 'You are a helpful AI assistant.',
        temperature: 0.7,
        model: 'gpt-4',
        memory: false,
        inputMapping: {},
      } as AgentNodeConfig;
    case 'tool':
      return {
        name: 'New Tool',
        url: '',
        method: 'GET',
        headers: {},
        bodyTemplate: '',
        timeout: 30000,
      } as ToolNodeConfig;
    case 'condition':
      return {
        name: 'Check',
        condition: '',
      } as ConditionNodeConfig;
    case 'start':
      return {
        name: 'Start',
        trigger: 'manual',
      } as StartNodeConfig;
  }
}

export default function WorkflowBuilderPage() {
  const router = useRouter();
  const { 
    currentWorkflow, 
    setCurrentWorkflow,
    nodes, 
    edges, 
    setNodes, 
    setEdges,
    setWorkflows,
    workflows,
    showWorkflowList,
    setShowWorkflowList,
  } = useStore();

  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<{
    id: string;
    type: NodeType;
    config: AgentNodeConfig | ToolNodeConfig | ConditionNodeConfig | StartNodeConfig;
  } | null>(null);
  const [showExecutionPanel, setShowExecutionPanel] = useState(false);

  // Load workflows on mount
  useEffect(() => {
    const loadWorkflows = async () => {
      try {
        const list = await getWorkflows();
        setWorkflows(list);
      } catch (error) {
        console.error('Failed to load workflows:', error);
      } finally {
        setLoading(false);
      }
    };
    loadWorkflows();
  }, [setWorkflows]);

  const handleCreateWorkflow = async () => {
    try {
      const workflow = await createWorkflow('New Workflow', 'A new AI workflow');
      setWorkflows([...workflows, workflow]);
      setCurrentWorkflow(workflow);
      setShowWorkflowList(false);
    } catch (error) {
      console.error('Failed to create workflow:', error);
      alert('Failed to create workflow');
    }
  };

  const handleSelectWorkflow = async (id: string) => {
    try {
      const workflow = await getWorkflow(id);
      setCurrentWorkflow(workflow);
      setShowWorkflowList(false);
    } catch (error) {
      console.error('Failed to load workflow:', error);
    }
  };

  const handleNodeConfigChange = (config: AgentNodeConfig | ToolNodeConfig | ConditionNodeConfig | StartNodeConfig) => {
    if (!selectedNode) return;
    
    setNodes(nodes.map(n => 
      n.id === selectedNode.id ? { ...n, data: config } : n
    ));
    setSelectedNode({ ...selectedNode, config });
  };

  const handleSaveComplete = (workflow: Workflow) => {
    setCurrentWorkflow(workflow);
    setWorkflows(workflows.map(w => w.id === workflow.id ? workflow : w));
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (showWorkflowList) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto py-12 px-4">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-bold text-gray-800">Your Workflows</h1>
            <button
              onClick={handleCreateWorkflow}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium"
            >
              New Workflow
            </button>
          </div>

          {workflows.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
              </svg>
              <p className="text-gray-500 mb-4">No workflows yet</p>
              <button
                onClick={handleCreateWorkflow}
                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg"
              >
                Create your first workflow
              </button>
            </div>
          ) : (
            <div className="grid gap-4">
              {workflows.map((workflow) => (
                <a
                  key={workflow.id}
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectWorkflow(workflow.id);
                  }}
                  className="block p-4 bg-white rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer"
                >
                  <h3 className="font-semibold text-gray-800">{workflow.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {workflow.nodes.length} nodes • {workflow.edges.length} connections
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Updated {new Date(workflow.updatedAt).toLocaleDateString()}
                  </p>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!currentWorkflow) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-gray-500">No workflow selected</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      <Header workflowName={currentWorkflow.name} />
      
      <Toolbar 
        workflow={currentWorkflow} 
        onSaved={handleSaveComplete} 
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        
        <Canvas 
          onNodeClick={(nodeId, type, config) => setSelectedNode({ id: nodeId, type, config })} 
        />

        {selectedNode && (
          <NodeConfigPanel
            nodeId={selectedNode.id}
            nodeType={selectedNode.type}
            config={selectedNode.config}
            onConfigChange={handleNodeConfigChange}
            onClose={() => setSelectedNode(null)}
          />
        )}

        {showExecutionPanel && (
          <ExecutionPanel onClose={() => setShowExecutionPanel(false)} />
        )}

        <button
          onClick={() => setShowExecutionPanel(!showExecutionPanel)}
          className="fixed bottom-4 right-4 p-3 bg-gray-800 hover:bg-gray-700 text-white rounded-full shadow-lg z-50"
          title="Toggle Execution Panel"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </button>
      </div>
    </div>
  );
}
