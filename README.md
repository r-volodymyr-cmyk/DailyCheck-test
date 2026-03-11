# DailyCheck Test Task

Full implementation with:
- PostgreSQL in Docker
- CSV import
- n8n workflow (manual + daily schedule)
- Next.js UI
- Prisma ORM
- API routes in Next.js (backend layer) used by UI

## Quick Start (from scratch)

### 0) Prerequisites
- Docker
- Node.js 18+
- npm

### 1) Start PostgreSQL in Docker

```bash
docker compose up -d postgres
```

### 2) Init DB schema + import CSV

```bash
docker exec -i dailycheck-postgres psql -U dailycheck -d dailycheck -f /docker-entrypoint-initdb.d/01-schema.sql
docker exec -i dailycheck-postgres psql -U dailycheck -d dailycheck -f /data/import.sql
```

### 3) Start n8n

```bash
docker compose up -d n8n
```

Open `http://localhost:5678`.

### 4) Configure Postgres credentials in n8n

Create Postgres credentials:
- **Host**: `postgres`
- **Database**: `dailycheck`
- **User**: `dailycheck`
- **Password**: `dailycheck`
- **Port**: `5432`

Optionally rename to `DailyCheck Postgres` (workflow.json references this name).

### 5) Import workflow

Import `n8n/workflow.json` and ensure both Postgres nodes use your credentials.

### 6) Prepare env for Next.js + Prisma

Create `.env`:

```bash
DATABASE_URL=postgres://dailycheck:dailycheck@localhost:5432/dailycheck
```

### 7) Generate Prisma client + install deps

```bash
npm install
npx prisma generate
```

### 8) Run UI (with realtime updates)

```bash
npm run dev
```

Open `http://localhost:3000`.

Pages:
- `/` Dashboard
- `/issues` Issues table
- `/account/[accountId]` Account detail

## How the data flows

1. CSV is loaded into Postgres with `db/import.sql`.
2. n8n runs SQL checks and writes to:
   - `issues`
   - `account_checks`
   - `account_logs`
3. Next.js UI calls **API routes** (backend layer):
   - `GET /api/dashboard`
   - `GET /api/issues`
   - `GET /api/account/:accountId`
4. API routes read data using Prisma and return JSON.
5. A lightweight Socket.IO server watches DB changes and triggers `router.refresh()` on the UI.

## How to verify Schedule Trigger works

Option A (wait for next run):
- The schedule is set to run daily at **08:00** (server timezone: `Europe/Kiev`).
- Check `Executions` in n8n after 08:00.
- Verify new rows in `account_logs` with latest timestamp:

```bash
docker exec -i dailycheck-postgres psql -U dailycheck -d dailycheck -c "SELECT * FROM account_logs ORDER BY checked_at DESC LIMIT 3;"
```

Option B (change schedule to run soon):
1. Open the workflow.
2. Click **Schedule Trigger** node.
3. Temporarily set it to run every minute (or set a time a few minutes ahead).
4. Save and activate workflow.
5. Verify new execution appears in `Executions` and new rows in `account_logs`.

## Realtime UI updates
The UI auto-refreshes when new rows are written into `issues` or `account_logs`.\n\nTo check:\n1. Open `/issues` in the browser.\n2. Run the workflow manually in n8n.\n3. The list should update within ~5 seconds without reloading.

## Notes
- `db/schema.sql` + `db/import.sql` are only for initial DB setup + CSV load.
- Prisma is used by Next.js API routes to read data.
- n8n writes to the DB; UI shows the latest data without server restart.

## Files delivered

- `db/schema.sql` – database schema
- `db/import.sql` – CSV import + accounts/campaigns extraction
- `prisma/schema.prisma` – ORM schema
- `n8n/workflow.json` – workflow export
- Next.js app in `app/` + `lib/`

## Notes on edge cases
The workflow SQL handles:
- Missing prev_7_days (NULL sums)
- NULL metric values (COALESCE)
- Division by zero (NULLIF)
