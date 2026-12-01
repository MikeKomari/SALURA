# SALURA: Business Requirements Document (BRD)

**Product:** SALURA, an AI order-to-cash agent for Indonesian FMCG distributors **Version:** 0.2 (draft) | **Date:** 1 Dec 2026 | **Context:** GTNIC 2026, AI Agent category **Status:** Market figures marked *(hypothesis)* are not yet validated with real distributors.

---

## 1. Executive summary

Indonesian FMCG distributors receive most orders from warung and small stores through WhatsApp: text, voice notes, photos of handwritten lists. Staff re-type these into spreadsheets or accounting software, check stock and credit by hand, and chase payments by chat. SALURA is an AI agent that works inside this existing WhatsApp flow. It turns messy messages into validated orders, handles stock and credit exceptions, reconciles delivery paperwork, and follows up on overdue payments, with a human approving risky actions.

## 2. Problem and opportunity

| Pain point | Who feels it | Current workaround |
| --- | --- | --- |
| Orders arrive as slang text, voice notes and photos | Sales admin | Manual re-typing |
| Stock or credit problems found after the order is accepted | Owner, finance | Phone calls, re-negotiation |
| Delivery paperwork (surat jalan, nota) disagrees with the order | Warehouse, finance | Manual comparison, disputes |
| Late payments chased inconsistently | Owner | Ad hoc chat reminders |

**Opportunity:** Traditional trade is about two-thirds of Indonesian FMCG sales (Kantar, Q1 2025: 67%), WhatsApp is the dominant business channel (MEF 2026: 74% prefer it for company messages), and marketplace players focus on replacing the ordering channel rather than automating the distributor's existing one.

## 3. Business objectives

**Competition (GTNIC 2026)**

- BO-1: Reach the Top 5 finalists and win at the live pitch on 14 Nov 2026.
- BO-2: Score highly on agent autonomy (25%), reasoning (15%), tool use (15%) and architecture (15%).

**Commercial (post-competition)**

- BO-3: Validate the problem with at least 5 distributors before 10 Nov.
- BO-4: Run 1-3 paid or free pilots within 3 months of the competition. *(hypothesis)*
- BO-5: Show positive unit economics per order (agent cost lower than manual handling cost). Target: AI cost at or under Rp292 per order (see §10).

## 4. Stakeholders

| Stakeholder | Interest |
| --- | --- |
| Distributor owner (economic buyer) | Fewer errors, faster cash collection, lower admin cost |
| Sales admin / order desk (daily user) | Less typing, fewer disputes; must not feel replaced |
| Warehouse and delivery staff | Clear, correct delivery instructions |
| Finance / bookkeeper | Clean order, invoice and payment records |
| Retailer / warung owner (end customer) | Easy ordering by voice or photo, fast confirmation |
| Competition judges | Real autonomy, tool use, measurable impact |
| Project team | Deliverable scope achievable in about 3 weeks |

## 5. Scope

**In scope:** WhatsApp-style order intake (text, voice, image); catalog, price and stock lookup; credit-limit check; exception handling (substitution, split order); delivery-document matching; payment reminders; approval queue; metrics dashboard; Indonesian market only.

**Out of scope:** tax invoicing, permits, contracts or any regulatory or government process; payments processing; logistics routing; non-Indonesian markets; replacing the distributor's ERP.

## 6. Business requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| BR-1 | Convert unstructured customer messages into structured orders without manual re-typing | Must |
| BR-2 | Check stock and customer credit terms before confirming an order | Must |
| BR-3 | Recover from exceptions (out of stock, over limit, ambiguity) without staff involvement where safe | Must |
| BR-4 | Escalate high-risk actions to a human, with an audit trail | Must |
| BR-5 | Compare delivery documents with the order and flag mismatches | Should |
| BR-6 | Send polite, template-based payment reminders and track outcomes | Should |
| BR-7 | Report time saved, errors caught and autonomy rate | Must |
| BR-8 | Work with data the distributor already has (CSV/Google Sheets first) | Must |
| BR-9 | Understand Indonesian slang, English mixing and voice notes | Must |
| BR-10 | Never fabricate prices, stock or commitments | Must |

## 7. Success metrics

Targets are starting hypotheses to be replaced by measured values.

| Metric | Definition | Target |
| --- | --- | --- |
| Order parse accuracy | Orders whose items and quantities match ground truth | 90% or higher on the test set |
| Reliability | Same task passing across repeated runs (pass^k style) | Reported for k = 5 |
| Straight-through rate | Orders completed with no human edit | 60% or higher *(hypothesis)* |
| Entry time per order | Minutes from message to confirmed order | Measured against a manual baseline |
| Mismatch detection | Seeded delivery discrepancies caught | 90% or higher |
| Cost per order | LLM, speech, vision and messaging cost | Measured and reported |

## 8. Assumptions and constraints

- Distributors take a meaningful share of orders by WhatsApp. *(to validate)*
- Official WhatsApp Business API access may take time to approve, so the competition demo uses a WhatsApp-style web interface; real WhatsApp is a stretch goal.
- Synthetic data only; the team owns privacy and copyright responsibility.
- Project window: 19 Oct to 10 Nov 2026; submission by 10 Nov, 23:59 WIB.
- The interface and repository must be public.

