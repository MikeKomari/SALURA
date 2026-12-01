# SALURA — Technical Specification Document (TSD)

**Product:** SALURA, an AI order-to-cash agent for Indonesian FMCG distributors
**Version:** 0.2 (draft) | **Date:** 1 Dec 2026 | **Companion:** SALURA BRD v0.2, SALURA PRD v0.2
**Scope:** Competition MVP only. No production SaaS, billing, or multi-tenant hardening.

---

## 1. Document Information

| Field | Value |
|-------|-------|
| Version | 0.2 |
| Status | Draft |
| Author | SALURA team |
| Audience | Developer (solo build), competition judges |
| Scope | Competition MVP — order intake, validation, approval, dashboard, evaluation |

---

## 2. Executive Summary

SALURA is an AI agent that lives inside a distributor's existing WhatsApp channel. A warung owner sends a text, voice note, or photo of a handwritten order; the agent transcribes and extracts a structured order, validates it against stock and credit, resolves exceptions (substitution, over-limit split) with the minimum human involvement, and drives risky actions through an approval queue. The human-facing surface is an ops console — approval queue, dashboard, live agent trace — not a chat UI.

This document fixes the technical decisions for the competition build: a TypeScript monorepo, web chat as the main channel with a self-hosted OpenWA gateway for WhatsApp behind the same channel interface, a planner/executor agent loop over a typed tool layer, Postgres for all data (PGlite when no database URL is set), lexical retrieval (BM25 and trigram) instead of a vector store, and a replayable evaluation harness. Dates and interview milestones from the BRD/PRD are ignored; build order is dependency-driven only.

---

## 3. Scope

### 3.1 In Scope (MVP)

- Order intake (text, voice note, photo) through the web chat, and through WhatsApp via OpenWA on a self-hosted deployment.
- Indonesian speech-to-text (slang + English mixing).
- Structured order extraction: line items, quantities, units, delivery notes.
- Catalog SKU matching with confidence; "yang biasa" resolution from order history.
- Stock check + reserve; credit-limit check; substitute proposal; over-limit split/hold.
- Price-tier application (never invent prices).
- Autonomy modes (suggest-only / auto / approve) with an approval queue and full audit log.
- Ops console: approval queue, metrics dashboard, evaluation scoreboard, live agent trace.
- Synthetic dataset + evaluation harness (accuracy, pass^k reliability, cost per order).
- Public repository and public live URL.

### 3.2 Out of Scope (MVP)

- Real distributor data (the demo uses synthetic data; real data can be loaded through CSV or Google Sheets import).
- Document matching (surat jalan) and collections — thin slice only, P1/P2.
- Tax invoicing, payments, logistics, ERP replacement, non-Indonesian markets.
- Production WhatsApp Cloud API migration (OpenWA is the demo harness; Cloud API is a later adapter swap).
- Billing, auth for paying tenants, multi-tenancy hardening.

---

## 4. Requirements

### 4.1 Functional Requirements (traceable to PRD FR-IDs)

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| FR-1 | Receive text, voice, and photo orders over web chat and OpenWA | P0 | Message arrives (REST or webhook) and is normalized; the reply goes back on the same channel |
| FR-2 | Transcribe Indonesian voice with slang/English mixing | P0 | Voice note → text with item/quantity correctly parsed |
| FR-3 | Extract line items, quantities, units, delivery notes | P0 | Structured order matches ground truth ≥ 90% on test set |
| FR-4 | Resolve "yang biasa" from order history | P0 | Reference resolves to the customer's prior items |
| FR-5 | Ask one clarifying question on ambiguity, never guess | P0 | Ambiguous item triggers exactly one targeted question |
| FR-6 | Match free-text names to SKUs with confidence | P0 | Confidence score returned per match; low confidence escalates |
| FR-7 | Check stock and reserve on confirmation | P0 | Order blocked when stock insufficient; reserve on confirm |
| FR-8 | Propose substitute on out-of-stock, wait for consent | P0 | No order change without customer consent |
| FR-9 | Check credit limit vs unpaid balance | P0 | Over-limit order does not auto-confirm |
| FR-10 | Split/hold over-limit orders, request owner approval | P0 | Approval queue entry with clear reason |
| FR-11 | Apply customer price tier, never invent prices | P0 | Every price traced to the price list |
| FR-12 | Autonomy modes per action | P0 | Owner can set suggest/auto/approve per action class |
| FR-13 | Approval queue (approve/edit/reject) | P0 | One-tap decision writes back to the order |
| FR-14 | Audit log for every tool call, decision, approval | P0 | Full replayable trace |
| FR-21 | Metrics dashboard (handled, STR, minutes saved, errors, cost) | P0 | Live numbers, not mockups |
| FR-22 | Evaluation scoreboard (accuracy, pass^k) | P0 | Runs against the eval harness |
| FR-23 | Live agent trace beside the conversation | P0 | Every tool call + reasoning visible in order |

