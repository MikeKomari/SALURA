# 0007. Monthly subscription tiered by order volume

- **Status:** Proposed
- **Date:** 2026-12-01

## Context
The economic buyer compares SALURA with an admin's salary (about Rp6 jt/month in Kota Bekasi). AI cost scales with orders.

## Decision
We chose **three monthly plans by order volume** (Mulai Rp1,49 jt / 1.000 orders, Tumbuh Rp2,99 jt / 3.000, Distributor Rp5,99 jt / 8.000), **Rp800 per order above quota**, a **Rp2,5 jt one-off setup fee**, and WhatsApp fees passed through, over pure per-order pricing, because a fixed monthly price is easy to compare with a salary while the quota caps our AI cost exposure. Details: BRD §10.

## Alternatives considered
| Option | Why not |
|---|---|
| Pure pay per order | Unpredictable bill for the distributor; harder to compare with a salary |
| Flat price, unlimited orders | Large distributors could make AI cost exceed revenue |

## Consequences
- Good: margin after AI of about 61-80% if AI cost stays at Rp292 per order.
- Bad: margin depends on prompts per order; the Distributor plan is most sensitive.
- Accepted risk: prices set before measuring real prompts per order, because the cost is measurable from `agent_runs` before the first pilot (BRD §10.3).
