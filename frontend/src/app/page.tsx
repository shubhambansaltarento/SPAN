'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    MessageSquare,
    Code2,
    Image,
    Sparkles,
    ArrowRight,
    Layers,
    Zap,
    Shield
} from 'lucide-react';

const features = [
    {
        icon: MessageSquare,
        title: 'AI Chat Interface',
        description: 'Have natural conversations with AI to understand requirements and get coding help.',
        href: '/chat',
        color: 'from-blue-500 to-cyan-500',
    },
    {
        icon: Code2,
        title: 'Code Generator',
        description: 'Transform natural language into production-ready code with schemas and tests.',
        href: '/generator',
        color: 'from-purple-500 to-pink-500',
    },
    {
        icon: Image,
        title: 'Figma to Schema',
        description: 'Upload Figma screenshots and automatically generate component schemas.',
        href: '/figma',
        color: 'from-orange-500 to-red-500',
    },
];

const benefits = [
    {
        icon: Layers,
        title: 'Multi-Framework Support',
        description: 'Generate code for Next.js, Angular, Vue, and React Native',
    },
    {
        icon: Zap,
        title: 'Instant Generation',
        description: 'Get production-ready code in seconds with Zod validation',
    },
    {
        icon: Shield,
        title: 'Auto Error Fixing',
        description: 'AI-powered iteration agent fixes ESLint and Jest errors',
    },
];

export default function HomePage() {
    return (
        <main className="flex-1 overflow-auto">
            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center px-6 py-20">
                {/* Background effects */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl" />
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary-500/20 rounded-full blur-3xl" />
                </div>

                <div className="relative z-10 max-w-5xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 mb-8">
                            <Sparkles className="w-4 h-4 text-primary-400" />
                            <span className="text-sm text-primary-300">Powered by Gemini AI</span>
                        </div>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="text-5xl md:text-7xl font-bold mb-6"
                    >
                        <span className="gradient-text">Project SPAN</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="text-xl md:text-2xl text-dark-300 mb-8 max-w-3xl mx-auto"
                    >
                        Transform natural language into production-ready code with
                        AI-powered schema generation, validation, and testing.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className="flex flex-wrap items-center justify-center gap-4"
                    >
                        <Link href="/chat" className="btn-primary text-lg px-8 py-4">
                            Start Chatting
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                        <Link href="/generator" className="btn-secondary text-lg px-8 py-4">
                            Generate Code
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* Features Section */}
            <section className="px-6 py-20 bg-dark-900/50">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            Powerful Features
                        </h2>
                        <p className="text-dark-400 text-lg max-w-2xl mx-auto">
                            Everything you need to accelerate your development workflow
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {features.map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Link href={feature.href} className="block h-full">
                                    <div className="glass-card-hover h-full p-6 group">
                                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                            <feature.icon className="w-6 h-6 text-white" />
                                        </div>
                                        <h3 className="text-xl font-semibold mb-2 group-hover:text-primary-400 transition-colors">
                                            {feature.title}
                                        </h3>
                                        <p className="text-dark-400">
                                            {feature.description}
                                        </p>
                                        <div className="mt-4 flex items-center gap-2 text-primary-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="text-sm font-medium">Get Started</span>
                                            <ArrowRight className="w-4 h-4" />
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Benefits Section */}
            <section className="px-6 py-20">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            Why Project SPAN?
                        </h2>
                        <p className="text-dark-400 text-lg max-w-2xl mx-auto">
                            Built for developers who want to ship faster
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {benefits.map((benefit, index) => (
                            <motion.div
                                key={benefit.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="text-center"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mx-auto mb-4">
                                    <benefit.icon className="w-8 h-8 text-primary-400" />
                                </div>
                                <h3 className="text-xl font-semibold mb-2">{benefit.title}</h3>
                                <p className="text-dark-400">{benefit.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="px-6 py-20">
                <div className="max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="glass-card p-12 text-center relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-secondary-500/10" />
                        <div className="relative z-10">
                            <h2 className="text-3xl md:text-4xl font-bold mb-4">
                                Ready to supercharge your development?
                            </h2>
                            <p className="text-dark-300 mb-8 text-lg">
                                Start generating production-ready code in seconds
                            </p>
                            <Link href="/chat" className="btn-primary text-lg px-10 py-4">
                                Get Started Free
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="px-6 py-8 border-t border-dark-800">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-primary-400" />
                        <span className="font-semibold">Project SPAN</span>
                    </div>
                    <p className="text-dark-500 text-sm">
                        © 2024 Project SPAN. Built with AI for developers.
                    </p>
                </div>
            </footer>
        </main>
    );
}
