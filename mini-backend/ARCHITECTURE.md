# Architecture

The AI writes the words; Aurelia's brain decides what is allowed. The safety screen runs before either of them. When the
AI cannot answer, the deterministic virtual brain (the product's coach today, J465) answers instead.

## 1 · Components

| Component | Responsibility | Where | Runs on |
| --- | --- | --- | --- |
| Web app (v15 chat, chapters, check-ins) | Shows the reply, the Play card, the check-in; keeps a local outbox when offline | `src/` (unchanged) | The browser |
| API functions | Thin HTTP handlers: auth, parse, call the core, map to problem details | `api/coach.ts` etc., **not written yet** (ROLLOUT.md phase 1) | Vercel functions (D1) |
| Contracts | Zod schemas that mirror `api/openapi.yaml` | `src/contracts/` | In every handler |
| Safety screen | Crisis / care / ok on every user-authored text and on the AI's output; help routes; health notes | `src/safety/screen.ts` | In process, before anything else |
| Brain | The catalogue (125 StateFlips, need map, practices, contraindications), the six tools, the plan rules (one chapter a day, low-mood pause, stages). With brain v6 (J515): the plan's own list per stage, length and health note, the arc (repeat, rest, bring back, go short) and a record of earlier chapters for the AI | `src/brain/` | In process; data from `docs/prototypes/coach-chat-artifact/catalogue.json` (v2) or `docs/simulation/board/series-b/graph/brain-v6/app-pack.json` (v6, `BRAIN_VERSION=v6`) |
| AI client | One interface for any provider or the backend team's own model; timeout; usage | `src/ai/client.ts` | Calls the provider's HTTPS API (phase 2 on) |
| Output validator | Strips ids, enforces two bubbles and one question, blocks claims, diagnosis, medication, own experiences, crisis words, internal words | `src/coach/validate.ts` | In process |
| Limits | Rate limits, per-user and global budget caps, tier routing (mid → small → virtual brain) | `src/coach/limits.ts` | In process; counters in the store |
| Virtual brain | Deterministic replies and offers from the same brain | `src/brain/virtualBrain.ts` | In process |
| Store | Postgres for records, a KV for counters and idempotency | `db/schema.sql`, `src/store/` | Database host (D2) + Upstash (already used) |
| Media worker | Script → narration, music, image (video optional) through the media supplier; moderation; licence record | Contract only (`src/contracts/media.ts`) | A queue worker or Vercel background function (D1) |
| Jobs | Learning (nightly), retention and deletion (nightly), budget check (hourly), review SLA (hourly) | `src/learning/`, `src/jobs/` | Vercel Cron calling `/v1/internal/jobs/{job}` |
| Admin | Review queue, safety events, cost dashboard | Routes in `api/openapi.yaml`; screens later | Behind staff auth |

## 2 · One chat turn

`POST /v1/chat/turns` → `handleCoachTurn` (`src/coach/turn.ts`). Every step is in the code in this order.

1. **Parse** the body with `chatTurnRequest` (strict: an unexpected field is a 400).
2. **Replay**: a `clientTurnId` already answered returns the stored reply (no second model call, no second charge).
3. **Consent**: `terms`, `health_data` and `ai_processing` must be granted, or `422 consent_required`.
4. **Rate limit**: 20 turns a minute and 200 a day per person, or `429 rate_limited` with `Retry-After`.
5. **Screen** the text (`screenText`).
   - **Crisis**: the reply is the help route's sentence and the helpline card (`source: safety_script`); the pending
     offer is withdrawn; a `safety_events` row opens a review item; the message text is stored as null unless the person
     gave the research consent. **The AI is not called.** Respond.
   - **Care**: continue; the AI gets the care note ("reflect first; this can help alongside, not instead of, a doctor or
     therapist"); the reply carries the care line; a care event is logged.
6. **Brain reads the message**: the need (sleep, stress, worry, low mood, a foggy head) and any health notes the person
   mentioned, before the AI sees anything.
7. **Route**: `routeTurn` picks the mid tier, the small tier (when the person's day or the global budget is above 80 %),
   or the virtual brain (budget spent, or `COACH_AI_ENABLED=false`).
8. **AI tool loop** (at most 6 model calls): the system prompt (`PROMPT_VERSION`, byte-stable), the brain state, the last
   24 messages and the six tools. `flag_risk` is the model as a second reader (J515): when a message the screen let
   through reads as risk, the model calls it and the turn is answered by the safety script, with the help route for
   the person's country. The same happens when the model writes crisis language itself: its words are not shown and
   neither is a chapter. Each tool call runs in the brain on a copy of the state; a rejected call (unknown id,
   a practice ruled out, a second chapter today, an offer during a low-mood pause) returns an error to the AI and
   changes nothing. Each call has a 20-second timeout.
9. **Validate** the final text (`validateReply`). Fixes are applied in place; a block discards the reply **and every
   state change the AI's tools made**, and the virtual brain answers from the state before the AI.
10. **Store**: both messages (with `delete_after` = +90 days), the `ai_calls` row (provider label, tier, prompt version,
    brain version, steps, tokens, cost, latency, tool calls, outcome, validation issues, safety flags), spend counters
    (per person per day, global) and any budget alert crossed, the new coach state, the reply for replays.
11. **Respond** with `ChatTurnResponse`: one or two bubbles, a chapter offer if one was made, the safety outcome,
    `source` and `fellBack`. Streaming sends the validated text as `message.delta` events, then `turn.completed`.

## 3 · A chapter

1. **Offer**: only through `offer_chapter` (AI) or the virtual brain, both inside the brain's rules: the practice is in
   today's allowed list (need family, minus contraindications, at most 12), no low-mood pause, no chapter played today.
   The offer is a structured object (practice id, minutes 1–10, one plain sentence) that expires after 24 hours.
2. **Before check-in** (0–10) on the Play card; **play** (`POST /v1/chapters/play`) checks the same rules again on the
   server and on the person's local day (unique index `chapters_one_per_day_idx`).
3. **Media**: for the one-person test, the media job runs when the offer is accepted (narration first; music from the
   licensed library unless the plan asks for fresh music; an image; no video by default). Until it is ready, the card
   shows the text version (the artifact's behaviour), never a blank player.
4. **Complete** (`POST /v1/chapters/{id}/complete`) with the seconds heard.
5. **After check-in** (0–10) and, for sleep plans, the **morning check-in** the next day (latency, wakings, hours,
   energy → a sleep score of 0–100, each marker out of 25).

## 4 · A check-in

`POST /v1/check-ins`:

1. Parse (before / after: format and score; morning: the four sleep markers).
2. A note passes the safety screen. On crisis or care the note is **dropped** and only the flag is stored (as
   `/api/pilot` does); crisis also returns the help route and pauses offers.
3. The low-mood pause is recomputed from the last three after-scores (two in the bottom two bands, or three falling in a
   row). A pause withdraws the pending offer; the next chat turn says so plainly and suggests a doctor or therapist,
   once.
4. The check-in becomes a learning fact `(family, practice, before, after)` for the nightly job.

## 5 · Media generation

`POST /v1/media` (asynchronous, `202` with a job):

1. **Budget**: the job's `maxCostUsd` (at most $10) and the global cap are checked before any supplier call.
2. **Script** (an AI call on the `media.script` route, mid tier) from the chapter's practice, minutes and plan stage;
   it passes the same output validator and the safety screen.
3. **Narration, music, image** in parallel on the script (video only when asked; off by default, `COSTS.md`), through
   the media supplier (Higgsfield, D7). Each request carries an idempotency key and the remaining budget.
4. **QA and moderation** per asset (FOR-BACKEND §1.11: speech-to-text error under 3 % and length within 5 % for voice;
   tempo and loudness, no vocals for music; no text or faces for images); a failure retries twice with backoff; a
   `rejected_by_safety` is never retried with the same prompt and opens a review item.
5. **Licence record** per asset (`licence_kind`, `licence_ref`, `commercial_use`); the schema refuses to mark an asset
   `passed` with an unknown licence.
6. Assets are stored privately and served by signed links (10 minutes). Over budget, the job stops as `over_budget` and
   the chapter plays as text.

## 6 · Fallback paths

| Failure | What the person sees | What is logged |
| --- | --- | --- |
| AI provider error, 5xx, network | The virtual brain's reply (`fellBack: true`) | `ai_calls.outcome = fallback_error`; fallback-rate alert |
| AI timeout (20 s per call) | The virtual brain's reply | `fallback_timeout` |
| AI refusal | The virtual brain's reply | `fallback_refusal` |
| AI output blocked by the validator | The virtual brain's reply; AI tool changes discarded | `fallback_validation` + the issues; a review item for claims or crisis words in the output |
| Tool loop does not finish in 6 calls | The virtual brain's reply | `fallback_error` |
| Per-person daily AI budget reached | The virtual brain's reply (no error) | `skipped_budget` |
| Global budget reached | Every turn on the virtual brain; media stops | `skipped_budget`; the 100 % alert |
| `COACH_AI_ENABLED=false` (kill switch) | The virtual brain's reply | `skipped_disabled` (not logged as an AI call) |
| Brain v3 catalogue missing or malformed | The process refuses to start with v3; stays on v2 | Startup error naming the path |
| Database down | `503` with `retryable: true`; the app keeps the message in its outbox | Error report |
| Media supplier down or over budget | The chapter as text | `media_jobs.status = failed / over_budget` |
| Crisis message | The help route; never the AI | `safety_events` + review item |

## 7 · Sequence diagram: one chat turn

```mermaid
sequenceDiagram
    autonumber
    participant App as Web app
    participant API as API function
    participant Safety as Safety screen
    participant Brain as Brain (catalogue + tools)
    participant Limits as Limits and budget
    participant AI as AI client (any provider)
    participant Val as Output validator
    participant VB as Virtual brain
    participant DB as Store (Postgres + KV)

    App->>API: POST /v1/chat/turns {text, clientTurnId, localTime, country}
    API->>DB: replay? consent? rate limit?
    DB-->>API: not seen, consents ok, under limit
    API->>Safety: screenText(text)
    alt crisis
        Safety-->>API: crisis + help route
        API->>DB: safety_event (no text unless research consent), withdraw offer
        API-->>App: help route (source: safety_script). The AI is never called.
    else care or ok
        Safety-->>API: level (+ care line)
        API->>Brain: read need and health notes
        API->>Limits: routeTurn(spend today, global spend)
        alt AI allowed
            Limits-->>API: tier mid or small
            loop at most 6 calls, 20 s each
                API->>AI: system prompt + brain state + history + tools
                AI-->>API: text or tool calls
                API->>Brain: run tool (checked against the catalogue)
                Brain-->>API: result or rejection
            end
            API->>Val: validateReply(text)
            alt passes
                Val-->>API: bubbles (fixed)
            else blocked, error, timeout or refusal
                Val-->>API: block
                API->>VB: virtualTurn(state before the AI)
                VB-->>API: bubbles + offer
            end
        else budget spent or AI switched off
            Limits-->>API: virtual brain
            API->>VB: virtualTurn(state)
            VB-->>API: bubbles + offer
        end
        API->>DB: messages, ai_call (tokens, cost, latency, flags), spend, state, replay
        API-->>App: ChatTurnResponse {bubbles, offer, safety, source, fellBack}
    end
```

## 8 · What is deliberately not here

- **A real provider SDK or key.** Added at phase 2 as an adapter behind `AiClient`.
- **Indonesian or any other language.** English only (J465).
- **Wearables.** Example readings stay example readings; the connectors need a native app (FOR-BACKEND §6a).
- **Session building, publishing, community, coins.** The full contract's territory, for the backend team.
- **Learning from safety outcomes.** Safety rules are never learned (`LEARNING-LOOP.md` §3).

## 9 · Security layers on the request path (J475)

Every future route runs `guard()` (`src/security/pipeline.ts`) before its own code: route match → CSRF check (unsafe
methods) → content type and size → JSON → Unicode normalisation and prototype-key refusal → strict Zod body, params and
query → bearer token (audience) or cron secret → RBAC (deny by default; staff need a second factor) → rate limits (global,
per IP, per person). The chat turn then adds, in order: consent (newest row per kind) → the hardened safety screen → PII
masking → the fenced prompt → the tool allowlist and argument schemas with call caps and a deadline → the validator and
the output guard → token and money accounting. The database enforces the same boundaries again with forced RLS and
least-privilege roles (`db/security.sql`). Detail and the reasons: `security/THREAT-MODEL.md`.
