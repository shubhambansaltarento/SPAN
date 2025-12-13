'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Paperclip, Loader2, Square, X, Image, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AttachedFile {
    file: File;
    preview?: string;
    type: 'image' | 'document';
}

interface ChatInputProps {
    onSend: (message: string, files?: File[]) => void;
    isLoading?: boolean;
    disabled?: boolean;
    placeholder?: string;
}

export function ChatInput({
    onSend,
    isLoading = false,
    disabled = false,
    placeholder = 'Type your message...'
}: ChatInputProps) {
    const [message, setMessage] = useState('');
    const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Auto-resize textarea
    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
        }
    }, [message]);

    // Cleanup file previews on unmount
    useEffect(() => {
        return () => {
            attachedFiles.forEach(f => {
                if (f.preview) URL.revokeObjectURL(f.preview);
            });
        };
    }, [attachedFiles]);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        const newFiles: AttachedFile[] = [];

        Array.from(files).forEach(file => {
            const isImage = file.type.startsWith('image/');
            const preview = isImage ? URL.createObjectURL(file) : undefined;

            newFiles.push({
                file,
                preview,
                type: isImage ? 'image' : 'document'
            });
        });

        setAttachedFiles(prev => [...prev, ...newFiles]);

        // Reset input so same file can be selected again
        e.target.value = '';
    };

    const removeFile = (index: number) => {
        setAttachedFiles(prev => {
            const file = prev[index];
            if (file.preview) URL.revokeObjectURL(file.preview);
            return prev.filter((_, i) => i !== index);
        });
    };

    const handleAttachClick = () => {
        fileInputRef.current?.click();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if ((message.trim() || attachedFiles.length > 0) && !isLoading && !disabled) {
            const files = attachedFiles.map(f => f.file);
            onSend(message.trim(), files.length > 0 ? files : undefined);
            setMessage('');
            // Cleanup previews
            attachedFiles.forEach(f => {
                if (f.preview) URL.revokeObjectURL(f.preview);
            });
            setAttachedFiles([]);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    return (
        <div className="border-t border-dark-800 bg-dark-900/50 backdrop-blur-xl">
            <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-4">
                {/* Attached Files Preview */}
                {attachedFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                        {attachedFiles.map((file, index) => (
                            <div
                                key={index}
                                className="relative group flex items-center gap-2 px-3 py-2 bg-dark-800/80 border border-dark-700/50 rounded-lg"
                            >
                                {file.type === 'image' && file.preview ? (
                                    <img
                                        src={file.preview}
                                        alt={file.file.name}
                                        className="w-10 h-10 object-cover rounded"
                                    />
                                ) : (
                                    <div className="w-10 h-10 flex items-center justify-center bg-dark-700 rounded">
                                        <FileText className="w-5 h-5 text-dark-400" />
                                    </div>
                                )}
                                <div className="flex flex-col">
                                    <span className="text-sm text-dark-200 max-w-[150px] truncate">
                                        {file.file.name}
                                    </span>
                                    <span className="text-xs text-dark-500">
                                        {(file.file.size / 1024).toFixed(1)} KB
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => removeFile(index)}
                                    className="absolute -top-2 -right-2 w-5 h-5 flex items-center justify-center bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <div className="relative flex items-end gap-2">
                    {/* Hidden file input */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/*,.pdf,.txt,.doc,.docx,.json,.md"
                        onChange={handleFileSelect}
                        className="hidden"
                    />

                    {/* Attachment button */}
                    <button
                        type="button"
                        onClick={handleAttachClick}
                        className={cn(
                            "p-3 rounded-xl transition-colors",
                            attachedFiles.length > 0
                                ? "text-primary-400 bg-primary-500/10 hover:bg-primary-500/20"
                                : "text-dark-400 hover:text-dark-200 hover:bg-dark-800"
                        )}
                        title="Attach file (images, PDFs, documents)"
                    >
                        <Paperclip className="w-5 h-5" />
                    </button>

                    {/* Input container */}
                    <div className="flex-1 relative">
                        <textarea
                            ref={textareaRef}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={attachedFiles.length > 0 ? 'Add a message or send files...' : placeholder}
                            disabled={disabled || isLoading}
                            rows={1}
                            className={cn(
                                'w-full px-4 py-3 pr-12 bg-dark-800/60 border border-dark-700/50 rounded-xl',
                                'text-dark-100 placeholder-dark-500 resize-none',
                                'focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20',
                                'transition-all duration-200',
                                'disabled:opacity-50 disabled:cursor-not-allowed'
                            )}
                            style={{ maxHeight: '200px' }}
                        />
                    </div>

                    {/* Voice button */}
                    <button
                        type="button"
                        className="p-3 text-dark-400 hover:text-dark-200 hover:bg-dark-800 rounded-xl transition-colors"
                        title="Voice input (coming soon)"
                    >
                        <Mic className="w-5 h-5" />
                    </button>

                    {/* Send/Stop button */}
                    <button
                        type="submit"
                        disabled={((!message.trim() && attachedFiles.length === 0) && !isLoading) || disabled}
                        className={cn(
                            'p-3 rounded-xl transition-all duration-200',
                            isLoading
                                ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                                : (message.trim() || attachedFiles.length > 0)
                                    ? 'bg-primary-500 text-white hover:bg-primary-600 glow-hover'
                                    : 'bg-dark-800 text-dark-500 cursor-not-allowed'
                        )}
                        title={isLoading ? 'Stop generating' : 'Send message'}
                    >
                        {isLoading ? (
                            <Square className="w-5 h-5" />
                        ) : (
                            <Send className="w-5 h-5" />
                        )}
                    </button>
                </div>

                <p className="text-center text-xs text-dark-500 mt-3">
                    Press <kbd className="px-1.5 py-0.5 bg-dark-800 rounded text-dark-400">Enter</kbd> to send,
                    <kbd className="px-1.5 py-0.5 bg-dark-800 rounded text-dark-400 ml-1">Shift + Enter</kbd> for new line
                </p>
            </form>
        </div>
    );
}
