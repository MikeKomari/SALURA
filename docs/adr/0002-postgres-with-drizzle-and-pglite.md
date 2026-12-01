# 0002. Postgres for all data, PGlite for local runs and tests

- **Status:** Accepted
- **Date:** 2026-12-01

## Context
Orders, stock, credit and payments need transactions and constraints. Tests and the evaluation must start from a clean, seeded database many times per run.

## Decision
We chose **Postgres** (Supabase in production) with **Drizzle ORM**, and **PGlite** (embedded Postgres) when `DATABASE_URL` is blank, over SQLite, because the same SQL runs in production, local development, tests and the evaluation.

## Alternatives considered
| Option | Why not |
|---|---|
| SQLite | Different SQL dialect from production; no row level security |
| Postgres + pgvector for product synonyms | Not needed at 30 products; see ADR 0006 |

## Consequences
- Good: one dialect everywhere; migrations in `packages/db/migrations`; row level security turned on (`0001_enable_rls.sql`).
- Bad: migrations are a manual step before deploy (`pnpm db:migrate`); the Vercel function never migrates on start-up.
- Accepted risk: single tenant (one distributor per database), because multi-tenancy is out of scope for the MVP.
