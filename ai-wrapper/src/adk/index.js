/**
 * SPAN Agentic Development Kit (ADK)
 * 
 * Core architecture for autonomous AI agents with:
 * - Agents: Core worker units with reasoning and delegation
 * - Tools: External function registry
 * - Planner: Task decomposition and orchestration
 * - Memory: Persistent state management
 */

import { createGeminiClient, generateContent, generateChatResponse } from '../gemini-client.js';

// ═══════════════════════════════════════════════════════════════════════════
// MEMORY MANAGER - Persistent State Management
// ═══════════════════════════════════════════════════════════════════════════

class MemoryManager {
    constructor() {
        this.shortTermMemory = new Map();  // Current session context
        this.longTermMemory = new Map();   // Persisted across sessions
        this.conversationHistory = [];      // Chat history
        this.executionHistory = [];         // Task execution log
    }

    // Store in short-term memory
    remember(key, value) {
        this.shortTermMemory.set(key, {
            value,
            timestamp: Date.now(),
        });
    }

    // Retrieve from memory
    recall(key) {
        return this.shortTermMemory.get(key)?.value || this.longTermMemory.get(key)?.value;
    }

    // Persist to long-term memory
    persist(key, value) {
        this.longTermMemory.set(key, {
            value,
            timestamp: Date.now(),
        });
    }

    // Add to conversation history
    addMessage(role, content) {
        this.conversationHistory.push({
            role,
            content,
            timestamp: Date.now(),
        });
    }

