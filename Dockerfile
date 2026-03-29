# ---------------------------------------------------------------------------
# Multi-stage Dockerfile for has-the-dog-pooped (TanStack Start / Nitro)
# ---------------------------------------------------------------------------

# ---- Stage 1: Build ----
FROM node:24-alpine AS builder
WORKDIR /app

# Install dependencies first (layer cache optimisation)
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Generate Prisma client
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN yarn db:generate

# Copy the rest of the source and build
COPY . .
RUN yarn build

# ---- Stage 2: Production ----
FROM node:24-alpine
WORKDIR /app

ENV NODE_ENV=production

# Copy the Nitro server output (self-contained bundle)
COPY --from=builder /app/.output ./.output

# 2. Copy Prisma files & THE ENTIRE node_modules 
# (Or at least the .bin folder and prisma packages)
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts

EXPOSE 3000

CMD ["sh", "-c", "yarn db:migrate:deploy && node ./.output/server/index.mjs"]
