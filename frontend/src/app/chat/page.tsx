'use client';

import React, { useCallback } from 'react';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { ChatMessages } from '@/components/chat/ChatMessages';
import { ChatInput } from '@/components/chat/ChatInput';
import { useChatStore } from '@/store/chat-store';
import apiClient from '@/lib/api-client';
import { MessageSquare, Sparkles } from 'lucide-react';

export default function ChatPage() {
    const {
        currentConversation,
        isLoading,
        addMessage,
        setLoading,
        setError,
        createConversation
    } = useChatStore();

    const handleSendMessage = useCallback(async (content: string, files?: File[]) => {
        // Ensure we have a conversation
        if (!currentConversation) {
            createConversation();
        }

        // Check if there are image files attached
        const imageFiles = files?.filter(f => f.type.startsWith('image/')) || [];

        // Add user message (with attachment indicator if images exist)
        const messageContent = imageFiles.length > 0
            ? `${content}\n\n[Attached ${imageFiles.length} image${imageFiles.length > 1 ? 's' : ''}]`
            : content;
        addMessage({ role: 'user', content: messageContent });
        setLoading(true);
        setError(null);

        try {
            // Prepare conversation history
            const history = (currentConversation?.messages || []).map(msg => ({
                role: msg.role,
                content: msg.content,
            }));

            let response;

            // Use chatWithImages if there are image attachments
            if (imageFiles.length > 0) {
                response = await apiClient.chatWithImages(
                    content,
                    imageFiles,
                    history
                );
            } else {
                // Call regular API
                response = await apiClient.chat({
                    message: content,
                    conversationHistory: history,
                });
            }

            if (response.success && response.data) {
                addMessage({
                    role: 'assistant',
                    content: response.data.message,
                });
            } else {
                throw new Error(response.message || 'Failed to get response');
            }
        } catch (error) {
            console.error('Chat error:', error);
            setError(error instanceof Error ? error.message : 'Something went wrong');
            addMessage({
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please try again.',
            });
        } finally {
            setLoading(false);
        }
    }, [currentConversation, addMessage, setLoading, setError, createConversation]);

    const messages = currentConversation?.messages || [];

    return (
        <div className="flex h-screen w-full bg-dark-950">
            {/* Sidebar */}
            <ChatSidebar />

            {/* Main Chat Area */}
            <main className="flex-1 flex flex-col ml-64">
                {/* Header */}
                <header className="flex items-center justify-between px-6 py-4 border-b border-dark-800 bg-dark-900/50 backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center">
                            <MessageSquare className="w-5 h-5 text-primary-400" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-dark-100">
                                {currentConversation?.title || 'New Chat'}
                            </h2>
                            <p className="text-xs text-dark-500">
                                {messages.length} messages
                            </p>
                        </div>
                    </div>
                </header>

                {/* Messages Area */}
                {messages.length === 0 ? (
                    <EmptyState onExampleClick={handleSendMessage} />
                ) : (
                    <ChatMessages messages={messages} isLoading={isLoading} />
                )}

                {/* Input Area */}
                <ChatInput
                    onSend={handleSendMessage}
                    isLoading={isLoading}
                    placeholder="Ask me anything about code generation..."
                />
            </main>
        </div>
    );
}

function EmptyState({ onExampleClick }: { onExampleClick: (msg: string) => void }) {
    const examples = [
        'Create a user registration form with name, email, and password fields',
        'Generate a contact form with validation',
        'Build a product listing component with filters',
        'Create a dashboard layout with sidebar navigation',
    ];

    return (
        <div className="flex-1 flex items-center justify-center p-6">
            <div className="max-w-2xl text-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500/20 to-secondary-500/20 flex items-center justify-center mx-auto mb-6 border border-primary-500/20">
                    <Sparkles className="w-10 h-10 text-primary-400" />
                </div>

                <h2 className="text-2xl font-bold mb-3">How can I help you today?</h2>
                <p className="text-dark-400 mb-8">
                    I can help you generate code, create schemas, and answer questions about development.
                </p>

                <div className="grid sm:grid-cols-2 gap-3">
                    {examples.map((example, index) => (
                        <button
                            key={index}
                            onClick={() => onExampleClick(example)}
                            className="text-left p-4 rounded-xl bg-dark-800/50 border border-dark-700/50 hover:border-primary-500/30 hover:bg-dark-800 transition-all group"
                        >
                            <p className="text-sm text-dark-300 group-hover:text-dark-100 transition-colors">
                                {example}
                            </p>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
