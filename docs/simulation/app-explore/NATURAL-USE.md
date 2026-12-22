# How a persona naturally uses the app (J456, prepared, not run)

The product owner (translated): *"Double-check the naturalness of the language again: how a person really
communicates and uses the app. This also applies later, when we simulate the app."* The chat side already has a
standard (`.claude/skills/natural-conversation/`). This document gives the app explorer the same kind of standard: what
a person does with their thumbs and eyes, and how fast they do it. Nothing here is read by an iteration, the Simulation
Board or the consumer app. It sits beside `DESIGN.md` (how the explorer decides) and `REPLAY.md` (how a log is shown).

**Since J459 the mandatory standard for any persona that explores or tests the app is the skill
`.claude/skills/natural-app-use/SKILL.md`** (non-negotiables, the human model, the per-action record, the gate U1–U13,
the reading process, the held-notes rule). This file keeps the formulas and the persona values; §7 adds J459's.

| File | What it is |
| --- | --- |
| `NATURAL-USE.md` | this document: the rules, the formulas, the gate |
| `natural-use.mjs` | the formulas (pure). Writes `natural-use/<persona>.json`. `--check` reports a stale file |
| `natural-use/*.json` | one parameter file per persona (ten), derived from J448's traits. Assumption **A-use** |
| `use-gate.mjs` | the naturalness gate for app event logs (U1–U8; U9–U13 since J459 on logs of the human model; U14–U20 since J461) |
| `src/admin/data/appExplore/naturalUse.test.ts` | the fast test: formulas in range, files current, the gate passes the dry run and fails made-up bad logs |

Every persona is fictional. Every number below is an assumption (A-use), chosen from the sources cited and from each
persona's J448 traits. Nothing was measured on people.

## 1 · The rules the explorer must follow

