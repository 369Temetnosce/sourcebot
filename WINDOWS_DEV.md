# Windows Development Guide

This guide outlines the specific steps required to run Sourcebot in a Windows environment, addressing common issues and workarounds.

## Prerequisites

1.  **Node.js**: Version 22.20.0 or higher.
2.  **Yarn**: Enabled via Corepack (`corepack enable`) or installed globally.
3.  **Docker Desktop**: Must be installed and running for PostgreSQL and Redis.
4.  **Go**: (Optional but recommended) Required to build the `zoekt` search service. If you don't have Go, you must skip the search service.

## Quick Start (Windows)

### 1. Environment Setup

1.  Clone the repository.
2.  Install dependencies:
    ```powershell
    yarn install
    ```
3.  Ensure Docker Desktop is running.
4.  Start the database dependencies:
    ```powershell
    docker compose -f docker-compose-dev.yml up -d
    ```

### 2. Configuration

1.  Create a `config.json` file in the root directory (you can copy from `configs/basic.json`).
2.  Update `.env.development`:
    *   Uncomment `CONFIG_PATH` and point it to your `config.json` (use absolute path or `${PWD}` if your shell supports it, but be careful with Windows paths).
    *   Ensure `DATABASE_URL` matches the one in `docker-compose-dev.yml`.

### 3. Database Initialization

You need to push the schema and seed the default organization:

```powershell
yarn dev:prisma:db:push
yarn workspace @sourcebot/db tsx prisma/seed-default-org.ts
```

*Note: If `seed-default-org.ts` doesn't exist, ensure you have the script that upserts the default Org with ID `1` and domain `~`.*

### 4. Running the Application

**Option A: Full Stack (Requires Go)**
If you have Go installed and `zoekt` built:
```powershell
yarn dev
```

**Option B: No Search (Windows Workaround)**
If you don't have Go or `zoekt` fails to build, run the services excluding `zoekt` and `dev:zoekt`:

```powershell
yarn concurrently --kill-others --names "worker,web,mcp,schemas" "yarn dev:backend" "yarn dev:web" "yarn watch:mcp" "yarn watch:schemas"
```

## Troubleshooting

*   **404 Not Found on Web**: This usually means the default organization is missing from the database. Run the seed script in Step 3.
*   **Database Connection Errors**: Ensure Docker is running and port 5432/6379 are not blocked.
*   **$PWD Error**: If you see errors about `$PWD` in package.json scripts, replace them with `cross-env` usage or absolute paths.

## Session History
*   **Dec 2, 2025**: Fixed Windows path issues in `package.json`, created `seed-default-org.ts` to fix 404s, and established the "No Search" run command for environments without Go.
