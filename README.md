# has-the-dog-pooped

> **Note:** This app is no longer in active development.

Simple app for tracking the poops (and feeding) of my dog.

## Prerequisites

- **Node.js** v24 or later ([download](https://nodejs.org/))
- **Yarn** v1.22 ([npm install -g yarn](https://classic.yarnpkg.com/en/docs/install))
- **Docker** (for local database setup, [download](https://www.docker.com/products/docker-desktop/))

## Getting Started

### 1. Install dependencies

```bash
yarn install
```

### 2. Set up environment variables

Copy the example environment file and fill in the required values:

```bash
cp .env.example .env
```

### 3. Set up the database

#### Local development (Docker)

Run the provided setup script to start a PostgreSQL container, create the
database and user, and print the `DATABASE_URL` to paste into your `.env`:

```bash
./scripts/setup-local-db.sh
```

Copy the printed `DATABASE_URL` value into your `.env` file.

> The script stores the generated password in a `.local-db-password` file
> (gitignored) so that re-running the script always uses the same credentials.

#### Cloud / production

Create a PostgreSQL database and run the following SQL commands (substituting
your own values for `<password>`, database name, and username):

```sql
-- Run as a superuser (e.g. the default postgres user)
CREATE USER htdp_user WITH PASSWORD '<password>';
CREATE DATABASE htdp OWNER htdp_user;
GRANT ALL PRIVILEGES ON DATABASE htdp TO htdp_user;

-- Connect to the htdp database, then grant schema access:
\c htdp
GRANT ALL ON SCHEMA public TO htdp_user;
```

Set the `DATABASE_URL` environment variable:

```
DATABASE_URL=postgresql://htdp_user:<password>@<host>:<port>/htdp
```

### 4. Apply the database schema

```bash
yarn db:push
```

Generate the Prisma client:

```bash
yarn db:generate
```

### 5. Start the development server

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

## Infrastructure (UpCloud)

The `terraform/` directory contains a Terraform configuration that provisions
the cheapest general-purpose VM available in UpCloud's Helsinki zone
(`fi-hel1`). The configuration creates:

- **Server** — `DEV-1xCPU-1GB` plan (1 vCPU, 1 GB RAM, 25 GB disk, Ubuntu
  24.04 LTS).
- **Firewall** — Inbound rules that accept SSH (22), HTTP (80), and HTTPS (443)
  and drop all other inbound traffic.

For the full production deployment guide (Docker, Nginx, SSL, database), see
[docs/production-setup.md](docs/production-setup.md).

### Prerequisites

- [Terraform](https://developer.hashicorp.com/terraform/install) v1.5 or later.
- An [UpCloud](https://www.upcloud.com/) account with API credentials.

### Usage

#### 1. Export UpCloud credentials

```bash
export UPCLOUD_USERNAME="your_upcloud_username"
export UPCLOUD_PASSWORD="your_upcloud_password"
```

#### 2. Configure variables

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars and set your hostname and SSH public key(s).
```

#### 3. Initialise and apply

```bash
terraform init
terraform plan
terraform apply
```

After `apply` completes, Terraform prints the server's public IP address:

```
Outputs:

server_hostname = "has-the-dog-pooped"
server_id       = "<uuid>"
server_ip       = "<public-ip>"
```

#### 4. Tear down

```bash
terraform destroy
```

> **Note:** The `terraform.tfvars` file and Terraform state files
> (`*.tfstate`) are gitignored. Do not commit them.

## Tech Stack

- **Framework:** [TanStack Start](https://tanstack.com/start) with React 19
- **Build Tool:** Vite 8
- **Language:** TypeScript (strict mode)
- **Database:** PostgreSQL via [Prisma 7](https://www.prisma.io/)
- **Styling:** Tailwind CSS v4
