---
name: natural-app-use
description: Mandatory standard for every simulated persona that explores, uses or tests the Aurelia app, so an app run reads like a real person with a phone in one hand, not a script. Use it whenever you plan, pre-register, run or review an app-exploration run or a Simulation Board iteration with an app layer; edit the app model (series-b/lib/app/runner.mjs, policy.mjs, world.mjs, gate.mjs, run.mjs, panel.mjs), the natural-use parameters (docs/simulation/app-explore/natural-use.mjs and natural-use/*.json), the use gate (use-gate.mjs, U1-U13) or the app metrics (series-b/lib/metrics/app/); or judge whether a persona's taps, pauses, detours and leaving look human. Holds the non-negotiables, the human behaviour model (traits to parameters, with formulas), the tester behaviours, the per-action record (intent, expectation, what happened, feeling, confusion), the gate table, the reading process and the held-notes rule. Product owner, 2026-12-22 (J459).
---

# Natural app use: the standard for personas who use and test the app

**Status: mandatory** (the product owner, 2026-12-22, J459, translated: "how do we improve user naturalness? I want
personas to really test the app like a human. Make a file that stores this ability; if one already exists, check it
and refine it"). It is the app-side twin of `.claude/skills/natural-conversation/` (which governs every word typed);
this one governs every tap, pause, detour and exit. It sits under `CLAUDE.md` and the safety and clinical rules, beside
the natural-conversation skill, and above `design-taste-frontend`.

| File | What it holds | When to open it |
| --- | --- | --- |
| `SKILL.md` | The standard: non-negotiables, the human model, tester behaviours, the action record, the gate, the reading process, held notes | Always, first |
| `reference/gaps.md` | The audit (J459): how real people and real usability testers behave, against what the model did, with sources and what is an assumption | When a rule's reason is questioned, or before adding a behaviour |
| `docs/simulation/app-explore/NATURAL-USE.md` | The parameters' formulas and the ten personas' values (§2, §3, §7) | When changing a coefficient |
| `docs/simulation/app-explore/natural-use/<id>.json` | One persona's parameters, written by `natural-use.mjs` (never by hand) | When reading a persona |

Every persona (Maya, Tomás, Siti, Ken, Lina, Arjun, Sofia, Budi, Grace, Hana) is fictional. Every number the model
produces is simulated; every coefficient is assumption **A-use**, grounded in the sources in `reference/gaps.md`.
Nothing here was measured on people.

`naturalAppUseSkill.test.ts` fails `npm run check` if this file goes missing or drifts from the gate (`UCHECKS` in
`use-gate.mjs`), the policy formulas (`FORMULAS` in `policy.mjs`) or the app metrics (`APP_METRICS`).

---

## 0 · The short version

1. **A person has a reason for every tap, and an expectation.** They tap because they want something and they expect
   something to happen. The model records both, and what actually happened. A mismatch is the most useful thing a test
   finds.
2. **People are not perfect, and they are not random either.** Mistakes come from the screen (small targets, ambiguous
   labels, crowded lists) and from the moment (night, one hand, a notification), never from a dice roll with no cause.
3. **People get faster.** On day five a person goes to Home's "Play tonight" without reading the screen again. A model
   that reads every screen like the first time is a robot.
4. **People are interrupted, get annoyed and leave.** And often come back later. Frustration builds from frictions;
   it is not a separate coin flip.
5. **What the persona finds is a note, never a change.** UI findings go to the held notes. Nobody edits the consumer
   app because a simulated person struggled.

## 1 · Purpose and scope

In scope: every simulated person that opens the app (the app layer of a Simulation Board run, the app-exploration
dry run, the real-app panel replay, any future explorer). Out of scope: the words they type (they come from the chat
thread and follow `natural-conversation`; the app layer never writes words), and real users (this is a model).

What existed before J459 and what J459 added is in `reference/gaps.md` (the gap list). Short form:

| Behaviour | Before J459 | J459 |
| --- | --- | --- |
| Reason per tap (think-aloud intent) | `why` on every tap, U8 | + expectation record per tap (U9) |
| Reading, deciding, scrolling, mis-taps, back taps, abandon, return the same day, notification opens | J456 parameters, J457 policy, J458 back on every screen | unchanged |
| Confusion from ambiguous labels, misreading | none | map-derived ambiguity, hesitation and lookalike taps (U12) |
| Checking expectation against result | none | `expect`, `got`, `match`, `feel` on every tap |
| Learning over days, remembering where things are | `seen` (explore bonus), `tried` | familiarity `fam(k)` on dwell, wrong turns, confusion (U10) |
| Interruptions (notification, app switch, call), resuming | none | per screen, from traits; resumption re-read (U13) |
| Frustration building into abandonment | `fragile` rage taps, ×3 abandon after a dead tap | a frustration level F per session against a tolerance (U11) |
| Ignoring banners, going back to search, slow network, text size / low vision, thumb zones | partly (readShare; textScale in the file, unused) | **open** (§9) |
| Night-time stress (emotional state) | none | `nightStressMul` (§3.6) |

## 2 · Non-negotiables

| Id | Rule |
| --- | --- |
| NA1 | **No words from the app layer.** Typed text is handed to the chat surface; its words are the iteration's reviewed thread (A2, natural-conversation skill). Think-aloud is recorded as codes (`why`, `expect`, `got`, `feel`), never as invented sentences. |
| NA2 | **The chat decides; the app follows.** A chapter is never played in the app on a day the chat says it was not, and the chat export is read only (A5, the bridge). A new behaviour never moves a chat outcome. |
| NA3 | **Every behaviour comes from traits by a written formula.** Big Five, age, AI trust and the routine (J448) through a formula in `natural-use.mjs` and `FORMULAS` in `policy.mjs`, copied into the run's manifest. Never tuned toward an outcome; a coefficient changes only with its reason in `reference/gaps.md` and a line in §10. |
| NA4 | **Deterministic.** Every roll is seeded (`seedOf(seed, person, day[, 'human'])`); the same seed gives byte-identical output with 0 or 2 workers. A new behaviour takes its rolls from its own stream so the earlier rolls keep their order. |
| NA5 | **Errors have causes.** A mis-tap needs a small target or a hard moment; a confusion needs an ambiguous label on the map (U12); a frustrated exit needs a friction in that session (U11). |
| NA6 | **Human ranges.** No action faster than a person can see and reach (U2), no screen left before it could be read (U3), no pause over 10 minutes that is not listening (U4), no away-time over 10 minutes inside a session (U13). |
| NA7 | **Thresholds are the product owner's.** No gate threshold is loosened to make a run pass; an open question goes to the product owner as a decision (U5 today, §9). |
| NA8 | **Held notes, never changes.** What the persona struggles with is written to `held-notes.json` and shown on the board; the consumer UI and the mobile layout are not changed because of it (§8). |
| NA9 | **Past runs stay byte-identical.** The 1st to the 8th (report, audit, oracle, seeds) are untouched by any change to the app model. |

## 3 · The human behaviour model (traits → parameters)

`z_k = (score_k − 50) / 50` per Big Five trait (J448); `older` = 55+; `distrust = (0.5 − aiTrust) × 2`. The values per
persona are in `natural-use/<id>.json`; the policy reads them field by field (`policy.mjs` `NATURAL_USE_FIELDS`).

### 3.1 Reading, deciding, acting (J456, unchanged)

`readWpm`, `readShare`, dwell, decide (Hick–Hyman), `minActionMs`, `scrollBeforeTap`, `backTapPerScreen`,
`misTapOnSmallTarget` (× night, × one hand), `partialAnswer`, `typesInFreeText`, `abandonPerFlowStep`, `waitBudgetS`,
`returnLaterSameDay`, `notificationOpen`, `oneHanded`, `textScale`: NATURAL-USE.md §2. The J457 policy adds explore,
finish, fragile, social, accept, patience and wrong turns on crowded screens (`FORMULAS`).

### 3.2 Learning over days and remembering where things are (J459)

`fam(k) = max(learnFloor, (1 + k)^(−learnAlpha))`, `k` = earlier days the screen was seen;
`learnAlpha = clamp((0.3 + 0.1·z_O + 0.1·z_C) × (0.8 if older), 0.15, 0.5)`, `learnFloor = 0.45`.
`fam` multiplies the reading-and-deciding time (never below 1 s before the jitter, so U3 holds), the chance of a wrong
turn and the chance of confusion. It does **not** multiply J456's back rate (that rate is J456's own; §9 says why).
**Remembering where things are:** an element that took the person closer to a goal on this screen on an earlier day is
remembered; on a later day, heading for the same goal, they do not read the screen again (1.2 s to find the known
element, then decide). Found in the J459 reading: without it a person on day 12 still spent 30 s reading Home before
"Play tonight".
Grounded in the power law of practice (Newell & Rosenbloom 1981) and spatial memory in interfaces (Scarr et al. 2013).

### 3.3 Confusion from ambiguous labels (J459)

Ambiguity is read from the app map, never rolled: **1** for an unnamed control or a name that leads to two different
places on one screen; **0.5** for one word that is not one of the app's conventions (Back, Close, Send, Skip, Play,
Share, Create, Discover, Progress, Me, Settings, Help, Edit, Minimise); else **0** (`ambiguityOf` in `world.mjs`).
`p(confused on a tap) = ambiguity × confuseK × (1 − readShare) × fam(k)`, `confuseK = clamp(0.5 + 0.3·z_N − 0.1·z_O, 0.2, 0.9)`.
A confused goal tap hesitates (decide × 0.6 extra) and half the time taps a lookalike (a sibling with the same name,
else another one-word label that does not lead closer), sees it is wrong and comes back ("not what they expected").
A confused look or browse records `expect: unsure`. Grounded in information scent (Pirolli & Card 1999; NN/g).

### 3.4 Interruptions (J459)

Per screen arrival (not the player): `interruptPerScreen = clamp(0.03 + 0.015·z_E + 0.015·z_N, 0.01, 0.08)`.
Kind: notification 0.6 (away 5–40 s), app switch 0.25 (1–5 min), call 0.15 (1–6 min). After a switch or a call the
person does not come back to the session with `leaveAfterInterrupt = clamp(0.25 − 0.15·z_C + 0.1·z_N, 0.05, 0.6)`
(ended `interrupted`; the same-day return rules then apply). On resuming they read the screen again: at least 0.9 s,
half the last dwell (resumption lag). Events: `interrupt` (kind, gap) and `resume`. Grounded in Oulasvirta et al. 2005,
Pielot et al. 2014, Leiva et al. 2012, Altmann & Trafton 2002.

### 3.5 Frustration building into abandonment (J459)

A level `F` per session, starting at `0.25 ×` the last session's F. Frictions add: dead tap +0.25, a result that did
not match +0.2, a confusion +0.15, a rage burst +0.1; reaching a goal multiplies F by 0.6.
`tolerance = clamp(0.6 + 0.25·z_C − 0.3·z_N + 0.1·z_A, 0.2, 1)`.
After each step: `p(leave) = min(0.6, abandonPerFlowStep × (1 + 4·F ÷ tolerance))` (the same roll as J456's, a higher
bar); a leave caused by the part above `abandonPerFlowStep` after a friction is recorded `why: frustrated`. F ≥
tolerance right after a friction: they leave (`frustrated`). `feel` = calm (F/tol < 0.15), unsure (< 0.4), annoyed
(< 0.7), frustrated. Grounded in Ceaparu et al. 2004 and Lazar et al. 2006.

### 3.6 The research pass (J459, the product owner's scope addition): rules and where they live

Each finding becomes a rule; what is in the model says so, what is not is §9. Sources in `reference/gaps.md` §R.

| Area | Finding (cited) | Rule here | In the model |
| --- | --- | --- | --- |
| Session patterns | App sessions are short and frequent, many under a minute (Böhmer et al. 2011); attention comes in 4–8 s bursts (Oulasvirta et al. 2005) | Sessions are short, goal-led, with an exit after the goal; sessions over 60 min outside the player fail U6 | yes (goals, U6, interruptions) |
| Reading and scanning | People scan in an F-pattern and read about a fifth of the words (Nielsen 2006, 2008; Pernice 2017); banners and ad-like boxes are skipped (Benway & Lane 1998; NN/g 2018) | `readShare` sets reading time; nothing is read in full | yes (`readShare`); banners open |
| Navigation habits | People follow information scent and satisfice: they take the first plausible link, not the best (Pirolli & Card 1999; Krug 2014) | A goal tap is the first plausible label; ambiguous labels cost hesitation or a lookalike | yes (§3.3) |
| Error recovery | Back is the most used recovery; people undo a wrong step quickly once the result does not match (Nielsen 1999, NN/g; Norman 2013) | A mismatch is followed by a back on the next step | yes (wrong turn, lookalike → back) |
| Hesitation and decision time | Choice time grows with the log of options (Hick 1952; Hyman 1953); anxiety narrows attention and slows control (Eysenck et al. 2007) | Hick–Hyman decide time × anxiety; at night × `nightStressMul` | yes (`decideMul`, `nightStressMul`) |
| Notification response | Most notifications are seen within minutes but many are not acted on; prompted-report compliance tops out near 75% (Pielot et al. 2014; EMA reviews) | `notificationOpen` per reminder, below 0.75 | yes |
| Habit formation | Automaticity grows over weeks, median about 66 days, with a curve that flattens (Lally et al. 2010); practice speeds a task by a power law (Newell & Rosenbloom 1981) | Familiarity speeds reading and the known way is remembered; a missed day does not reset it | yes (§3.2) |
| Drop-off | Wellbeing apps lose most users within two weeks (Baumel et al. 2019); frustration and unmet expectations drive exits (Ceaparu et al. 2004) | Leaving rises with F; reasons recorded | yes (§3.5) |
| Older and low-vision users | Older adults read slower, make more touch errors on small targets and enlarge text (Hourcade & Berkel 2008; WCAG 2.1 1.4.4) | 55+: slower reading, 2× mis-taps, text 1.3× | partly (text size not on the map) |
| One hand and thumb zones | About half of use is one thumb; the top far corner is the hardest zone (Hoober 2013; Bergstrom-Lehtovirta & Oulasvirta 2014) | Mis-taps × 1.3 one-handed | partly (no zones on the map yet) |
| Emotional state | Anxious or low mood use at night is slower and more error-prone; rumination narrows attention (Eysenck et al. 2007) | `nightStressMul` for night users with high neuroticism | yes |
| Test participants | Think aloud, say what they expect, satisfice and guess rather than search for the optimal way; different people find different problems (Ericsson & Simon 1993; Krug 2014; Hertzum & Jacobsen 2001) | §5 tester behaviours; the per-action record §4 | yes |

Every per-persona attribute is also a machine-readable row in `natural-use/<id>.json` → `attributes` (group, key,
label, value, unit, description, source), for the admin persona character sheet. `persona-psychology.json` is left
byte-identical (the 1st to the 8th read it); its traits appear in the rows with their source.

## 4 · What a persona records per action

Every tap event carries (`runner.mjs` `tapEv`):

| Field | Meaning |
| --- | --- |
| `why` | the intent: `goal`, `new screen`, `browsing`, `a look`, `wrong turn`, `mis-tap`, `rage`, `confused`, `goal, after a pause`, `… unsure what it is` |
| `expect` | what they expected: the screen the map says the meant element leads to; `a change` for an element that changes the screen; `unsure` when the label did not say |
| `got` | what happened: the screen it led to, `a change`, or `nothing` |
| `match` | `expect === got` |
| `feel` | calm, unsure, annoyed, frustrated (from F, §3.5) |
| `confused` | true when the label made them hesitate or take a lookalike |

Views carry `fam` (earlier days this screen was seen) when above 0. Sessions carry `F`, `friction`, `interrupted`,
`confused` and `goals` (each goal: where it started, the fewest taps, the taps taken, reached or not). A Back returns to
the screen before (the model's history), so its expectation is met by construction.

## 5 · Tester behaviours (how a real usability tester differs from a user)

A persona testing the app behaves like a participant in a moderated think-aloud test, not like a QA script:

1. **States the goal, then acts** (the session's `goals`; the intent per tap).
2. **Says what they expect before tapping, and notices when it differs** (`expect` / `got` / `match`). The mismatch is
   the finding, not the tap.
3. **Does not know the app.** No knowledge of routes, only labels on the screen; learns over days (§3.2).
4. **Gets stuck honestly.** Gives up after a budget, goes back, takes a wrong turn; never "finds" a hidden route.
5. **Is not a perfect participant.** Interrupted, annoyed, leaves half-way; the test records the exit and its cause.
6. **Many people, not one.** Problems found by one participant are anecdotes; a finding is a screen where several
   people of different traits stumble (the evaluator effect, Hertzum & Jacobsen 2001; Nielsen & Landauer 1993).

## 6 · The gate (zero tolerance) and the metrics

Run on every seed by `lib/app/gate.mjs` (A1–A7) and `use-gate.mjs` `lintUse` (U1–U13). U9–U13 are judged on logs of the
human model (`log.human`); a log written before it (the J449 dry run) says so in `info`.

| Id | Fails when | Status |
| --- | --- | --- |
| U1 | time runs backwards inside a session | Enforced (J456) |
| U2 | an action less than `minActionMs` after the event before it | Enforced (J456) |
| U3 | a screen left by a tap sooner than 800 ms | Enforced (J456) |
| U4 | a pause over 10 minutes that is not listening | Enforced (J456) |
| U5 | in a run of 3+ sessions, more than 80% with no detour | Enforced (J456); **2 open findings, a product-owner decision** (§9) |
| U6 | a session longer than 60 minutes outside the player | Enforced (J456) |
| U7 | typed text that breaks the persona voice rules | Enforced (J456) |
| U8 | a tap with no recorded reason | Enforced (J456) |
| U9 | a tap with no expectation record, or a `match` that contradicts `expect` and `got` | Enforced (J459) |
| U10 | no learning: screens seen on 4+ earlier days not read faster than on the first visit (judged with 3+ such screens) | Enforced (J459) |
| U11 | a leave for frustration with no friction earlier in that session | Enforced (J459) |
| U12 | a confusion on a label the map does not make ambiguous | Enforced (J459) |
| U13 | back to tapping less than 800 ms after resuming, or away over 10 minutes inside a session | Enforced (J459) |

A1–A7 (`lib/app/gate.mjs`): invented labels, typed text, a hand-off off the chat, time or sessions overlapping, a
chapter against the chat, a session at night (00:30–05:30), two check-ins a day. All enforced, zero tolerance.

App metrics (`series-b/lib/metrics/app/`, diagnostics, formulas in each run's manifest): the nine of J457 plus
`app-expectation-match`, `app-confusion-rate`, `app-confusion-by-screen`, `app-findability`, `app-lostness`,
`app-learning`, `app-interruptions`, `app-frustrated-leaves` (J459).

## 7 · The reading process (before anything is shown)

Numbers pass; people still read like robots. Before a run's app layer is shown to the product owner:

1. Run the gate: A1–A7 and U1–U13 at 0 (U5 as decided by the product owner).
2. **Read 10 sessions like a human, one per persona**, from the board seed (`src/sim/app/samples/<key>.json`): at least
   one with an interruption, one with a confusion or wrong turn, one frustrated or abandoned exit, and one on day 5 or
   later. Read each tap's `why`, `expect`, `got`, `feel` in order and ask: would a person with this persona's traits do
   this, at this hour, this fast?
3. Read the same person's day 1 and day 5+ on one familiar screen: day 5 must be quicker and more direct.
4. Write what you read in the request file (sessions read, anything that looked scripted). A session that looks
   scripted is a model finding: fix the model (a formula, with its reason), never the log.
5. Only then the held notes and the metrics go on the board.

## 8 · Held notes, never changes

UI and UX findings from the model (dead taps by screen, ambiguous labels on the map, confused taps by screen,
unmet expectations by screen, screens nobody reached, map coverage) are written to `held-notes.json` and shown under the
run's label on the Simulation Board (admin, staging). They are **notes for the product owner**. The consumer app, the
mobile layout and `web_prod` are never changed because of them; a change happens only when the product owner asks for it
as its own request.

## 9 · Open

- **U5** (a perfect path in more than 80% of a person's sessions) has 2 findings in the dry run: people whose own
  rates make a habit session perfect most of the time (Sofia, Tomás). The J459 behaviours do not decide it: they add
  detours only where there is friction or an ambiguous label, and the habit path (Home, "Play tonight", listen) has
  neither. How U5 should judge such a person is the product owner's decision.
- Not modelled yet: ignoring banners (needs banner elements marked on the map), going back to search (the app has no
  search screen; the ask bar is typing, which is the chat's), slow network (the model has no latency; `waitBudgetS`
  waits for it), text size and low vision (`textScale` 1.3 for 55+ is in the files but the map is read at 1.0).
- The back rate is not reduced by familiarity: J456 defines it per screen and U5 already sits on it.

## 10 · Changelog (append-only, newest last)

- **2026-12-22 · J459 / U352** · Created (the product owner's request above). Audit of the existing model against
  usability research (`reference/gaps.md`); the human model §3.2–3.5 implemented in `runner.mjs`, `policy.mjs`,
  `world.mjs`, `natural-use.mjs`; per-tap expectation record §4; U9–U13; eight app metrics; held notes for ambiguous
  labels, confused taps and unmet expectations; the app dry run re-run (dry run, not the 9th). Scope addition the same
  day: the research pass §3.6 (twelve areas), `nightStressMul`, remembered ways, and `attributes` rows in every
  natural-use file for the persona character sheet.
