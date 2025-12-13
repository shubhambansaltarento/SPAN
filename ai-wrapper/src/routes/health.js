/**
 * Health Check Route Handler
 */

// Logging helper
const log = {
    info: (msg) => console.log(`   ℹ️  ${msg}`),
};

export async function handleHealth(req, res) {
    log.info('Health check requested');

    const healthData = {
        success: true,
        status: 'healthy',
        service: 'SPAN AI Wrapper',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: {
            used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
            total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB',
        },
        endpoints: [
            'POST /api/chat',
            'POST /api/generate-schema',
            'POST /api/generate-code',
            'POST /api/iterate',
            'POST /api/figma',
        ],
    };

    return res.json(healthData);
}
