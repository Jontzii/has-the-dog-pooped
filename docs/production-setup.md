# Production Environment Setup

This document describes how to deploy **has-the-dog-pooped** on a single
UpCloud VM running Ubuntu 24.04 LTS. The setup is designed to host multiple
projects on the same machine using hostname-based routing.

## Architecture Overview

```
  GitHub Actions (CD)
   │  Build → push to GHCR
   ▼
 ghcr.io/jontzii/has-the-dog-pooped:latest
   ▲
   │  (polls every 5 min)
Internet
   │
   ▼
┌──────────────────────────────────────────────────────┐
│  UpCloud VM  (1 vCPU · 1 GB RAM · Ubuntu 24.04 LTS)  │
│                                                      │
│  ┌──────────────────────────────────────────┐        │
│  │  Nginx (host-level reverse proxy)        │        │
│  │  • TLS termination (Let's Encrypt)       │        │
│  │  • Hostname routing                      │        │
│  │  • htdp.jontzi.com → 127.0.0.1:3000               │
│  │  • (future projects → other ports)       │        │
│  └──────────────┬───────────────────────────┘        │
│                 │                                    │
│       ┌─────────▼──────────┐                         │
│       │  Docker Compose    │                         │
│       │  ┌──────────────┐  │                         │
│       │  │  app (:3000) │  │                         │
│       │  │  Node.js 24  │  │                         │
│       │  │  (from GHCR) │  │                         │
│       │  └──────┬───────┘  │                         │
│       │         │          │                         │
│       │  ┌──────▼───────┐  │                         │
│       │  │  db (:5432)  │  │                         │
│       │  │  PostgreSQL  │  │                         │
│       │  │  16-alpine   │  │                         │
│       │  └──────────────┘  │                         │
│       │                    │                         │
│       │  ┌──────────────┐  │                         │
│       │  │  watchtower  │  │                         │
│       │  │  auto-update │  │                         │
│       │  └──────────────┘  │                         │
│       └────────────────────┘                         │
│                                                      │
│  pgdata Docker volume → /var/lib/docker/volumes/…    │
└──────────────────────────────────────────────────────┘
```

### Key Components

| Component  | Role                                                     | Runs as                                               |
| ---------- | -------------------------------------------------------- | ----------------------------------------------------- |
| Nginx      | Reverse proxy, TLS termination, hostname routing         | Host systemd service                                  |
| App        | TanStack Start / Nitro Node.js server (pulled from GHCR) | Docker container                                      |
| PostgreSQL | Database                                                 | Docker container                                      |
| Watchtower | Polls GHCR and auto-restarts the app on new images       | Docker container (standalone, shared across projects) |
| Certbot    | TLS certificate provisioning & renewal                   | Host CLI + timer                                      |

### Deployment Flow

1. Code is merged to the `prod` branch.
2. The **GitHub Actions CD workflow** (`.github/workflows/cd.yml`) builds the
   Docker image and pushes it to `ghcr.io/jontzii/has-the-dog-pooped:latest`.
3. **Watchtower** on the VM detects the new image (polling every 5 minutes),
   pulls it, and restarts the app container automatically.
4. The app container runs `prisma migrate deploy` on startup, applying any
   pending database migrations before the server starts.

---

## Prerequisites

On the VM (provisioned via `terraform/`):

- **Ubuntu 24.04 LTS** (comes with the Terraform config)
- SSH access as the `ubuntu` user
- Domain `htdp.jontzi.com` pointing to the VM's public IP

---

## Step-by-Step Setup

### 1. Initial Server Hardening

```bash
# SSH into the server
ssh ubuntu@<server-ip>

# Update system packages
sudo apt update && sudo apt upgrade -y

# Install essential tools
sudo apt install -y curl git ufw

# The UpCloud firewall handles port filtering, but you can optionally
# configure ufw as an extra layer:
# sudo ufw allow 22/tcp
# sudo ufw allow 80/tcp
# sudo ufw allow 443/tcp
# sudo ufw enable
```

