#!/usr/bin/env bash
# -----------------------------------------------------------------------
# setup-local-db.sh
#
# Starts a local PostgreSQL instance in Docker for development.
# Creates the database, user, and necessary permissions, then prints
# the connection details so you can paste them into your .env file.
#
# Usage:
#   ./scripts/setup-local-db.sh
#
# Requirements:
#   - Docker must be installed and running.
#
# What this script does (cloud-equivalent SQL commands are documented
# inline so you can reproduce the setup on a real PostgreSQL instance):
#
#   CREATE USER htdp_user WITH PASSWORD '<password>';
#   CREATE DATABASE htdp OWNER htdp_user;
#   GRANT ALL PRIVILEGES ON DATABASE htdp TO htdp_user;
#   -- Connect to the htdp database, then:
#   GRANT ALL ON SCHEMA public TO htdp_user;
# -----------------------------------------------------------------------
set -euo pipefail

CONTAINER_NAME="htdp-postgres"
POSTGRES_VERSION="16"
DB_NAME="htdp"
DB_USER="htdp_user"
HOST_PORT="5432"
PASSWORD_FILE=".local-db-password"

echo "==> Setting up local PostgreSQL for has-the-dog-pooped"
echo ""

# -----------------------------------------------------------------------
# Retrieve or generate the database password
# Storing the password in a local file ensures that recreating the
# container uses the same credentials, keeping DATABASE_URL stable.
# -----------------------------------------------------------------------
if [ -f "$PASSWORD_FILE" ]; then
  DB_PASSWORD="$(cat "$PASSWORD_FILE")"
else
  DB_PASSWORD="$(openssl rand -hex 16)"
  echo "$DB_PASSWORD" > "$PASSWORD_FILE"
  chmod 600 "$PASSWORD_FILE"
fi

# -----------------------------------------------------------------------
# Start or reuse an existing container
# -----------------------------------------------------------------------
if docker inspect "$CONTAINER_NAME" > /dev/null 2>&1; then
  echo "Container '$CONTAINER_NAME' already exists."
  STATE="$(docker inspect -f '{{.State.Status}}' "$CONTAINER_NAME")"
  if [ "$STATE" != "running" ]; then
    echo "Starting existing container..."
    docker start "$CONTAINER_NAME"
  else
    echo "Container is already running."
  fi
else
  echo "Creating new container '$CONTAINER_NAME' with PostgreSQL $POSTGRES_VERSION..."
  docker run -d \
    --name "$CONTAINER_NAME" \
    -e POSTGRES_PASSWORD="$DB_PASSWORD" \
    -p "${HOST_PORT}:5432" \
    "postgres:${POSTGRES_VERSION}-alpine"

  echo "Waiting for PostgreSQL to be ready..."
  until docker exec "$CONTAINER_NAME" pg_isready -U postgres -q; do
    sleep 1
  done

  # ------------------------------------------------------------------
  # Provision the database and user
  #
  # Equivalent SQL to run on a real PostgreSQL instance:
  #
  #   CREATE USER htdp_user WITH PASSWORD '<password>';
  #   CREATE DATABASE htdp OWNER htdp_user;
  #   GRANT ALL PRIVILEGES ON DATABASE htdp TO htdp_user;
  #
  # Then connect to the htdp database (\c htdp) and run:
  #   GRANT ALL ON SCHEMA public TO htdp_user;
  # ------------------------------------------------------------------
  echo "Creating database '$DB_NAME' and user '$DB_USER'..."
  docker exec "$CONTAINER_NAME" psql -U postgres -c \
    "CREATE USER ${DB_USER} WITH PASSWORD '${DB_PASSWORD}';"
  docker exec "$CONTAINER_NAME" psql -U postgres -c \
    "CREATE DATABASE ${DB_NAME} OWNER ${DB_USER};"
  docker exec "$CONTAINER_NAME" psql -U postgres -c \
    "GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};"
  docker exec "$CONTAINER_NAME" psql -U postgres -c \
    "ALTER USER ${DB_USER} WITH CREATEDB;"
  docker exec "$CONTAINER_NAME" psql -U postgres -d "$DB_NAME" -c \
    "GRANT ALL ON SCHEMA public TO ${DB_USER};"
fi

DATABASE_URL="postgresql://${DB_USER}:${DB_PASSWORD}@localhost:${HOST_PORT}/${DB_NAME}"

echo ""
echo "================================================================"
echo "  PostgreSQL is ready!"
echo "================================================================"
echo ""
echo "  Container : $CONTAINER_NAME"
echo "  Host      : localhost:${HOST_PORT}"
echo "  Database  : $DB_NAME"
echo "  Username  : $DB_USER"
echo "  Password  : $DB_PASSWORD"
echo ""
echo "  Add the following line to your .env file:"
echo ""
echo "  DATABASE_URL=${DATABASE_URL}"
echo ""
echo "================================================================"
