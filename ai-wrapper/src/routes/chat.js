/**
 * Chat Route Handler
 * Handles chat conversations with optional image attachments
 */

import { createGeminiClient, generateChatResponse, generateContentWithImage } from '../gemini-client.js';
import { CHAT_PROMPT } from '../prompts.js';

// Logging helper
const log = {
    divider: () => console.log('\n' + '═'.repeat(60)),
    section: (title) => console.log(`\n${'─'.repeat(20)} ${title} ${'─'.repeat(20)}`),
    info: (msg) => console.log(`   ℹ️  ${msg}`),
    success: (msg) => console.log(`   ✅ ${msg}`),
    error: (msg) => console.log(`   ❌ ${msg}`),
    data: (label, value) => console.log(`   📦 ${label}: ${typeof value === 'object' ? JSON.stringify(value).slice(0, 100) + '...' : value}`),
};

export async function handleChat(req, res) {
    const startTime = Date.now();

    log.divider();
    console.log('🗨️  CHAT API CALLED');
    log.divider();

    try {
        // ─────────────────── STEP 1: Extract Request Data ───────────────────
        log.section('Step 1: Extracting Request Data');

        // Handle both JSON and form-data requests
        let message, conversationHistory, context;

        if (req.is('multipart/form-data') || req.files) {
            // Form data (with potential image attachments)
            message = req.body.message;
            conversationHistory = req.body.conversationHistory
                ? JSON.parse(req.body.conversationHistory)
                : [];
            context = req.body.context ? JSON.parse(req.body.context) : {};
        } else {
            // Regular JSON body
            message = req.body.message;
            conversationHistory = req.body.conversationHistory || [];
            context = req.body.context || {};
        }

        // Check for image attachments
        const images = req.files || [];
        const hasImages = images.length > 0;

        if (!message && !hasImages) {
            log.error('No message or images provided in request body');
            return res.status(400).json({
                success: false,
                error: 'Missing message',
                message: 'Please provide a message or images in the request',
            });
        }

        log.info(`User message: "${message ? message.slice(0, 50) + (message.length > 50 ? '...' : '') : '(no text)'}"`);
        log.info(`Conversation history: ${conversationHistory.length} previous messages`);
        log.info(`Images attached: ${images.length}`);
        log.success('Request data extracted successfully');

        // ─────────────────── STEP 2: Initialize Client ───────────────────
        log.section('Step 2: Initializing Client');

        const client = createGeminiClient();
        log.success('Client initialized');

        // ─────────────────── STEP 3: Process Request ───────────────────
        let result;

        if (hasImages) {
            // Handle request with images
            log.section('Step 3: Processing Request with Images');

            const imageAnalysisPrompt = `${CHAT_PROMPT.system}

User Message: ${message || 'Please analyze this image.'}

Analyze the attached image(s) and respond helpfully. If the user has a specific question about the image, answer it. If not, describe what you see and offer relevant insights.`;

            // Process the first image
            const firstImage = images[0];
            const imageData = {
                mimeType: firstImage.mimetype,
                data: firstImage.buffer.toString('base64')
            };

            log.info(`Processing image: ${firstImage.originalname} (${firstImage.mimetype})`);
            log.info('Sending request...');

            result = await generateContentWithImage(client, {
                prompt: imageAnalysisPrompt,
                image: imageData
            });

            log.success('Received response!');
        } else {
            // ─────────────────── Handle Text-Only Request ───────────────────
            log.section('Step 3: Building System Prompt');

            const systemPrompt = CHAT_PROMPT.system;
            log.info('System prompt prepared');
            log.success('Prompt ready');

            // ─────────────────── Format Conversation History ───────────────────
            log.section('Step 4: Formatting Conversation History');

            const history = conversationHistory.map(msg => ({
                role: msg.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: msg.content }],
            }));
            log.info(`Formatted ${history.length} messages`);
            log.success('History formatted');

            // ─────────────────── Call API ───────────────────
            log.section('Step 5: Calling API');
            log.info('Sending request... (this may take a few seconds)');

            result = await generateChatResponse(client, {
                systemPrompt,
                history,
                userMessage: message,
                context,
            });

            log.success('Received response!');
        }

        log.info(`Response length: ${result.text.length} characters`);

        // ─────────────────── Return Response ───────────────────
        log.section('Final Step: Sending Response to Client');

        const response = {
            success: true,
            data: {
                message: result.text,
                role: 'assistant',
                timestamp: new Date().toISOString(),
                tokens: result.usageMetadata?.totalTokenCount,
                hadImages: hasImages,
                imageCount: images.length,
            },
        };

        const duration = Date.now() - startTime;
        log.success(`Chat completed in ${duration}ms`);
        log.divider();

        return res.json(response);

    } catch (error) {
        log.section('ERROR OCCURRED');
        log.error(`Error type: ${error.name}`);
        log.error(`Error message: ${error.message}`);

        const duration = Date.now() - startTime;
        log.error(`Failed after ${duration}ms`);
        log.divider();

        return res.status(500).json({
            success: false,
            error: 'Chat failed',
            message: error.message,
        });
    }
}