1. **People read little and skim.** Most web visitors read about a fifth to a quarter of a page's words (Nielsen's
   log studies, [Nielsen 2008](https://www.nngroup.com/articles/how-little-do-users-read/)). Onboarding text is skipped
   by most people. A careful, conscientious or older person reads more. Dwell time is reading time for the share of
   words read, never the whole screen.
2. **Reading has a speed.** Silent reading averages about 238 words a minute for adults
   ([Brysbaert 2019](https://doi.org/10.1016/j.jml.2019.104047)) and is slower with age. A tap never comes sooner than a
   person can see and reach the target (perception plus movement: a few hundred milliseconds at best,
   [Card, Moran & Newell 1983](https://doi.org/10.1201/9780203736166)).
3. **More choices take longer.** Decision time grows with the log of the number of options (Hick–Hyman law), and
   anxiety and age slow it.
4. **People look before they tap.** A curious person scrolls a screen before choosing; a target below the fold is
   always scrolled to (the dry run's `tap` already scrolls it to the middle).
5. **People make mistakes and go back.** Mis-taps happen on small targets, more often one-handed, at night, and with
   age ([Parhi, Karlson & Bederson 2006](https://doi.org/10.1145/1152215.1152260): targets under about 9.6 mm get more
   errors; about half of phone use is one-handed, [Hoober 2013](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php)).
   Back taps are part of exploring, more for curious and anxious people.
6. **People leave.** A slow screen loses people after about ten seconds ([Nielsen, response times](https://www.nngroup.com/articles/response-times-3-important-limits/));
   real engagement with wellbeing apps is short and falls fast ([Baumel et al. 2019](https://www.jmir.org/2019/9/e14567)).
   Abandoning a flow half-way, and coming back later the same day, are normal, not failures of the simulation.
7. **Notifications open some sessions, not all.** Prompted self-report compliance runs about 75% at best
   ([EMA compliance](https://pmc.ncbi.nlm.nih.gov/articles/PMC9999286)); reminders from an app are opened far less often.
8. **Time of day and the hand matter.** At night: dark room, one hand, slower reading and more slips. Older personas
   use larger text (a 1.3 text scale).
9. **Partial answers.** An optional question is skipped by some people; a low-conscientiousness or low-mood person
   answers part of a form.
10. **Typing is the chat's job.** Anything typed in the app (onboarding free text, the ask bar, the chat composer, a
    check-in note) comes from the persona's voice banks through the same composer step, and passes the chat gate
    (personaVoice rules and the naturalness gate's persona checks). The explorer never writes text of its own.

## 2 · The formulas (A-use)

`z_k = (score_k − 50) / 50` for each Big Five trait (J448); `older` = age 55+; `distrust = (0.5 − trust) × 2`.

| Parameter | Formula | Bounds | Grounded in |
| --- | --- | --- | --- |
| `readWpm` | 238 × (1 + 0.08 z_O) × (0.85 if older) | 150–320 | Brysbaert 2019; slower with age |
| `readShare` | 0.28 + 0.15 z_C + 0.05 z_O + 0.1 if older | 0.1–0.8 | Nielsen 2008 (about 20–28% read) |
| `skipOnboardingText` | 1 − readShare | | rule 1 |
| dwell (ms) | clamp(1200 + words × readShare ÷ readWpm × 60000, 800, 60000) × mood (bad 0.8, good 1.1) × night 1.15 | 0.8–60 s | rules 1, 2, 8 |
| decide (ms) | (0.6 + 0.15 × log2(choices + 1)) × (1 + 0.2 z_N) × (1.3 if older) × 1000 | | Hick–Hyman; anxiety slows |
| `minActionMs` | 300, or 450 if older | | Card, Moran & Newell 1983 |
| `scrollBeforeTap` | 0.35 + 0.2 z_O + 0.1 z_C | 0.1–0.8 | rule 4 |
| `backTapPerScreen` | 0.06 + 0.05 z_O + 0.04 z_N − 0.02 z_C | 0.01–0.2 | rule 5 |
| `misTapOnSmallTarget` (under 44 px) | 0.02 × (2 if older) × (1 + 0.3 z_N); × 1.5 at night, × 1.3 one-handed | | Parhi et al. 2006; Hoober 2013 |
| `partialAnswer` | 0.15 − 0.15 z_C + 0.08 z_N | 0.02–0.5 | rule 9 |
| `typesInFreeText` | writesFirst × 2 × (1 + 0.3 z_E) | 0.05–0.9 | J448 `writesFirst`; extraversion and wordiness |
| `abandonPerFlowStep` | 0.04 + 0.04 z_N − 0.03 z_C + 0.04 distrust | 0.01–0.2 | Baumel 2019; algorithm aversion (J448) |
| `waitBudgetS` | 10 × (1 − 0.3 z_N + 0.2 z_C) | 3–30 | Nielsen's 10 s limit |
| `returnLaterSameDay` | 0.2 + 0.1 z_C + 0.05 z_E | 0.05–0.5 | rule 6 |
| `notificationOpen` | 0.3 + 0.2 z_C + 0.1 z_A − 0.1 distrust | 0.05–0.75 | rule 7 |
| `oneHanded` | 0.49 | | Hoober 2013 |
| `textScale` | 1.3 if older, else 1 | | rule 8 |
| `nightUse`, usual window | from the routine (`timeline.ts` ROUTINES): chat, play, wake, bed, busy | | the chat simulation's own day |

## 3 · The ten personas

| Persona | Age | read wpm | reads | back / screen | mis-tap (small) | partial | types | abandon / step | wait s | notification opens | text |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Maya | 34 | 248 | 29% | 0.103 | 0.022 | 0.20 | 0.44 | 0.075 | 9 | 0.26 | 1 |
| Tomás | 52 | 230 | 32% | 0.036 | 0.021 | 0.10 | 0.32 | 0.036 | 11 | 0.35 | 1 |
| Siti | 41 | 236 | 34% | 0.063 | 0.022 | 0.12 | 0.52 | 0.044 | 10 | 0.43 | 1 |
| Ken | 67 | 206 | 44% | 0.068 | 0.041 | 0.11 | 0.47 | 0.031 | 10 | 0.42 | 1.3 |
| Lina | 28 | 234 | 29% | 0.048 | 0.02 | 0.14 | 0.36 | 0.037 | 10 | 0.33 | 1 |
| Arjun | 38 | 246 | 39% | 0.068 | 0.02 | 0.06 | 0.46 | 0.01 | 11 | 0.45 | 1 |
| Sofia | 45 | 232 | 34% | 0.039 | 0.021 | 0.08 | 0.17 | 0.037 | 11 | 0.38 | 1 |
| Budi | 31 | 251 | 27% | 0.109 | 0.021 | 0.21 | 0.81 | 0.069 | 9 | 0.18 | 1 |
| Grace | 58 | 201 | 38% | 0.083 | 0.048 | 0.21 | 0.16 | 0.076 | 8 | 0.32 | 1.3 |
| Hana | 24 | 248 | 29% | 0.103 | 0.022 | 0.20 | 0.65 | 0.051 | 9 | 0.35 | 1 |

(The JSON files are the source; `natural-use.mjs --check` fails when this table's inputs change and the files are not
rewritten. Rows rounded as the files have them.)

## 4 · The gate for app event logs (U1–U8)

`node docs/simulation/app-explore/use-gate.mjs [log.json …]` (default: the J449 dry run). Zero tolerance, like the chat
gate's zero checks. A future app-exploration iteration is shown only when every log passes, and the chat gate passes on
everything the person typed.

| Id | Fails when |
| --- | --- |
| U1 | time runs backwards inside a session |
| U2 | an action comes less than `minActionMs` after the event before it (impossible speed) |
| U3 | a screen is left by a tap sooner than its dwell floor (800 ms): read faster than reading |
| U4 | a pause over 10 minutes that is not listening (the player, or the mini player after Minimise) or a told wait |
| U5 | in a run of 3+ sessions, more than 80% of sessions with no detour (back, dead or mis-tap, wait, give-up): a perfect path every time |
| U6 | a session longer than 60 minutes outside the player |
| U7 | typed text that breaks the persona voice rules (digits, over 60 words, thanks or app praise, therapy or metric words, a line sent twice); the full chat gate runs on the thread as well |
| U8 | a tap with no recorded reason (every simulated tap carries the persona's why) |

## 5 · Applied to the J449 dry run (findings, the dry run not rewritten)

0 findings after one measurement fix, which is written beside U4: the first reading flagged 10 minutes on `/chat` after
**Minimise**, which is the person listening in the mini player (the dry run adds its 10 listening minutes after the
player is minimised). U5 is not judged on one session (it needs three). What the gate cannot see yet, and the explorer
must add when it follows these rules:

- **No scrolls are logged as their own action**, and no back tap that was not the way forward: a first visit with no
  hesitation at all. Under this file a person like the dry run's (conscientiousness 0.7, openness 0.4) scrolls first on
  about 1 screen in 3 (openness 40 and conscientiousness 70 on the 0–100 scale) and goes back on about 1 in 20.
- **The onboarding pace is even** (about 5–15 s a screen); with `readShare` the text-heavy first screen takes longer and
  the answer screens less.
- **Nothing is typed** (the dry run only taps). Typing lands with READINESS item 4 and runs through the chat gate.

## 6 · What changes for the first app-exploration iteration

- `chooseAction` (graph.mjs) reads the persona's natural-use file: scroll first, back, mis-tap and partial answers as
  seeded rolls on new keys (`|use…`), dwell and decide times from §2.
- The day planner reads `notificationOpen`, `returnLaterSameDay` and the routine window.
- Every typed line goes through the composer and the chat gate (rule 10).
- `use-gate.mjs` runs on every log, with the chat gate on the thread; findings block the iteration like the chat gate.

## 7 · The human model (J459, A-use): learning, confusion, interruptions, frustration, expectations

Written by `natural-use.mjs` into each file's `human` block; the policy reads them (`learnAlpha`, `learnFloor`,
`confuseK`, `interrupt`, `leaveAfterInterrupt`, `tolerance`); the formulas are in `FORMULAS` (`policy.mjs`) and so in
every app manifest. Reasons and sources: `.claude/skills/natural-app-use/` §3 and `reference/gaps.md`.

| Parameter | Formula | Bounds |
| --- | --- | --- |
| `learnAlpha` | (0.3 + 0.1 z_O + 0.1 z_C) × (0.8 if older); fam(k) = max(0.45, (1 + k)^(−learnAlpha)) | 0.15–0.5 |
| `confuseK` | 0.5 + 0.3 z_N − 0.1 z_O; p(confused) = ambiguity × confuseK × (1 − readShare) × fam | 0.2–0.9 |
| `interruptPerScreen` | 0.03 + 0.015 z_E + 0.015 z_N; kinds notification 0.6, app switch 0.25, call 0.15 | 0.01–0.08 |
| `leaveAfterInterrupt` | 0.25 − 0.15 z_C + 0.1 z_N (after a switch or a call) | 0.05–0.6 |
| `frustrationTolerance` | 0.6 + 0.25 z_C − 0.3 z_N + 0.1 z_A | 0.2–1 |

| Persona | learnAlpha | confuseK | interrupt / screen | leave after interrupt | tolerance |
| --- | --- | --- | --- | --- | --- |
| Maya | 0.34 | 0.57 | 0.030 | 0.31 | 0.48 |
| Tomás | 0.30 | 0.57 | 0.035 | 0.20 | 0.65 |
| Siti | 0.33 | 0.63 | 0.038 | 0.23 | 0.63 |
| Ken | 0.28 | 0.51 | 0.029 | 0.22 | 0.70 |
| Lina | 0.29 | 0.52 | 0.026 | 0.24 | 0.64 |
| Arjun | 0.40 | 0.46 | 0.026 | 0.16 | 0.74 |
| Sofia | 0.32 | 0.56 | 0.024 | 0.19 | 0.70 |
| Budi | 0.34 | 0.49 | 0.041 | 0.32 | 0.44 |
| Grace | 0.23 | 0.72 | 0.032 | 0.32 | 0.43 |
| Hana | 0.34 | 0.57 | 0.040 | 0.31 | 0.51 |

The gate's new checks U9–U13 are in the skill's §6 (and `use-gate.mjs` `UCHECKS`).

## 8 · J461 (A-use): banners, re-finding, slow network, text size, thumb zones, rhythm

The product owner (translated): "the U5 decision can wait; first perfect the behaviour." The gaps J459 left open, and
a second reading pass, as formulas from traits, age and the map's geometry. The rules, formulas and sources are in the
skill (`.claude/skills/natural-app-use/` §3.7–3.12) and `reference/gaps.md` §S; the coefficients in `A_USE`
(`banner`, `recall`, `refind`, `network`, `vision`, `reach`, `rhythm`, `idle`, `accidentalScroll`, `commit`,
`peek`, `fatigue`). Each persona file gains the groups `attention`, `memory`, `network`, `vision`, `reach` and
`rhythm`, and an `attributes` row for each value (group, key, label, value, unit, description, source), which the
persona character sheet shows without a code change. `map.mjs` now keeps each element's position and size.

| Persona | bannerBlind | idle / screen | recall τ (days) | re-find / session | re-tap after (s) | give up after (s) | page × (text) | slip at 0 px | weekend + (min) | open spread (min) | peek | commit pause (s) | fatigue / screen |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Maya | 0.57 | 0.103 | 4.12 | 0.156 | 2.7 | 9 | 1 | 0.224 | 52 | 16 | 0.24 | 0.66 | 0.041 |
| Tomás | 0.75 | 0.103 | 4.16 | 0.104 | 3.3 | 11 | 1 | 0.206 | 44 | 13 | 0.26 | 0.54 | 0.035 |
| Siti | 0.71 | 0.113 | 4.28 | 0.128 | 3 | 10 | 1 | 0.224 | 44 | 13 | 0.26 | 0.66 | 0.035 |
| Ken | 0.65 | 0.086 | 3.46 | 0.148 | 3 | 10 | 1.21 | 0.309 | 46 | 13 | 0.31 | 0.74 | 0.036 |
| Lina | 0.69 | 0.082 | 4 | 0.108 | 3 | 10 | 1 | 0.2 | 49 | 14 | 0.25 | 0.5 | 0.039 |
| Arjun | 0.65 | 0.067 | 4.64 | 0.176 | 3.3 | 11 | 1 | 0.2 | 41 | 11 | 0.38 | 0.5 | 0.033 |
| Sofia | 0.75 | 0.065 | 4.28 | 0.116 | 3.3 | 11 | 1 | 0.206 | 43 | 12 | 0.29 | 0.54 | 0.034 |
| Budi | 0.52 | 0.144 | 4.04 | 0.164 | 2.7 | 9 | 1 | 0.212 | 55 | 17 | 0.26 | 0.58 | 0.044 |
| Grace | 0.67 | 0.105 | 3.17 | 0.112 | 2.4 | 8 | 1.21 | 0.363 | 50 | 15 | 0.17 | 0.98 | 0.04 |
| Hana | 0.57 | 0.138 | 4.12 | 0.156 | 2.7 | 9 | 1 | 0.224 | 52 | 16 | 0.24 | 0.66 | 0.041 |

Shared (assumptions): 15% of sessions on a slow connection; latency lognormal, median 350 ms (σ 0.6) or 2,500 ms
(σ 0.8), × 1.5 opening, × 2 the player, cap 45 s; one-handed 0.49, right-handed 0.9; accidental scroll 0.04 a screen
one-handed. The gate adds U14–U20 (§4's table in the skill).
