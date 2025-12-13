'use client';

import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Bot, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Message } from '@/store/chat-store';
import { cn, formatDate, copyToClipboard } from '@/lib/utils';

interface ChatMessagesProps {
    messages: Message[];
    isLoading?: boolean;
}

export function ChatMessages({ messages, isLoading }: ChatMessagesProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    return (
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
            <AnimatePresence mode="popLayout">
                {messages.map((message) => (
                    <ChatMessage key={message.id} message={message} />
                ))}

                {isLoading && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex gap-4"
                    >
                        <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center flex-shrink-0">
                            <Bot className="w-4 h-4 text-primary-400" />
                        </div>
                        <div className="chat-bubble-assistant">
                            <TypingIndicator />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
        </div>
    );
}

function ChatMessage({ message }: { message: Message }) {
    const isUser = message.role === 'user';
    const [copied, setCopied] = React.useState(false);

    const handleCopy = async () => {
        const success = await copyToClipboard(message.content);
        if (success) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn('flex gap-4', isUser ? 'flex-row-reverse' : '')}
        >
            <div
                className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                    isUser ? 'bg-secondary-500/20' : 'bg-primary-500/20'
                )}
            >
                {isUser ? (
                    <User className="w-4 h-4 text-secondary-400" />
                ) : (
                    <Bot className="w-4 h-4 text-primary-400" />
                )}
            </div>

            <div className={cn('group relative max-w-[80%]', isUser ? 'items-end' : 'items-start')}>
                <div className={isUser ? 'chat-bubble-user' : 'chat-bubble-assistant'}>
                    {isUser ? (
                        <p className="whitespace-pre-wrap">{message.content}</p>
                    ) : (
                        <div className="prose prose-invert prose-sm max-w-none">
                            <ReactMarkdown
                                components={{
                                    code({ className, children, ...props }) {
                                        const match = /language-(\w+)/.exec(className || '');
                                        const isInline = !match;

                                        if (isInline) {
                                            return (
                                                <code
                                                    className="px-1.5 py-0.5 bg-dark-800 rounded text-primary-300 text-sm"
                                                    {...props}
                                                >
                                                    {children}
                                                </code>
                                            );
                                        }

                                        return (
                                            <div className="code-block my-3">
                                                <div className="code-block-header">
                                                    <span className="text-xs text-dark-400">{match[1]}</span>
                                                    <button
                                                        onClick={() => copyToClipboard(String(children))}
                                                        className="text-dark-400 hover:text-dark-200 transition-colors"
                                                    >
                                                        <Copy className="w-4 h-4" />
                                                    </button>
                                                </div>
                                                <SyntaxHighlighter
                                                    style={oneDark}
                                                    language={match[1]}
                                                    PreTag="div"
                                                    customStyle={{
                                                        margin: 0,
                                                        padding: '1rem',
                                                        background: 'transparent',
                                                        fontSize: '0.875rem',
                                                    }}
                                                >
                                                    {String(children).replace(/\n$/, '')}
                                                </SyntaxHighlighter>
                                            </div>
                                        );
                                    },
                                }}
                            >
                                {message.content}
                            </ReactMarkdown>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-xs text-dark-500">{formatDate(message.timestamp)}</span>
                    <button
                        onClick={handleCopy}
                        className="text-dark-500 hover:text-dark-300 transition-colors"
                        title="Copy message"
                    >
                        {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

function TypingIndicator() {
    return (
        <div className="typing-indicator">
            <div className="typing-dot" style={{ animationDelay: '0s' }} />
            <div className="typing-dot" style={{ animationDelay: '0.15s' }} />
            <div className="typing-dot" style={{ animationDelay: '0.3s' }} />
        </div>
    );
}
