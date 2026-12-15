# J363 · Design v13 Progress Overview: one calm story, not a dashboard

| | |
| --- | --- |
| **Date** | 2026-12-15 |
| **Requested by** | Business owner (relayed by the product owner) |
| **Kind** | Code (consumer, staging only, v13 only; mobile change explicitly requested) |
| **Journal** | J363 in `docs/WORK-JOURNAL.md` |
| **Update** | U269 (`372751b`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U269-372751b.patch` |

## Original request

The v13 Progress → Overview feels too much like a "widget dashboard" (a 7d / 30d / All toggle, "Synthesised from…", "Now 59/100", a "+13 pts vs W1" pill, a 0–100 line chart with W1…Now labels, a "How to read" disclosure, then stat cards). Simplify it but keep it meaningful, and rewrite the copy so it reads as a wellness app: calm, warm, human, about how the person feels. One story top to bottom: a greeting in plain words, one gentle visual with no numbers and a soft "where you're heading" marker, one or two facts in human language, one next step. Remove the range toggle, the Synthesised line, the points pill, the axis text, the disclosure (one small "About this" is fine) and the duplicate stat cards. Make the data-source line a tiny untruncated note; keep Story as a small secondary link. Copy for every state; Rough compassionate. The edit pencil must not overlap the state switcher. One hero surface, Aurelia tokens, no horizontal scroll at 402px. v1–v12 and the other v13 tabs unchanged except for moved items.

## Interpretation and assumptions

- The states are First time, Active and Rough (the header switcher). The in-page v1–v4 variants (Clarity, Sanctuary, Focus, Nocturne) belong to Plan and Data sources and do not render Overview, so there is one Overview per state.
- The curve is the existing 30-day points without the future one ("4 weeks ago → Now"); the future point becomes the goal marker. No axis, no labels per week.
- Quiet time is summed from the chapter minutes in the journey data and said as "about 1h 35m".
- Moved: patterns ("When you tend to dip", "In your words") and "Full trajectory & check-ins" to the bottom of Journey. Left the Overview: the toolkit, the pillar bars, the journeys / quick-chats card, the pattern nudge and the Gentle Mode toggle (Plan keeps its gentle pacing banner; Rough says the chapters are shorter in words).
- The pencil is the draggable review pen (annotations flag). The state switcher now sits on its own line under the title, so the right edge of the header is free.

## What was done

- `src/v13/calmOverview.ts` (pure copy, curve and source note, with `calmOverview.test.ts`) and `src/v13/CalmOverviewV13.tsx` (the screen).
- `src/v13/ProgressV13.tsx`: Overview renders `CalmOverviewV13`; moved items on Journey; source note in plain words.
- `src/pages/WellnessPage.tsx`: v13 header stacks the switcher under the title below `lg`.
- Changelog: `src/admin/data/v13Brief.ts` (06 and 07) and the v13 version dialog in `src/versions/versions.ts`; `public/versions/v13/before-progress-overview.webp` and four `progress-overview-calm*.webp` (23–25 KB each).
- `docs/research/v13-design-notes.md`: copy before → after and word counts.

## Copy, before → after

| State | Before | After |
| --- | --- | --- |
| Active | "Steadier nights, one tense workweek." · "Synthesised from 3 multi-chapter journeys and 6 quick chats." · "Now 59/100 · +13 pts vs W1" | "You've been sleeping a little more steadily this month." · "One workweek felt tense, and you found your way back." · "8 chapters, about 1h 35m of quiet time" · "What helped most: slow evening breathing" · Tonight's chapter → Continue |
| Rough | "A heavier week — let's keep tonight gentle." · "Sleep dipped 3 nights in a row…" · "-9 pts vs Mon" · "Heavier load noticed this week" + Gentle Mode toggle | "This week has asked a lot of you." · "Your nights were shorter and the workdays felt tense. That's okay. The calm you built this month is still there." · "We've made your next chapters shorter for now." · Tonight, something gentle → Begin gently |
| First time | "Day 1 · Your baseline starts here" · "One quiet session is enough to begin." · three unlock steps · wearable card | "This is where your progress will gather." · "After a few quiet sessions, you'll see how your nights and days are changing, in plain words." · two "Good to know" lines · Start your first chat · "Have a watch or ring? Connect it in Data sources" |

## Staging location

StagingBar → Design `v13` → sign in → Progress → Overview; switch First time / Active / Rough.

## Goal, baseline and "done when"

- Goal: the Overview reads as a wellness app, not an analytics tool.
- Baseline: visible words on Overview 112 (First time), 284 (Active), 303 (Rough).
- Done when: one story per state, no scores or metrics words on the Overview, no horizontal scroll at 402px, v1–v12 unchanged, checks pass. After: 77, 69, 90 words.

## Verification

`tsc -b`, `oxlint --deny-warnings` and the full Vitest suite (`--maxWorkers=2`, 157 files) passed. Screenshots at 402×874 signed in for each state, top and scrolled, before and after; page width 402 (no horizontal scroll).

## Related

- J359 (Design v13), J361 (v13 Me), J362 (v13 Home Your numbers), A103 in `docs/briefs/EUGENE-CONTEXT.md`, `docs/research/v9-simplicity.md` (copy rules).