### 4.2 Non-Functional Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-1 | Text reply latency | < 10 s |
| NFR-2 | Voice handling latency | < 20 s |
| NFR-3 | Reliability | Reported over pass^k (k = 5), not a single run |
| NFR-4 | Cost observability | Cost per order logged and surfaced |
| NFR-5 | Security | Secrets in env; scoped OpenWA keys; immutable audit log |
| NFR-6 | Language | Indonesian first, English mixing |
| NFR-7 | Deployment | Public live URL + public repository |

---

## 5. Technical Design

### 5.1 Architecture Overview

Diagrams: [L0 context](architecture/L0-context.puml) · [L1 containers](architecture/L1-containers.puml) · [order intake sequence](architecture/seq-order-intake.puml).

**L0.** SALURA is one system used by warung owners (web chat or WhatsApp) and by the distributor's owner and admins (ops console). It calls an LLM provider, a speech-to-text provider and a vision provider, all OpenAI-compatible, and reads Google Sheets for data import.

**L1.** The ops console (`apps/web`, static files) talks REST/JSON and Server-Sent Events to one API (`apps/api`, Hono), which also hosts the agent runtime (`packages/agent`). All state lives in Postgres (`packages/db`): business data plus media, the live event outbox, rate-limit counters, per-conversation locks and sessions. In the public demo the API is one Vercel Function in `sin1` next to Supabase, and Vercel Cron triggers the daily agents (08:00 and 09:00 WIB). The same code runs as a Node server in Docker on port 8787, where the optional OpenWA container provides WhatsApp. Channels sit behind one interface (`apps/api/src/channels.ts`); the agent never talks to WhatsApp directly.

### 5.2 Stack

| Layer | Choice | Why | ADR |
|-------|--------|-----|-----|
| Language / workspace | TypeScript (ESM), Node.js 22, pnpm workspace | One language end to end; zod schemas shared by tools and API | [0001](adr/0001-typescript-monorepo-with-hono.md) |
| Frontend | React 19, React Router, TanStack Query, Tailwind CSS 4, Motion, Vite | Static files, served by CDN or by the API | [0001](adr/0001-typescript-monorepo-with-hono.md) |
| Backend | Hono (`@hono/node-server`); Vercel Function via Build Output API (esbuild) | Same code on Node and serverless | [0003](adr/0003-serverless-on-vercel-state-in-postgres.md) |
| Agent orchestration | Custom planner/executor loop (`orchestrator.ts`), max 12 steps, 90 s deadline | Full control of every step and its audit record | [0001](adr/0001-typescript-monorepo-with-hono.md) |
| Database | Postgres (Supabase in production); PGlite when `DATABASE_URL` is blank (local, tests, evaluation) | One SQL dialect everywhere | [0002](adr/0002-postgres-with-drizzle-and-pglite.md) |
| ORM / validation | Drizzle ORM with `postgres.js`; zod | Typed queries; zod also generates tool JSON schemas | [0002](adr/0002-postgres-with-drizzle-and-pglite.md) |
| Channel | Web chat; WhatsApp via OpenWA (optional, Docker only) | Works now; swap to WhatsApp Cloud API later | [0005](adr/0005-whatsapp-via-openwa-behind-channel-interface.md) |
| LLM | Any OpenAI-compatible endpoint; default Nous Portal `deepseek/deepseek-v4.1-flash`, native or prompt-based tool calls | Model swappable by config; cost per order | [0004](adr/0004-openai-compatible-llm-default-deepseek-v4-1-flash.md) |
| STT | OpenAI-compatible: `/audio/transcriptions` (e.g. Groq Whisper) or an audio chat model (`STT_API`) | Provider choice by config | — |
| Vision | OpenAI-compatible chat model that accepts images | Reads order photos, receipts, surat jalan | — |
| Retrieval | BM25 over policy sections; trigram matching for products | Small Indonesian corpus; no embedding provider | [0006](adr/0006-lexical-retrieval-bm25.md) |
| Tests | Vitest (scripted model, no key needed); `packages/eval` for pass^k | — | — |

