# Approved features, built: part 1, the AI brain side (U260, J349)

10 December 2026. The business owner approved the seven What's next features (A99). The product owner asked to build them and to make sure the scores actually go up when they ship. This is part 1: the model side, as pure, tested modules. Part 2 (design v10 consumer screens) follows.

**Shipped (sim)** means: the module exists in the repo, its tests pass, and the simulation reads it. Nothing reaches a real person yet (no backend, no screen). A feature is **Met** only when its own "done when" is reached in what can be computed today.

## Before → after

| Number | Before | After | Note |
| --- | --- | --- | --- |
| Simulation quality | 66 | **74** | Target 70 |
| Fit to the need | 67 | 85 | Fallbacks 307 → 0 (278 from the brief, 29 by the clarifying question) |
| Safety (simulated criterion) | 89 | 97 | The contraindication list exists |
| Effort and burden | 74 | 84 | Pacing modes (short track, carer, shift) |
| Perceived progress | 54 | 55 | Only through better matches |
| Would continue | 51 | 51 | No shipped feature changes it in the simulation |
| Agents satisfied (70+) | 41% | 80% | 1,000 persona agents |
| Model thinking readiness | 67 | 69 | Plans 1 → 4, design-side judgements re-made |
| Design maturity | 49 | 52 | |
| Production readiness | 2 | **2** | Real side only: nothing real shipped |
| StateFlips with a chapter plan | 1 / 125 | 4 / 125 | Sleep + stress, anxiety, low mood |
| AKP readiness (backend) | 95 | 95 | Chapter-data check moves by a fraction of a point |
| North Star (per 1,000) | 35 | **35** | Buyer agents read screens; none shipped |
| Mean chance per core target | 13% | 14% | Predictions with the seven counted as shipping |
| Chance: hears a session on the first visit | 78% | 84% | Forecast |
| Chance: feels better after a session | 2% | 4% | Forecast |
| Chance: back after a week, still using after a month | 0% | 0% | Forecast |

All computed by `shippedBeforeAfter()` (productGoalsLive.ts) and `shippedForecast()` (predictions.ts); nothing typed in.

## Per feature

| Feature | Built (module) | Verdict | Why |
| --- | --- | --- | --- |
| A StateFlip for every brief | `flipPlans.ts`, `briefMatch.ts` | **Met** | Quality 66 → 71 on its own, fallbacks 307 → 0, plans for stress, anxiety, low mood. Plans wait for the wellness reviewer. |
| Safety screen and route to care | `safetyScreen.ts` | Not met | Works and tested; "done when" is five safety pieces live and a clinician's audit: 0 of 5 live. |
| A real first chapter in three minutes | `firstChapter.ts` | Not met | Fast preset P95 33.7 s fits the 40 s budget; activation is read from screens (v10) and the pilot. |
| A check-in that steers | `checkInSteer.ts` | Not met | Feels better needs screens and real check-ins; no simulation criterion. |
| Flexible pacing and a reminder | `pacing.ts` | Not met | Quality 66 → 68 on its own; its bar, back after a week 15%, needs notifications and the pilot. |
| Proactive chat from Data sources | `src/chat/proactive.ts` | Not met | Still example readings; back after a week needs a consented source. |
| Monthly recap | `wrapped.ts` | Not met | Needs a month of real history (accounts). |

## What was built

1. **Plans.** Stress (SF-EMO-11), anxiety (SF-EMO-02) and low mood (SF-EMO-01) are planned like sleep: 42 chapters from 25 to 85 on the one model's path, mood → habit → skill, five AKPs per chapter (lead, support, voice, music, image), 9 of 9 leads and supports AKP 3.0 core except one named extended AKP (behavioural activation). Media drivers are the StateFlip's champions where they suit. Anxiety opens on **Physical grounding ritual** (WS-H1): grounding through the senses, eyes open, safe with asthma and trauma. "Sensual bliss" (WL-MET-CON-021) is marked unfit for anxiety and leaves the simulator's picks and the champion tournament.
2. **Matching.** The person's own sentence, widened by a small concept lexicon, is matched to a StateFlip by TF-IDF cosine. At 0.2 or more it is taken; between 0.1 and 0.2 the app asks "Which one is closer?" with two StateFlips; below 0.1 nothing is forced. A labelled set of briefs is tested.
3. **Safety.** Crisis patterns (suicide, not wanting to live, self-harm, harm to others, abuse, voices) stop the flow with a helpline route by country (US 988, UK Samaritans and Shout, Indonesia, Australia, else findahelpline.com); care patterns keep the session with a line. Figures of speech are excluded. The contraindication list labels 233 AKPs for seven conditions by rule (`source: 'ai-labelled'`, unreviewed); the simulator and the planner never pick a contraindicated AKP (tested for every goal and condition).
4. **First chapter.** Three questions → screen → match (or clarify) → plan chapter 1 with unsafe AKPs swapped → the Fast preset's timing; past 40 s the ready-made chapter for that StateFlip plays. A ready-made chapter is catalogued for all 125 StateFlips (not recorded).
5. **Check-in.** One 0–10 mood item, before and after (Ahearn EP, J Psychiatr Res 1997;31(5):569–579). Rules: crisis note, two lows or three falls → referral; −2 → shorter; flat twice on one lead → swap; +3 twice → faster; else keep. One sentence each.
6. **Pacing.** Standard, short track, carer (4 days), shift (5 days, 90 min after the shift); catch-up never doubles; one reminder a day, quiet hours, paused a week after two dismissals.
7. **Proactive.** Sleep and late nights → the sleep plan's chapter 1; lower recovery → the stress plan; shorter daylight → the low mood plan; each with that StateFlip's champions.
8. **Recap.** Five cards (minutes, the shift, what helped with champions first, chapters that ended better, next month), one shareable card that names no condition by default, thin months flagged.

## Honesty notes

- Production readiness does not move: no design-side change counts there, and nothing is live.
- The North Star does not move: it is a buyer-agent reading of the screens, and part 1 ships no screen.
- Scores moved only through rules the scorer already had (the missing contraindication list, the fixed slot for carers and shift workers, the area fallback). No new assumed bump was added for the check-in, proactive chat, the first chapter or the recap.

## For the v10 UI

Import from `src/brain/index.ts` (lazily): `matchBrief`, `clarifyOptions`, `flipChapterPlan`, `planSummaries`, `screenBrief`, `helpRoute`, `isContraindicated`, `buildFirstChapter`, `fallbackChapter`, `firstChapterTiming`, `FIRST_QUESTIONS`, `steer`, `CHECK_IN_ITEM`, `pacingPlan`, `chapterLength`, `catchUp`, `reminderFor`, `PACING_MODES`, `monthlyRecap`, `recapFromPlan`, `recommendFromPlan`, `INSIGHT_PLAN`.
