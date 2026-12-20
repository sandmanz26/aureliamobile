# J377 · v13: Overview is graph, noticed, numbers, ask

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | Product owner |
| **Kind** | Code (consumer, staging only) |
| **Journal** | J377 in `docs/WORK-JOURNAL.md` |
| **Update** | U281 (`f0bafd3`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U275-U286-f0bafd3.patch` |

## Original request

Move Your numbers from Create to the end of Overview; hide the state chips; drop the suggested answers; more extracted data under the graph; the ask field must not float. “Gunakan yang saya sarankan.”

## Interpretation and what was done

Done in that order. State chips show only on `/wellness?demo=active|rough|new`. Also records the chat-only questions around it (whether Your numbers should move; why the four cards looked as they did). The reasoning is in `docs/research/v13-design-notes.md`, under the heading that names U281.

## Files and pages touched

`src/v13/noticed.ts`, `NoticedV13.tsx`, `NumbersV13.tsx`.

## Staging location

Design picker → v13 or v14. Not on production.

## Goal, baseline and "done when"

Goal: a calmer, clearer consumer app that answers the request above. Baseline: `27f7d37`, the last pushed build before this work. Done when the request above holds on staging. No measurement with real people has been made.

## Verification

`npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

## Commits

`f0bafd3`; the records commit follows it.

## Open questions and follow-ups

None waiting.