### 5.3 Component Design

#### 5.3.1 Channel abstraction

**Purpose:** Isolate messaging so web chat and WhatsApp feed the same `SaluraService.handleInbound`, and OpenWA can later be swapped for the Cloud API.

**Responsibilities:** normalize inbound (text / voice / image / buttons) into a `Message` envelope; send outbound via templates or free-form; track the 24h-window and template constraints (not relevant on OpenWA, relevant on Cloud API later).

**Dependencies:** OpenWA REST API + webhooks (HMAC-SHA256 signature).

#### 5.3.2 Agent orchestrator

**Purpose:** Planner/executor loop — reason, select tool, call tool, read result, replan — with a validation gate before any write.

**Dependencies:** tool registry, memory (short + long term), audit log, model client.

#### 5.3.3 Tool layer

Typed tool definitions (name, zod schema, side-effect class) registered per toolset. Reads are side-effect-free; writes go through the domain rules in `packages/agent/src/domain/`; external sends use approved templates and the autonomy policy.

| Group (file in `packages/agent/src/tools/`) | Tools | Writes or sends |
| --- | --- | --- |
| Order desk (`order-tools.ts`) | `get_customer_profile`, `transcribe_audio`, `read_order_image`, `search_catalog`, `check_stock`, `check_credit`, `search_policies` | Read only |
| | `draft_order`, `confirm_order`, `split_order`, `request_approval`, `cancel_order`, `record_promise_to_pay`, `record_payment`, `report_delivery_problem`, `escalate_to_human` | Write |
| Proactive sales (`proactive-tools.ts`) | `get_reorder_candidates` · `send_reorder_nudge` | Read · External |
| Delivery checks (`delivery-tools.ts`) | `read_delivery_document`, `search_catalog` · `compare_delivery`, `propose_invoice_adjustment` · `draft_staff_query` | Read · Write · External |
| Collections (`collection-tools.ts`) | `get_overdue_invoices` · `draft_reminder` | Read · External |

What each tool does: README, section "Tools".

### 5.4 Data Model

Postgres, 30 tables, defined in `packages/db/src/schema.ts` with migrations in `packages/db/migrations`. Diagram: [erd.puml](architecture/erd.puml).

| Area | Tables |
|------|--------|
| Catalog | `products`, `product_units`, `product_prices`, `product_synonyms`, `product_substitutes`, `stock` |
| Order to cash | `customers`, `orders`, `order_items`, `invoices`, `payments`, `bank_statement_lines`, `reminders`, `delivery_checks` |
| Agent and control | `approvals`, `autonomy_policies`, `agent_runs`, `audit_log`, `messages`, `conversation_state`, `staff`, `settings`, `eval_reports` |
| Platform (serverless state) | `users`, `sessions`, `media`, `events`, `rate_limits`, `conversation_locks` |

### 5.5 API (consumed by the ops console)

| Endpoint | Purpose |
|----------|---------|
| `POST /webhooks/openwa` | Inbound messages from OpenWA |
| `GET /api/orders` | List orders (filter by status / needs-approval) |
| `GET /api/orders/:id` | Order detail + agent trace |
| `POST /api/approvals/:id/approve` | One-tap approve |
| `POST /api/approvals/:id/reject` | Reject with reason |
| `POST /api/approvals/:id/edit` | Edit then approve |
| `GET /api/dashboard/metrics` | STR, minutes saved, errors, cost/order |
| `GET /api/eval/scoreboard` | Accuracy + pass^k results |
| `GET /api/traces/:orderId` | Live tool-call trace |

---

## 6. Security Considerations