## 9. Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| AI cost per order exceeds the Rp292 budget (more prompts per order, price change) | High | Measure per §10.3 before pilots; caching, off-peak jobs, shorter history; review plan quotas |
| Meta Business Agent and global AI order-entry tools compete | High | Differentiate on Indonesian depth: slang, voice, handwritten documents, credit terms |
| Agent errors on orders | High | Confidence thresholds, approval queue, repeated-run evaluation |
| Messy or missing distributor data and APIs | Medium | CSV/Sheets connectors, validation, clear data contract |
| Staff resistance | Medium | Position as assistant, keep staff in the approval loop |
| WhatsApp policy or pricing change | Medium | Channel abstraction layer |
| Scope too large for 3 weeks | High | Order intake first, paperwork and collections as thin slices |

## 10. Pricing and unit economics

### 10.1 Price list

Pitch line: **SALURA costs less than one admin's salary.** Monthly subscription per distributor, tiered by order volume.

| Plan | Price / month | Orders included | Price per order | AI cost budget / month | Gross margin after AI |
| --- | --- | --- | --- | --- | --- |
| Mulai (Start) | Rp1,49 jt | up to 1.000 | ≈ Rp1.490 | ≤ Rp292 rb | ≈ 80% |
| **Tumbuh (Grow)**, recommended | Rp2,99 jt | up to 3.000 | ≈ Rp997 | ≤ Rp876 rb | ≈ 71% |
| Distributor | Rp5,99 jt | up to 8.000 | ≈ Rp749 | ≤ Rp2,34 jt | ≈ 61% |

| Fee | Amount |
| --- | --- |
| One-off setup (data import) | Rp2,5 jt |
| Orders above the plan quota | Rp800 per order |
| WhatsApp Business API (Meta) | Passed through at Meta's rate, no mark-up |

**Comparison:** one admin in Kota Bekasi costs at least about Rp6 jt/month (UMK 2026, the regional minimum wage). The Tumbuh plan costs about half of that, and the agent works 24 hours a day. *(UMK figure as stated in the pitch deck; confirm against the official 2026 decree.)*

All three plans assume the same AI budget: **about Rp292 per order.** "Gross margin after AI" counts only the AI model cost. It excludes hosting, database, speech-to-text, vision, support and WhatsApp fees.

### 10.2 Does Rp292 per order hold? (DeepSeek V4.1 Flash)

The agent runs on `deepseek/deepseek-v4.1-flash` (`.env.example`). One prompt (one customer message processed by the agent, including all its tool calls) uses about **23.000 tokens**.

| Input | Value | Source |
| --- | --- | --- |
| Tokens per prompt | ≈ 23.000 | Team measurement |
| Split assumed | 22.000 input / 1.000 output | *Assumption*: the system prompt, tool definitions and history dominate; replies are short |
| Price, peak (DeepSeek list) | US$0,30 input / US$1,20 output per 1M tokens | DeepSeek pricing page, Oct 2026 |
| Price, off-peak | Half of peak | Same |
| Exchange rate | Rp16.700 per US$ | *Assumption* |

**Cost per prompt:** 22.000 × $0,30/1M + 1.000 × $1,20/1M = **$0,0078 ≈ Rp130** at peak (≈ Rp65 off-peak).

**Cost per order depends on how many prompts an order takes** (for example: order message, one clarifying answer, "ya" to confirm):

| Prompts per order | AI cost / order (peak) | Mulai margin | Tumbuh margin | Distributor margin |
| --- | --- | --- | --- | --- |
| 1 | Rp130 | 91% | 87% | 83% |
| 2 | Rp260 | 83% | 74% | 65% |
| **2,25 (break-even with deck budget)** | **Rp292** | **80%** | **71%** | **61%** |
| 3 | Rp390 | 74% | 61% | 48% |
| 4 | Rp520 | 65% | 48% | 31% |

**Reading:** the deck's figures hold if an average order takes about 2 prompts at peak price, or about 4 prompts at off-peak price. Above that, the Distributor plan's margin falls fastest. The overage fee (Rp800) stays above AI cost up to 6 prompts per order.

**Levers if the real number is higher:** prompt caching (DeepSeek bills repeated input, such as the system prompt and tools, at a fraction of the normal rate), routing scheduled jobs to off-peak hours, and trimming the history sent per prompt (currently the last 12 messages).

### 10.3 What to measure before committing to these prices

The app already stores `input_tokens`, `output_tokens` and `cost_usd` per run (`agent_runs`) once `LLM_PRICE_INPUT_PER_M` and `LLM_PRICE_OUTPUT_PER_M` are set.

- **OPEN QUESTION:** Is "23.000 tokens per prompt" per agent run or per model call? A run makes several model calls (up to 12 steps). If 23.000 is per call, cost per order is several times higher than shown above. Measure: average `input_tokens + output_tokens` per row in `agent_runs`.
- **OPEN QUESTION:** Real input/output split. Measure from the same table.
- **OPEN QUESTION:** Prompts per confirmed order. Measure: agent runs per conversation from first message to confirmed order, over the 60-case evaluation and later a pilot.
- **OPEN QUESTION:** The price Nous Portal (the default endpoint in `.env.example`) charges for this model may differ from DeepSeek's own price. Set `LLM_PRICE_*` to the actual rate.
- **OPEN QUESTION:** Voice notes and photos add speech-to-text and vision cost per message. Not yet included.
- **OPEN QUESTION:** Will distributors accept these prices? Validate in the BO-3 interviews.

## 11. Timeline

| Dates | Milestone |
| --- | --- |
| 5-18 Oct | Interviews, synthetic dataset, architecture decisions |
| 19-25 Oct | Order intake, tools, approval queue |
| 26 Oct-1 Nov | Exceptions, document matching, reminders |
| 2-8 Nov | Evaluation, dashboard, deployment, video |
| 9-10 Nov | Proposal polish, submission |
| 12 and 14 Nov | Finalist announcement, live pitch |