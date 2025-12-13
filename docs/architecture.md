# Project SPAN - Architecture Documentation

## Overview

Project SPAN is a comprehensive AI-powered agentic code generation system that transforms natural language requirements into production-ready code across multiple frameworks. It features an **Agentic Development Kit (ADK)** that provides autonomous planning, reasoning, memory, and tool use capabilities.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                           CLIENT LAYER                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────────────┐    ┌──────────────────────────┐       │
│  │     Next.js Frontend     │    │        CLI Tool          │       │
│  │  ┌────────────────────┐  │    │  ┌────────────────────┐  │       │
│  │  │ Chat Interface     │  │    │  │ span generate      │  │       │
│  │  │ • Multi-turn chat  │  │    │  │ span figma         │  │       │
│  │  │ • Image uploads    │  │    │  │ span fix           │  │       │
│  │  │ • Voice input      │  │    │  │ span health        │  │       │
│  │  └────────────────────┘  │    │  └────────────────────┘  │       │
│  │  ┌────────────────────┐  │    └──────────────────────────┘       │
│  │  │ Generator Page     │  │                                       │
│  │  │ • NL → Schema      │  │                                       │
│  │  │ • Schema → Code    │  │                                       │
│  │  └────────────────────┘  │                                       │
│  │  ┌────────────────────┐  │                                       │
│  │  │ Figma Page         │  │                                       │
│  │  │ • Image analysis   │  │                                       │
│  │  │ • Component gen    │  │                                       │
│  │  └────────────────────┘  │                                       │
│  └──────────────────────────┘                                       │
│                                                                      │
└─────────────────────────────────┬───────────────────────────────────┘
                                  │ HTTP/REST
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        AI WRAPPER SERVICE                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │               AGENTIC DEVELOPMENT KIT (ADK)                    │ │
│  │                                                                 │ │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │ │
│  │  │    AGENT    │  │   PLANNER   │  │    MEMORY MANAGER       │ │ │
│  │  │  ┌───────┐  │  │  ┌───────┐  │  │  ┌─────────────────┐    │ │ │
│  │  │  │ Think │  │  │  │Create │  │  │  │ Short-term      │    │ │ │
│  │  │  │Execute│  │  │  │ Plan  │  │  │  │ Long-term       │    │ │ │
│  │  │  │Delegate│ │  │  │Validate│ │  │  │ Conversation    │    │ │ │
│  │  │  └───────┘  │  │  │NextStep│ │  │  │ Execution Log   │    │ │ │
│  │  └─────────────┘  │  └───────┘  │  │  └─────────────────┘    │ │ │
│  │                   └─────────────┘  └─────────────────────────┘ │ │
│  │  ┌───────────────────────────────────────────────────────────┐ │ │
│  │  │                    TOOL REGISTRY                          │ │ │
│  │  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐      │ │ │
│  │  │  │generateSchema│ │ generateCode │ │   fixCode    │      │ │ │
│  │  │  └──────────────┘ └──────────────┘ └──────────────┘      │ │ │
│  │  │  ┌──────────────┐ ┌──────────────────────────────┐       │ │ │
│  │  │  │  webSearch   │ │     Custom Tools...          │       │ │ │
│  │  │  └──────────────┘ └──────────────────────────────┘       │ │ │
│  │  └───────────────────────────────────────────────────────────┘ │ │
│  │                                                                 │ │
│  │  ┌─────────────────────────────────────────────────────────┐   │ │
│  │  │              ORCHESTRATOR (Multi-Agent)                 │   │ │
│  │  │  • Create agents    • Route tasks    • Coordinate       │   │ │
│  │  └─────────────────────────────────────────────────────────┘   │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │                      API ROUTE HANDLERS                        │ │
│  │  ┌──────────┐ ┌───────────────┐ ┌───────────────┐ ┌─────────┐ │ │
│  │  │  /chat   │ │/generate-schema│ │/generate-code │ │/iterate │ │ │
│  │  └──────────┘ └───────────────┘ └───────────────┘ └─────────┘ │ │
│  │  ┌──────────┐ ┌───────────────┐ ┌───────────────┐             │ │
│  │  │ /figma   │ │ /agent/execute│ │ /agent/status │             │ │
│  │  └──────────┘ └───────────────┘ └───────────────┘             │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │                        CORE MODULES                            │ │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐           │ │
│  │  │Gemini Client │ │   Prompts    │ │Schema (AJV)  │           │ │
│  │  └──────────────┘ └──────────────┘ └──────────────┘           │ │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐           │ │
│  │  │Code Generator│ │Iteration Agnt│ │Figma→Schema  │           │ │
│  │  │    (EJS)     │ │ (Error Fix)  │ │ (Vision)     │           │ │
│  │  └──────────────┘ └──────────────┘ └──────────────┘           │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │                   EJS TEMPLATE ENGINE                          │ │
│  │  ┌────────┐  ┌────────┐  ┌────────┐  ┌──────────────┐         │ │
│  │  │ Next.js│  │Angular │  │  Vue   │  │ React Native │         │ │
│  │  └────────┘  └────────┘  └────────┘  └──────────────┘         │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                      │
└─────────────────────────────────┬───────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        GOOGLE GEMINI AI                              │
│                     (gemini-1.5-flash model)                         │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │ • Text generation        • Multi-modal (vision)                │ │
│  │ • Chat conversations     • JSON mode                           │ │
│  └────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Agentic Development Kit (ADK)

