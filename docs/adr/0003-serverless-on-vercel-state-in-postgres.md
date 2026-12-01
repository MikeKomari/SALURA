# 0003. Run the API as one Vercel Function, keep all state in Postgres

- **Status:** Proposed
- **Date:** 2026-12-01

## Context
The demo needs a public URL at near-zero cost. Serverless instances share no memory and can stop between requests.

## Decision
We chose **one Vercel Function in `sin1` (Singapore, next to Supabase) plus static console files**, with everything a server would hold in memory stored in Postgres (media, live event outbox, rate-limit counters, per-conversation locks, sessions), over a single always-on server, because it is free to host and survives instance restarts. The same code also runs as a Node server in Docker.

## Alternatives considered
| Option | Why not |
|---|---|
| Always-on VM / Railway / Fly | Monthly cost; one more thing to keep alive for the demo |
| Serverless with in-memory state | Live trace, locks and rate limits break across instances |

## Consequences
- Good: free tier hosting; daily agents run from Vercel Cron.
- Bad: OpenWA (WhatsApp Web) cannot run on Vercel; real WhatsApp needs the Docker deployment.
- Accepted risk: a run is cut off at the function time limit; mitigated by the 90 s run deadline and escalation.
