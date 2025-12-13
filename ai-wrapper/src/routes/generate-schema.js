/**
 * Generate Schema Route Handler
 * Converts natural language requirements to structured JSON schema
 */

import { createGeminiClient, generateContent } from '../gemini-client.js';
import { SCHEMA_GENERATION_PROMPT } from '../prompts.js';
import { validateSchema, normalizeSchema, SCHEMA_FORMAT } from '../schema.js';

// Logging helper
const log = {
    divider: () => console.log('\n' + '═'.repeat(60)),
    section: (title) => console.log(`\n${'─'.repeat(20)} ${title} ${'─'.repeat(20)}`),
    info: (msg) => console.log(`   ℹ️  ${msg}`),
    success: (msg) => console.log(`   ✅ ${msg}`),
    error: (msg) => console.log(`   ❌ ${msg}`),
    warn: (msg) => console.log(`   ⚠️  ${msg}`),
    data: (label, value) => console.log(`   📦 ${label}: ${typeof value === 'object' ? JSON.stringify(value).slice(0, 100) + '...' : value}`),
};

export async function handleGenerateSchema(req, res) {
    const startTime = Date.now();

    log.divider();
    console.log('📋 GENERATE SCHEMA API CALLED');
    log.divider();

    try {
        // ─────────────────── STEP 1: Extract Request Data ───────────────────
        log.section('Step 1: Extracting Request Data');

        const { requirement, componentType = 'Form' } = req.body;

        if (!requirement) {
            log.error('No requirement provided');
            return res.status(400).json({
                success: false,
                error: 'Missing requirement',
                message: 'Please provide a natural language requirement',
            });
        }

        log.info(`Requirement: "${requirement.slice(0, 80)}${requirement.length > 80 ? '...' : ''}"`);
        log.info(`Component type: ${componentType}`);
        log.success('Request validated');

        // ─────────────────── STEP 2: Initialize Gemini Client ───────────────────
        log.section('Step 2: Initializing Gemini AI Client');

        const client = createGeminiClient();
        log.success('Gemini client ready');

        // ─────────────────── STEP 3: Build Schema Prompt ───────────────────
        log.section('Step 3: Building AI Prompt');

        const prompt = SCHEMA_GENERATION_PROMPT.build({
            requirement,
            componentType,
            schemaFormat: JSON.stringify(SCHEMA_FORMAT, null, 2)
        });
        log.info('Prompt includes strict JSON format rules');
        log.info('Anti-hallucination policies applied');
        log.success('Prompt constructed');

        // ─────────────────── STEP 4: Call Gemini API ───────────────────
        log.section('Step 4: Calling Gemini AI');
        log.info('Asking AI to convert natural language → JSON schema...');

        const result = await generateContent(client, {
            prompt,
            responseType: 'json',
        });

        log.success('AI response received');
        log.info(`Response length: ${result.text.length} characters`);

        // ─────────────────── STEP 5: Parse JSON Response ───────────────────
        log.section('Step 5: Parsing AI Response');

        let schema;
        try {
            // Extract JSON from potential markdown code blocks
            let jsonText = result.text;
            const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) {
                jsonText = jsonMatch[1];
                log.info('Extracted JSON from markdown code block');
            }

            schema = JSON.parse(jsonText.trim());
            log.success('JSON parsed successfully');
            log.data('Component name', schema.name);
            log.data('Fields count', schema.fields?.length || 0);
        } catch (parseError) {
            log.error('Failed to parse AI response as JSON');
            log.error(`Parse error: ${parseError.message}`);
            return res.status(422).json({
                success: false,
                error: 'Invalid JSON response',
                message: 'AI did not return valid JSON',
                rawResponse: result.text.slice(0, 500),
            });
        }

        // ─────────────────── STEP 6: Validate Schema ───────────────────
        log.section('Step 6: Validating Schema with AJV');

        const validation = validateSchema(schema);

        if (!validation.valid) {
            log.warn('Schema validation failed - attempting auto-fix');
            log.info(`Errors: ${JSON.stringify(validation.errors)}`);
        } else {
            log.success('Schema passed validation');
        }

        // ─────────────────── STEP 7: Normalize Schema ───────────────────
        log.section('Step 7: Normalizing Schema');

        const normalizedSchema = normalizeSchema(schema);
        log.info('Added default values for missing fields');
        log.info('Ensured consistent field structure');
        log.success('Schema normalized');

        // ─────────────────── STEP 8: Return Response ───────────────────
        log.section('Step 8: Sending Response to Client');

        const response = {
            success: true,
            data: {
                schema: normalizedSchema,
                requirement,
                componentType,
                timestamp: new Date().toISOString(),
            },
        };

        const duration = Date.now() - startTime;
        log.success(`Schema generated in ${duration}ms`);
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
            error: 'Schema generation failed',
            message: error.message,
        });
    }
}
