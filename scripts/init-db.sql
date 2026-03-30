-- ---------------------------------------------------------------------------
-- PostgreSQL init script — runs only on first container start
-- (when the pgdata volume is empty).
--
-- The POSTGRES_USER, POSTGRES_PASSWORD and POSTGRES_DB env vars already
-- create the default user and database.  This file adds any extra
-- initialisation that should happen before Prisma migrations run.
-- ---------------------------------------------------------------------------
-- Ensure the uuid-ossp extension is available (used by Prisma for UUID defaults)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
-- Grant the app user full access to the public schema.
-- Required when POSTGRES_USER creates the DB but the schema is owned by
-- the default 'public' role (PostgreSQL 15+).
GRANT ALL ON SCHEMA public TO CURRENT_USER;