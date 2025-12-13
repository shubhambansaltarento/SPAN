/**
 * Agent Route Handler
 * Exposes the ADK Agent capabilities via REST API
 */

import { spanAgent, orchestrator } from '../adk/index.js';

// Logging helper
const log = {
    divider: () => console.log('\n' + '═'.repeat(60)),
    section: (title) => console.log(`\n${'─'.repeat(20)} ${title} ${'─'.repeat(20)}`),
    info: (msg) => console.log(`   ℹ️  ${msg}`),
    success: (msg) => console.log(`   ✅ ${msg}`),
    error: (msg) => console.log(`   ❌ ${msg}`),
    agent: (msg) => console.log(`   🤖 ${msg}`),
};

/**
 * Execute a task using the SPAN Agent
 */
export async function handleAgentExecute(req, res) {
    const startTime = Date.now();

    log.divider();
    console.log('🤖 AGENT EXECUTE API CALLED');
    log.divider();

    try {
        // ─────────────────── STEP 1: Extract Request ───────────────────
        log.section('Step 1: Extracting Request');

        const { task, context = {}, options = {} } = req.body;

        if (!task) {
            log.error('No task provided');
            return res.status(400).json({
                success: false,
                error: 'Missing task',
                message: 'Please provide a task for the agent to execute',
            });
        }

        log.info(`Task: "${task.slice(0, 80)}..."`);
        log.info(`Use Planner: ${options.usePlanner !== false}`);
        log.success('Request validated');

        // ─────────────────── STEP 2: Execute with Agent ───────────────────
        log.section('Step 2: Agent Execution');
        log.agent(`Agent "${spanAgent.name}" taking over...`);

        const result = await spanAgent.execute(task, {
            context,
            usePlanner: options.usePlanner,
        });

        if (result.success) {
            log.success('Agent completed task successfully');
        } else {
            log.error(`Agent failed: ${result.error}`);
        }

        // ─────────────────── STEP 3: Return Response ───────────────────
        log.section('Step 3: Sending Response');

        const duration = Date.now() - startTime;
        log.success(`Agent execution completed in ${duration}ms`);
        log.divider();

        return res.json({
            success: result.success,
            data: {
                result: result.result,
                plan: result.plan,
                duration: result.duration,
                agent: spanAgent.name,
                timestamp: new Date().toISOString(),
            },
            error: result.error,
        });

    } catch (error) {
        log.section('ERROR OCCURRED');
        log.error(`Error: ${error.message}`);
        log.divider();

        return res.status(500).json({
            success: false,
            error: 'Agent execution failed',
            message: error.message,
        });
    }
}

/**
 * Have a conversation with the agent
 */
export async function handleAgentChat(req, res) {
    const startTime = Date.now();

    log.divider();
    console.log('🗨️  AGENT CHAT API CALLED');
    log.divider();

    try {
        const { message, context = {} } = req.body;

        if (!message) {
            return res.status(400).json({
                success: false,
                error: 'Missing message',
            });
        }

        log.info(`User: "${message.slice(0, 50)}..."`);

        // Use agent's think capability
        const result = await spanAgent.think(message, context);

        log.success(`Agent responded in ${Date.now() - startTime}ms`);
        log.divider();

        return res.json({
            success: true,
            data: {
                message: result.thought,
                role: 'assistant',
                agent: spanAgent.name,
                tokens: result.tokens,
                timestamp: new Date().toISOString(),
            },
        });

    } catch (error) {
        log.error(`Error: ${error.message}`);
        return res.status(500).json({
            success: false,
            error: 'Agent chat failed',
            message: error.message,
        });
    }
}

/**
 * Get agent status and memory
 */
export async function handleAgentStatus(req, res) {
    log.info('Agent status requested');

    return res.json({
        success: true,
        data: {
            agent: spanAgent.getStatus(),
            orchestrator: orchestrator.getAllStatuses(),
            timestamp: new Date().toISOString(),
        },
    });
}

/**
 * Clear agent memory
 */
export async function handleAgentReset(req, res) {
    log.info('Agent memory reset requested');

    spanAgent.memory.clearSession();

    return res.json({
        success: true,
        message: 'Agent memory cleared',
        timestamp: new Date().toISOString(),
    });
}

/**
 * Create a plan for a goal
 */
export async function handleAgentPlan(req, res) {
    const startTime = Date.now();

    log.divider();
    console.log('📋 AGENT PLAN API CALLED');
    log.divider();

    try {
        const { goal, context = {} } = req.body;

        if (!goal) {
            return res.status(400).json({
                success: false,
                error: 'Missing goal',
            });
        }

        log.info(`Goal: "${goal.slice(0, 80)}..."`);

        const plan = await spanAgent.planner.createPlan(goal, context);

        log.success(`Plan created with ${plan.steps?.length || 0} steps`);
        log.divider();

        return res.json({
            success: true,
            data: {
                plan,
                duration: Date.now() - startTime,
                timestamp: new Date().toISOString(),
            },
        });

    } catch (error) {
        log.error(`Error: ${error.message}`);
        return res.status(500).json({
            success: false,
            error: 'Planning failed',
            message: error.message,
        });
    }
}