### 2. Install Docker

```bash
# Install Docker using the official convenience script
curl -fsSL https://get.docker.com | sudo sh

# Add your user to the docker group (log out and back in afterwards)
sudo usermod -aG docker $USER

# Verify
docker --version
docker compose version
```

### 3. Install Nginx

```bash
sudo apt install -y nginx

# Remove the default site
sudo rm /etc/nginx/sites-enabled/default
```

### 4. Install Certbot

```bash
sudo apt install -y certbot python3-certbot-nginx
```

### 5. Clone the Repository

```bash
# Create a directory for project deployments
sudo mkdir -p /opt/htdp
sudo chown $USER:$USER /opt/htdp

git clone https://github.com/Jontzii/has-the-dog-pooped.git /opt/htdp
cd /opt/htdp
```

### 6. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and set the following values:

```bash
GOOGLE_CLIENT_ID=<your-google-client-id>
GOOGLE_CLIENT_SECRET=<your-google-client-secret>
APP_URL=https://htdp.jontzi.com

# Generate a strong password for the database
POSTGRES_PASSWORD=$(openssl rand -hex 24)
```

> **Important:** Add `POSTGRES_PASSWORD` to your `.env` file. The Docker
> Compose file reads it and constructs `DATABASE_URL` automatically — you do
> not need to set `DATABASE_URL` yourself.

### 7. Set Up Nginx

```bash
# Copy the site configuration
sudo cp nginx/htdp.jontzi.com.conf /etc/nginx/sites-available/htdp.jontzi.com
sudo ln -sf /etc/nginx/sites-available/htdp.jontzi.com /etc/nginx/sites-enabled/

# Test configuration (will warn about missing SSL certs — that's expected)
sudo nginx -t

# For the initial setup, temporarily comment out the HTTPS server block
# in /etc/nginx/sites-available/htdp.jontzi.com so nginx can start and
# serve the certbot challenge over HTTP.
```

### 8. Obtain SSL Certificate

```bash
# Create the webroot directory for certbot challenges
sudo mkdir -p /var/www/certbot

# Obtain the certificate
# Replace your-email@example.com with your actual email address.
# Let's Encrypt sends certificate expiry reminders to this address.
sudo certbot certonly \
  --webroot \
  -w /var/www/certbot \
  -d htdp.jontzi.com \
  --non-interactive \
  --agree-tos \
  -m your-email@example.com

# Now restore the full nginx config (uncomment the HTTPS server block)
# and reload nginx:
sudo nginx -t && sudo systemctl reload nginx
```

Certbot automatically sets up a systemd timer for renewal. Verify:

```bash
sudo systemctl list-timers | grep certbot
```

Add a post-renewal hook to reload Nginx when certificates are renewed:

```bash
echo '#!/bin/bash
systemctl reload nginx' | sudo tee /etc/letsencrypt/renewal-hooks/post/reload-nginx.sh
sudo chmod +x /etc/letsencrypt/renewal-hooks/post/reload-nginx.sh
```

### 9. Start the Application

```bash
cd /opt/htdp

# Pull the latest image and start all services.
# The app image is pulled from GHCR — no local build needed.
docker compose -f docker-compose.prod.yml up -d

# Verify containers are running
docker compose -f docker-compose.prod.yml ps
```

On first startup:

- The PostgreSQL container runs the init script
  (`scripts/init-db.sql` → `/docker-entrypoint-initdb.d/`) to install
  required extensions.
- The app container runs `prisma migrate deploy` (see the `CMD` in the
  Dockerfile) to create all database tables before starting the server.
- Watchtower starts polling GHCR for new app images every 5 minutes.

### 10. Verify

Open <https://htdp.jontzi.com> in a browser. You should see the app loading
with a valid SSL certificate.

---

## Operations

### Updating the Application

Application updates are **fully automatic**:

1. Merge changes to the `prod` branch.
2. GitHub Actions builds a new Docker image and pushes it to GHCR.
3. Watchtower detects the new image and restarts the app container.
4. On startup the app runs `prisma migrate deploy` to apply any new
   database migrations.

