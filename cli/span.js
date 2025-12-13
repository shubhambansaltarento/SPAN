#!/usr/bin/env node

/**
 * SPAN CLI Tool
 * 
 * Commands:
 *   span generate "requirement"  - Generate code from natural language
 *   span figma path/to/image     - Generate schema from Figma screenshot
 *   span fix path/to/file        - Fix ESLint/Jest errors in file
 */

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs';
import path from 'path';
import fetch from 'node-fetch';
import FormData from 'form-data';

const program = new Command();
const API_URL = process.env.SPAN_API_URL || 'http://localhost:4000';

// ASCII Art Logo
const logo = `
${chalk.cyan('╔═══════════════════════════════════════╗')}
${chalk.cyan('║')}   ${chalk.bold.magenta('🚀 SPAN CLI')} - AI Code Generator   ${chalk.cyan('║')}
${chalk.cyan('╚═══════════════════════════════════════╝')}
`;

program
    .name('span')
    .description('SPAN CLI - AI-powered code generation tool')
    .version('1.0.0');

// Generate command
program
    .command('generate <requirement>')
    .alias('g')
    .description('Generate code from natural language requirement')
    .option('-f, --framework <framework>', 'Target framework (next, angular, vue, rn)', 'next')
    .option('-o, --output <dir>', 'Output directory', './generated')
    .option('--no-tests', 'Skip generating tests')
    .option('--no-zod', 'Skip generating Zod schemas')
    .action(async (requirement, options) => {
        console.log(logo);
        console.log(chalk.gray(`Requirement: ${requirement}\n`));

        const spinner = ora('Generating schema...').start();

        try {
            // Step 1: Generate schema
            const schemaResponse = await fetch(`${API_URL}/api/generate-schema`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    requirement,
                    componentType: 'Form',
                }),
            });

            const schemaData = await schemaResponse.json();

            if (!schemaData.success) {
                spinner.fail('Failed to generate schema');
                console.error(chalk.red(schemaData.message || 'Unknown error'));
                process.exit(1);
            }

            spinner.succeed('Schema generated');
            console.log(chalk.gray(JSON.stringify(schemaData.data.schema, null, 2)));

            // Step 2: Generate code
            spinner.start('Generating code...');

            const codeResponse = await fetch(`${API_URL}/api/generate-code`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    schema: schemaData.data.schema,
                    framework: options.framework,
                    options: {
                        generateTests: options.tests !== false,
                        generateZod: options.zod !== false,
                        typescript: true,
                    },
                }),
            });

            const codeData = await codeResponse.json();

            if (!codeData.success) {
                spinner.fail('Failed to generate code');
                console.error(chalk.red(codeData.message || 'Unknown error'));
                process.exit(1);
            }

            spinner.succeed('Code generated');

            // Step 3: Write files
            const outputDir = path.resolve(options.output);
            if (!fs.existsSync(outputDir)) {
                fs.mkdirSync(outputDir, { recursive: true });
            }

            for (const file of codeData.data.files) {
                const filePath = path.join(outputDir, file.filename);
                fs.writeFileSync(filePath, file.content);
                console.log(chalk.green(`  ✓ ${file.filename}`));
            }

            console.log(chalk.bold.green(`\n✨ Generated ${codeData.data.files.length} files in ${outputDir}`));

        } catch (error) {
            spinner.fail('Error');
            console.error(chalk.red(error.message));
            process.exit(1);
        }
    });

// Figma command
program
    .command('figma <imagePath>')
    .alias('f')
    .description('Generate schema from Figma screenshot')
    .option('-o, --output <file>', 'Output schema file', './schema.json')
    .option('-t, --type <type>', 'Component type', 'Form')
    .action(async (imagePath, options) => {
        console.log(logo);

        const absolutePath = path.resolve(imagePath);

        if (!fs.existsSync(absolutePath)) {
            console.error(chalk.red(`File not found: ${absolutePath}`));
            process.exit(1);
        }

        const spinner = ora('Analyzing image...').start();

        try {
            const form = new FormData();
            form.append('image', fs.createReadStream(absolutePath));
            form.append('componentType', options.type);

            const response = await fetch(`${API_URL}/api/figma`, {
                method: 'POST',
                body: form,
            });

            const data = await response.json();

            if (!data.success) {
                spinner.fail('Failed to analyze image');
                console.error(chalk.red(data.message || 'Unknown error'));
                process.exit(1);
            }

            spinner.succeed('Image analyzed');

            // Write schema to file
            const outputPath = path.resolve(options.output);
            fs.writeFileSync(outputPath, JSON.stringify(data.data.schema, null, 2));

            console.log(chalk.green(`\n✓ Schema saved to ${outputPath}`));
            console.log(chalk.gray(JSON.stringify(data.data.schema, null, 2)));

        } catch (error) {
            spinner.fail('Error');
            console.error(chalk.red(error.message));
            process.exit(1);
        }
    });

// Fix command
program
    .command('fix <filePath>')
    .alias('x')
    .description('Fix ESLint/Jest errors in a file')
    .option('-e, --errors <errors>', 'Error messages (comma separated)')
    .option('-t, --type <type>', 'Error type (eslint, jest, typescript)', 'eslint')
    .option('--dry-run', 'Preview changes without writing')
    .action(async (filePath, options) => {
        console.log(logo);

        const absolutePath = path.resolve(filePath);

        if (!fs.existsSync(absolutePath)) {
            console.error(chalk.red(`File not found: ${absolutePath}`));
            process.exit(1);
        }

        const code = fs.readFileSync(absolutePath, 'utf-8');
        const errors = options.errors
            ? options.errors.split(',').map(e => e.trim())
            : ['Please fix any issues in this code'];

        const spinner = ora('Fixing code...').start();

        try {
            const response = await fetch(`${API_URL}/api/iterate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    code,
                    errors,
                    errorType: options.type,
                }),
            });

            const data = await response.json();

            if (!data.success) {
                spinner.fail('Failed to fix code');
                console.error(chalk.red(data.message || 'Unknown error'));
                process.exit(1);
            }

            spinner.succeed('Code fixed');

            if (options.dryRun) {
                console.log(chalk.yellow('\n[Dry Run] Changes:'));
                for (const change of data.data.changes) {
                    console.log(chalk.red(`  - Line ${change.line}: ${change.original}`));
                    console.log(chalk.green(`  + Line ${change.line}: ${change.fixed}`));
                }
            } else {
                fs.writeFileSync(absolutePath, data.data.fixedCode);
                console.log(chalk.green(`\n✓ Fixed ${data.data.errorsFixed} error(s) in ${filePath}`));
            }

        } catch (error) {
            spinner.fail('Error');
            console.error(chalk.red(error.message));
            process.exit(1);
        }
    });

// Health check command
program
    .command('health')
    .description('Check if SPAN API is running')
    .action(async () => {
        const spinner = ora('Checking API health...').start();

        try {
            const response = await fetch(`${API_URL}/health`);
            const data = await response.json();

            if (data.status === 'healthy') {
                spinner.succeed(chalk.green('SPAN API is healthy'));
                console.log(chalk.gray(`  Version: ${data.version}`));
                console.log(chalk.gray(`  Uptime: ${Math.floor(data.uptime)}s`));
            } else {
                spinner.warn('API status unknown');
            }
        } catch (error) {
            spinner.fail(chalk.red('Cannot connect to SPAN API'));
            console.log(chalk.gray(`  Make sure the API is running at ${API_URL}`));
            process.exit(1);
        }
    });

program.parse();
