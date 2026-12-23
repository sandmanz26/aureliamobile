# Costs

All figures are **estimates in US dollars** from the earlier estimate and list prices; nothing here is a measured bill.
The headline metric is cost per **completed chapter** (offer → play → check-in), then per user and per test.
Model tiers are named by price only: **small** ($0.10 in / $0.50 out per million tokens), **mid** ($2 / $10), **top**
($4 / $20). Check every price against the supplier's page on the day an account is opened.

## 1 · Inputs

| Input | Value | Source |
| --- | --- | --- |
| Chat per chapter | $0.10 | Earlier estimate (mid tier). At the measured 9b reply size (≈1,900 tokens in, 30 out = $0.0041 a call) that is about 24 model calls per chapter, tool rounds included |
| Script per chapter | $0.06 | Earlier estimate (mid tier; e.g. 3,000 tokens in + 5,400 out) |
| Narration | $0.32 | Earlier estimate |
| Fresh music | $1.31 | Earlier estimate |
| Image | $0.01 | Earlier estimate |
| Video (5 s) | $0.53 | Earlier estimate |
| Media credit price | Ultra $0.015, Plus $0.025, top-up $0.0475 a credit | Higgsfield plans (earlier estimate) |
| Assumption | The media figures above are at the Ultra credit price, so credits = dollars ÷ 0.015 | Ours; confirm with the first real invoices |

Credits per chapter at that assumption: narration 21.3, fresh music 87.3, image 0.7, video 35.3 (total 144.7).

### One model call by tier (9b's measured size: 1,900 tokens in, 30 out)

| Tier | Per call | 24 calls (one chapter's chat) |
| --- | --- | --- |
| small | $0.000205 | $0.005 |
| mid | $0.0041 | $0.098 |
| top | $0.0082 | $0.197 |

Prompt caching lowers the input share further (the system prompt is byte-stable for this reason); `pricing.ts` bills
cached input at a tenth as an assumption.

## 2 · Per chapter

LLM (chat + script) is $0.16 in every recipe. Media depends on the recipe and the credit price.

| Recipe | Credits | Ultra | Plus | Top-up |
| --- | --- | --- | --- | --- |
| **A** Full: narration, fresh music, image, video | 144.7 | **$2.33** | $3.78 | $7.03 |
| **B** Audio-first: narration, fresh music, image | 109.3 | $1.80 | $2.89 | $5.35 |
| **C** Audio-first, library music: narration, image | 22.0 | $0.49 | $0.71 | $1.21 |
| **T** Text chapter (the artifact's way; chat only, no media) | 0 | $0.10 | $0.10 | $0.10 |

Fresh music is 60 % of recipe A's media; library music (licensed once) is the biggest single saving. Top-up credits cost
about 3.2 times Ultra credits, so running out of plan credits is a budget event.

## 3 · The one-person, 30-chapter test

| Recipe | Ultra | Plus | Top-up |
| --- | --- | --- | --- |
| A Full | $69.90 | $113.30 | $210.95 |
| B Audio-first | $54.00 | $86.80 | $160.60 |
| C Audio-first, library music | $14.70 | $21.30 | $36.15 |
| T Text only | $3.00 | $3.00 | $3.00 |

**The $170 budget proposal** matches recipe A at the Plus credit price ($113.30) plus a 50 % buffer for regenerations,
failed QA and retries ($170.00). That reading is ours; the product owner confirms it. Recommended use of it: run recipe A
for the first chapters (to hear the full experience), then recipe C with fresh music only at milestones, and keep the
rest as headroom. The global cap in code is $170 (`TEST_LIMITS.globalCapUsd`).

## 4 · A 30-person pilot

Chapters per person: **16** (about 4 a week for 4 weeks, the pilot plan's pace) or **30** (one a day, the upper bound).

| Recipe | Per user, 16 chapters (Ultra / Plus) | Pilot, 480 chapters (Ultra / Plus) | Pilot, 900 chapters (Ultra / Plus) |
| --- | --- | --- | --- |
| A Full | $37.28 / $60.43 | $1,118 / $1,813 | $2,097 / $3,399 |
| B Audio-first | $28.80 / $46.29 | $864 / $1,389 | $1,620 / $2,604 |
| C Audio-first, library music | $7.84 / $11.36 | $235 / $341 | $441 / $639 |
| T Text only | $1.60 | $48 | $90 |

**Recommendation for the pilot: recipe C, with fresh music for chapter 1 and the milestones only** (roughly $0.50–0.80 a
chapter, about $250–$700 for the pilot plus infrastructure). The pilot cap proposal in code is $1,500
(`PILOT_LIMITS.globalCapUsd`), which also covers recipe B at the Ultra price for 16 chapters each; **the business owner
sets the real cap**.

Compare: the cost model's stage-1 target is $4.98 per StateFlip (`src/admin/data/costModel.ts`); at recipe C a 16-chapter
journey costs about $8–11, at recipe T about $1.60. The target needs library media and the small tier where quality holds.

## 5 · Infrastructure

List prices as we know them in December 2026; verify before buying.

| Item | Test (1 person) | Pilot (30 people) | Notes |
| --- | --- | --- | --- |
| Vercel | Existing project; a paid plan per member (around $20 a month) once real users arrive | Same | The free plan is for non-commercial use |
| Database (Supabase or Neon) | Free tier | Paid tier (around $20–25 a month) | Free projects pause when idle; a pilot must not pause |
| Object storage for media | Within the database plan | A few GB (≈5 MB a chapter for narration; music adds as much unless reused) | Private bucket, signed links |
| Upstash KV | Existing free tier | Existing (low volume) | Counters and idempotency only |
| Error reporting | Free developer tier | Free or lowest paid tier | Scrub text |
| **Total infrastructure** | **≈ $0–20 a month** | **≈ $45–70 a month** | |

## 6 · Budget caps and alerts

| Control | Test | Pilot | Where |
| --- | --- | --- | --- |
| Global cap (AI + media) | $170 | $1,500 (proposal) | `limits.ts`, `BUDGET_CAP_USD` |
| Alerts | 50 %, 80 %, 100 % of the cap, each once | Same | `crossedAlerts`, `budget_alerts`, `ALERT_WEBHOOK_URL` |
| At 80 % | Chat moves to the small tier | Same | `routeTurn` |
| At 100 % | Chat on the virtual brain; media stops (chapters as text) | Same | `routeTurn`, media job |
| Per person per day (AI) | $1.00 | $0.50 | `userDailyAiUsd` |
| Per media job | ≤ $10, normally the recipe's price + 50 % | Same | `MediaRequest.maxCostUsd` |
| At the supplier | AI monthly limit ≈ the cap; media plan without automatic top-up | Same | Set by the business owner (D6) |
| Daily report | Spend by kind and tier, per chapter, per user, fallback rate, p50/p95 latency | Same | `GET /v1/admin/costs` |

A cost that is not on the dashboard does not exist for the budget: every AI call writes `ai_calls.cost_usd`, every media
asset `media_assets.cost_usd` (and `credits`), and the monthly invoice is reconciled against both.
