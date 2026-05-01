# ================================================================
# Dockerfile — optimized for Railway deployment
# ================================================================

# ── Stage 1: Builder ─────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Copy manifests first to leverage layer caching
COPY package*.json ./

# Install all dependencies (including devDeps for potential build steps)
RUN npm ci

# Copy source code
COPY . .

# ── Stage 2: Runner (lean production image) ───────────────────
FROM node:20-alpine AS runner

WORKDIR /app

# Copy manifests and install production dependencies only
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy source from builder stage
COPY --from=builder /app/src ./src

# Create a non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S botuser -u 1001 -G nodejs
USER botuser

# ── Health check ───────────────────────────────────────────────
# Railway will monitor this; the bot exposes a lightweight HTTP server
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:${PORT:-3000}/health || exit 1

# Railway injects PORT automatically; default 3000 as fallback
EXPOSE ${PORT:-3000}

# Start the bot
CMD ["node", "src/index.js"]