    // Get conversation history for Gemini format
    getHistory() {
        return this.conversationHistory.map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }],
        }));
    }

    // Log task execution
    logExecution(task) {
        this.executionHistory.push({
            ...task,
            timestamp: Date.now(),
        });
    }

    // Get execution summary
    getExecutionSummary() {
        return {
            totalTasks: this.executionHistory.length,
            successful: this.executionHistory.filter(t => t.success).length,
            failed: this.executionHistory.filter(t => !t.success).length,
            history: this.executionHistory.slice(-10), // Last 10 executions
        };
    }

    // Clear session memory
    clearSession() {
        this.shortTermMemory.clear();
        this.conversationHistory = [];
    }

    // Export state for persistence
    exportState() {
        return {
            shortTerm: Object.fromEntries(this.shortTermMemory),
            longTerm: Object.fromEntries(this.longTermMemory),
            history: this.conversationHistory,
            executions: this.executionHistory,
        };
    }

    // Import state
    importState(state) {
        if (state.shortTerm) {
            this.shortTermMemory = new Map(Object.entries(state.shortTerm));
        }
        if (state.longTerm) {
            this.longTermMemory = new Map(Object.entries(state.longTerm));
        }
        if (state.history) {
            this.conversationHistory = state.history;
        }
        if (state.executions) {
            this.executionHistory = state.executions;
        }
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// TOOL REGISTRY - External Function Management
// ═══════════════════════════════════════════════════════════════════════════

class ToolRegistry {
    constructor() {
        this.tools = new Map();
    }

    // Register a new tool
    register(name, config) {
        this.tools.set(name, {
            name,
            description: config.description,
            parameters: config.parameters || {},
            execute: config.execute,
            category: config.category || 'general',
        });
        console.log(`   🔧 Registered tool: ${name}`);
    }

    // Get tool by name
    getTool(name) {
        return this.tools.get(name);
    }

    // Execute a tool
    async executeTool(name, params) {
        const tool = this.tools.get(name);
        if (!tool) {
            throw new Error(`Tool not found: ${name}`);
        }
        console.log(`   ⚡ Executing tool: ${name}`);
        return await tool.execute(params);
    }

    // Get all tool definitions for AI
    getToolDefinitions() {
        const definitions = [];
        for (const [name, tool] of this.tools) {
            definitions.push({
                name,
                description: tool.description,
                parameters: tool.parameters,
                category: tool.category,
            });
        }
        return definitions;
    }

    // Get tool list as string for prompts
    getToolsPrompt() {
        let prompt = 'Available Tools:\n';
        for (const [name, tool] of this.tools) {
            prompt += `- ${name}: ${tool.description}\n`;
            if (Object.keys(tool.parameters).length > 0) {
                prompt += `  Parameters: ${JSON.stringify(tool.parameters)}\n`;
            }
        }
        return prompt;
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// PLANNER - Task Decomposition & Orchestration
// ═══════════════════════════════════════════════════════════════════════════

class Planner {
    constructor(geminiClient) {
        this.client = geminiClient;
    }

    // Break down a high-level goal into steps
    async createPlan(goal, context = {}) {
        console.log(`\n   📋 Creating plan for: "${goal.slice(0, 50)}..."`);

        const prompt = `You are a task planner. Break down the following goal into a sequence of actionable steps.

GOAL: ${goal}

CONTEXT: ${JSON.stringify(context)}

OUTPUT FORMAT (JSON):
{
  "goal": "original goal",
  "steps": [
    {
      "id": 1,
      "action": "action description",
      "tool": "tool_name or null",
      "inputs": {},
      "dependsOn": []
    }
  ],
  "estimatedDuration": "time estimate"
}

Provide ONLY valid JSON.`;

        const result = await generateContent(this.client, {
            prompt,
            responseType: 'json',
        });

        try {
            const jsonMatch = result.text.match(/```(?:json)?\s*([\s\S]*?)```/);
            const jsonText = jsonMatch ? jsonMatch[1] : result.text;
            return JSON.parse(jsonText.trim());
        } catch (error) {
            // Return a simple single-step plan as fallback
            return {
                goal,
                steps: [{
                    id: 1,
                    action: goal,
                    tool: null,
                    inputs: {},
                    dependsOn: [],
                }],
                estimatedDuration: 'unknown',
            };
        }
    }

    // Validate a plan
    validatePlan(plan) {
        if (!plan.steps || plan.steps.length === 0) {
            return { valid: false, error: 'Plan has no steps' };
        }
        return { valid: true };
    }

    // Get next executable step
    getNextStep(plan, completedSteps) {
        const completedIds = new Set(completedSteps);

        for (const step of plan.steps) {
            if (completedIds.has(step.id)) continue;

            // Check if all dependencies are met
            const depsComplete = (step.dependsOn || []).every(id => completedIds.has(id));
            if (depsComplete) {
                return step;
            }
        }

        return null; // All steps complete or blocked
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// AGENT - Core Worker Unit
// ═══════════════════════════════════════════════════════════════════════════

class Agent {
    constructor(config = {}) {
        this.name = config.name || 'SPANAgent';
        this.role = config.role || 'general';
        this.client = createGeminiClient();
        this.memory = new MemoryManager();
        this.tools = new ToolRegistry();
        this.planner = new Planner(this.client);
        this.systemPrompt = config.systemPrompt || this.getDefaultSystemPrompt();

        console.log(`\n   🤖 Agent "${this.name}" initialized with role: ${this.role}`);
    }

    getDefaultSystemPrompt() {
        return `You are ${this.name}, an intelligent AI agent specialized in ${this.role}.

Your capabilities:
1. Reasoning: Analyze problems step by step
2. Planning: Break complex tasks into manageable steps
3. Tool Use: Use available tools when needed
4. Memory: Remember context from our conversation

IMPORTANT RULES:
- Be concise and helpful
- When using tools, specify the tool name and parameters clearly
- If unsure, ask for clarification
- Always explain your reasoning briefly`;
    }

    // Register a tool with this agent
    registerTool(name, config) {
        this.tools.register(name, config);
    }

    // Think and reason about a problem
    async think(input, context = {}) {
        console.log(`\n   🧠 Agent thinking about: "${input.slice(0, 50)}..."`);

        const toolsPrompt = this.tools.getToolDefinitions().length > 0
            ? `\n\n${this.tools.getToolsPrompt()}`
            : '';

        const memoryContext = this.memory.recall('lastResult')
            ? `\nPrevious result: ${JSON.stringify(this.memory.recall('lastResult')).slice(0, 200)}`
            : '';

        const augmentedPrompt = `${this.systemPrompt}${toolsPrompt}${memoryContext}`;

        const result = await generateChatResponse(this.client, {
            systemPrompt: augmentedPrompt,
            history: this.memory.getHistory(),
            userMessage: input,
            context,
        });

        // Update memory
        this.memory.addMessage('user', input);
        this.memory.addMessage('assistant', result.text);

        return {
            thought: result.text,
            tokens: result.usageMetadata?.totalTokenCount,
        };
    }

    // Execute a task with planning
    async execute(task, options = {}) {
        console.log(`\n   ⚡ Agent executing task: "${task.slice(0, 50)}..."`);
        const startTime = Date.now();

        try {
            // Step 1: Create a plan if needed
            let plan = null;
            if (options.usePlanner !== false) {
                plan = await this.planner.createPlan(task, options.context);
                console.log(`   📋 Plan created with ${plan.steps.length} steps`);
            }

            // Step 2: Execute the task
            let result;
            if (plan && plan.steps.length > 1) {
                result = await this.executePlan(plan);
            } else {
                result = await this.think(task, options.context);
            }

            // Log execution
            this.memory.logExecution({
                task,
                success: true,
                duration: Date.now() - startTime,
                result: result.thought || result,
            });

            return {
                success: true,
                result,
                plan,
                duration: Date.now() - startTime,
            };

        } catch (error) {
            this.memory.logExecution({
                task,
                success: false,
                duration: Date.now() - startTime,
                error: error.message,
            });

            return {
                success: false,
                error: error.message,
                duration: Date.now() - startTime,
            };
        }
    }

    // Execute a multi-step plan
    async executePlan(plan) {
        const completedSteps = [];
        const results = [];

        console.log(`   📋 Executing plan with ${plan.steps.length} steps`);

        for (const step of plan.steps) {
            console.log(`   ➡️  Step ${step.id}: ${step.action.slice(0, 40)}...`);

            let stepResult;

            // If step has a tool, try to execute it
            if (step.tool && this.tools.getTool(step.tool)) {
                stepResult = await this.tools.executeTool(step.tool, step.inputs);
            } else {
                // Otherwise, use AI to handle the step
                stepResult = await this.think(step.action, { previousResults: results });
            }

            results.push({
                stepId: step.id,
                action: step.action,
                result: stepResult,
            });

            completedSteps.push(step.id);
            this.memory.remember(`step_${step.id}_result`, stepResult);
        }

        return {
            planCompleted: true,
            steps: results,
            summary: `Completed ${completedSteps.length} steps`,
        };
    }

    // Delegate to another agent
    async delegate(otherAgent, task) {
        console.log(`   🔄 Delegating to agent: ${otherAgent.name}`);
        return await otherAgent.execute(task);
    }

    // Get agent status
    getStatus() {
        return {
            name: this.name,
            role: this.role,
            memory: this.memory.getExecutionSummary(),
            tools: this.tools.getToolDefinitions(),
        };
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// AGENT ORCHESTRATOR - Multi-Agent Coordination
// ═══════════════════════════════════════════════════════════════════════════

class AgentOrchestrator {
    constructor() {
        this.agents = new Map();
        this.defaultAgent = null;
    }

    // Create and register an agent
    createAgent(name, config = {}) {
        const agent = new Agent({ name, ...config });
        this.agents.set(name, agent);

        if (!this.defaultAgent) {
            this.defaultAgent = agent;
        }

        return agent;
    }

    // Get agent by name
    getAgent(name) {
        return this.agents.get(name);
    }

    // Route task to appropriate agent
    async routeTask(task, context = {}) {
        // For now, use default agent
        // In future: AI-based routing based on task content
        const agent = context.agentName
            ? this.agents.get(context.agentName)
            : this.defaultAgent;

        if (!agent) {
            throw new Error('No agent available to handle task');
        }

        return await agent.execute(task, context);
    }

    // Get all agent statuses
    getAllStatuses() {
        const statuses = {};
        for (const [name, agent] of this.agents) {
            statuses[name] = agent.getStatus();
        }
        return statuses;
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// PRE-BUILT TOOLS
// ═══════════════════════════════════════════════════════════════════════════

const builtInTools = {
    // Schema generation tool
    generateSchema: {
        description: 'Generate a JSON schema from natural language requirements',
        parameters: {
            requirement: 'string - The natural language requirement',
            componentType: 'string - Type of component (Form, Table, etc.)',
        },
        category: 'generation',
        execute: async (params) => {
            // This will be wired to the actual schema generator
            return { tool: 'generateSchema', params, status: 'executed' };
        },
    },

    // Code generation tool
    generateCode: {
        description: 'Generate code from a schema for a specific framework',
        parameters: {
            schema: 'object - The validated schema',
            framework: 'string - Target framework (next, angular, vue, rn)',
        },
        category: 'generation',
        execute: async (params) => {
            return { tool: 'generateCode', params, status: 'executed' };
        },
    },

    // Code fixing tool
    fixCode: {
        description: 'Fix errors in code using AI',
        parameters: {
            code: 'string - The code to fix',
            errors: 'array - List of errors',
            errorType: 'string - Type of errors (eslint, jest, typescript)',
        },
        category: 'iteration',
        execute: async (params) => {
            return { tool: 'fixCode', params, status: 'executed' };
        },
    },

    // Web search tool (placeholder)
    webSearch: {
        description: 'Search the web for information',
        parameters: {
            query: 'string - Search query',
        },
        category: 'research',
        execute: async (params) => {
            return {
                tool: 'webSearch',
                query: params.query,
                result: 'Web search not implemented yet',
            };
        },
    },
};

// ═══════════════════════════════════════════════════════════════════════════
// EXPORTS
// ═══════════════════════════════════════════════════════════════════════════

export {
    Agent,
    AgentOrchestrator,
    MemoryManager,
    ToolRegistry,
    Planner,
    builtInTools,
};

// Create and export a default orchestrator instance
export const orchestrator = new AgentOrchestrator();

// Lazy-initialized SPAN agent (created on first use)
let _spanAgent = null;

export function getSpanAgent() {
    if (!_spanAgent) {
        console.log('\n   🚀 Initializing SPAN Agent...');
        _spanAgent = orchestrator.createAgent('SPAN', {
            role: 'code generation and development assistance',
            systemPrompt: `You are SPAN, an advanced AI agent specialized in:
- Converting natural language to production-ready code
- Understanding UI requirements from descriptions or images
- Generating schemas, code, tests, and documentation
- Fixing code errors automatically

You can use tools to accomplish tasks. When a task requires code generation:
1. First analyze the requirement
2. Generate a schema
3. Generate code from the schema
4. Optionally fix any errors

Always explain your reasoning and be helpful.`,
        });

        // Register built-in tools with SPAN agent
        Object.entries(builtInTools).forEach(([name, config]) => {
            _spanAgent.registerTool(name, config);
        });
    }
    return _spanAgent;
}

// For backward compatibility, export spanAgent as a getter
export const spanAgent = {
    get instance() { return getSpanAgent(); },
    execute: (...args) => getSpanAgent().execute(...args),
    think: (...args) => getSpanAgent().think(...args),
    getStatus: () => getSpanAgent().getStatus(),
    get memory() { return getSpanAgent().memory; },
    get planner() { return getSpanAgent().planner; },
    get name() { return getSpanAgent().name; },
};
