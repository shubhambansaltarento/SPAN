'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    MessageSquare,
    Code2,
    Image,
    Settings,
    Plus,
    Trash2,
    Sparkles,
    ChevronLeft,
    Home
} from 'lucide-react';
import { useChatStore, Conversation } from '@/store/chat-store';
import { cn, formatRelativeTime, truncate } from '@/lib/utils';

interface ChatSidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

const navItems = [
    { icon: Home, label: 'Home', href: '/' },
    { icon: MessageSquare, label: 'Chat', href: '/chat' },
    { icon: Code2, label: 'Generator', href: '/generator' },
    // { icon: Image, label: 'Figma', href: '/figma' }, // need to work on it   
];

export function ChatSidebar({ isOpen = true, onClose }: ChatSidebarProps) {
    const pathname = usePathname();
    const {
        conversations,
        currentConversation,
        createConversation,
        setCurrentConversation,
        deleteConversation
    } = useChatStore();

    const handleNewChat = () => {
        createConversation();
    };

    const handleSelectConversation = (id: string) => {
        setCurrentConversation(id);
    };

    const handleDeleteConversation = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        deleteConversation(id);
    };

    return (
        <aside
            className={cn(
                'sidebar transition-transform duration-300',
                isOpen ? 'translate-x-0' : '-translate-x-full'
            )}
        >
            {/* Logo */}
            <div className="flex items-center gap-3 px-4 py-5 border-b border-dark-800">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="font-bold text-lg">Project SPAN</h1>
                    <p className="text-xs text-dark-500">AI Code Generator</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="px-3 py-4 border-b border-dark-800">
                <div className="space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={isActive ? 'nav-item-active' : 'nav-item'}
                            >
                                <item.icon className="w-5 h-5" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* New Chat Button */}
            <div className="px-3 py-4 border-b border-dark-800">
                <button
                    onClick={handleNewChat}
                    className="w-full btn-primary justify-center"
                >
                    <Plus className="w-4 h-4" />
                    New Chat
                </button>
            </div>

            {/* Conversation History */}
            <div className="flex-1 overflow-y-auto px-3 py-4">
                <h3 className="text-xs font-medium text-dark-500 uppercase tracking-wider mb-3 px-2">
                    Recent Chats
                </h3>
                <div className="space-y-1">
                    {conversations.length === 0 ? (
                        <p className="text-sm text-dark-500 px-2">No conversations yet</p>
                    ) : (
                        conversations.map((conversation) => (
                            <ConversationItem
                                key={conversation.id}
                                conversation={conversation}
                                isActive={currentConversation?.id === conversation.id}
                                onSelect={() => handleSelectConversation(conversation.id)}
                                onDelete={(e) => handleDeleteConversation(e, conversation.id)}
                            />
                        ))
                    )}
                </div>
            </div>

            {/* Settings */}
            <div className="px-3 py-4 border-t border-dark-800">
                <button className="nav-item w-full">
                    <Settings className="w-5 h-5" />
                    <span>Settings</span>
                </button>
            </div>
        </aside>
    );
}

interface ConversationItemProps {
    conversation: Conversation;
    isActive: boolean;
    onSelect: () => void;
    onDelete: (e: React.MouseEvent) => void;
}

function ConversationItem({ conversation, isActive, onSelect, onDelete }: ConversationItemProps) {
    return (
        <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={onSelect}
            className={cn(
                'w-full text-left px-3 py-2.5 rounded-xl transition-all duration-200 group',
                isActive
                    ? 'bg-primary-500/10 border border-primary-500/20'
                    : 'hover:bg-dark-800/50'
            )}
        >
            <div className="flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                    <p className={cn(
                        'text-sm font-medium truncate',
                        isActive ? 'text-primary-300' : 'text-dark-200'
                    )}>
                        {truncate(conversation.title, 25)}
                    </p>
                    <p className="text-xs text-dark-500 mt-0.5">
                        {formatRelativeTime(conversation.updatedAt)}
                    </p>
                </div>
                <button
                    onClick={onDelete}
                    className="opacity-0 group-hover:opacity-100 p-1 text-dark-500 hover:text-red-400 transition-all"
                    title="Delete conversation"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>
        </motion.button>
    );
}
