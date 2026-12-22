# ---------------------------------------------------------------------------
# Multi-stage Dockerfile for has-the-dog-pooped (TanStack Start / Nitro)
# ---------------------------------------------------------------------------

# ---- Stage 1: Build (Heavy) ----
FROM node:24-alpine AS builder
WORKDIR /app

# Install all dependencies (including devDependencies)
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Generate Prisma client and build the app
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN yarn db:generate

COPY . .
RUN yarn build

# ---- Stage 2: Production Dependencies (Lean) ----
FROM node:24-alpine AS prod-deps
WORKDIR /app

ENV NODE_ENV=production

COPY package.json yarn.lock ./

# Since Prisma CLI is usually a devDependency, it gets removed above.
# We explicitly add it back here so 'migrate deploy' works in production.
RUN yarn add prisma@7.10.1

# Re-generate the Prisma client so the binaries exist in this lean node_modules
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN yarn db:generate

# ---- Stage 3: Production Runner (Final) ----
FROM node:24-alpine
WORKDIR /app

ENV NODE_ENV=production

# 1. Copy the self-contained Nitro server output
COPY --from=builder /app/.output ./.output
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts

# 2. Copy the LEAN node_modules and Prisma files from Stage 2
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/package.json ./package.json
COPY --from=prod-deps /app/prisma ./prisma

EXPOSE 3000

# Run migrations and start the server
CMD ["sh", "-c", "yarn db:migrate:deploy && yarn start:prod"]