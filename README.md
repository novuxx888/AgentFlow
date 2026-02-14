# AgentFlow

A visual AI agent workflow builder that allows users to create LLM-powered agents as nodes, connect them into directed graphs, and execute workflows with full execution tracing.

## Features

- **Visual Workflow Builder**: Drag-and-drop node-based workflow editor using React Flow
- **Node Types**:
  - **StartNode**: Entry point for workflows (manual or webhook triggers)
  - **AgentNode**: LLM-powered agent with customizable prompts, temperature, and model
  - **ToolNode**: HTTP request tool for external API calls
  - **ConditionNode**: If/else logic with JSONata expressions
- **Execution Engine**: DAG-based execution with topological sorting and cycle detection
- **Execution Tracing**: Full execution history with inputs, outputs, and errors
- **SQLite Persistence**: Local database for workflows and execution history

## Architecture

### Backend (`/backend`)
- Express.js + TypeScript
- SQLite (better-sqlite3) for persistence
- Modular NodeRegistry system for extensible node types
- ExecutionEngine with topological sort and cycle detection
- Abstract LLMProvider interface for OpenAI-compatible APIs

### Frontend (`/frontend`)
- Next.js 14 (App Router)
- React Flow for visual workflow editing
- Zustand for state management
- TypeScript throughout

### Shared (`/shared`)
- TypeScript types used by both frontend and backend

## Prerequisites

- Node.js 18+
- npm or yarn

## Quick Start

### 1. Install Dependencies

```bash
# Install all dependencies
npm run install:all
```

Or install individually:
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure Environment

Create `backend/.env`:
```env
PORT=3002
FRONTEND_URL=http://localhost:3000
OPENAI_API_KEY=your-openai-key-here
OPENAI_BASE_URL=https://api.openai.com/v1
DATABASE_PATH=./data/agentflow.db
```

Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3002/api/workflows
```

### 3. Start Development Servers

```bash
npm run dev
```

This starts:
- Frontend: http://localhost:3000
- Backend: http://localhost:3002

### 4. Access the Application

Open http://localhost:3000 in your browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workflows` | List all workflows |
| POST | `/api/workflows` | Create a new workflow |
| GET | `/api/workflows/:id` | Get workflow by ID |
| PUT | `/api/workflows/:id` | Update workflow |
| DELETE | `/api/workflows/:id` | Delete workflow |
| POST | `/api/workflows/:id/run` | Execute workflow |
| GET | `/api/workflows/:id/executions` | List executions |
| GET | `/api/executions/:id` | Get execution details |

## Example Workflow

Here's a simple example workflow you can create:

1. **Start Node**: Set trigger to "manual"
2. **Agent Node**: Configure with:
   - Name: "Greeting Agent"
   - System Prompt: "You are a friendly greeting assistant. Greet the user by name."
   - Model: gpt-4
   - Temperature: 0.7
3. **Connect**: Start → Agent

Then click "Run" to execute the workflow.

## Development

### Building

```bash
# Build both frontend and backend
npm run build

# Build individually
npm run build:backend
npm run build:frontend
```

### Project Structure

```
agentflow/
├── backend/
│   ├── src/
│   │   ├── db/           # Database initialization and queries
│   │   ├── engine/        # Execution engine
│   │   ├── nodes/        # Node implementations
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   ├── types/        # TypeScript types
│   │   └── index.ts      # Express app entry point
│   └── .env              # Environment variables
├── frontend/
│   ├── src/
│   │   ├── app/          # Next.js app router pages
│   │   ├── components/   # React components
│   │   ├── lib/          # API client
│   │   ├── store/        # Zustand store
│   │   └── types/        # TypeScript types (re-exported)
│   ├── .env.local        # Environment variables
│   └── next.config.js    # Next.js config
├── shared/
│   └── types.ts          # Shared TypeScript types
└── package.json          # Root package.json with scripts
```

## License

MIT
