# Copilot Instructions

## Project Overview

"Has the Dog Pooped" is a simple full-stack web app for tracking a dog's bathroom and feeding events. It uses a single SQLite database to store entries.

## Tech Stack

- **Framework:** TanStack React Start (`@tanstack/react-start`) with React 19
- **Build Tool:** Vite 8
- **Language:** TypeScript (strict mode enabled)
- **Database:** SQLite via Prisma 7 with `@prisma/adapter-better-sqlite3`
- **Styling:** Tailwind CSS v4 (using the `@tailwindcss/vite` plugin)

## Project Structure

- `app/` — Application source code
  - `routes/` — TanStack Router file-based routes (e.g., `__root.tsx`, `index.tsx`)
  - `server/` — Server-side functions (e.g., `entries.ts`)
  - `lib/` — Shared utilities (e.g., Prisma client)
  - `styles/` — CSS files (Tailwind entry point)
  - `router.tsx` — TanStack Router configuration
- `prisma/` — Prisma schema and SQLite database
- `prisma.config.ts` — Prisma configuration

## Coding Conventions

- Use TypeScript strict mode; do not use `any` types.
- Use the `~/*` path alias to import from the `app/` directory (e.g., `import { prisma } from "~/lib/prisma"`).
- Place route components in `app/routes/` following TanStack Router file-based routing conventions.
- Place server-side functions in `app/server/`.
- Place shared utilities and helpers in `app/lib/`.
- Use Tailwind CSS utility classes for styling; avoid custom CSS when possible.

## Setup & Commands

- Install dependencies: `npm install`
- Generate Prisma client: `npm run db:generate`
- Push database schema: `npm run db:push`
- Start dev server: `npm run dev`
- Build for production: `npm run build`
- Preview production build: `npm run start`

## Database

- The Prisma schema is defined in `prisma/schema.prisma`.
- The SQLite database file (`prisma/dev.db`) is gitignored.
- After changing the schema, run `npm run db:push` to apply changes and `npm run db:generate` to regenerate the client.

## Important Notes

- The auto-generated route tree (`app/routeTree.gen.ts`) is gitignored; do not edit it manually.
- There is no linting or testing infrastructure configured yet.
