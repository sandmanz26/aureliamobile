# J424 · Real check-in pilot: infrastructure and a pre-registered plan

| | |
| --- | --- |
| **Date** | 2026-12-19 |
| **Requested by** | product owner |
| **Kind** | Code + plan |
| **Journal** | J424 in `docs/WORK-JOURNAL.md` |
| **Update** | U317 (`6a6f1d2`) in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U317-6a6f1d2.patch` |

## Original request

After four simulated iterations of the Simulation Board, the product owner chose “Kumpulkan check-in nyata” (collect
real check-ins). Iteration 4th showed that guessing more AKPs without real data makes results worse. Build the
infrastructure for a small, invite-only real check-in pilot on staging that feeds the learning loop real data in place
of the simulated persona reality, and write the pilot plan. Recruiting, clinical review and the go-live call stay with
the product owner and the business owner. Nothing to production.

## Interpretation and assumptions

- “Real data in place of the simulated reality” = replace assumption **A-resp** (each simulated person's fixed reaction
  to each lead AKP) with real before / now check-ins after real chapters, read by the same learning loop.
- Participants use **design v15** (the newest StateFlip flow: `/start`, the v15 player). Joining sets v15 and signs the
  browser in without an account (a participant has only a random id), and a reload keeps them signed in.
- The check-in is the simulator's (Iteration 3rd on): face → word → face → word → number, before and now, a face or a word
  recorded as its band's top. It comes after Finish in the v15 player, then Continue goes on to the chapter's chat as
  before. The chapter's lead AKP is the plan table's lead for that layer (v15 kickstart), by name.
- Safety: a note is screened on the phone (`screenBriefV11`) and again on the server (the same words, restated; a test
  checks they agree). Crisis or care → Get help now, the note never sent or stored, only a flag.
- Reads are never open: a server-side token, never in the bundle. Without KV or a token of 24+ characters, or on
  production, the endpoint stores nothing and answers `configured: false`.
- The Settings page's sample Connected Accounts (a demo name and email) are hidden for pilot participants, because the
  consent promises no name or email.

## What was done

1. **Plan first:** `docs/pilot/REAL-CHECKIN-PILOT.md` (goal, size 10 to 20 people for 3 to 4 weeks and why with power
   figures, who, collected / never collected, metrics and the verdict rule, thresholds to rank, stop rules, consent,
   privacy and retention, analysis written before the data, decisions D1 to D5). The thresholds are constants in
   `src/admin/data/pilot/pilotPlan.ts`; a test fails if the document and the code disagree.
2. **Server:** `api/pilot.ts` with `api/_lib/pilot.ts` (Zod shapes, strict; codes; constant-time token check; the note
   screen; `storedEvent`). Participant POST (valid unrevoked code, consent first, 60/h per participant, 600/h per code,
   3,000 events per participant, 30-day age limit, note ≤ 280), DELETE by participant id, admin GET and admin POST
   (create / revoke code) behind `x-pilot-admin-token`; 20 failed tries a minute → 429. Keys scoped per deployment.
   `api/_lib/kv.ts` gains optional `headers` / `query` on `Req` and `headerOf`. `lib/http.ts` gains a `headers` option.
3. **Consumer (staging):** `/pilot` (consent screen; already in → status, Continue, Delete my data, Get help now),
   `/pilot/check-in` (full screen, after Finish), Settings → Real check-in pilot → Delete my data (server first, then the
   device). Hook points only: `PlayerV15.finish`, `AuthContext`'s initial state, a lazy section in
   `AccountSettingsPage`, routes in `App.tsx`. Device state in `lib/storage`: `aurelia.pilot` (id, code, consent time,
   two counters) and `aurelia.pilot.outbox` (events not yet sent).
4. **Admin:** `/admin/pilot` (Wellness model → Real check-in pilot): the plan card (visible without the token), the token
   form (sessionStorage only), or “Not configured” with the three checks; with the token: participants, check-ins,
   completion, safety flags (counts), check-ins per day, formats, the board's metrics with targets from the metric
   registry, felt better / worse (the board's sign-test rule, read from 60 check-ins), **Feed to learning loop**
   (`learnRun` lead-only credit, Beta weights, a seeded Thompson draw, all read-only; “n = X check-ins, too few to rank”
   until the thresholds are met; A-resp's ±0.61 against the real person × lead spread), invite codes (new, link,
   revoke), export JSON in the simulator's persona / chapter shape.
5. **Simulation Board:** the newest iteration's Next iteration tab opens with “Next step: real check-in pilot”.
6. Records: FOR-BACKEND §8.1, PRD, this file, the logs.

## Files and pages touched

`api/pilot.ts`, `api/_lib/pilot.ts`, `api/_lib/pilot.test.ts`, `api/_lib/kv.ts`; `src/pilot/` (`shape.ts`, `store.ts`,
`PilotPage.tsx`, `PilotCheckInPage.tsx`, `PilotSettings.tsx`, `pilot.test.ts`); `src/api/pilot.ts`; `src/lib/http.ts`;
`src/admin/data/pilot/` (`pilot.ts`, `pilotPlan.ts`, `pilot.test.ts`); `src/admin/pages/PilotPage.tsx`,
`SimulationPilotStep.tsx`, `SimulationScore.tsx`, `SimulationBoardPage.tsx`; `src/admin/AdminLayout.tsx`; `src/App.tsx`;
`src/auth/AuthContext.tsx`; `src/v15/PlayerV15.tsx`; `src/pages/AccountSettingsPage.tsx`; `src/versions/releases.ts`;
`src/playground/overrides.test.ts` (the gate string); `docs/pilot/REAL-CHECKIN-PILOT.md`; `docs/FOR-BACKEND.md`;
`docs/PRD.md`. Pages: `/pilot`, `/pilot/check-in`, `/settings` (pilot only), `/admin/pilot`, `/admin/simulation?tab=next`.

## Staging location

Staging only, `RELEASES.checkinPilot` (false on production; the endpoint also refuses on production). Admin →
Wellness model → Real check-in pilot. It stores nothing until the staging Vercel project has a KV store and
`PILOT_ADMIN_TOKEN`. Not on production.

## Goal, baseline and "done when"

Goal: real responses instead of A-resp. Baseline: no real check-in exists. Done (infrastructure) when an invited person
can consent, check in after chapters and delete, the admin can read it only with the token, and the loop runs read-only
on it: met locally (below). Done (pilot) is the product owner's and the business owner's call, after O78 to O80.

## Results and numbers

No pilot data exists. Numbers in the plan are pre-registered: rank at 150 answered check-ins from 10 people with 3+
each and 14 days; a lead at 20 check-ins from 5 people; felt better / worse read from 60 check-ins, p < 0.1. Power
(computed, binomial): 150 moved check-ins find a 60 / 40 split about 77%, 65 / 35 about 98%; 20 per lead find 80 / 20
about 80%, 70 / 30 about 42%. A-resp's assumed person × AKP spread: ±0.61 mood points (computed from `RESP_MOOD` and
`RESP_SHARED`).

## Verification

- `npm run typecheck`, `npm run lint`: pass. `npx vitest run --maxWorkers=2`: 212 files, 1,478 passed, 1 skipped
  (new: `api/_lib/pilot.test.ts` 13, `src/pilot/pilot.test.ts` 8, `src/admin/data/pilot/pilot.test.ts` 9). `npm run
  build`: pass.
- `naturalness.mjs --check`: all pass, 0 findings. `audit.mjs --check`: 109 of 109, identical to `audit.json`. No
  simulation file changed.
- Playwright on the local dev server (throwaway site password), `/api/pilot` served by the real handler (an esbuild
  bundle of `api/pilot.ts`) over an in-memory Upstash: 48 checks pass. Invite → consent (402) → `/start` → chapter 1 →
  Finish → face check-in with a note → saved → Continue to the chat; chapter 2 → word check-in with a crisis phrase → Get
  help now, note not stored, flag stored; Settings → Delete my data → server events gone, device id gone. Admin at 375,
  768 and 1440: plan visible and no data without the token, wrong token refused, token accepted, “too few to rank”,
  token in sessionStorage only, no horizontal overflow; new code; export in the simulator shape; “Not configured”
  without KV / token; the Next tab card at 1440, no overflow at 375 / 768, the link opens `/admin/pilot`.
- Fixed during the check: the Playwright route first caught Vite's own `/src/api/pilot.ts` module (test only); felt
  better was shown on 16 check-ins (now read only from 60, as the plan says); `p 0` now reads `p < 0.001`; the sample
  account rows in Settings are hidden for participants.

## Open questions

- O78 recruiting and go-live; O79 the clinical lead's review (safety words, stop rules, J423's face / word question);
  O80 `PILOT_ADMIN_TOKEN` and KV on the staging project, and the site lock for participants. See the plan's D1 to D5.
- Caveats: Me and other screens still show the demo profile's sample name; a participant who switches away from design
  v15 (staging bar) gets no check-in until they return (`/pilot` → Continue sets v15 again); the app keeps one lead per
  plan layer, so the ranking is a direction, not causal (D5 randomised alternate); the pilot sees chapters played, not
  offers skipped, so the next-play part of the credit only adds.

## Related documents

`docs/pilot/REAL-CHECKIN-PILOT.md`; J423 (`J423-simulator-natural-turns.md`); J419 (Iteration 4th); FOR-BACKEND §8.1.