The ADK is the core intelligence layer that provides autonomous AI agent capabilities.

### Components

#### 1. Agent (`Agent` class)

The core worker unit with reasoning and delegation capabilities.

```javascript
const agent = new Agent({
    name: 'SPAN',
    role: 'code generation',
    systemPrompt: 'Custom system prompt...'
});

// Think about a problem
const thought = await agent.think('How should I structure this form?');

// Execute a task with planning
const result = await agent.execute('Create a login form', { usePlanner: true });

// Delegate to another agent
await agent.delegate(otherAgent, 'Subtask');
```

**Key Methods:**
- `think(input, context)` - Reason about a problem
- `execute(task, options)` - Execute a task with optional planning
- `registerTool(name, config)` - Add a tool to the agent
- `delegate(agent, task)` - Delegate to another agent
- `getStatus()` - Get agent status and metrics

#### 2. Planner (`Planner` class)

Task decomposition and multi-step orchestration.

```javascript
const planner = new Planner(geminiClient);

// Create a plan
const plan = await planner.createPlan('Build a user dashboard', context);
// Returns: { goal, steps: [{ id, action, tool, inputs, dependsOn }], estimatedDuration }

// Validate plan
const validation = planner.validatePlan(plan);

// Get next executable step
const nextStep = planner.getNextStep(plan, completedStepIds);
```

#### 3. Memory Manager (`MemoryManager` class)

Persistent state management across sessions.

```javascript
const memory = new MemoryManager();

// Short-term memory
memory.remember('currentTask', taskData);
const task = memory.recall('currentTask');

// Long-term memory
memory.persist('userPreferences', prefs);

// Conversation history
memory.addMessage('user', 'Hello');
memory.addMessage('assistant', 'Hi there!');
const history = memory.getHistory(); // Gemini format

// Execution tracking
memory.logExecution({ task, success: true, duration: 1000 });
const summary = memory.getExecutionSummary();
```

#### 4. Tool Registry (`ToolRegistry` class)

External function management and execution.

```javascript
const tools = new ToolRegistry();

// Register a tool
tools.register('myTool', {
    description: 'Does something useful',
    parameters: { input: 'string' },
    category: 'utility',
    execute: async (params) => {
        return await doSomething(params.input);
    }
});

// Execute a tool
const result = await tools.executeTool('myTool', { input: 'data' });

// Get tool definitions for AI
const definitions = tools.getToolDefinitions();
```

#### 5. Orchestrator (`AgentOrchestrator` class)

Multi-agent coordination and task routing.

```javascript
const orchestrator = new AgentOrchestrator();

// Create agents
const codeAgent = orchestrator.createAgent('CodeGen', { role: 'code generation' });
const testAgent = orchestrator.createAgent('TestGen', { role: 'test generation' });

// Route tasks
const result = await orchestrator.routeTask('Generate a form', { agentName: 'CodeGen' });

// Get all statuses
const statuses = orchestrator.getAllStatuses();
```

