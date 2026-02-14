import { create } from 'zustand';
import type { Workflow, WorkflowNode, WorkflowEdge, Execution, ExecutionStep } from '@/types';

interface AppState {
  // Workflows list
  workflows: Workflow[];
  setWorkflows: (workflows: Workflow[]) => void;
  addWorkflow: (workflow: Workflow) => void;
  updateWorkflow: (workflow: Workflow) => void;
  removeWorkflow: (id: string) => void;

  // Current workflow
  currentWorkflow: Workflow | null;
  setCurrentWorkflow: (workflow: Workflow | null) => void;

  // Nodes and edges
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  setNodes: (nodes: WorkflowNode[]) => void;
  setEdges: (edges: WorkflowEdge[]) => void;

  // Execution state
  currentExecution: Execution | null;
  executionSteps: ExecutionStep[];
  isRunning: boolean;
  setCurrentExecution: (execution: Execution | null) => void;
  setExecutionSteps: (steps: ExecutionStep[]) => void;
  addExecutionStep: (step: ExecutionStep) => void;
  updateExecutionStep: (step: ExecutionStep) => void;
  setIsRunning: (running: boolean) => void;

  // UI state
  selectedNodeId: string | null;
  setSelectedNodeId: (id: string | null) => void;
  
  // Workflow list visibility
  showWorkflowList: boolean;
  setShowWorkflowList: (show: boolean) => void;
  
  // Execution playback
  playbackIndex: number;
  setPlaybackIndex: (index: number) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  // Workflows
  workflows: [],
  setWorkflows: (workflows) => set({ workflows }),
  addWorkflow: (workflow) => set((state) => ({ 
    workflows: [...state.workflows, workflow] 
  })),
  updateWorkflow: (workflow) => set((state) => ({
    workflows: state.workflows.map((w) => 
      w.id === workflow.id ? workflow : w
    ),
  })),
  removeWorkflow: (id) => set((state) => ({
    workflows: state.workflows.filter((w) => w.id !== id),
  })),

  // Current workflow
  currentWorkflow: null,
  setCurrentWorkflow: (workflow) => set({ 
    currentWorkflow: workflow,
    nodes: workflow?.nodes || [],
    edges: workflow?.edges || [],
  }),

  // Nodes and edges
  nodes: [],
  edges: [],
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  // Execution
  currentExecution: null,
  executionSteps: [],
  isRunning: false,
  setCurrentExecution: (execution) => set({ currentExecution: execution }),
  setExecutionSteps: (steps) => set({ executionSteps: steps }),
  addExecutionStep: (step) => set((state) => ({
    executionSteps: [...state.executionSteps, step],
  })),
  updateExecutionStep: (step) => set((state) => ({
    executionSteps: state.executionSteps.map((s) =>
      s.id === step.id ? step : s
    ),
  })),
  setIsRunning: (running) => set({ isRunning: running }),

  // UI
  selectedNodeId: null,
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),

  // Workflow list
  showWorkflowList: true,
  setShowWorkflowList: (show) => set({ showWorkflowList: show }),

  // Playback
  playbackIndex: -1,
  setPlaybackIndex: (index) => set({ playbackIndex: index }),
  isPlaying: false,
  setIsPlaying: (playing) => set({ isPlaying: playing }),
}));
