'use client';

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Image as ImageIcon,
    Upload,
    Loader2,
    Check,
    X,
    ArrowRight,
    Code2,
    AlertCircle,
    FileImage
} from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { useGeneratorStore, Schema } from '@/store/generator-store';
import apiClient from '@/lib/api-client';
import { cn, copyToClipboard } from '@/lib/utils';

export default function FigmaPage() {
    const [uploadedImage, setUploadedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [schema, setSchema] = useState<Schema | null>(null);
    const [error, setError] = useState<string | null>(null);

    const { setSchema: setGlobalSchema, setStep } = useGeneratorStore();

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (file) {
            setUploadedImage(file);
            setImagePreview(URL.createObjectURL(file));
            setSchema(null);
            setError(null);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
        },
        maxFiles: 1,
        maxSize: 10 * 1024 * 1024, // 10MB
    });

    const handleAnalyze = async () => {
        if (!uploadedImage) return;

        setIsAnalyzing(true);
        setError(null);

        try {
            const response = await apiClient.analyzeFigma(uploadedImage, 'Form');

            if (response.success && response.data) {
                setSchema(response.data.schema);
            } else {
                throw new Error(response.message || 'Failed to analyze image');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleUseSchema = () => {
        if (schema) {
            setGlobalSchema(schema);
            setStep('schema');
            window.location.href = '/generator';
        }
    };

    const handleClear = () => {
        setUploadedImage(null);
        setImagePreview(null);
        setSchema(null);
        setError(null);
    };

    return (
        <div className="flex h-screen w-full bg-dark-950">
            <ChatSidebar />

            <main className="flex-1 flex flex-col ml-64 overflow-hidden">
                {/* Header */}
                <header className="flex items-center justify-between px-6 py-4 border-b border-dark-800 bg-dark-900/50 backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/20 border border-orange-500/20 flex items-center justify-center">
                            <ImageIcon className="w-5 h-5 text-orange-400" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-dark-100">Figma to Schema</h2>
                            <p className="text-xs text-dark-500">Upload screenshot → Get schema</p>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="max-w-5xl mx-auto">
                        <div className="grid lg:grid-cols-2 gap-6">
                            {/* Upload Section */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold">Upload Screenshot</h3>

                                <div
                                    {...getRootProps()}
                                    className={cn(
                                        'dropzone relative',
                                        isDragActive && 'dropzone-active',
                                        uploadedImage && 'border-green-500/30 bg-green-500/5'
                                    )}
                                >
                                    <input {...getInputProps()} />

                                    {imagePreview ? (
                                        <div className="relative">
                                            <img
                                                src={imagePreview}
                                                alt="Uploaded screenshot"
                                                className="max-h-64 mx-auto rounded-lg"
                                            />
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleClear();
                                                }}
                                                className="absolute top-2 right-2 p-1 bg-dark-900/80 rounded-full text-dark-400 hover:text-white transition-colors"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="py-8">
                                            <div className="w-16 h-16 rounded-2xl bg-dark-700/50 flex items-center justify-center mx-auto mb-4">
                                                <Upload className="w-8 h-8 text-dark-400" />
                                            </div>
                                            <p className="text-dark-300 mb-2">
                                                {isDragActive
                                                    ? 'Drop the image here...'
                                                    : 'Drag & drop your Figma screenshot'}
                                            </p>
                                            <p className="text-sm text-dark-500">
                                                or click to browse (PNG, JPG, WEBP up to 10MB)
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {error && (
                                    <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
                                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                        <p className="text-sm">{error}</p>
                                    </div>
                                )}

                                <button
                                    onClick={handleAnalyze}
                                    disabled={!uploadedImage || isAnalyzing}
                                    className="btn-primary w-full py-4"
                                >
                                    {isAnalyzing ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Analyzing Image...
                                        </>
                                    ) : (
                                        <>
                                            <FileImage className="w-5 h-5" />
                                            Analyze Screenshot
                                        </>
                                    )}
                                </button>

                                {/* Tips */}
                                <div className="glass-card p-4">
                                    <h4 className="text-sm font-medium text-dark-200 mb-3">Tips for best results:</h4>
                                    <ul className="space-y-2 text-sm text-dark-400">
                                        <li className="flex items-start gap-2">
                                            <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                                            Use clean, high-contrast screenshots
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                                            Include visible labels for form fields
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                                            Capture the full component, not partial
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                                            Use light or dark backgrounds (not gradients)
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            {/* Schema Output Section */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold">Generated Schema</h3>

                                <AnimatePresence mode="wait">
                                    {schema ? (
                                        <motion.div
                                            key="schema"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="space-y-4"
                                        >
                                            <div className="glass-card overflow-hidden">
                                                <div className="flex items-center justify-between px-4 py-3 bg-dark-800/50 border-b border-dark-700/50">
                                                    <div className="flex items-center gap-2">
                                                        <Check className="w-4 h-4 text-green-400" />
                                                        <span className="text-sm font-medium text-dark-300">
                                                            Schema Generated
                                                        </span>
                                                    </div>
                                                    <button
                                                        onClick={() => copyToClipboard(JSON.stringify(schema, null, 2))}
                                                        className="text-sm text-primary-400 hover:text-primary-300 transition-colors"
                                                    >
                                                        Copy
                                                    </button>
                                                </div>
                                                <div className="p-4 max-h-80 overflow-auto">
                                                    <SyntaxHighlighter
                                                        language="json"
                                                        style={oneDark}
                                                        customStyle={{
                                                            margin: 0,
                                                            padding: 0,
                                                            background: 'transparent',
                                                            fontSize: '0.8rem',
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

                                            <button
                                                onClick={handleUseSchema}
                                                className="btn-primary w-full py-4"
                                            >
                                                <Code2 className="w-5 h-5" />
                                                Use Schema in Generator
                                                <ArrowRight className="w-5 h-5" />
                                            </button>
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="empty"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="glass-card p-8 text-center"
                                        >
                                            <div className="w-16 h-16 rounded-2xl bg-dark-700/50 flex items-center justify-center mx-auto mb-4">
                                                <Code2 className="w-8 h-8 text-dark-500" />
                                            </div>
                                            <p className="text-dark-400 mb-2">No schema generated yet</p>
                                            <p className="text-sm text-dark-500">
                                                Upload a screenshot and click analyze to generate a schema
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
