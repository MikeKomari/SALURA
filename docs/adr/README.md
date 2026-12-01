# Architecture decision records

Why we chose X over Y. One decision per file. Accepted ADRs are binding; change one by writing a new ADR that supersedes it.

| # | Title | Status | Date |
|---|---|---|---|
| [0001](0001-typescript-monorepo-with-hono.md) | One TypeScript pnpm monorepo, API on Hono | Accepted | 2026-12-01 |
| [0002](0002-postgres-with-drizzle-and-pglite.md) | Postgres for all data, PGlite for local runs and tests | Accepted | 2026-12-01 |
| [0003](0003-serverless-on-vercel-state-in-postgres.md) | Run the API as one Vercel Function, keep all state in Postgres | Accepted | 2026-12-01 |
| [0004](0004-openai-compatible-llm-default-deepseek-v4-1-flash.md) | Any OpenAI-compatible LLM endpoint; default DeepSeek V4.1 Flash | Accepted | 2026-12-01 |
| [0005](0005-whatsapp-via-openwa-behind-channel-interface.md) | WhatsApp through OpenWA, behind a channel interface | Accepted | 2026-12-01 |
| [0006](0006-lexical-retrieval-bm25.md) | Lexical retrieval (BM25, trigram), no vector store | Accepted | 2026-12-01 |
| [0007](0007-volume-tiered-subscription-pricing.md) | Monthly subscription tiered by order volume | Accepted | 2026-12-01 |