To force an immediate update without waiting for the Watchtower poll:

```bash
cd /opt/htdp
docker compose -f docker-compose.prod.yml pull htdp_app
docker compose -f docker-compose.prod.yml up -d htdp_app
```

### Viewing Logs

```bash
# All services
docker compose -f docker-compose.prod.yml logs -f

# App only
docker compose -f docker-compose.prod.yml logs -f htdp_app

# Watchtower
docker compose -f docker-compose.prod.yml logs -f watchtower

# Nginx
sudo journalctl -u nginx -f
```

### Database Backups

Create a script at `/opt/htdp/scripts/backup-db.sh`:

```bash
#!/bin/bash
set -euo pipefail

BACKUP_DIR="/opt/htdp/backups"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
mkdir -p "$BACKUP_DIR"

docker compose -f /opt/htdp/docker-compose.prod.yml exec -T htdp_db \
  pg_dump -U htdp_user htdp | gzip > "$BACKUP_DIR/htdp-$TIMESTAMP.sql.gz"

# Keep only the last 14 days of backups
find "$BACKUP_DIR" -name "htdp-*.sql.gz" -mtime +14 -delete

echo "Backup saved: $BACKUP_DIR/htdp-$TIMESTAMP.sql.gz"
```

Schedule with cron:

```bash
# Daily backup at 03:00 UTC
echo "0 3 * * * /opt/htdp/scripts/backup-db.sh >> /var/log/htdp-backup.log 2>&1" \
  | crontab -
```

### Stopping the Application

```bash
docker compose -f docker-compose.prod.yml down
```

> **Warning:** Adding `-v` removes the `pgdata` volume and all database data.

---

## Adding New Projects

The VM is designed to host multiple projects. To add another service:

1. **Deploy the project** in its own directory (e.g., `/opt/other-project/`)
   with its own Docker Compose setup, binding to a different host port
   (e.g., `127.0.0.1:3001:3000`).

2. **Add an Nginx server block** for the new hostname:

   ```bash
   sudo cp /etc/nginx/sites-available/htdp.jontzi.com \
           /etc/nginx/sites-available/other.jontzi.com
   # Edit: change server_name, proxy_pass port, and cert paths
   sudo ln -sf /etc/nginx/sites-available/other.jontzi.com \
               /etc/nginx/sites-enabled/
   ```

3. **Obtain an SSL certificate** for the new domain:

   ```bash
   sudo certbot certonly --webroot -w /var/www/certbot \
     -d other.jontzi.com --non-interactive --agree-tos -m you@example.com
   ```

4. **Reload Nginx:**

   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```

Nginx routes each hostname to the correct Docker container based on the
`server_name` directive.

---

## Firewall

The UpCloud firewall (managed via Terraform in `terraform/main.tf`) allows:

| Port | Protocol | Purpose                          |
| ---- | -------- | -------------------------------- |
| 22   | TCP      | SSH                              |
| 80   | TCP      | HTTP (certbot ACME + redirect)   |
| 443  | TCP      | HTTPS                            |

All other inbound traffic is dropped.

---

## Troubleshooting

### Certbot fails to obtain a certificate

- Ensure port 80 is open in the UpCloud firewall.
- Ensure DNS for `htdp.jontzi.com` resolves to the VM's IP.
- Check that Nginx is running: `sudo systemctl status nginx`.
- Ensure the `/.well-known/acme-challenge/` location block is present.

### App container exits immediately

```bash
docker compose -f docker-compose.prod.yml logs app
```

Common causes:

- Missing or invalid `DATABASE_URL` — check `.env`.
- Database not ready — the `depends_on` health check should handle this,
  but verify with `docker compose ps`.

### Database connection refused

- The `db` service must be healthy before the app starts.
- Check `docker compose -f docker-compose.prod.yml ps` for the db health status.
- Ensure `POSTGRES_PASSWORD` in `.env` matches across both services.
