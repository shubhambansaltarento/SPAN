/**
 * Project SPAN - AI Wrapper Service
 * Main Entry Point
 * 
 * This service acts as the ONLY interface to Gemini AI.
 * Frontend NEVER calls Gemini directly.
 * 
 * Enhanced with ADK (Agentic Development Kit) for:
 * - Autonomous agent capabilities
 * - Tool use and orchestration
 * - Memory and state management
 * - Multi-step task planning
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Import route handlers
import { handleChat } from './routes/chat.js';
import { handleGenerateSchema } from './routes/generate-schema.js';
import { handleGenerateCode } from './routes/generate-code.js';
import { handleIterate } from './routes/iterate.js';
import { handleFigma } from './routes/figma.js';
import { handleHealth } from './routes/health.js';

// Import ADK Agent routes
import {
    handleAgentExecute,
    handleAgentChat,
    handleAgentStatus,
    handleAgentReset,
    handleAgentPlan
} from './routes/agent.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Middleware
app.use(cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path}`);
    next();
});

// Health check endpoint
app.get('/health', handleHealth);

// ═══════════════════════════════════════════════════════════════════════════
// CORE API ROUTES (Direct AI Operations)
// ═══════════════════════════════════════════════════════════════════════════
app.post('/api/chat', upload.array('images', 5), handleChat);
app.post('/api/generate-schema', handleGenerateSchema);
app.post('/api/generate-code', handleGenerateCode);
app.post('/api/iterate', handleIterate);
app.post('/api/figma', upload.single('image'), handleFigma);

// ═══════════════════════════════════════════════════════════════════════════
// ADK AGENT ROUTES (Agentic Capabilities)
// ═══════════════════════════════════════════════════════════════════════════
app.post('/api/agent/execute', handleAgentExecute);   // Execute a task with planning
app.post('/api/agent/chat', handleAgentChat);         // Conversational agent
app.get('/api/agent/status', handleAgentStatus);      // Get agent status & memory
app.post('/api/agent/reset', handleAgentReset);       // Clear agent memory
app.post('/api/agent/plan', handleAgentPlan);         // Create execution plan

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);

    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            success: false,
            error: 'File upload error',
            message: err.message
        });
    }

    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Not found',
        message: `Route ${req.method} ${req.path} not found`
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════════════╗
║                                                                   ║
║   🚀 Project SPAN - AI Wrapper Service + ADK                      ║
║                                                                   ║
║   Server running on: http://localhost:${PORT}                       ║
║   Environment: ${(process.env.NODE_ENV || 'development').padEnd(15)}                       ║
║                                                                   ║
║   ─────────────── Core Endpoints ───────────────                  ║
║   • POST /api/chat             - AI Chat                          ║
║   • POST /api/generate-schema  - NL → Schema                      ║
║   • POST /api/generate-code    - Schema → Code                    ║
║   • POST /api/iterate          - Fix ESLint/Jest errors           ║
║   • POST /api/figma            - Figma → Schema                   ║
║   • GET  /health               - Health check                     ║
║                                                                   ║
║   ─────────────── Agent Endpoints (ADK) ───────────────           ║
║   • POST /api/agent/execute    - Execute task with planning       ║
║   • POST /api/agent/chat       - Conversational agent             ║
║   • GET  /api/agent/status     - Agent status & memory            ║
║   • POST /api/agent/reset      - Clear agent memory               ║
║   • POST /api/agent/plan       - Create execution plan            ║
║                                                                   ║
╚═══════════════════════════════════════════════════════════════════╝
  `);
});

export default app;
