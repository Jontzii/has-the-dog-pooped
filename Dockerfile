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

# Include Prisma files so `prisma db push` can be run from this container
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/prisma ./node_modules/prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
