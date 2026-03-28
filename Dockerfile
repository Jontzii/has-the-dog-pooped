# Stage 1: Build
FROM node:24-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Copy source, generate Prisma client, and build
COPY . .
RUN yarn db:generate
RUN yarn build

# Stage 2: Production image
FROM node:24-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copy built output and production dependencies
COPY --from=builder /app/.output ./.output
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/yarn.lock ./yarn.lock
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts

# Install only production dependencies (needed for prisma migrate deploy)
RUN yarn install --frozen-lockfile --production && yarn cache clean

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
