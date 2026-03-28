# has-the-dog-pooped

Simple app for tracking the poops (and feeding) of my dog.

## Prerequisites

- **Node.js** v24 or later ([download](https://nodejs.org/))
- **Yarn** v1.22 ([npm install -g yarn](https://classic.yarnpkg.com/en/docs/install))

## Getting Started

### 1. Install dependencies

```bash
yarn install
```

### 2. Set up the database

Initialize the SQLite database and apply the schema:

```bash
yarn db:push
```

Generate the Prisma client:

```bash
yarn db:generate
```

### 3. Start the development server

```bash
yarn dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command             | Description                               |
| ------------------- | ----------------------------------------- |
| `yarn dev`          | Start the development server              |
| `yarn build`        | Build the app for production              |
| `yarn start`        | Preview the production build              |
| `yarn lint`         | Run ESLint                                |
| `yarn format`       | Format all files with Prettier            |
| `yarn format:check` | Check formatting without writing changes  |
| `yarn test`         | Run the test suite                        |
| `yarn db:push`      | Apply the Prisma schema to the database   |
| `yarn db:generate`  | Regenerate the Prisma client              |
| `yarn db:studio`    | Open Prisma Studio to browse the database |

## Tech Stack

- **Framework:** [TanStack Start](https://tanstack.com/start) with React 19
- **Build Tool:** Vite 8
- **Language:** TypeScript (strict mode)
- **Database:** SQLite via [Prisma 7](https://www.prisma.io/) with `@prisma/adapter-better-sqlite3`
- **Styling:** Tailwind CSS v4
