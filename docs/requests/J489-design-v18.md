# J489 · Design v18: a living light, built on v15

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Code + design |
| **Journal** | J489 in `docs/WORK-JOURNAL.md` |
| **Update** | U376 (`7b5dfe3`) in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian: "Now build v18. Do a UX audit from what you have seen in v15 only. Improve massively. Stay
aligned with the branding, but leverage animation, effects, interaction and UX. Think as head of product, head of brand,
head of design, senior UX designer and of course an expert in psychology. If you can produce sound without any cost and
safely, try it. In interaction you already know there are several planned outputs; do those better too. Roast every
update and improve it so the result is perfect."

## Interpretation and assumptions

- **"From v15 only":** the audit reads v15, and v18 is built on v15. It does not carry v16 or v17. One exception: v16's
  44px tap targets, an accessibility floor.
- **"The planned outputs":** what the plan produces for the person: the plan itself, the check-in after a chapter, the
  milestone, and the coach moments. Each became an interaction.
- **Sound "without cost and safely":** made in the browser (Web Audio), so there is no file, licence, service or cost,
  and nothing leaves the device. "Safely" was also read for the person: quiet, never sudden, only after their own tap,
  one switch. On by default; the business owner can ask for off.
- **"Roast every update":** each screen was built, looked at on a 402px screen, criticised and fixed. The log is kept.

## What was done

**Design v18, built on v15 after an audit of v15 alone.** Aurelia as one living light: Today (what Aurelia says now, one sun to tap that breathes and answers, a guided minute of breathing, the plan as a road), Start as a short conversation with a plan that is put together in front of the person, a dusk player whose chapter ends in a check-in on one scale and then what the chapter did, the milestone as a light coming on, Journey as a trail of five lights, four tabs named Today, Library, Journey, Me, and no floating ask. Sound is made in the browser from sine waves (no files, no cost, one switch, only after a tap). Each update was criticised and fixed; the audit (B1 to B10), the sound rules and the roast log (R1 to R14) are in `docs/design/v18-ux-audit.md`.

## Files and pages

New: `src/v18/` (`useV18.ts`, `sound.ts`, `today.ts`, `v18.css`, `SunV18.tsx`, `TodayV18.tsx`, `AskV18.tsx`,
`RoadV18.tsx`, `StartV18.tsx`, `PlayerV18.tsx`, `MomentV18.tsx`, `JourneyV18.tsx`, two test files),
`docs/design/v18-ux-audit.md`, `public/versions/v18/` (16 pictures).
Changed: `src/versions/inherits.ts`, `releases.ts`, `versions.ts`, `src/styles/versions.css`, `motion.css`,
`src/pages/HomePage.tsx`, `PlayerPage.tsx`, `WellnessPage.tsx`, `src/App.tsx`, `src/layouts/AppLayout.tsx`,
`src/components/ui/TabBar.tsx`, `src/v13/ProgressV13.tsx`, `src/v15/JourneyV15.tsx`, `CLAUDE.md`, three older tests.

## Where to see it on staging

Design picker → v18, signed in, at phone width:

- `/home?journey=tonight` Today with a plan; tap "Breathe first · 1 min"; tap the sun to play.
- `/home?journey=new` the first question, then Start (`/start`).
- `/home?journey=missed`, `?journey=stall`, `?journey=streak` the other coach moments; `?journey=first` a milestone.
- In the player: Play, Pause, "Finish and say how it felt". Or `/play/night-rain-sleep?land=feel` straight to the check-in.
- `/wellness?journey=easier` Journey.

## Goal, baseline, done when

- **Goal:** v15's journey feels alive and kind: one focus per screen, motion and sound that mean something, and the
  plan's moments as things the person does.
- **Baseline (v15, measured):** Create 1,797px tall, 9 actions on the first screen of which 6 under 44px; Finish opens
  the chat; a milestone is a bottom sheet.
- **Done when:** each change names the finding it answers, each update has a roast and a fix, sound obeys written
  rules that are tested, and the flow runs end to end in the built app.

## Results

Done. Today 880px (one screen), 8 actions, none under 44px. The check-in is two taps after Finish. Sound: 18 cues, all
within the rules. Honest note: the number of actions barely changed (9 → 8); the gain is focus and size, not count.

## Verification

- Types and lint clean; the build succeeds; tests for `src/v18`, `src/v17`, `src/v16`, `src/v15`, `src/versions` and
  `src/guides` pass (21 new tests).
- Driven in the built app at 402px: Today in five coach states and at a morning hour; the guided minute (starts, stops);
  the first question → Start → the plan with five lights lit → Begin; the player Play, Pause, Finish → a feeling chosen
  → saved (three check-ins stored) → Rest well → Today; a milestone; Journey. No sideways scroll on any of them.
- At 1440px: Today, Journey and Start.
- Sound: breathing creates audio nodes; with the switch off it creates none.
- Reduced motion: the choices and words are visible, the plan is lit at once, and no animation is left running.
- **Not checked:** sound by ear on a real phone; touch (vibration) on a real Android phone; a real screen reader;
  the deployed staging site; any real user. The full test suite was not run in one go (it is killed for memory); the
  groups above were.

## Commits

`7b5dfe3`, and the commit that adds this file.

## Open questions

- ~~Sound on by default, or off until switched on?~~ Decided in J490: on.
- "Rather not say" after a chapter does not count the chapter, because the plan counts chapters from check-ins.
- The stand-in recordings loop, so a chapter cannot end by itself and open the check-in.
- Dusk for the player: confirm as a brand exception (espresso, not a dark theme).
- Should Library, Me, the chat and Welcome follow in v18's language?

## Related documents

`docs/design/v18-ux-audit.md` (the audit, the sound rules, the roast log), `docs/design/v17-ux-audit.md`,
`.claude/skills/natural-conversation/` (the standard the new coach words were checked against).
