import { nodeRegistry } from './registry';
import { AgentNodeHandler } from './agent';
import { ToolNodeHandler } from './tool';
import { ConditionNodeHandler } from './condition';
import { StartNodeHandler } from './start';

// Register all node types
nodeRegistry.register(new AgentNodeHandler());
nodeRegistry.register(new ToolNodeHandler());
nodeRegistry.register(new ConditionNodeHandler());
nodeRegistry.register(new StartNodeHandler());

console.log('Node handlers registered:', nodeRegistry.getAllTypes());

export { nodeRegistry };
export { AgentNodeHandler } from './agent';
export { ToolNodeHandler } from './tool';
export { ConditionNodeHandler } from './condition';
export { StartNodeHandler } from './start';
