import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: './prisma/schema.prisma',
  datasource: {
    // DATABASE_URL must be set when running migrations (db:push / migrate deploy).
    // It is not required during client generation (db:generate).
    url: process.env.DATABASE_URL ?? '',
  },
});
