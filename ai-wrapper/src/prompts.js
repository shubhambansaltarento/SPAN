/**
 * Prompt Engineering Templates
 * All prompts for SPAN AI interactions
 * 
 * Anti-hallucination policies:
 * - Explicit schema format requirements
 * - Strict output constraints
 * - No freestyle responses allowed
 */

/**
 * Chat System Prompt
 */
export const CHAT_PROMPT = {
    system: `You are SPAN AI, an intelligent coding assistant specialized in:
- Understanding natural language requirements
- Generating clean, maintainable code
- Following best practices for React, Next.js, Angular, Vue, and React Native
- Providing helpful explanations

RULES:
1. Be concise and helpful
2. When providing code, always use proper formatting
3. Explain your reasoning briefly
4. If you're unsure, say so rather than guessing
5. Focus on practical, working solutions

You are part of the Project SPAN system, which converts natural language to production-ready code.`
};

/**
 * Schema Generation Prompt
 * Converts natural language to structured schema
 */
export const SCHEMA_GENERATION_PROMPT = {
    build: ({ requirement, componentType, schemaFormat }) => `
You are a schema generator. Convert the following natural language requirement into a structured JSON schema.

REQUIREMENT:
${requirement}

COMPONENT TYPE: ${componentType}

OUTPUT FORMAT (MUST FOLLOW EXACTLY):
${schemaFormat}

FIELD TYPES ALLOWED:
- text: Single line text input
- number: Numeric input
- email: Email input with validation
- dropdown: Select dropdown (include "options" array)
- textarea: Multi-line text
- date: Date picker
- checkbox: Boolean checkbox
- radio: Radio button group (include "options" array)
- file: File upload
- password: Password input

RULES:
1. Output ONLY valid JSON, no other text
2. Use camelCase for field names
3. Include appropriate validations based on field type
4. Set required: true for fields that should be mandatory
5. Use _assumption field to note any assumptions made
6. Do NOT add fields not mentioned in the requirement
7. Do NOT hallucinate extra features

OUTPUT ONLY THE JSON SCHEMA, wrapped in \`\`\`json code blocks.
`,
};

/**
 * Code Generation Prompt (used as fallback when templates are insufficient)
 */
export const CODE_GENERATION_PROMPT = {
    build: ({ schema, framework, options }) => `
Generate ${framework} code for the following schema.

SCHEMA:
${JSON.stringify(schema, null, 2)}

FRAMEWORK: ${framework}
OPTIONS: ${JSON.stringify(options)}

REQUIREMENTS:
1. Generate clean, production-ready code
2. Include proper TypeScript types
3. Include form validation (use Zod for Next.js/React)
4. Include error handling
5. Follow ${framework} best practices
6. Generate component code only, no boilerplate

OUTPUT FORMAT:
Provide multiple files separated by file markers:
// FILE: filename.tsx
(code here)

// FILE: filename.test.tsx
(test code here)
`,
};

/**
 * Iteration Prompt for fixing errors
 */
export const ITERATION_PROMPT = {
    build: ({ code, errors, errorType, context }) => `
You are a code fixer. Fix the following ${errorType} errors in the code.

ORIGINAL CODE:
\`\`\`
${code}
\`\`\`

ERRORS TO FIX:
${errors.map((e, i) => `${i + 1}. ${typeof e === 'string' ? e : JSON.stringify(e)}`).join('\n')}

${context.additionalInfo ? `ADDITIONAL CONTEXT:\n${context.additionalInfo}` : ''}

RULES:
1. Fix ONLY the reported errors
2. Do NOT change code that is working correctly
3. Maintain the original code structure
4. Keep all existing functionality
5. Output the complete fixed code

OUTPUT: Complete fixed code wrapped in appropriate code blocks.
`,
};

/**
 * Figma to Schema Prompt
 * Analyzes Figma screenshots and generates schema
 */
export const FIGMA_TO_SCHEMA_PROMPT = {
    build: ({ componentType, schemaFormat }) => `
Analyze this UI screenshot and generate a structured JSON schema for it.

COMPONENT TYPE TO GENERATE: ${componentType}

OUTPUT FORMAT (MUST FOLLOW EXACTLY):
${schemaFormat}

ANALYSIS INSTRUCTIONS:
1. Identify all form fields, buttons, and interactive elements
2. Determine field types based on visual appearance
3. Infer field names from labels or placeholder text
4. Note any validation indicators (required markers, etc.)
5. Identify action buttons (submit, cancel, etc.)

RULES:
1. Output ONLY valid JSON
2. Use camelCase for field names
3. Be conservative - only include elements clearly visible
4. Use _assumption field to note any assumptions made
5. Do NOT hallucinate elements not visible in the image

OUTPUT ONLY THE JSON SCHEMA, wrapped in \`\`\`json code blocks.
`,
};

/**
 * Zod Schema Generation Prompt
 */
export const ZOD_GENERATION_PROMPT = {
    build: ({ schema }) => `
Generate a Zod validation schema for the following component schema.

SCHEMA:
${JSON.stringify(schema, null, 2)}

REQUIREMENTS:
1. Create proper Zod schema with all validations
2. Include error messages for each validation
3. Use z.object() for the main schema
4. Export the schema and inferred type

OUTPUT: TypeScript code with Zod schema wrapped in code blocks.
`,
};

/**
 * Jest Test Generation Prompt
 */
export const JEST_GENERATION_PROMPT = {
    build: ({ schema, componentCode, framework }) => `
Generate Jest tests for the following ${framework} component.

SCHEMA:
${JSON.stringify(schema, null, 2)}

COMPONENT CODE:
${componentCode}

REQUIREMENTS:
1. Test all form fields render correctly
2. Test form submission
3. Test validation errors
4. Test user interactions
5. Use React Testing Library for React/Next.js
6. Include at least 5 meaningful test cases

OUTPUT: Complete test file wrapped in code blocks.
`,
};
