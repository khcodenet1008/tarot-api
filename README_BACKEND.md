# Tarot API

Standalone Next.js 15 App Router API for the existing Veilwalker frontend. It never draws cards: the client sends the exact selected card IDs in display order.

## Local setup

### Docker PostgreSQL

1. Run `docker compose up -d`.
2. Use the local connection values already shown in `.env.example`, or copy `.env.example` to `.env` and update them.
3. Run `npm run prisma:migrate` and `npm run prisma:seed`.
4. Run `npm run dev -- --port 3001`.

The named Docker volume preserves database data. Stop the database with `docker compose stop`. Use `docker compose down` to remove the container without deleting its data.

### Hosted PostgreSQL

1. Create a Neon PostgreSQL project (or any PostgreSQL database).
2. Copy `.env.example` to `.env`.
3. Set `DATABASE_URL` to the provider's pooled runtime URL and `DIRECT_URL` to its direct migration URL. For local development, `DIRECT_URL` may be omitted and Prisma will fall back to `DATABASE_URL`.
4. Run `npm ci`, `npm run prisma:generate`, `npx prisma migrate deploy`, and `npm run prisma:seed`.
5. Run `npm run dev`.

When the frontend runs on a separate origin, add it to `ALLOWED_ORIGINS`. Multiple origins are comma-separated, for example `http://localhost:3000,https://tarot.example.com`.

The seed is idempotent and verifies that the database contains exactly 78 unique frontend-compatible IDs. The frontend calls this service separately; no frontend file is changed.

## API

`GET /api/health` checks API and database availability.

`POST /api/tarot/draw` accepts:

```json
{
  "spreadType": 3,
  "cardIds": ["fool", "cups-ace", "coins-king"],
  "orientations": ["upright", "reversed", "upright"]
}
```

`spreadType` must be `1`, `3`, or `5`; its value must equal both array lengths. Orientations default to upright. IDs must be unique stable slugs from the existing frontend. Successful requests preserve input order, store the reading, and return HTTP 201. Errors use `{ "error": { "code", "message", "details" } }`.

## Vercel and GitHub Actions

Import this directory as its own Vercel project and add `DATABASE_URL` and `DIRECT_URL`. In GitHub, add `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID`. Pull requests test, type-check, and build; pushes to `main` additionally deploy production.

Run migrations separately before deploying schema-dependent code:

```bash
DATABASE_URL="$DATABASE_URL" DIRECT_URL="$DIRECT_URL" npx prisma migrate deploy
```
