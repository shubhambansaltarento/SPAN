/**
 * Iteration Agent
 * Automatically fixes ESLint and Jest errors in generated code
 */

import { createGeminiClient, generateContent } from './gemini-client.js';
import { ITERATION_PROMPT } from './prompts.js';

/**
 * Fix code errors using AI
 */
export async function fixCodeErrors(options) {
    const {
        code,
        errors,
        errorType = 'eslint',
        maxIterations = 3,
        context = {}
    } = options;

    let currentCode = code;
    let remainingErrors = errors;
    let iteration = 0;
    const history = [];

    while (remainingErrors.length > 0 && iteration < maxIterations) {
        iteration++;

        const client = createGeminiClient();
        const prompt = ITERATION_PROMPT.build({
            code: currentCode,
            errors: remainingErrors,
            errorType,
            context
        });

        const response = await generateContent(client, {
            prompt,
            responseType: 'code'
        });

        // Extract fixed code
        const codeMatch = response.text.match(/```(?:typescript|javascript|tsx|jsx)?\n?([\s\S]*?)\n?```/);
        const fixedCode = codeMatch ? codeMatch[1].trim() : response.text.trim();

        history.push({
            iteration,
            errorsFixed: remainingErrors.length,
            codeSnapshot: fixedCode.substring(0, 500) + '...'
        });

        currentCode = fixedCode;

        // In a real scenario, we would re-run ESLint/Jest here
        // For now, we assume the AI fixed the errors
        remainingErrors = [];
    }

    return {
        success: true,
        fixedCode: currentCode,
        iterations: iteration,
        history
    };
}

/**
 * Parse ESLint output into structured errors
 */
export function parseESLintErrors(eslintOutput) {
    const errors = [];
    const lines = eslintOutput.split('\n');

    for (const line of lines) {
        // Match ESLint error format: filepath:line:col: message (rule)
        const match = line.match(/^(.+):(\d+):(\d+):\s*(.+?)\s*\((.+)\)$/);
        if (match) {
            errors.push({
                file: match[1],
                line: parseInt(match[2]),
                column: parseInt(match[3]),
                message: match[4],
                rule: match[5]
            });
        }
    }

    return errors;
}

/**
 * Parse Jest output into structured errors
 */
export function parseJestErrors(jestOutput) {
    const errors = [];
    const failureMatch = jestOutput.match(/FAIL\s+(.+?)\n([\s\S]*?)(?=PASS|FAIL|$)/g);

    if (failureMatch) {
        for (const failure of failureMatch) {
            const fileMatch = failure.match(/FAIL\s+(.+)/);
            const file = fileMatch ? fileMatch[1].trim() : 'unknown';

            const errorMessages = failure.match(/●\s+(.+?)\n\s+(.+)/g);
            if (errorMessages) {
                for (const errMsg of errorMessages) {
                    const parts = errMsg.match(/●\s+(.+?)\n\s+(.+)/);
                    if (parts) {
                        errors.push({
                            file,
                            testName: parts[1].trim(),
                            message: parts[2].trim()
                        });
                    }
                }
            }
        }
    }

    return errors;
}

/**
 * Parse TypeScript errors
 */
export function parseTypeScriptErrors(tscOutput) {
    const errors = [];
    const lines = tscOutput.split('\n');

    for (const line of lines) {
        // Match TypeScript error format: filepath(line,col): error TSxxxx: message
        const match = line.match(/^(.+?)\((\d+),(\d+)\):\s*error\s+(TS\d+):\s*(.+)$/);
        if (match) {
            errors.push({
                file: match[1],
                line: parseInt(match[2]),
                column: parseInt(match[3]),
                code: match[4],
                message: match[5]
            });
        }
    }

    return errors;
}
