# SALURA: Product Requirements Document (PRD)

**Version:** 0.2 (draft) | **Date:** 1 Dec 2026 | **Companion:** SALURA BRD v0.2 SALURA stands for Smart Agent for Line-items, Updates, Reminders & Approvals.

---

## 1. Product overview

SALURA is an AI agent for Indonesian FMCG distributors. It receives customer messages, builds and validates orders, resolves exceptions, matches delivery documents, and follows up on payments. It acts through tools against the distributor's data and asks a human to approve risky steps.

**Not a chatbot:** every flow ends in a real state change (order, reserved stock, claim, reminder), checked against a database.

## 2. Users

| Persona | Needs |
| --- | --- |
| **Pak Budi**, distributor owner | Fewer errors, visibility, faster collection |
| **Mbak Rina**, order desk admin | Review agent drafts, fix edge cases quickly |
| **Bu Sari**, warung owner | Order by voice or photo, get fast confirmation |
| **Dedi**, warehouse lead | Clear picking list, mismatch alerts |

## 3. Core user stories

1. As Bu Sari, I send a voice note and receive a clear order summary to confirm.
2. As Mbak Rina, I see only the orders that need me, with the reason.
3. As Pak Budi, I see time saved, errors caught and overdue amounts.
4. As Dedi, I get a flagged mismatch when delivered quantities differ from the order.
5. As Pak Budi, I set what the agent may do alone and what needs approval.

## 4. Functional requirements

**P0 = needed for the demo, P1 = should have, P2 = roadmap**

### 4.1 Order intake

| ID | Requirement | P |
| --- | --- | --- |
| FR-1 | Accept text, voice notes and photos in a WhatsApp-style web chat | P0 |
| FR-2 | Transcribe Indonesian voice (including slang and English mixing) | P0 |
| FR-3 | Extract line items, quantities, units (karung, dus, pcs) and delivery notes into a structured order | P0 |
| FR-4 | Resolve references like "yang biasa" from order history | P0 |
| FR-5 | Ask one clarifying question when an item is ambiguous, never guess silently | P0 |
| FR-6 | Match free-text product names to catalog SKUs with a confidence score | P0 |

### 4.2 Validation and exception handling

| ID | Requirement | P |
| --- | --- | --- |
| FR-7 | Check stock per SKU and reserve on confirmation | P0 |
| FR-8 | Propose substitutes for out-of-stock items and wait for customer consent | P0 |
| FR-9 | Check the order against the customer's credit limit and unpaid balance | P0 |
| FR-10 | Split or hold over-limit orders and request owner approval | P0 |
| FR-11 | Apply customer price tiers from the price list, never invent prices | P0 |

### 4.3 Approval and autonomy control

| ID | Requirement | P |
| --- | --- | --- |
| FR-12 | Autonomy modes per action: suggest-only, auto for low risk, approve for high risk | P0 |
| FR-13 | Approval queue with one-tap approve, edit and reject | P0 |
| FR-14 | Audit log for every tool call, decision and approval | P0 |

### 4.4 Document matching

| ID | Requirement | P |
| --- | --- | --- |
| FR-15 | Extract fields from a photo of a surat jalan or nota (including handwriting) | P1 |
| FR-16 | Compare ordered, delivered and invoiced quantities and prices | P1 |
| FR-17 | Draft a query message to warehouse or driver for each mismatch | P1 |

### 4.5 Collections

| ID | Requirement | P |
| --- | --- | --- |
| FR-18 | List overdue invoices by customer and age | P1 |
| FR-19 | Draft reminders in a tone suited to customer history, via approved templates | P1 |
| FR-20 | Record customer replies (promise-to-pay date) | P2 |

### 4.6 Dashboard

| ID | Requirement | P |
| --- | --- | --- |
| FR-21 | Show orders handled, straight-through rate, minutes saved, errors caught, cost per order | P0 |
| FR-22 | Show evaluation scoreboard (accuracy and repeated-run reliability) | P0 |
| FR-23 | Show the live Agent Trace beside the chat | P0 |

## 5. Agent design

**Pattern:** planner/executor loop (reason, call tool, read result, replan) with a validation step before any write.

