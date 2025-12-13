# Project SPAN

> 🚀 **AI-Powered Agentic Code Generation System**

Transform natural language requirements into production-ready code using an autonomous AI agent architecture powered by Google Gemini.

## ✨ Features

- **🤖 Agentic AI Architecture** - Autonomous agent with planning, reasoning, memory, and tool use
- **💬 AI Chat Interface** - Natural conversations with context-aware AI assistance
- **📝 NL → Schema → Code** - Convert requirements to validated schemas to production code
- **🎨 Figma to Schema** - Upload UI screenshots and generate component schemas
- **🔧 Multi-Framework Support** - Next.js, Angular, Vue, React Native
- **🔄 Auto Error Fixing** - AI-powered iteration agent fixes ESLint/Jest errors
- **🌙 Modern UI** - Beautiful dark theme with glassmorphism design

---

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm or yarn
- Google Gemini API key

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/span.git
cd span

# Install AI Wrapper dependencies
cd ai-wrapper
npm install
cp .env.example .env
# Add your GEMINI_API_KEY to .env

# Install Frontend dependencies
cd ../frontend
npm install
cp .env.example .env.local

# Install CLI dependencies (optional)
cd ../cli
npm install
```

### Running the Services

```bash
# Terminal 1: Start AI Wrapper (Port 4000)
cd ai-wrapper
npm run dev

# Terminal 2: Start Frontend (Port 3000)
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Using Docker

```bash
# Set your Gemini API key
export GEMINI_API_KEY=your_api_key_here

# Run with Docker Compose
docker-compose up -d
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                            │
├──────────────────────────────┬──────────────────────────────────┤
│    Next.js Frontend          │         CLI Tool                 │
│    ├── Chat Page             │         ├── span generate        │
│    ├── Generator Page        │         ├── span figma           │
│    └── Figma Page            │         └── span fix             │
└──────────────┬───────────────┴───────────────┬──────────────────┘
               │                               │
               ▼                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    AI WRAPPER SERVICE                            │
├─────────────────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              Agentic Development Kit (ADK)                │  │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐         │  │
│  │  │   Agent     │ │   Planner   │ │   Memory    │         │  │
│  │  │  (SPAN)     │ │   (Tasks)   │ │  (Context)  │         │  │
│  │  └─────────────┘ └─────────────┘ └─────────────┘         │  │
│  │  ┌─────────────────────────────────────────────┐         │  │
│  │  │              Tool Registry                  │         │  │
│  │  │  • generateSchema  • generateCode           │         │  │
│  │  │  • fixCode         • webSearch              │         │  │
│  │  └─────────────────────────────────────────────┘         │  │
│  └───────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│  Route Handlers        │    Core Modules                        │
│  • /api/chat           │    • Gemini Client                     │
│  • /api/generate-schema│    • Prompts Engine                    │
│  • /api/generate-code  │    • Schema Validator (AJV)            │
│  • /api/iterate        │    • Code Generator (EJS)              │
│  • /api/figma          │    • Iteration Agent                   │
│  • /api/agent          │    • Templates (Multi-framework)       │
└─────────────────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────┐
│                       GOOGLE GEMINI AI                           │
│                   (gemini-1.5-flash model)                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
span/
├── ai-wrapper/              # Backend AI service
│   ├── src/
│   │   ├── adk/             # Agentic Development Kit
│   │   │   └── index.js     # Agent, Planner, Memory, Tools
│   │   ├── routes/          # API route handlers
│   │   │   ├── agent.js     # ADK agent endpoint
│   │   │   ├── chat.js      # Chat conversations
│   │   │   ├── figma.js     # Image analysis
│   │   │   ├── generate-code.js
│   │   │   ├── generate-schema.js
│   │   │   ├── health.js
│   │   │   └── iterate.js   # Error fixing
│   │   ├── templates/       # EJS code templates
│   │   │   ├── next/        # Next.js templates
│   │   │   ├── angular/     # Angular templates
│   │   │   ├── vue/         # Vue templates
│   │   │   └── rn/          # React Native templates
│   │   ├── index.js         # Express server
│   │   ├── gemini-client.js # Gemini API client
│   │   ├── prompts.js       # Prompt templates
│   │   ├── schema.js        # AJV validation
│   │   ├── code-generator.js
│   │   ├── iteration-agent.js
│   │   └── figma-to-schema.js
│   └── Dockerfile
│
├── frontend/                # Next.js 14 application
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   │   ├── chat/        # Chat interface
│   │   │   ├── generator/   # Code generator
│   │   │   ├── figma/       # Figma analyzer
│   │   │   └── api/         # API routes (proxy)
│   │   ├── components/      # React components
│   │   │   └── chat/        # Chat components
│   │   ├── store/           # Zustand stores
│   │   ├── lib/             # Utilities
│   │   └── styles/          # Global styles
│   └── Dockerfile
│
├── cli/                     # Command-line tool
│   └── span.js
│
├── k8s/                     # Kubernetes manifests
├── docs/                    # Documentation
│   ├── architecture.md      # Architecture details
│   └── api-spec.yaml        # OpenAPI specification
│
├── docker-compose.yml       # Production compose
├── docker-compose.dev.yml   # Development compose
└── README.md
```

---

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/chat` | POST | AI chat conversation with context |
| `/api/generate-schema` | POST | NL → JSON Schema |
| `/api/generate-code` | POST | Schema → Multi-framework Code |
| `/api/iterate` | POST | Fix code errors (ESLint/Jest) |
| `/api/figma` | POST | Image → Component Schema |
| `/api/agent/execute` | POST | Execute agent task with planning |
| `/api/agent/status` | GET | Get agent status and metrics |
| `/health` | GET | Health check |

---

## ⌨️ CLI Usage

```bash
# Install globally
cd cli && npm link

# Generate code from requirement
span generate "Create a user registration form with name, email, and password"

# Analyze Figma screenshot
span figma path/to/screenshot.png

# Fix code errors
span fix path/to/file.tsx --type eslint

# Check API health
span health
```

---

## ⚙️ Environment Variables

### AI Wrapper (`ai-wrapper/.env`)
```env
GEMINI_API_KEY=your_api_key_here
PORT=4000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:3000
```

### Frontend (`frontend/.env.local`)
```env
AI_WRAPPER_URL=http://localhost:4000
NEXT_PUBLIC_AI_WRAPPER_URL=http://localhost:4000
```

---

## 🤖 Agentic Development Kit (ADK)

SPAN includes an **Agentic Development Kit** that provides autonomous AI capabilities:

### Core Components

| Component | Description |
|-----------|-------------|
| **Agent** | Core worker unit with reasoning, planning, and tool use |
| **Planner** | Task decomposition and multi-step orchestration |
| **Memory** | Short-term, long-term, and conversation memory |
| **Tools** | Extensible tool registry for external functions |
| **Orchestrator** | Multi-agent coordination and task routing |

### Built-in Tools

- `generateSchema` - Convert NL to JSON schema
- `generateCode` - Generate code from schema
- `fixCode` - Auto-fix code errors
- `webSearch` - Web search (placeholder)

---

## 📚 Documentation

- [Architecture](./docs/architecture.md) - Detailed system architecture
- [API Specification](./docs/api-spec.yaml) - OpenAPI 3.0 spec

---

## 🧪 Testing

```bash
# AI Wrapper tests
cd ai-wrapper && npm test

# Frontend tests  
cd frontend && npm test

# CLI tests
cd cli && npm test
```

---

## 🚢 Deployment

### Docker Compose
```bash
docker-compose up -d
```

### Kubernetes
```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/
```

---

## 📄 License

MIT
