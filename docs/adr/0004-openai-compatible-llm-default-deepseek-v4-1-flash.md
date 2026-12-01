# 0004. Any OpenAI-compatible LLM endpoint; default DeepSeek V4.1 Flash

- **Status:** Proposed
- **Date:** 2026-12-01

## Context
The business case needs AI cost at or under about Rp292 per order (BRD §10). A prompt uses about 23.000 tokens.

## Decision
We chose an **OpenAI-compatible client** (`LLM_BASE_URL`, `LLM_MODEL`, native or prompt-based tool calls) with **`deepseek/deepseek-v4.1-flash` via Nous Portal** as the default, over a provider-specific SDK, because the model can be swapped by configuration when price or quality changes.

## Alternatives considered
| Option | Why not |
|---|---|
| A frontier model via its own SDK | Several times the cost per order; lock-in |
| A self-hosted open model | GPU cost and operations for a small team |

## Consequences
- Good: about Rp130 per prompt at DeepSeek peak list price (BRD §10.2); `pnpm check:llm` tests a new endpoint.
- Bad: tool-call quality varies by model; re-run `pnpm eval` after any model change.
- Accepted risk: one provider at a time with no automatic failover, because a failed run escalates to a human and the customer gets a fallback reply.
