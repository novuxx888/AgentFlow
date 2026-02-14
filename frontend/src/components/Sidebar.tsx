import { useState, useEffect } from 'react';
import type { NodeType, WorkflowNode } from '@/types';
import { useStore } from '@/store';

function generateId(): string {
  return `node_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

function getDefaultConfig(type: NodeType): any {
  switch (type) {
    case 'agent':
      return {
        name: 'New Agent',
        systemPrompt: 'You are a helpful AI assistant.',
        temperature: 0.7,
        model: 'gpt-4',
        memory: false,
        inputMapping: {},
      };
    case 'tool':
      return {
        name: 'New Tool',
        url: '',
        method: 'GET',
        headers: {},
        bodyTemplate: '',
        timeout: 30000,
      };
    case 'condition':
      return {
        name: 'Check',
        condition: '',
      };
    case 'start':
      return {
        name: 'Start',
        trigger: 'manual',
      };
  }
}

const nodeTypeDefinitions = [
  {
    type: 'start' as NodeType,
    label: 'Start',
    description: 'Workflow entry point',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
      </svg>
    ),
    color: 'bg-green-500',
  },
  {
    type: 'agent' as NodeType,
    label: 'Agent',
    description: 'LLM-powered node',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    color: 'bg-primary-500',
  },
  {
    type: 'tool' as NodeType,
    label: 'Tool',
    description: 'HTTP request',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
      </svg>
    ),
    color: 'bg-orange-500',
  },
  {
    type: 'condition' as NodeType,
    label: 'Condition',
    description: 'If/else logic',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
      </svg>
    ),
    color: 'bg-purple-500',
  },
];

// Sidebar component - uses store directly

export default function Sidebar() {
  const { nodes, setNodes } = useStore();
  
  const handleClick = (type: NodeType) => {
    // Add node to store
    const newNode: WorkflowNode = {
      id: generateId(),
      type,
      position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
      data: getDefaultConfig(type),
    };
    setNodes([...nodes, newNode]);
  };
  
  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">Add Node</h2>
        <p className="text-sm text-gray-500">Drag or click to add</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {nodeTypeDefinitions.map((node) => (
          <button
            key={node.type}
            onClick={() => handleClick(node.type)}
            className="w-full p-3 text-left rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg ${node.color} flex items-center justify-center text-white`}>
                {node.icon}
              </div>
              <div>
                <div className="font-medium text-gray-800 group-hover:text-gray-900">{node.label}</div>
                <div className="text-xs text-gray-500">{node.description}</div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500">
          <strong>Tips:</strong>
          <ul className="mt-1 space-y-1">
            <li>• Click node to configure</li>
            <li>• Drag handles to connect</li>
            <li>• Double-click to edit</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export { nodeTypeDefinitions };