### Built-in Tools

| Tool | Category | Description |
|------|----------|-------------|
| `generateSchema` | generation | Convert NL to JSON schema |
| `generateCode` | generation | Generate code from schema |
| `fixCode` | iteration | Fix ESLint/Jest/TS errors |
| `webSearch` | research | Search the web (placeholder) |

---

## API Endpoints

### Chat API

```
POST /api/chat
```

AI chat conversation with context and memory.

**Request:**
```json
{
    "message": "Create a login form",
    "conversationId": "optional-id",
    "context": {
        "framework": "next"
    }
}
```

**Response:**
```json
{
    "response": "I'll help you create a login form...",
    "conversationId": "conv-123",
    "tokens": 150
}
```

### Schema Generation

```
POST /api/generate-schema
```

Convert natural language to validated JSON schema.

**Request:**
```json
{
    "requirement": "User registration with email and password",
    "componentType": "Form"
}
```

**Response:**
```json
{
    "schema": {
        "componentType": "Form",
        "name": "UserRegistration",
        "fields": [...],
        "actions": ["submit", "cancel"]
    },
    "valid": true
}
```

### Code Generation

```
POST /api/generate-code
```

Generate multi-file code from schema.

**Request:**
```json
{
    "schema": { ... },
    "framework": "next"
}
```

**Response:**
```json
{
    "files": [
        { "name": "Component.tsx", "content": "..." },
        { "name": "Component.test.tsx", "content": "..." },
        { "name": "Component.types.ts", "content": "..." }
    ]
}
```

### Agent Execution

```
POST /api/agent/execute
```

Execute a task using the ADK agent with planning.

**Request:**
```json
{
    "task": "Create a user dashboard with stats",
    "options": {
        "usePlanner": true,
        "context": { "framework": "next" }
    }
}
```

**Response:**
```json
{
    "success": true,
    "result": {
        "thought": "...",
        "plan": { ... }
    },
    "duration": 2500
}
```

---

## Fixed Schema Format

All generated schemas follow this exact structure for consistency:

```json
{
    "componentType": "Form | Table | Card | Dashboard",
    "name": "ComponentName",
    "fields": [
        {
            "name": "fieldName",
            "label": "Field Label",
            "type": "text | number | email | dropdown | textarea | date | checkbox | radio | file | password",
            "required": true,
            "validation": {
                "minLength": 2,
                "maxLength": 100,
                "pattern": "regex"
            },
            "options": ["opt1", "opt2"],
            "placeholder": "Enter...",
            "defaultValue": ""
        }
    ],
    "actions": ["submit", "cancel", "reset"],
    "_assumption": "Any assumptions made by AI"
}
```

---

## Data Flow

### NL → Schema → Code Pipeline

```
User Requirement (Natural Language)
        │
        ▼
┌────────────────────┐
│  SPAN Agent Think  │ ← Reasoning about requirement
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│  Schema Generator  │ ← Gemini AI with strict prompts
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│   AJV Validation   │ ← Schema structure validation
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│   Normalization    │ ← Consistent field formatting
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│  Code Generator    │ ← EJS template rendering
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│   Generated Files  │
│   ├── Component.tsx│
│   ├── *.schema.ts  │
│   ├── *.test.tsx   │
│   └── *.types.ts   │
└────────────────────┘
```

### Agent Execution Flow

```
User Task
    │
    ▼
┌────────────────────┐
│   SPAN Agent       │
│   ├── Receive task │
│   └── Check memory │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│     Planner        │
│   ├── Decompose    │
│   ├── Create steps │
│   └── Set deps     │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│  Step Execution    │
│   ├── Think        │
│   ├── Use tools    │
│   └── Store memory │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│    Log Execution   │
│   └── Return result│
└────────────────────┘
```

---

## Frontend Architecture

### Next.js 14 App Router Structure

