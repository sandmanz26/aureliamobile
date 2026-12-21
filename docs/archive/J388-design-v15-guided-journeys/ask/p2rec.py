import json
q = "“I feel having hard time to kickstart the journey towards StateFlips.. No real guidance, milestone insights.. proactive coachings that inspires me.”"
req = """# J387 · Design v15: guided journeys

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | The business owner (via the product owner) |
| **Kind** | Code (consumer and admin, staging only, new design v15) |
| **Journal** | J387 in `docs/WORK-JOURNAL.md` |
| **Update** | U290 (`{SHA}`) in `docs/UPDATE-LOG.md`, patch `{PATCH}` |

## Original request

The business owner, testing the app: """ + q + """ In an earlier, partly cut message: keep logs short, "system language", track screens, time on them and features used, "assisted featuring conversions", and "set up milestones user needs to reach.. as to MVP product validation". The product owner asked for a new design version, v15 = v14 + guided journeys, with the reasoning written first, every state checked at 402 and 1280, and the mobile change explicitly requested.

## Interpretation and assumptions

- Three problems: starting (nothing says which StateFlip to begin or what it asks of you), knowing you are getting somewhere (42 chapters with nothing in between), and being spoken to (Aurelia spoke first only about wearable readings). Plus ours: the MVP gates cannot be read from the app.
- Proactive coaching stays inside the app (cards and the chat's first message); no notifications are added.
- The four choices are the four StateFlips that have a chapter plan and a stand-in recording; anything else goes to the chat, where the brief is matched by meaning and the safety screen applies.
- Related: the business owner's brief of the same day (J386: coach loop, universal chat) was saved by another session; this request does not build those asks.

## What was done

Reasoning first, in `docs/research/v15-design-notes.md` (who, the jobs, the moments, principles, flows, instrumentation, goals). Then:

- **v15 as a design version:** `RELEASES.uiV15` (staging only, not in `PRODUCTION_VERSIONS`), `useV15()`; `useV13()` and `useV14()` are true on 15, `isV9Branch` excludes 15, every `[data-ui-version='14']` selector also lists 15. A "What changes" dialog with seven per-screen previews; Admin → Changelog → v15 (`/admin/versions/v15` redirects there).
- **Kickstart** (`/start`, `KickstartV15.tsx`, `kickstart.ts`): Create opens with Start your first StateFlip until one has begun; two questions (what to change, minutes most evenings); one StateFlip in plain words with why, "About 10 min a night, about 7 weeks" (42 chapters at six a week, from the plan) and the five milestones; Begin starts the journey and plays chapter 1.
- **Milestones** (`milestones.ts`, `MilestonePathV15.tsx`, `MilestoneMomentV15.tsx`): First calm night (ch. 1), Three nights in a row, It feels easier (the plan's step X, ch. 9), Halfway (step Y, ch. 22), Flipped (ch. 42); a calm path on Progress, the next one on Create, and a short moment when one is reached, with one sentence from the check-ins ("Example:" on sample data).
- **Coaching** (`coach.ts`, `CoachCardV15.tsx`, `CoachOpenerV15.tsx`): one moment at a time, most needed first: missed night (no catching up), stall (one change from the plan's own alternate lead), a few nights in a row (quiet celebration), before tonight (why it matters), tonight done. A card at the top of Create and Progress, and Aurelia's first message in the chat with two quick replies.
- **Instrumentation** (`events.ts`; `tracker.ts` `recordEvent` and `scr.time`; `/api/clicks` accepts `type: 'event'` with an `ev` line): `kick.*`, `coach.shown/tap`, `ch.play src=…`, `ms.reached/seen`, `feat.use` (the ask bar), `scr.time`. `/__demo/insights` shows a Guided journeys section: kickstart funnel, milestone funnel, assisted conversions per coach moment, time on screen and features used, and what each step is evidence for.
- **Goals and scoring:** `JOURNEY_MILESTONE_GOALS` in `productGoals.ts` maps each step to `activation`, `completion`, `d7`, `felt`, `stateflip`, `chapters-week` with baseline and done when. `buyerSim.ts` scores design 15 (the live design's walk plus `V15_OFFERS`, assumed effects; v10 and v11 offers are not credited because v15 descends from v8); `simulationQuality` and `predictions` no longer credit v10 screens to any design at or above 10, only to 10 and 11. The Dashboard's Scores by design shows v15 beside v11 and the live design.
- **Review samples:** `?journey=new|first|tonight|streak|missed|stall|easier|halfway` on Create or Progress loads labelled example check-ins.

## Files and pages touched

`src/v15/*` (new), `src/v13/ProgressV13.tsx`, `src/v14/ProgressHomeV14.tsx`, `src/v14/AskDockV14.tsx`, `src/pages/HomePage.tsx`, `ChatPage.tsx`, `InsightsPage.tsx`, `src/App.tsx`, `src/demo/insights/tracker.ts`, `src/api/clicks.ts`, `api/clicks.ts`, `src/admin/data/buyerSim.ts`, `productGoals.ts`, `productGoalsLive.ts`, `simulationQuality.ts`, `predictions.ts`, `src/admin/components/DesignCompare.tsx`, `src/admin/pages/V15BeforeAfterPage.tsx`, `ChangelogPage.tsx`, `src/admin/AdminLayout.tsx`, `src/versions/*`, `src/styles/versions.css`, `motion.css`, `public/versions/v15/*.webp`, `CLAUDE.md`, `docs/research/v15-design-notes.md`.

## Staging location

Design picker → v15, signed in: Create (Start your first StateFlip), `/start`, Progress, the chat. Review states with `?journey=…`. `/__demo/insights` → Guided journeys. Admin → Changelog → v15; Dashboard → Scores by design. v1 to v14 unchanged; not on production.

## Goal, baseline and "done when"

Each step's goal, baseline and done when are in `JOURNEY_MILESTONE_GOALS` (shown in `/__demo/insights` and Changelog v15): Begin → chapter 1 for activation, m1 for completion, m2 for back after a week, m3 for feels better, m4 and m5 for the StateFlip, coach shown → tapped → played for chapters a week. Baselines are none measured or simulated. Done when each meets its goal's target with real people; until then the funnels are read on staging.

## Results and numbers

Simulated (buyer agents v3, assumed effects): back after a week 6.5% (live v5) → 8.9% (v15) against 11.3% on v11; still using after a month 2.6% → 4.1% (v11 5.4%); weekly better-feeling listeners 35 → 50 (v11 68); activation unchanged at 88.9%. v15 beats the live design on every return number but stays below v11 because the v13 line does not carry v10's and v11's approved features. Nothing measured with people.

## Verification

Typecheck, lint, the full suite (`npx vitest run --maxWorkers=2`; new `src/v15/v15.test.ts` checks the kickstart data against the AI brain, the milestones, the coach rules, the samples and the event funnels) and the build. Driven at 402×874 and 1280: the kickstart step by step, Begin to the player, the milestone path, three milestone moments, the coach cards (missed, tonight, streak, stall, done), the chat opener (missed, stall), the admin funnel and Changelog v15. Fixed on the way: a duplicate "See your path" on Progress, the ask bar under the desktop floating player.

## Commits

`{SHA}` (the change, merged with the J386 brief); the records commit follows it.

## Open questions and follow-ups

- Whether to move the Dashboard's current design from v11 to v15 is a separate decision (as O66 for v13 and v14).
- Notifications for the coach moments were not added; a decision for later.

## Related research, reports and patches

`docs/research/v15-design-notes.md`; `{PATCH}`; CHANGE-LOG 2026-12-16 entry for U290; J386 (`docs/requests/J386-business-owner-brief-coach-loop-universal-chat.md`).
"""
c = dict(J='J387', U='U290', date='2026-12-16', datelong='16 Dec 2026',
  file='J387-design-v15-guided-journeys.md', title='Design v15: guided journeys', by='The business owner (via the product owner)',
  jtext='The business owner: ' + q + ' plus short “system language” logs, screen time, features used, assisted feature conversions and milestones for MVP validation. Design v15 = v14 + a two-question start to the first StateFlip, five milestones with insights, coach moments on Create, Progress and in chat, journey events and funnels in /__demo/insights, milestones mapped to product goals, design 15 scored on the Dashboard. Staging only.',
  utext='Design v15: guided journeys (J387; A128), staging only. **Ask:** ' + q + ' **Before → after:** no first step, no milestones, Aurelia spoke first only about wearables → `/start` (two questions, one StateFlip with what it takes, Begin plays chapter 1), five milestones with moments and insights, coach cards and chat opener, journey events with funnels, design 15 scored beside v11. **Files:** `src/v15/*`, `src/demo/insights/tracker.ts`, `api/clicks.ts`, `src/admin/data/buyerSim.ts`, `productGoals.ts`, `src/admin/pages/V15BeforeAfterPage.tsx`, `src/versions/versions.ts`. **Revert:** `git revert --no-commit {sha}`.',
  ask='The business owner: ' + q + ' Also: short “system language” logs, screens, time and features used, assisted feature conversions, milestones as MVP validation.',
  done='v15 (`RELEASES.uiV15`, `src/v15/`): kickstart `/start`; milestones from the plan as a path with moments and check-in insights; coach moments (missed, stall, streak, tonight, done) on Create, Progress and the chat opener; `type: event` lines in click insights (`events.ts`) with funnels in `/__demo/insights`; `JOURNEY_MILESTONE_GOALS`; design 15 in `buyerSim` and the Dashboard’s Scores by design; seven previews and Changelog v15. Design notes in `docs/research/v15-design-notes.md`.',
  verified='typecheck, lint, the full suite and the build; 402×874 and 1280 screenshots of the kickstart, path, moments, coach cards, chat opener, admin funnel and Changelog.',
  short='design v15, guided journeys',
  newest='**Newest (J387 / U290, 16 Dec, consumer and admin, staging, design v15):** the business owner found it hard to kickstart a StateFlip journey, with no guidance, milestone insights or coaching. **Design v15** (`RELEASES.uiV15`, `src/v15/`) = v14 + Start your first StateFlip on Create and `/start` (two questions, one StateFlip with what it takes, Begin plays chapter 1), five milestones from the plan as a path on Progress with a moment and an insight from the check-ins, coach moments (missed night, stall, streak, tonight) on Create, Progress and as the chat’s first message. Journey events in system language ride click insights (`type: event`, `events.ts`) with funnels in `/__demo/insights`; `JOURNEY_MILESTONE_GOALS` in `productGoals.ts`; design 15 is scored on the Dashboard beside v11 (simulated: back after a week 8.9% vs 11.3% on v11 and 6.5% live). Review states: `?journey=…`. Not on production.',
  changelog='Consumer and admin, staging only:\n\n- U290 (J387): Design v15, guided journeys: a two-question start to the first StateFlip, five milestones with insights, coach moments on Create, Progress and in chat, journey events and funnels in /__demo/insights, design 15 scored on the Dashboard.',
  knowledge='- **Design v15, guided journeys (U290, J387, 16 Dec, staging):** `useV15()` (`src/v15/`); `useV13()`/`useV14()` are true on 15 and every v14 CSS list includes 15, so v15 inherits v14 and the ask bar. Kickstart values (StateFlip names, 42/9/22 plan shape, leads and alternates, stand-in slugs) are copied from the brain into `kickstart.ts` so the consumer bundle stays light; `v15.test.ts` checks them against `flipChapterPlan`, `planLead`, `stateFlipById`: change the plan, update the table. The journey is `aurelia.journey` (check-ins = chapters) plus `aurelia.v15.flip`; `?journey=<sample>` loads labelled examples. Coach copy must stay guilt-free (a test checks the missed-night words). Events are `type: event` with a short `ev` line (`fmtEvent` cuts values to safe ids): never put typed text in one. Design 15 is scored as the live design’s walk plus `V15_OFFERS` (v15 descends from v8); `simulationQuality` and `predictions` credit v10 screens only to designs 10 and 11.',
  arow='| A128 | Guided journeys: help kickstart the journey to a StateFlip, real guidance, milestone insights and proactive coaching that inspires (' + q + '); short "system language" logs, screen time, features used, assisted feature conversions, milestones as MVP validation | WhatsApp relayed by the product owner, J387 | on staging (U290, J387): StagingBar → v15 → sign in → Create, Progress, chat; /__demo/insights |',
  aid='A128', ashort='design v15, guided journeys',
  timeline='WhatsApp while testing: ' + q + ' and, earlier and partly cut, short system-language logs, screen time, features used, assisted feature conversions, milestones for MVP validation (relayed by the product owner)',
  request=req)
json.dump(c, open('p2rec.json','w'))
