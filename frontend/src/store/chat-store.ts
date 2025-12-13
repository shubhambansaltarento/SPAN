import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Message {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
    metadata?: {
        tokens?: number;
        model?: string;
    };
}

export interface Conversation {
    id: string;
    title: string;
    messages: Message[];
    createdAt: Date;
    updatedAt: Date;
}

interface ChatStore {
    // Current conversation
    currentConversation: Conversation | null;
    conversations: Conversation[];

    // UI State
    isLoading: boolean;
    error: string | null;

    // Actions
    createConversation: () => Conversation;
    setCurrentConversation: (id: string) => void;
    addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void;
    updateConversationTitle: (id: string, title: string) => void;
    deleteConversation: (id: string) => void;
    clearCurrentConversation: () => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
}

function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export const useChatStore = create<ChatStore>()(
    persist(
        (set, get) => ({
            currentConversation: null,
            conversations: [],
            isLoading: false,
            error: null,

            createConversation: () => {
                const newConversation: Conversation = {
                    id: generateId(),
                    title: 'New Chat',
                    messages: [],
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };

                set(state => ({
                    conversations: [newConversation, ...state.conversations],
                    currentConversation: newConversation,
                }));

                return newConversation;
            },

            setCurrentConversation: (id: string) => {
                const conversation = get().conversations.find(c => c.id === id);
                if (conversation) {
                    set({ currentConversation: conversation });
                }
            },

            addMessage: (message) => {
                const { currentConversation, conversations } = get();

                if (!currentConversation) {
                    // Create new conversation if none exists
                    const newConv = get().createConversation();
                    set(state => {
                        const newMessage: Message = {
                            ...message,
                            id: generateId(),
                            timestamp: new Date(),
                        };

                        const updatedConv = {
                            ...newConv,
                            messages: [newMessage],
                            updatedAt: new Date(),
                        };

                        return {
                            currentConversation: updatedConv,
                            conversations: state.conversations.map(c =>
                                c.id === newConv.id ? updatedConv : c
                            ),
                        };
                    });
                    return;
                }

                const newMessage: Message = {
                    ...message,
                    id: generateId(),
                    timestamp: new Date(),
                };

                const updatedConversation = {
                    ...currentConversation,
                    messages: [...currentConversation.messages, newMessage],
                    updatedAt: new Date(),
                    // Auto-generate title from first user message
                    title: currentConversation.messages.length === 0 && message.role === 'user'
                        ? message.content.slice(0, 50) + (message.content.length > 50 ? '...' : '')
                        : currentConversation.title,
                };

                set({
                    currentConversation: updatedConversation,
                    conversations: conversations.map(c =>
                        c.id === currentConversation.id ? updatedConversation : c
                    ),
                });
            },

            updateConversationTitle: (id, title) => {
                set(state => ({
                    conversations: state.conversations.map(c =>
                        c.id === id ? { ...c, title } : c
                    ),
                    currentConversation: state.currentConversation?.id === id
                        ? { ...state.currentConversation, title }
                        : state.currentConversation,
                }));
            },

            deleteConversation: (id) => {
                set(state => {
                    const newConversations = state.conversations.filter(c => c.id !== id);
                    return {
                        conversations: newConversations,
                        currentConversation: state.currentConversation?.id === id
                            ? newConversations[0] || null
                            : state.currentConversation,
                    };
                });
            },

            clearCurrentConversation: () => {
                set({ currentConversation: null });
            },

            setLoading: (loading) => {
                set({ isLoading: loading });
            },

            setError: (error) => {
                set({ error });
            },
        }),
        {
            name: 'span-chat-storage',
            partialize: (state) => ({
                conversations: state.conversations,
            }),
        }
    )
);
