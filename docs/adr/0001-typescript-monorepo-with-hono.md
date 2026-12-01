# 0001. One TypeScript pnpm monorepo, API on Hono

- **Status:** Proposed
- **Date:** 2026-12-01

## Context
A small team had about three weeks to ship an agent, an API and an ops console. The WhatsApp gateway (OpenWA) is also TypeScript.

## Decision
We chose **one TypeScript (Node 22) pnpm workspace** (`apps/api`, `apps/web`, `packages/agent`, `packages/db`, `packages/eval`) with **Hono** for the API over a Python (LangGraph) backend, because one language end to end lets zod schemas serve as both tool definitions and API validation, and Hono runs unchanged on Node and as a Vercel Function.

## Alternatives considered
| Option | Why not |
|---|---|
| Python + LangGraph backend, React console | Two languages, duplicated types; framework hides the audit trail we need to show |
| Next.js full stack | Ties the API to one host; the agent runtime also has to run as a plain Node server (Docker) |

## Consequences
- Good: shared types, one test runner (Vitest), one build.
- Bad: no off-the-shelf agent framework; the loop is our own code (`packages/agent/src/orchestrator.ts`).
- Accepted risk: maintaining a custom agent loop, because full control of every step and its audit record is a core product feature.
