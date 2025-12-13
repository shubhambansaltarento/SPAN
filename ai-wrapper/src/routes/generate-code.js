/**
 * Generate Code Route Handler
 * Converts validated schema to framework-specific code
 */

import { generateCodeFromSchema } from '../code-generator.js';
import { validateSchema } from '../schema.js';

// Logging helper
const log = {
    divider: () => console.log('\n' + '═'.repeat(60)),
    section: (title) => console.log(`\n${'─'.repeat(20)} ${title} ${'─'.repeat(20)}`),
    info: (msg) => console.log(`   ℹ️  ${msg}`),
    success: (msg) => console.log(`   ✅ ${msg}`),
    error: (msg) => console.log(`   ❌ ${msg}`),
    warn: (msg) => console.log(`   ⚠️  ${msg}`),
    file: (name, size) => console.log(`   📄 Generated: ${name} (${size} bytes)`),
};

export async function handleGenerateCode(req, res) {
    const startTime = Date.now();

    log.divider();
    console.log('💻 GENERATE CODE API CALLED');
    log.divider();

    try {
        // ─────────────────── STEP 1: Extract Request Data ───────────────────
        log.section('Step 1: Extracting Request Data');

        const { schema, framework = 'next', options = {} } = req.body;

        if (!schema) {
            log.error('No schema provided');
            return res.status(400).json({
                success: false,
                error: 'Missing schema',
                message: 'Please provide a validated schema',
            });
        }

        log.info(`Framework: ${framework.toUpperCase()}`);
        log.info(`Component: ${schema.name || 'Unknown'}`);
        log.info(`Fields: ${schema.fields?.length || 0}`);
        log.info(`Options: generateTests=${options.generateTests !== false}, generateZod=${options.generateZod !== false}`);
        log.success('Request validated');

        // ─────────────────── STEP 2: Validate Schema ───────────────────
        log.section('Step 2: Validating Schema');

        const validation = validateSchema(schema);

        if (!validation.valid) {
            log.warn('Schema has validation warnings');
            log.info('Proceeding with best-effort code generation');
        } else {
            log.success('Schema is valid');
        }

        // ─────────────────── STEP 3: Generate Code ───────────────────
        log.section('Step 3: Generating Code with EJS Templates');
        log.info(`Loading templates for ${framework}...`);

        const result = await generateCodeFromSchema({
            schema,
            framework,
            options: {
                generateTests: options.generateTests !== false,
                generateZod: options.generateZod !== false,
                typescript: options.typescript !== false,
            }
        });

        const generatedFiles = result.files;
        log.success(`Generated ${generatedFiles.length} files`);

        // ─────────────────── STEP 4: List Generated Files ───────────────────
        log.section('Step 4: Generated Files');

        generatedFiles.forEach(file => {
            log.file(file.filename, file.content.length);
        });

        // ─────────────────── STEP 5: Return Response ───────────────────
        log.section('Step 5: Sending Response to Client');

        const response = {
            success: true,
            data: {
                files: generatedFiles,
                framework,
                schema,
                timestamp: new Date().toISOString(),
            },
        };

        const duration = Date.now() - startTime;
        log.success(`Code generated in ${duration}ms`);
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
            error: 'Code generation failed',
            message: error.message,
        });
    }
}
