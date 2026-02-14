import { useCallback, useRef } from 'react';
import { 
  ReactFlow, 
  Controls, 
  Background,
  type Connection,
  type Node as FlowNode,
  type Edge as FlowEdge,
  BackgroundVariant,
  Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { nodeTypes } from '@/components/nodes';
import { useStore } from '@/store';
import type { WorkflowNode, WorkflowEdge, NodeType, AgentNodeConfig, ToolNodeConfig, ConditionNodeConfig, StartNodeConfig } from '@/types';

interface CanvasProps {
  onNodeClick: (nodeId: string, type: NodeType, config: AgentNodeConfig | ToolNodeConfig | ConditionNodeConfig | StartNodeConfig) => void;
}

export default function Canvas({ onNodeClick }: CanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { nodes: storeNodes, edges: storeEdges, setNodes, setEdges } = useStore();
  
  // Convert store nodes to React Flow format
  const toFlowNodes = (workflowNodes: WorkflowNode[]): FlowNode[] => 
    workflowNodes.map((node) => ({
      id: node.id,
      type: node.type,
      position: node.position,
      data: { label: node.data.name || node.type, config: node.data },
    }));

  const toFlowEdges = (workflowEdges: WorkflowEdge[]): FlowEdge[] => 
    workflowEdges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle,
      targetHandle: edge.targetHandle,
    }));

  const flowNodes = toFlowNodes(storeNodes);
  const flowEdges = toFlowEdges(storeEdges);

  const handleNodesChange = useCallback((changes: any) => {
    // Handle position changes
    const positionChanges = changes.filter((c: any) => c.type === 'position' && c.position);
    if (positionChanges.length > 0) {
      const updatedNodes = storeNodes.map((node) => {
        const change = positionChanges.find((c: any) => c.id === node.id);
        if (change) {
          return { ...node, position: change.position };
        }
        return node;
      });
      setNodes(updatedNodes);
    }
    
    // Handle removal
    const removeChanges = changes.filter((c: any) => c.type === 'remove');
    if (removeChanges.length > 0) {
      const removedIds = removeChanges.map((c: any) => c.id);
      const filteredNodes = storeNodes.filter((node) => !removedIds.includes(node.id));
      setNodes(filteredNodes);
    }
  }, [storeNodes, setNodes]);

  const handleEdgesChange = useCallback((changes: any) => {
    // Handle removal
    const removeChanges = changes.filter((c: any) => c.type === 'remove');
    if (removeChanges.length > 0) {
      const removedIds = removeChanges.map((c: any) => c.id);
      const filteredEdges = storeEdges.filter((edge) => !removedIds.includes(edge.id));
      setEdges(filteredEdges);
    }
  }, [storeEdges, setEdges]);

  const onConnect = useCallback((connection: Connection) => {
    const newEdge: WorkflowEdge = {
      id: `e_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      source: connection.source!,
      target: connection.target!,
      sourceHandle: connection.sourceHandle || null,
      targetHandle: connection.targetHandle || null,
    };
    setEdges([...storeEdges, newEdge]);
  }, [storeEdges, setEdges]);

  const onNodeClickHandler = useCallback((event: React.MouseEvent, node: FlowNode) => {
    const workflowNode = storeNodes.find((n) => n.id === node.id);
    if (workflowNode) {
      onNodeClick(node.id, workflowNode.type as NodeType, workflowNode.data);
    }
  }, [storeNodes, onNodeClick]);

  return (
    <div ref={reactFlowWrapper} className="flex-1 h-full">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClickHandler}
        nodeTypes={nodeTypes}
        fitView
        snapToGrid
        snapGrid={[15, 15]}
      >
        <Controls />
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
        <Panel position="top-right" className="bg-white px-4 py-2 rounded-lg shadow text-sm text-gray-500">
          Drag nodes to connect • Click to configure
        </Panel>
      </ReactFlow>
    </div>
  );
}
