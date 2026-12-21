# J453 · Simulation Board phone matches the v15 app

| | |
| --- | --- |
| **Date** | 2026-12-21 |
| **Requested by** | The product owner |
| **Kind** | Code (admin only: the board's phone frame; no consumer UI change) |
| **Journal** | J453 in `docs/WORK-JOURNAL.md` |
| **Update** | U346 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): make sure the simulation interface really looks like what we have in the app.

## Interpretation and assumptions

- The board's phone (`/__sim/chat.html`) must render with the same components and styles as the design v15 consumer
  chat, not look-alikes, so a future app change flows into the simulation by itself.
- Render layer only: no run file, outcome, verdict or conversation line changes; the naturalness gate is untouched.
- Consumer UI frozen: one pure extraction from `CoachCardV15.tsx` (no change on screen), justified below.

## What was done

- **Design v15** in the frame (`src/sim/main.tsx`; was forced to v14). The header, bubbles, prompts and composer now
  take v15's rules.
- **ChatPage's v15 shell and footer**: height under the staging bar, footer padding `max(20px, safe-area)`; the caveat
  as v15 shows it (v15 is not on the v9 branch and `useV10()` is false there, so the long caveat, no Get help now
  link: checked on the real app before copying).
- **Data cards on CoachCardV15's own surface**: `CoachSurface` and `CoachEyebrow` exported from `CoachCardV15.tsx`
  (pure extraction: CoachCardV15 renders through them exactly as before), used by the phone's data cards instead of a
  hand copy of the same classes.
- Already real before this request (U294 onward) and kept: `ChatHeader`, `ChatMessageItem` (bubbles and tap prompts,
  so check-in chips and the referral's Get help now chip), `SessionProgressCardV2`, `SessionReasoningCard`,
  `ThinkingV13`, `ChatComposer`, `ChapterCard` (Review / Apply changes), `AddSheet` (the change sheet), `MetricChip`
  (weekly card), `CoachOrb`.

**Still sim-only (no app component exists), drawn in the app's tokens:** day / gap / chapter markers, the time lines
over a message, notice pills (played, not played, reminder, way back, end), the reminder banner (the app's reminder is
a calendar .ics / system notification, nothing in-app), the tapped-answer pills (J435's decision; the app would send a
tapped chip as a user bubble), ChapterReady (J429: SessionReasoningCard without its header), the ranking bars, the
plan card (FlipPlanCardV10's layout, not the component, because that component reads the person's store).
The real check-in sheet (`SteerCheckInV10`) is not used: it reads and writes the journey store and asks 0–10, while the
simulation's check-in is the before / now chips; swapping it would change what the simulation shows.

## Files and pages

`src/sim/main.tsx`, `src/sim/SimChatScreen.tsx`, `src/sim/SimChatScreen.test.tsx`, `src/v15/CoachCardV15.tsx`;
shots `docs/reports/simulation-iterations/shots/j453-*.png`.

## Staging location

Admin → Simulation Board → Simulation → any persona (the phone). Not on production.

## Goal / baseline / done when

- Goal: the phone is the app. Baseline: phone forced to v14, coach-card classes copied by hand. Done when: v15, shared
  surface, side-by-side shots and a similarity check recorded, all checks pass, run files untouched.

## Results

Similarity (element screenshots, app `/chat` signed in vs the board phone idle, threshold 48 on summed RGB):

| Component | 402 | 375 |
| --- | --- | --- |
| ChatHeader | 100.00% identical, DOM identical | 100.00%, DOM identical |
| Caveat | 100.00%, DOM identical | 100.00%, DOM identical |
| ChatComposer | 100.00%, DOM identical | 100.00%, DOM identical |

Board moments shot at 402 and 375: chapter offer, check-in, data card, reminder, referral bridge, composer
(`j453-board-*`); the real app's chat and Create at 402, 375 and 1440 (`j453-app-*`); the board page at 1440.

## Verification

`npm run check` (236 files; two unrelated tests timed out under a parallel probe and pass alone), build, page probe
`docs/simulation/board/series-b/audit/page-probe.mjs`: 594 of 594 (no selector change needed). `git diff` of the code
commit touches only `src/sim/*` and `src/v15/CoachCardV15.tsx`: no run file, JSON or composer changed.

## Commits

`77cae11` (code, U346) and the records commit.

## Open questions

- Should the app get a real in-chat component for reminders and played markers (then the sim would use it)?
- J452 / U345 is the parallel simulation words and graph work.

## Related documents

`docs/requests/J450-simulation-board-app-replay.md`, `docs/requests/J451-app-exploration-own-page.md`, CLAUDE.md
(framing note).
