# AI Wrapper Dockerfile
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 span

# Copy dependencies
COPY --from=deps /app/node_modules ./node_modules
COPY . .

USER span

EXPOSE 4000

ENV PORT=4000

CMD ["node", "src/index.js"]