```
frontend/src/
├── app/                    # App Router pages
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Home/landing page
│   ├── chat/               # Chat interface
│   │   └── page.tsx
│   ├── generator/          # Code generator
│   │   └── page.tsx
│   ├── figma/              # Figma analyzer
│   │   └── page.tsx
│   └── api/                # API routes (proxy)
│       ├── chat/
│       ├── generate/
│       └── figma/
│
├── components/             # React components
│   └── chat/
│       ├── ChatInput.tsx   # Message input with attachments
│       ├── ChatMessages.tsx # Message display
│       └── ChatSidebar.tsx # Conversation list
│
├── store/                  # Zustand stores
│   ├── chatStore.ts        # Chat state management
│   └── settingsStore.ts    # App settings
│
├── lib/                    # Utilities
│   └── api.ts              # API client functions
│
└── styles/                 # Global styles
    └── globals.css
```

### Key Features

- **TailwindCSS** with custom dark theme
- **Zustand** for lightweight state management
- **Framer Motion** for smooth animations
- **React Markdown** for message rendering
- **Prism.js** for syntax highlighting

---

## Security Considerations

1. **API Key Protection** - Gemini API key only on backend, never exposed
2. **Input Validation** - All user input sanitized, prompts escaped
3. **Rate Limiting** - Configurable per-endpoint limits
4. **CORS Configuration** - Restricted to allowed origins
5. **Container Security** - Non-root users in Docker images
6. **Schema Validation** - AJV validates all AI-generated schemas

---

## Anti-Hallucination Policies

1. **Explicit Schema Format** - AI must follow exact JSON structure
2. **Field Type Constraints** - Only allowed types (text, email, etc.) accepted
3. **AJV Validation** - Runtime schema validation catches invalid output
4. **Template-Only Code** - No freestyle code; all code from EJS templates
5. **Assumption Tracking** - AI states any assumptions in `_assumption` field

---

## Environment Variables

### AI Wrapper (`ai-wrapper/.env`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GEMINI_API_KEY` | Yes | - | Google Gemini API key |
| `PORT` | No | 4000 | Server port |
| `NODE_ENV` | No | development | Environment mode |
| `ALLOWED_ORIGINS` | No | * | CORS allowed origins |

### Frontend (`frontend/.env.local`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `AI_WRAPPER_URL` | Yes | - | Backend service URL (SSR) |
| `NEXT_PUBLIC_AI_WRAPPER_URL` | Yes | - | Backend URL (client-side) |

---

## Deployment

### Docker Compose (Development)

```bash
docker-compose -f docker-compose.dev.yml up -d
```

### Docker Compose (Production)

```bash
export GEMINI_API_KEY=your_key
docker-compose up -d
```

### Kubernetes

```bash
# Create namespace
kubectl apply -f k8s/namespace.yaml

# Deploy all resources
kubectl apply -f k8s/

# Check status
kubectl get pods -n span
```

---

## Development

### Prerequisites

- Node.js 20+
- npm or yarn
- Docker (optional)
- Google Gemini API key

### Quick Start

```bash
# Install dependencies
cd ai-wrapper && npm install
cd ../frontend && npm install
cd ../cli && npm install

# Configure environment
cp ai-wrapper/.env.example ai-wrapper/.env
# Edit .env and add GEMINI_API_KEY

# Start services
cd ai-wrapper && npm run dev  # Port 4000
cd frontend && npm run dev    # Port 3000
```

### Testing

```bash
# AI Wrapper tests
cd ai-wrapper && npm test

# Frontend tests
cd frontend && npm test

# CLI tests
cd cli && npm test
```

---

## Extending the ADK

### Adding Custom Tools

```javascript
import { getSpanAgent } from './adk/index.js';

const agent = getSpanAgent();

agent.registerTool('customTool', {
    description: 'My custom tool',
    parameters: {
        input: 'string - Input data'
    },
    category: 'custom',
    execute: async (params) => {
        // Tool implementation
        return { result: 'done' };
    }
});
```

### Creating Specialized Agents

```javascript
import { orchestrator } from './adk/index.js';

const testAgent = orchestrator.createAgent('TestExpert', {
    role: 'test generation and validation',
    systemPrompt: `You are a testing expert...`
});

// Register specialized tools
testAgent.registerTool('runTests', { ... });
```
