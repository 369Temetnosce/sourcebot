# Windows Development Guide

This guide outlines the specific steps required to run Sourcebot in a Windows environment, **including full search capabilities** (Zoekt).

## Prerequisites

1.  **Node.js**: Version 22.20.0 or higher.
2.  **Yarn**: Enabled via Corepack (`corepack enable`) or installed globally.
3.  **Docker Desktop**: Must be installed and running for PostgreSQL and Redis.
4.  **Go**: Required for search. Install via `winget install GoLang.Go` or download from [go.dev](https://go.dev).
5.  **Universal Ctags**: Required for symbol indexing. Install via `winget install UniversalCtags.Ctags`.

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

### 2. Build Search Engine (Zoekt)

To enable search, you must compile the Zoekt binaries manually:

1.  Open a terminal in the project root.
2.  Run the following command (ensure Go is in your PATH):
    ```powershell
    cd vendor/zoekt
    go install ./cmd/zoekt-git-index ./cmd/zoekt-webserver
    ```
    This will install `zoekt-git-index.exe` and `zoekt-webserver.exe` to your `%USERPROFILE%\go\bin` directory.

### 3. Configuration

1.  Create a `config.json` file in the root directory (copy from `configs/basic.json`).
2.  Update `.env.development`:
    *   **CRITICAL**: Set `DATA_CACHE_DIR` to an **absolute path** (e.g., `D:/Dropbox/projects/sourcebot/.sourcebot`) to avoid writing to the drive root.
    *   Set `CONFIG_PATH` to the absolute path of your `config.json`.
    *   Set `ZOEKT_GIT_INDEX_PATH` to the absolute path of the built binary (e.g., `C:/Users/YourUser/go/bin/zoekt-git-index.exe`).

    ```env
    DATA_CACHE_DIR="D:/Path/To/Your/Project/.sourcebot"
    CONFIG_PATH="D:/Path/To/Your/Project/config.json"
    ZOEKT_GIT_INDEX_PATH="C:/Users/User/go/bin/zoekt-git-index.exe"
    ```

3.  Update `package.json` (Optional if you want `yarn dev` to work out of the box):
    *   Modify the `dev:zoekt` script to point to the absolute path of `zoekt-webserver.exe`.
    *   Example: `"dev:zoekt": "yarn with-env C:/Users/User/go/bin/zoekt-webserver.exe -index .sourcebot/index -rpc"`

### 4. Database Initialization

Push schema and seed default data:

```powershell
yarn dev:prisma:db:push
yarn workspace @sourcebot/db tsx prisma/seed-default-org.ts
```

### 5. Running the Application

Run the full stack:

```powershell
yarn dev
```

This will start:
*   **Worker**: Background indexing service (Port 3060).
*   **Web**: Frontend interface (Port 3001).
*   **Zoekt**: Search engine (Port 6070).

## Troubleshooting

*   **"Destination path already exists" Error**: If indexing fails with this git error, delete the `.sourcebot/repos` directory manually and restart the application.
*   **Zoekt Argument Errors**: If `zoekt-git-index` fails with weird path parsing, ensure paths in `packages/backend/src/zoekt.ts` are wrapped in quotes.
*   **Permission Denied**: Avoid putting the project or `DATA_CACHE_DIR` inside a synced folder like Dropbox if possible, as file locking can interfere with git operations.

## Session History
*   **Dec 4, 2025**: Enabled full search on Windows. Installed Go/Ctags, built Zoekt binaries, fixed path quoting in `zoekt.ts`, fixed absolute path config for `DATA_CACHE_DIR`, and automated repo indexing.
*   **Dec 2, 2025**: Initial Windows setup, fixed `package.json` scripts, created seed script.
