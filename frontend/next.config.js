/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    env: {
        AI_WRAPPER_URL: process.env.AI_WRAPPER_URL || 'http://localhost:4000',
    },
    images: {
        domains: ['localhost'],
    },
};

module.exports = nextConfig;
