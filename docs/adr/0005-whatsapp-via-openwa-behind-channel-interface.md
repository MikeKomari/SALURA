# 0005. WhatsApp through OpenWA, behind a channel interface

- **Status:** Proposed
- **Date:** 2026-12-01

## Context
WhatsApp Business Platform (Cloud API) approval can take longer than the competition window.

## Decision
We chose **web chat as the main demo channel and OpenWA (self-hosted WhatsApp Web gateway) as an optional second channel**, both feeding `SaluraService.handleInbound`, over waiting for the Cloud API, because it works immediately and the channel can be swapped later.

## Alternatives considered
| Option | Why not |
|---|---|
| WhatsApp Cloud API now | Business verification and template approval timeline |
| Web chat only | No proof the agent works on the real channel |

## Consequences
- Good: same agent for every channel; replies go back on the channel the customer used.
- Bad: OpenWA is unofficial; numbers can be restricted; webhook payload not yet verified against a running instance.
- Accepted risk: OpenWA for demo and pilots only; production moves to the Cloud API (Meta fees passed through, BRD §10.1).
