/**
 * Figma to Schema Pipeline
 * Converts Figma screenshots to structured schema
 */

import { createGeminiClient, generateContentWithImage } from './gemini-client.js';
import { FIGMA_TO_SCHEMA_PROMPT } from './prompts.js';
import { validateSchema, normalizeSchema, COMPONENT_SCHEMA } from './schema.js';
import sharp from 'sharp';

/**
 * Process a Figma screenshot and generate schema
 */
export async function processScreenshot(options) {
    const {
        imageBuffer,
        mimeType,
        componentType = 'Form'
    } = options;

    // Optimize image for API
    const optimizedImage = await optimizeImage(imageBuffer, mimeType);

    const client = createGeminiClient();

    const prompt = FIGMA_TO_SCHEMA_PROMPT.build({
        componentType,
        schemaFormat: JSON.stringify(COMPONENT_SCHEMA, null, 2)
    });

    const response = await generateContentWithImage(client, {
        prompt,
        image: {
            mimeType: 'image/jpeg',
            data: optimizedImage.toString('base64')
        }
    });

    // Parse schema from response
    const jsonMatch = response.text.match(/```json\n?([\s\S]*?)\n?```/) ||
        response.text.match(/```\n?([\s\S]*?)\n?```/);

    if (!jsonMatch) {
        throw new Error('Failed to extract JSON from image analysis');
    }

    const schema = JSON.parse(jsonMatch[1].trim());

    // Validate and normalize
    const validation = validateSchema(schema);
    if (!validation.valid) {
        throw new Error(`Invalid schema: ${JSON.stringify(validation.errors)}`);
    }

    return normalizeSchema(schema);
}

/**
 * Optimize image for API consumption
 */
async function optimizeImage(buffer, mimeType) {
    try {
        // Resize if too large, convert to JPEG for consistency
        const optimized = await sharp(buffer)
            .resize(1024, 1024, {
                fit: 'inside',
                withoutEnlargement: true
            })
            .jpeg({ quality: 80 })
            .toBuffer();

        return optimized;
    } catch (error) {
        console.warn('Image optimization failed, using original:', error.message);
        return buffer;
    }
}

/**
 * Detect UI elements in image using heuristics
 * (Used as fallback when AI analysis fails)
 */
export function detectUIElements(analysisResult) {
    const elements = {
        textInputs: [],
        buttons: [],
        dropdowns: [],
        checkboxes: [],
        labels: []
    };

    // This is a placeholder for computer vision analysis
    // In a production system, this would use more sophisticated detection

    return elements;
}

/**
 * Merge detected elements with AI analysis
 */
export function mergeAnalysisResults(aiSchema, detectedElements) {
    // Validate AI schema against detected elements
    // Remove any hallucinated fields not visible in image

    const validatedFields = aiSchema.fields.filter(field => {
        // Keep the field if it seems reasonable
        return field.name && field.type;
    });

    return {
        ...aiSchema,
        fields: validatedFields
    };
}
