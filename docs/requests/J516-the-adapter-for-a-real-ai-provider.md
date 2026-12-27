# J516 · The adapter for a real AI provider

| | |
| --- | --- |
| **Date** | 2026-12-27 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J516 in `docs/WORK-JOURNAL.md` |
| **Update** | U395 (`5900f09`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Yes." (to: "Shall I go on and write the real API adapter, so that later only the key has to be put in?")

## Interpretation and assumptions

- "Only the key" is true for the AI itself after this. The database, the voice and picture supplier, the deploy and the app's own screens are separate, and still open.
- The provider's official SDK is used, in one file only, so the rest of the backend stays free of SDKs, keys and network.
- No key exists, so nothing can be run against the provider. What can be shown without one is shown: tests against made-up answers, and a compile-time check against the SDK's types.

## What was done

**The adapter for a real AI provider, so that a key is all that is missing for the AI itself.** `mini-backend/src/ai/messagesClient.ts` turns the backend’s AI interface into the provider’s Messages API: tiers to model ids from configuration, the system prompt marked for the prompt cache, real tool calls with one step’s results in one message, the model’s own step (reasoning included) handed back unchanged within a turn, room for reasoning tokens on top of the reply’s limit, refusals and errors mapped to what the turn already falls back from. It imports nothing; the official SDK and the key live only in `scripts/provider.ts`. With a key: `npm run mb:ai-check`, `npm run mb:dev -- --ai=real`, and the rehearsal with `REHEARSAL_AI=real` (`SETUP.md` step 3c). 22 tests against made-up answers, and a compile-time check of its request and response against the SDK’s own types. **It has never called a provider: no key exists.** Server-side refusal fallback to another model is left off: the turn has its own tested answer to a refusal.

## Files and pages

`mini-backend/src/ai/messagesClient.ts`, `messagesClient.test.ts`, `src/ai/client.ts`, `src/coach/turn.ts`, `scripts/provider.ts`, `scripts/provider-shape.ts`, `scripts/ai-check.ts`, `scripts/local-server.ts`, `scripts/rehearsal.ts`, `scripts/security-scan.ts`, `SETUP.md` (step 3c), `CHECKLIST.md`, `REHEARSAL.md`, `README.md`; `package.json`, `package-lock.json`.

## Where to see it on staging

Nowhere: local only. Without a key, `npm run mb:ai-check` stops and names what is not set.

## Goal, baseline, done when

- **Goal:** the day a key exists, three commands try the real AI end to end.
- **Baseline:** a mock AI and a rehearsal stand-in; no adapter.
- **Done when:** the adapter is tested, fits the SDK's types, and the steps for the first real run are written down.

## Results

22 new tests; 287 backend tests in all; `mb:security` 15 of 15.

## Verification

Tests cover what is sent (model by tier, cache mark, room for reasoning, same bytes for the same request, tool results grouped), what comes back (words, tool calls, usage, refusal, unknown stops, eight kinds of error) and a whole coach turn through the adapter (plan, allowed list, offer, reply; fallbacks; a risk flag answered by the safety script). `scripts/provider-shape.ts` fails the type check if a field the adapter writes does not exist in the SDK; that was tried once on purpose.

## Commits

`5900f09` (code), then the records.

## Open questions

- Unproven against a provider until a key exists: latency, the cache actually being read, and any field the made-up answers do not have.
- The reply limit of 400 tokens plus 2,000 for reasoning is our choice; the cost estimate in the turn still counts 400.
- Refusal fallback to another model is off. The provider recommends it on; here a refusal is answered by the brain's own coach, which is tested. A decision for when the key is there.

## Related documents

`mini-backend/SETUP.md` step 3c, `mini-backend/REHEARSAL.md`, `docs/requests/J515-backend-rehearsal-with-a-real-model.md`.