| Group (file in `packages/agent/src/tools/`) | Tools | Writes or sends |
| --- | --- | --- |
| Order desk (`order-tools.ts`) | `get_customer_profile`, `transcribe_audio`, `read_order_image`, `search_catalog`, `check_stock`, `check_credit`, `search_policies` | Read only |
| | `draft_order`, `confirm_order`, `split_order`, `request_approval`, `cancel_order`, `record_promise_to_pay`, `record_payment`, `report_delivery_problem`, `escalate_to_human` | Write |
| Proactive sales (`proactive-tools.ts`) | `get_reorder_candidates` · `send_reorder_nudge` | Read · External |
| Delivery checks (`delivery-tools.ts`) | `read_delivery_document`, `search_catalog` · `compare_delivery`, `propose_invoice_adjustment` · `draft_staff_query` | Read · Write · External |
| Collections (`collection-tools.ts`) | `get_overdue_invoices` · `draft_reminder` | Read · External |

What each tool does: README, section "Tools".

**Memory:** short-term conversation state; long-term customer order history and preferences. **Knowledge (RAG):** distributor policies in `packages/agent/knowledge/*.md`, retrieved with BM25; product names matched with trigram similarity and a synonym table. Prices always come from the price list through tools, never from retrieval. **Recovery:** on tool failure or low confidence, retry once, then escalate with a clear reason.

## 6. Guardrails

- The agent cannot confirm prices, discounts or stock not returned by a tool.
- Writes only after validation passes; high-risk actions require approval.
- Responses must avoid bias, offensive content and unsupported claims.
- Reminders use approved templates and respect sending limits.
- Personal data is minimal, access-controlled and deletable; demo uses synthetic data only.

## 7. Non-functional requirements

| Area | Requirement |
| --- | --- |
| Latency | Text reply under 10 s; voice under 20 s (demo target) |
| Reliability | Report accuracy over repeated runs, not a single run |
| Cost | Cost per order logged and shown |
| Security | Secrets in environment config; role-based access to approvals |
| Observability | Structured logs for each tool call |
| Language | Indonesian first, English mixing supported |
| Deployment | Public live URL and public repository |

## 8. Architecture

- **Frontend:** React ops console (`apps/web`) with WhatsApp-style chat, approval queue, dashboard and live Agent Trace.
- **Backend:** one Hono API (`apps/api`) hosting the agent orchestrator, tool layer and channel abstraction (web chat now; WhatsApp via OpenWA on self-hosted deployments; WhatsApp Cloud API later).
- **Models:** any OpenAI-compatible LLM with tool calling (default `deepseek/deepseek-v4.1-flash`); OpenAI-compatible speech-to-text and vision.
- **Data:** Postgres for everything (catalog, customers, orders, invoices, payments, audit log, live events); lexical retrieval instead of a vector store.
- **Jobs:** daily reorder offers (08:00 WIB) and payment reminders (09:00 WIB) via Vercel Cron or the in-process scheduler.

Details: [TSD](SALURA%20TSD.md) and [ADRs](adr/README.md).

## 9. Evaluation plan

- **Dataset:** about 100 synthetic messages (text, voice, photo) with ground-truth orders, including slang, abbreviations, ambiguity, out-of-stock and over-limit cases, and seeded delivery mismatches.
- **Metrics:** item/quantity accuracy, exception-handling success, mismatch detection, straight-through rate, cost per order.
- **Reliability:** run each case 5 times and report consistency (pass^k style).
- **Baseline:** time a person to enter the same orders manually.

## 10. Demo scenarios

1. Slangy voice note becomes a confirmed order.
2. Out-of-stock substitution followed by an over-limit split with owner approval.
3. Handwritten surat jalan mismatch triggers a drafted query and a payment reminder.
4. Dashboard and evaluation scoreboard.

## 11. Milestones

| Week | Deliverable |
| --- | --- |
| Pre-start (to 18 Oct) | Interviews, dataset, stack decisions |
| 1 (19-25 Oct) | FR-1 to FR-6, FR-12 to FR-14, basic UI |
| 2 (26 Oct-1 Nov) | FR-7 to FR-11, FR-15 to FR-19 |
| 3 (2-10 Nov) | FR-21 to FR-23, evaluation, deployment, video, submission |

## 12. Open questions

- Which model and speech providers fit the budget and give acceptable Indonesian voice accuracy?
- Which accounting or ERP export format should we mirror in the CSV/Sheets connector?
- Is a real WhatsApp clip feasible before submission, or is it roadmap only?
- What price tiers and credit-term rules do real distributors actually use?