/**
 * Figma Route Handler
 * Converts Figma screenshots to component schemas using AI vision
 */

import { createGeminiClient, generateContentWithImage } from '../gemini-client.js';
import { FIGMA_TO_SCHEMA_PROMPT } from '../prompts.js';
import { validateSchema, normalizeSchema, SCHEMA_FORMAT } from '../schema.js';
import sharp from 'sharp';

// Logging helper
const log = {
    divider: () => console.log('\n' + '═'.repeat(60)),
    section: (title) => console.log(`\n${'─'.repeat(20)} ${title} ${'─'.repeat(20)}`),
    info: (msg) => console.log(`   ℹ️  ${msg}`),
    success: (msg) => console.log(`   ✅ ${msg}`),
    error: (msg) => console.log(`   ❌ ${msg}`),
    warn: (msg) => console.log(`   ⚠️  ${msg}`),
    image: (name, size) => console.log(`   🖼️  Image: ${name} (${(size / 1024).toFixed(1)} KB)`),
};

export async function handleFigma(req, res) {
    const startTime = Date.now();

    log.divider();
    console.log('🎨 FIGMA TO SCHEMA API CALLED');
    log.divider();

    try {
        // ─────────────────── STEP 1: Validate Upload ───────────────────
        log.section('Step 1: Validating Image Upload');

        if (!req.file) {
            log.error('No image file uploaded');
            return res.status(400).json({
                success: false,
                error: 'Missing image',
                message: 'Please upload a Figma screenshot',
            });
        }

        const { originalname, mimetype, size, buffer } = req.file;
        const componentType = req.body.componentType || 'Form';

        log.image(originalname, size);
        log.info(`MIME type: ${mimetype}`);
        log.info(`Component type: ${componentType}`);

        // Validate file type
        const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
        if (!allowedTypes.includes(mimetype)) {
            log.error(`Invalid file type: ${mimetype}`);
            return res.status(400).json({
                success: false,
                error: 'Invalid file type',
                message: 'Only PNG, JPEG, and WebP images are allowed',
            });
        }

        log.success('Image validated');

        // ─────────────────── STEP 2: Optimize Image ───────────────────
        log.section('Step 2: Optimizing Image');

        const optimizedBuffer = await sharp(buffer)
            .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
            .jpeg({ quality: 85 })
            .toBuffer();

        log.info(`Original size: ${(size / 1024).toFixed(1)} KB`);
        log.info(`Optimized size: ${(optimizedBuffer.length / 1024).toFixed(1)} KB`);
        log.success('Image optimized');

        // ─────────────────── STEP 3: Initialize Gemini Client ───────────────────
        log.section('Step 3: Initializing Gemini AI Client');

        const client = createGeminiClient();
        log.success('Gemini client ready');

        // ─────────────────── STEP 4: Build Prompt ───────────────────
        log.section('Step 4: Building AI Prompt');

        const prompt = FIGMA_TO_SCHEMA_PROMPT.build({
            componentType,
            schemaFormat: JSON.stringify(SCHEMA_FORMAT, null, 2)
        });
        log.success('Prompt constructed');

        // ─────────────────── STEP 5: Call Gemini Vision API ───────────────────
        log.section('Step 5: Calling Gemini Vision API');
        log.info('Sending image to AI for analysis...');

        const result = await generateContentWithImage(client, {
            prompt,
            image: {
                mimeType: 'image/jpeg',
                data: optimizedBuffer.toString('base64')
            }
        });

        log.success('AI analysis complete');

        // ─────────────────── STEP 6: Parse AI Response ───────────────────
        log.section('Step 6: Parsing AI Response');

        let schema;
        try {
            let jsonText = result.text;
            const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) {
                jsonText = jsonMatch[1];
                log.info('Extracted JSON from markdown block');
            }

            schema = JSON.parse(jsonText.trim());
            log.success('JSON parsed successfully');
            log.info(`Detected component: ${schema.name}`);
            log.info(`Detected fields: ${schema.fields?.length || 0}`);
        } catch (parseError) {
            log.error('Failed to parse AI response');
            return res.status(422).json({
                success: false,
                error: 'Invalid AI response',
                message: 'Could not parse component structure from image',
                rawResponse: result.text.slice(0, 500),
            });
        }

        // ─────────────────── STEP 7: Validate Schema ───────────────────
        log.section('Step 7: Validating Generated Schema');

        const validation = validateSchema(schema);

        if (!validation.valid) {
            log.warn('Schema has validation issues');
            log.info('Attempting to normalize...');
        } else {
            log.success('Schema passed validation');
        }

        // ─────────────────── STEP 8: Normalize Schema ───────────────────
        log.section('Step 8: Normalizing Schema');

        const normalizedSchema = normalizeSchema(schema);
        log.success('Schema normalized');

        // ─────────────────── STEP 9: Return Response ───────────────────
        log.section('Step 9: Sending Response to Client');

        const response = {
            success: true,
            data: {
                schema: normalizedSchema,
                sourceImage: originalname,
                componentType,
                timestamp: new Date().toISOString(),
            },
        };

        const duration = Date.now() - startTime;
        log.success(`Figma analysis completed in ${duration}ms`);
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
            error: 'Figma analysis failed',
            message: error.message,
        });
    }
}