### 6.1 Authentication / Authorization

- OpenWA API keys scoped to the session (and chat) the agent uses — the agent must not reach the whole account.
- Ops console: owner vs viewer roles for approval actions.

### 6.2 Data Protection

- Synthetic data only — no real customer PII in the demo.
- Secrets (OpenWA key, model keys, DB URL) in environment config, never committed.

### 6.3 Audit Logging

- Immutable append-only log: every tool call, decision, and approval, with confidence and reasoning.

---

## 7. Error Handling

| Category | Strategy |
|----------|----------|
| Tool failure / timeout | Retry once, then escalate to approval queue with the reason |
| Low confidence (SKU match, extraction) | One clarifying question; never silent guess |
| Channel disconnect (OpenWA) | Reconnect with backoff; surface session status in console |
| Validation failure before write | Block the write, log, return to planner |

---

## 8. Testing / Evaluation Strategy

- Dataset: ~100 synthetic messages (text, voice, photo) with ground-truth orders — slang, abbreviations, ambiguity, out-of-stock, over-limit, seeded delivery mismatches.
- Metrics: item/quantity accuracy, exception-handling success, mismatch detection, straight-through rate, cost per order.
- Reliability: run each case 5 times, report consistency (pass^k).
- Baseline: time a human entering the same orders manually.

---

## 9. Deployment

| Environment | How | Database |
|-------------|-----|----------|
| Local | `pnpm dev` (API on port 8787) | PGlite in `./data/pglite`, or `DATABASE_URL` |
| Public demo | Vercel: static console + one Node function in `sin1`; build `pnpm build:vercel`; crons 08:00 and 09:00 WIB | Supabase (transaction pooler, port 6543) |
| Self-hosted | `docker compose up -d --build`; add `--profile whatsapp` for OpenWA | `DATABASE_URL`, or PGlite in the `/app/data` volume |

Migrations are a manual step (`pnpm db:migrate`) before deploying a version that needs them; the function never migrates on start-up. Steps: [runbook → Deploy](runbook.md#deploy). Every environment variable: `.env.example` and `SETUP.md`.

## 10. Rollback

- **Vercel:** promote the last good deployment. **Docker:** check out the last good commit and rebuild.
- **Database:** no down-migrations; reverse with a new forward migration or a Supabase backup restore.

Details: [runbook → Roll back](runbook.md#roll-back).

## 11. Observability

| Signal | Where | Exists today |
|--------|-------|--------------|
| Every message, thought, tool call, refusal, approval, reply | `audit_log`, live in the console (**Jejak agen**) via SSE | Yes |
| Run status, steps, tokens, cost | `agent_runs`; dashboard cost per order when `LLM_PRICE_*` is set | Yes |
| Liveness | `GET /health` (does not check the database) | Yes |
| WhatsApp session | `GET /api/channels/status` | Yes |
| Reliability | `pnpm eval` report (pass@1, pass^k), **Evaluasi** page | Yes |
| Alerts on failed runs, cron, database errors | — | **No** (gap) |

What breaks and what happens then: [failure modes](failure-modes.md).

## 12. Decisions

See the [ADR index](adr/README.md). ADRs 0001–0007 are Proposed until confirmed.

## 13. Open Questions

- OPEN QUESTION: tokens per agent run and runs per confirmed order, to confirm the Rp292 AI budget (BRD §10.3).
- OPEN QUESTION: OpenWA webhook payload and signature header, not yet verified against a running instance.
- OPEN QUESTION: alerting channel and owner for failed runs and missed crons.

## 14. References

- SALURA BRD v0.2
- SALURA PRD v0.2
- OpenWA — https://github.com/rmyndharis/OpenWA (unofficial WhatsApp API gateway)
- OpenWA risk guidance (ban risk, safe-sending) — README "Before you connect a number"

---

## Appendix A. Glossary

| Term | Definition |
|------|------------|
| STR | Straight-through rate — orders completed with no human edit |
| pass^k | Same task passing across k repeated runs |
| surat jalan | Indonesian delivery note / waybill |
| nota | Invoice / receipt |
| warung | Small family-owned shop (the end customer) |
| OpenWA | Self-hosted unofficial WhatsApp API gateway |
