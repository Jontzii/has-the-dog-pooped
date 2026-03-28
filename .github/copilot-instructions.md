# Copilot Instructions

## Project Overview

"Has the Dog Pooped" is a simple full-stack web app for tracking a dog's bathroom and feeding events. It uses a PostgreSQL database to store entries.

## Tech Stack

- **Framework:** TanStack React Start (`@tanstack/react-start`) with React 19
- **Build Tool:** Vite 8
- **Language:** TypeScript (strict mode enabled)
- **Database:** PostgreSQL via Prisma 7
- **Styling:** Tailwind CSS v4 (using the `@tailwindcss/vite` plugin)

## Project Structure

- `app/` — Application source code
  - `routes/` — TanStack Router file-based routes (e.g., `__root.tsx`, `index.tsx`)
  - `server/` — Server-side functions (e.g., `entries.ts`)
  - `lib/` — Shared utilities (e.g., Prisma client)
  - `styles/` — CSS files (Tailwind entry point)
  - `router.tsx` — TanStack Router configuration
- `prisma/` — Prisma schema
- `prisma.config.ts` — Prisma configuration
- `scripts/` — Helper scripts (e.g., local database setup)

## Coding Conventions

- Use TypeScript strict mode; do not use `any` types.
- Use the `~/*` path alias to import from the `app/` directory (e.g., `import { prisma } from "~/lib/prisma"`).
- Place route components in `app/routes/` following TanStack Router file-based routing conventions.
- Place server-side functions in `app/server/`.
- Place shared utilities and helpers in `app/lib/`.
- Use Tailwind CSS utility classes for styling; avoid custom CSS when possible.

## Setup & Commands

- Install dependencies: `yarn install`
- Set up local DB (Docker): `./scripts/setup-local-db.sh`
- Generate Prisma client: `yarn db:generate`
- Push database schema: `yarn db:push`
- Start dev server: `yarn dev`
- Build for production: `yarn build`
- Preview production build: `yarn start`

## Database

- The Prisma schema is defined in `prisma/schema.prisma`.
- The database connection URL is read from the `DATABASE_URL` environment variable.
- For local development, run `./scripts/setup-local-db.sh` to start a Docker-based PostgreSQL instance and obtain the `DATABASE_URL`.
- After changing the schema, run `yarn db:push` to apply changes and `yarn db:generate` to regenerate the client.

## Important Notes

- The auto-generated route tree (`app/routeTree.gen.ts`) is gitignored; do not edit it manually.
- There is no linting or testing infrastructure configured yet.
