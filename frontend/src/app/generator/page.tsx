'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Code2,
    Sparkles,
    ArrowRight,
    ArrowLeft,
    Check,
    Copy,
    Download,
    RefreshCw,
    Loader2,
    FileCode,
    FileText,
    TestTube,
    AlertCircle
} from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { useGeneratorStore, Schema, GeneratedFile } from '@/store/generator-store';
import apiClient from '@/lib/api-client';
import { cn, copyToClipboard, downloadFile, getLanguageFromFilename } from '@/lib/utils';

const frameworks = [
    { id: 'next', name: 'Next.js', icon: '⚛️' },
    { id: 'angular', name: 'Angular', icon: '🅰️' },
    { id: 'vue', name: 'Vue', icon: '💚' },
    { id: 'rn', name: 'React Native', icon: '📱' },
] as const;

export default function GeneratorPage() {
    const {
        requirement,
        schema,
        generatedFiles,
        selectedFramework,
        step,
        isGeneratingSchema,
        isGeneratingCode,
        error,
        setRequirement,
        setSchema,
        setGeneratedFiles,
        setSelectedFramework,
        setStep,
        setGeneratingSchema,
        setGeneratingCode,
        setError,
        reset,
    } = useGeneratorStore();

    const handleGenerateSchema = async () => {
        if (!requirement.trim()) return;

        setGeneratingSchema(true);
        setError(null);

        try {
            const response = await apiClient.generateSchema({
                requirement: requirement.trim(),
                componentType: 'Form',
            });

            if (response.success && response.data) {
                setSchema(response.data.schema);
                setStep('schema');
            } else {
                throw new Error(response.message || 'Failed to generate schema');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setGeneratingSchema(false);
        }
    };

    const handleGenerateCode = async () => {
        if (!schema) return;

        setGeneratingCode(true);
        setError(null);

        try {
            const response = await apiClient.generateCode({
                schema,
                framework: selectedFramework,
                options: {
                    generateTests: true,
                    generateZod: true,
                    typescript: true,
                },
            });

            if (response.success && response.data) {
                setGeneratedFiles(response.data.files);
                setStep('code');
            } else {
                throw new Error(response.message || 'Failed to generate code');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setGeneratingCode(false);
        }
    };

    const handleBack = () => {
        if (step === 'schema') setStep('input');
        else if (step === 'code') setStep('schema');
    };

    return (
        <div className="flex h-screen w-full bg-dark-950">
            <ChatSidebar />

            <main className="flex-1 flex flex-col ml-64 overflow-hidden">
                {/* Header */}
                <header className="flex items-center justify-between px-6 py-4 border-b border-dark-800 bg-dark-900/50 backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/20 flex items-center justify-center">
                            <Code2 className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-dark-100">Code Generator</h2>
                            <p className="text-xs text-dark-500">NL → Schema → Code</p>
                        </div>
                    </div>

                    {step !== 'input' && (
                        <button onClick={reset} className="btn-ghost">
                            <RefreshCw className="w-4 h-4" />
                            Start Over
                        </button>
                    )}
                </header>

                {/* Progress Steps */}
                <div className="px-6 py-4 border-b border-dark-800">
                    <div className="max-w-3xl mx-auto">
                        <StepIndicator currentStep={step} />
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="max-w-4xl mx-auto">
                        <AnimatePresence mode="wait">
                            {step === 'input' && (
                                <InputStep
                                    key="input"
                                    requirement={requirement}
                                    onRequirementChange={setRequirement}
                                    selectedFramework={selectedFramework}
                                    onFrameworkChange={setSelectedFramework}
                                    onGenerate={handleGenerateSchema}
                                    isLoading={isGeneratingSchema}
                                    error={error}
                                />
                            )}

                            {step === 'schema' && schema && (
                                <SchemaStep
                                    key="schema"
                                    schema={schema}
                                    onSchemaChange={setSchema}
                                    onBack={handleBack}
                                    onGenerate={handleGenerateCode}
                                    isLoading={isGeneratingCode}
                                    error={error}
                                />
                            )}

                            {step === 'code' && (
                                <CodeStep
                                    key="code"
                                    files={generatedFiles}
                                    onBack={handleBack}
                                />
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </main>
        </div>
    );
}

function StepIndicator({ currentStep }: { currentStep: string }) {
    const steps = [
        { id: 'input', label: 'Describe' },
        { id: 'schema', label: 'Review Schema' },
        { id: 'code', label: 'Get Code' },
    ];

    const currentIndex = steps.findIndex(s => s.id === currentStep);

    return (
        <div className="flex items-center justify-center gap-4">
            {steps.map((step, index) => (
                <React.Fragment key={step.id}>
                    <div className="flex items-center gap-2">
                        <div className={cn(
                            'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all',
                            index < currentIndex
                                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                : index === currentIndex
                                    ? 'bg-primary-500 text-white'
                                    : 'bg-dark-800 text-dark-500 border border-dark-700'
                        )}>
                            {index < currentIndex ? <Check className="w-4 h-4" /> : index + 1}
                        </div>
                        <span className={cn(
                            'text-sm font-medium',
                            index <= currentIndex ? 'text-dark-200' : 'text-dark-500'
                        )}>
                            {step.label}
                        </span>
                    </div>
                    {index < steps.length - 1 && (
                        <div className={cn(
                            'w-12 h-0.5 rounded',
                            index < currentIndex ? 'bg-green-500/30' : 'bg-dark-700'
                        )} />
                    )}
                </React.Fragment>
            ))}
        </div>
    );
}

interface InputStepProps {
    requirement: string;
    onRequirementChange: (value: string) => void;
    selectedFramework: string;
    onFrameworkChange: (framework: 'next' | 'angular' | 'vue' | 'rn') => void;
    onGenerate: () => void;
    isLoading: boolean;
    error: string | null;
}

function InputStep({
    requirement,
    onRequirementChange,
    selectedFramework,
    onFrameworkChange,
    onGenerate,
    isLoading,
    error,
}: InputStepProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
        >
            <div className="text-center mb-8">
                <h3 className="text-2xl font-bold mb-2">Describe Your Component</h3>
                <p className="text-dark-400">Tell us what you want to build in natural language</p>
            </div>

            {/* Framework Selection */}
            <div>
                <label className="label">Select Framework</label>
                <div className="grid grid-cols-4 gap-3">
                    {frameworks.map((fw) => (
                        <button
                            key={fw.id}
                            onClick={() => onFrameworkChange(fw.id)}
                            className={cn(
                                'p-4 rounded-xl border transition-all text-center',
                                selectedFramework === fw.id
                                    ? 'bg-primary-500/10 border-primary-500/30 text-primary-300'
                                    : 'bg-dark-800/50 border-dark-700/50 text-dark-300 hover:border-dark-600'
                            )}
                        >
                            <span className="text-2xl mb-2 block">{fw.icon}</span>
                            <span className="text-sm font-medium">{fw.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Requirement Input */}
            <div>
                <label className="label">Component Requirement</label>
                <textarea
                    value={requirement}
                    onChange={(e) => onRequirementChange(e.target.value)}
                    placeholder="E.g., Create a user registration form with name, email, password, and confirm password fields. Include validation for email format and password strength."
                    className="textarea h-40"
                    disabled={isLoading}
                />
            </div>

            {error && (
                <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm">{error}</p>
                </div>
            )}

            <button
                onClick={onGenerate}
                disabled={!requirement.trim() || isLoading}
                className="btn-primary w-full py-4 text-lg"
            >
                {isLoading ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Generating Schema...
                    </>
                ) : (
                    <>
                        <Sparkles className="w-5 h-5" />
                        Generate Schema
                        <ArrowRight className="w-5 h-5" />
                    </>
                )}
            </button>
        </motion.div>
    );
}

interface SchemaStepProps {
    schema: Schema;
    onSchemaChange: (schema: Schema) => void;
    onBack: () => void;
    onGenerate: () => void;
    isLoading: boolean;
    error: string | null;
}

function SchemaStep({
    schema,
    onSchemaChange,
    onBack,
    onGenerate,
    isLoading,
    error,
}: SchemaStepProps) {
    const [editMode, setEditMode] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
        >
            <div className="text-center mb-8">
                <h3 className="text-2xl font-bold mb-2">Review Generated Schema</h3>
                <p className="text-dark-400">Make any adjustments before generating code</p>
            </div>

            <div className="glass-card overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-dark-800/50 border-b border-dark-700/50">
                    <span className="text-sm font-medium text-dark-300">schema.json</span>
                    <button
                        onClick={() => copyToClipboard(JSON.stringify(schema, null, 2))}
                        className="text-dark-400 hover:text-dark-200 transition-colors"
                    >
                        <Copy className="w-4 h-4" />
                    </button>
                </div>
                <div className="p-4 overflow-x-auto">
                    <SyntaxHighlighter
                        language="json"
                        style={oneDark}
                        customStyle={{
                            margin: 0,
                            padding: 0,
                            background: 'transparent',
                            fontSize: '0.875rem',
                        }}
                    >
                        {JSON.stringify(schema, null, 2)}
                    </SyntaxHighlighter>
                </div>
            </div>

            {schema._assumption && (
                <div className="flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                    <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-yellow-300 mb-1">AI Assumptions</p>
                        <p className="text-sm text-yellow-400/80">{schema._assumption}</p>
                    </div>
                </div>
            )}

            {error && (
                <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm">{error}</p>
                </div>
            )}

            <div className="flex gap-4">
                <button onClick={onBack} className="btn-secondary flex-1 py-4">
                    <ArrowLeft className="w-5 h-5" />
                    Back
                </button>
                <button
                    onClick={onGenerate}
                    disabled={isLoading}
                    className="btn-primary flex-1 py-4"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Generating Code...
                        </>
                    ) : (
                        <>
                            <Code2 className="w-5 h-5" />
                            Generate Code
                            <ArrowRight className="w-5 h-5" />
                        </>
                    )}
                </button>
            </div>
        </motion.div>
    );
}

interface CodeStepProps {
    files: GeneratedFile[];
    onBack: () => void;
}

function CodeStep({ files, onBack }: CodeStepProps) {
    const [selectedFile, setSelectedFile] = useState(files[0]?.filename || '');

    const currentFile = files.find(f => f.filename === selectedFile);

    const handleDownloadAll = () => {
        files.forEach(file => {
            downloadFile(file.content, file.filename);
        });
    };

    const getFileIcon = (type: string) => {
        switch (type) {
            case 'component': return FileCode;
            case 'test': return TestTube;
            default: return FileText;
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
        >
            <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-4">
                    <Check className="w-8 h-8 text-green-400" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Code Generated Successfully!</h3>
                <p className="text-dark-400">{files.length} files generated</p>
            </div>

            <div className="glass-card overflow-hidden">
                <div className="flex border-b border-dark-700/50">
                    {/* File tabs */}
                    <div className="flex-1 flex overflow-x-auto no-scrollbar">
                        {files.map((file) => {
                            const Icon = getFileIcon(file.type);
                            return (
                                <button
                                    key={file.filename}
                                    onClick={() => setSelectedFile(file.filename)}
                                    className={cn(
                                        'flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
                                        selectedFile === file.filename
                                            ? 'border-primary-500 text-primary-300 bg-primary-500/5'
                                            : 'border-transparent text-dark-400 hover:text-dark-200'
                                    )}
                                >
                                    <Icon className="w-4 h-4" />
                                    {file.filename}
                                </button>
                            );
                        })}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 px-4 border-l border-dark-700/50">
                        <button
                            onClick={() => currentFile && copyToClipboard(currentFile.content)}
                            className="p-2 text-dark-400 hover:text-dark-200 transition-colors"
                            title="Copy code"
                        >
                            <Copy className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => currentFile && downloadFile(currentFile.content, currentFile.filename)}
                            className="p-2 text-dark-400 hover:text-dark-200 transition-colors"
                            title="Download file"
                        >
                            <Download className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Code content */}
                <div className="max-h-[500px] overflow-auto">
                    {currentFile && (
                        <SyntaxHighlighter
                            language={getLanguageFromFilename(currentFile.filename)}
                            style={oneDark}
                            customStyle={{
                                margin: 0,
                                padding: '1rem',
                                background: 'transparent',
                                fontSize: '0.875rem',
                            }}
                            showLineNumbers
                        >
                            {currentFile.content}
                        </SyntaxHighlighter>
                    )}
                </div>
            </div>

            <div className="flex gap-4">
                <button onClick={onBack} className="btn-secondary flex-1 py-4">
                    <ArrowLeft className="w-5 h-5" />
                    Back to Schema
                </button>
                <button onClick={handleDownloadAll} className="btn-primary flex-1 py-4">
                    <Download className="w-5 h-5" />
                    Download All Files
                </button>
            </div>
        </motion.div>
    );
}
