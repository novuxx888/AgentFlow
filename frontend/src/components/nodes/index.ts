import AgentNode from './AgentNode';
import ToolNode from './ToolNode';
import ConditionNode from './ConditionNode';
import StartNode from './StartNode';

export const nodeTypes = {
  agent: AgentNode,
  tool: ToolNode,
  condition: ConditionNode,
  start: StartNode,
};

export { AgentNode, ToolNode, ConditionNode, StartNode };
