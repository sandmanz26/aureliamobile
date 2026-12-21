# App exploration: design (J449, prepared, not wired)

The business owner wants the next iterations to simulate people **using the app**, not only chatting: opening
screens, tapping, onboarding, the player, Progress, Me, Data sources, settings, and coming back on later days.
The product owner: "prepare it first, without breaking what exists now". This folder is that preparation. Nothing here
is read by an iteration, the Simulation Board, the series-B library or the consumer app.

| File | What it is |
| --- | --- |
| `DESIGN.md` | this document: the approach, the trade-offs, the recommendation |
| `READINESS.md` | what is still needed before the first app-exploration iteration, ranked, with a time budget |
| `browser.mjs` | shared plumbing: in-process Vite dev server, a 402 × 874 Chromium page on v15, sign-in, `readScreen`, `tap` |
| `graph.mjs` | pure code: route table, path → pattern, map drift, the seeded policy `chooseAction`, reading time `dwellMs` |
| `map.mjs` | regenerates `app-map.json` from the real app (`--check` reports drift) |
| `app-map.json` | the app map: screens × sign-in state, their interactive elements, edges (generated, never hand-edited) |
| `dry-run.mjs`, `dry-run.config.mjs` | the thin dry run: one fictional persona, one seed, one evening, the real app headless |
| `docs/reports/app-explore/dry-run/` | its event log (`events.json`, click-insights schema) and screenshots |

Fast test: `src/admin/data/appExplore/appExplore.test.ts` (graph and policy, map shape, the log against the
click-insights schema). The browser scripts are slow and have their own commands; they are not in `npm run check`.

## 1. Three ways to do it

| | (a) Screen/action graph model | (b) Real app, headless, per persona | (c) Hybrid |
| --- | --- | --- | --- |
| What runs | a graph of screens and taps in Node, like the buyer sim (`src/admin/data/buyerSim.ts`) but per screen | Playwright drives the real v15 app on a local dev server for every persona and day | the model runs the population; the real app runs a calibration panel and takes the screenshots |
| Speed | about 1 ms a persona-day | about 30–40 s a persona-evening (dry run: 37 s) | model speed for the population + a fixed real-app panel |
| Realism | only as good as the map; misses layout traps (a link under the tab bar, a disabled button, a sheet covering a tab) | sees exactly what ships, including what nobody wrote down | the real panel catches what the model misses, and the map is regenerated from the app, so it cannot drift silently |
| Determinism | exact (seeded) | near-exact; needs a fixed clock, no network, settled screens (done in the dry run: identical on rerun) | exact for the model, near-exact for the panel |
| Cost at 100 personas × 14 days | seconds | about 12–16 h of one core (§8) | minutes + the panel (10 people × 3 days ≈ 20 min) |
| Screenshots for the business owner | none (or stock) | every step | the panel's |
| Breaks when the UI changes | silently, unless re-mapped | never silently (it is the UI) | `map.mjs --check` fails, the model is re-mapped from the app |

**Recommendation: (c) hybrid.** The population (10 to 1,000 people, many days, many seeds) runs on the model, because
iterations need hundreds of seeds and a verdict rule, and (b) cannot afford that (§8). The model is never typed by
hand: its graph is `app-map.json`, generated from the real app, and `map.mjs --check` fails when the UI no longer
matches. A small real-app panel (the same policy code, the same seeds) runs each iteration to calibrate the model
(do the two agree on the path, the screens per session, the dead ends?) and to take the screenshots the reports show.
The dry run is the first piece of that panel.

The standing rule holds: **iterations change the coach's brain only; no UI changes in the consumer app.** The explorer
measures the existing v15 UI as it is. A UI finding (a dead tap, a covered button, a screen nobody reaches) becomes
a **held note**, never a change to the app inside an iteration.

## 2. What a persona sees

`readScreen` (in `browser.mjs`) reads the live DOM after the screen has settled (its text unchanged for 400 ms): every
link, button, tab, switch, radio, checkbox, slider and text field that is drawn (not `display: none`, not
`aria-hidden`, not `inert`, not the staging bar), with

- `role` and the **accessible name** (aria-label, else the visible text, else placeholder or title);
- `href` for in-app links (mapped to a route pattern), `state` (`disabled`, `on` for a pressed / checked / selected
  item), `selectable` (an option that can be pressed), `section` (`data-pg-section`, as click insights reads it);
- its position and size (`x`, `y`, `w`, `h`), so "above the fold", "big target" and "covered by something" exist.

That is the accessibility view, the same thing a screen reader would hand a person, not the raw HTML. Words on screen
(rounded to 50) give reading time. The model side reads the same records from `app-map.json`.

A tap is a finger, not a script click: `tap` scrolls the element to the middle of the screen and touches its centre.
Whatever is drawn on top gets it (`covered` is recorded), so a tab hidden by a mini player is a real dead tap, as it
would be for a person.

## 3. How a persona decides

`chooseAction(elements, { goal, persona, rand, visited, tried })` in `graph.mjs` scores each element and taps the best:

| Term | Effect | From |
| --- | --- | --- |
| goal | +100 if the element is what this step is for (a regex on `role:name`) | the day's plan (§5) |
| my answer | +40 when the label starts with how this person answers the question on screen | persona file (`answers`) |
| need | +6 per need word in the label (× 0.4 while a goal is in mind) | persona's need |
| new screen | +4 × openness (× 0.4 with a goal) for a link to a screen not yet seen | Big Five openness |
| big target | +3 × (1 − patience) for a large tap area | patience |
| skip / back / not now | −5 × conscientiousness, unless the goal is not on this screen (then Back is the way forward, +8 × (conscientiousness + 0.5)) | Big Five conscientiousness |
| blocked goal | +10 for options when the goal button is greyed out (answer the question first) | — |
| already on / tried | −20 for an option already chosen; −60 per earlier tap here that changed nothing | memory within the screen |
| noise | + rand() × 2, seeded | the run's seed |

Nothing scores ≥ 2 → the person waits (up to `patience × 60 s` of virtual time, in 4 s steps, for a build or a slow
screen) and then goes back. A step that does not reach its goal in `max` taps is **given up**, logged, and the day
moves on (or stops, for a `required` step).

**Traits.** The policy reads `traits.openness`, `traits.conscientiousness`, `traits.patience`, `traits.need` today. J448
added the Big Five, an MBTI label and an AI-interaction profile to the ten personas
(`docs/simulation/board/series-b/lib/world/persona-psychology.{json,mjs}`, A-psych, off in every run). The mapping planned for the first iteration (READINESS item 2): openness → exploring (new screens,
Discover), conscientiousness → finishing onboarding and check-ins, neuroticism → leaving after a dead end or a slow
build (a lower wait budget), extraversion → sharing and community taps, agreeableness → accepting the coach's
suggestion (the "+" sheet, Apply); from the AI-interaction profile: who types first (the ask dock, the chat composer)
vs who taps chips, trust (reads the Why? or skips it), patience with a streamed answer. Time of day and mood (from the
chat simulation's day, §5) change the weights: late at night the need weighs more and openness less; a bad day lowers
patience.

## 4. The action vocabulary

| Action | In the dry run | Logged as |
| --- | --- | --- |
| open (a typed address, a notification, the home-screen icon) | yes (`/home`) | `view` |
| tap (link, button, tab, option, switch, slider thumb) | yes | `click` with `kind`, `label`, `fx`, `to`, `state` |
| wait (a build, a slow screen) | yes | a `wait` decision; the virtual clock moves |
| back (the browser or the screen's Back) | yes | `click` on Back, or a `back` decision |
| scroll | implicit (the tap scrolls the element to the middle) | `y` / `docH` on the event |
| type (the ask dock, the chat composer, a check-in note) | not yet | `click` on the field + the text goes to the chat simulation (§6) |
| listen (the player) | yes, as virtual minutes (`listenMin`) | the view's duration |
| leave (close the app) and return (a later day) | not yet | the session ends; the next day is a new `sid` |

## 5. One day, and the chat as one surface among many

An iteration today simulates people over days, with chapters, check-ins and a chat thread (the series-B library's
world: personas, A-day, A-pace, life events). App exploration adds **what the person does in the app around those
moments**. A day becomes a timeline of app sessions:

```
20:30  open (reminder or habit)  → Create → the coach moment → Play chapter  ─┐
20:42  player ends → "How do you feel now?" check-in (chips or typed)         │  the chat simulation answers every
20:43  Progress → (maybe) Data sources → leave                                ┘  coach line inside these sessions
next day 07:10  open from a notification → Progress → leave
```

The chat simulation stays exactly as it is: when the explorer's person lands on the chat (or a check-in sheet, a coach
moment, the ask dock), the turn is handed to the existing persona voice and coach code, and its reply is what the app
shows. The coach is unchanged; the explorer only decides **whether the person gets there, when, and what else they
open**. A missed chapter can now have an app cause (they opened Progress, saw nothing new and left) next to the life
cause J446 tags.

The dry run's day (`dry-run.config.mjs`): a first visit to `/home` → Sign in → Continue with Google → onboarding (four
screens, answered as the persona) → Build my first session → the chat's plan → Start → `/start` (goal, minutes) →
Begin chapter 1 → player (10 virtual minutes) → Minimise → Progress → Me → Data sources.

## 6. Naturalness

Anything the person **types** (the ask dock, the chat composer, a check-in note) is a conversation line and follows
`.claude/skills/natural-conversation/` like every other: it comes from the persona voice banks and the phrasebook, and
the gate (N1–N55) runs on it. The explorer never writes text of its own. Taps, chips and options are not
conversation; they are scored by the policy above. When the explorer starts typing (READINESS item 4), the typed line
goes through the same words step the library runs before a run.

## 7. Metrics

Every event is written in the **click-insights schema** (`src/api/clicks.ts` `clickEvent`: `type`, `t`, `sid`,
`page`, `ui`, `vw`, `vh`, `x`, `y`, `docH`, `label`, `tag`, `href`, `from`, `kind`, `section`, `state`, `ms`, `dead`,
`fx`, `to`), so `/__demo/insights`' own functions (`src/demo/insights/stats.ts`) and the journey graph can read a
simulated log the same way they read a real one. The test checks every logged event against that schema.

| Metric | Definition (from the event log alone) | Dry run |
| --- | --- | --- |
| time to first play | first `view` of `/play/…` − first event | 142 s (virtual) |
| screens per session | distinct route patterns viewed in one `sid` | 8 |
| views, taps | counts | 19, 18 |
| dead taps | `click` with `dead: true` (nothing changed) | 0 |
| rage taps | 3 taps on the same element within 1 s | (not yet: the policy forbids it; READINESS 5) |
| steps given up / drop-off screen | the screen of the last event before a `gave up` or a leave | none |
| feature discovery | which screens and sections a person reached at least once | 8 screens |
| return days | days with ≥ 1 session over the run (needs multi-day, READINESS 3) | — |

The business owner's own metrics (retention, StateFlips, the Cost report's four, from J443) keep coming from the
iteration as today; app exploration adds the funnel in front of them (did they get to play at all, how long it took,
where they stopped). Dashboard and Simulation Board metrics stay separate (standing rule).

## 8. Determinism, seeds and cost

- **Seeds.** The policy draws only from `rng(seedOf('J449', persona, day))` (mulberry32, as the series-B library).
  `Math.random` in the page is replaced by a seeded generator; the browser clock is fixed at 2026-12-21 20:30 UTC.
- **Virtual time.** Reading, thinking and listening are modelled, not waited: the log's `t` comes from `dwellMs`
  (words ÷ reading speed, bounded, seeded jitter) and a seeded think time. A 14-minute evening runs in 37 s.
- **No network.** Every request outside the dev server is aborted (covers fall back to their gradients, the design's
  floor), so the run does not depend on Unsplash.
- **Settled screens.** A screen is read only when its text has not changed for 400 ms; a tap that navigates after an
  animation gets 1.5 s to change the address. With these, `dry-run.mjs --check` reproduces the log byte for byte.
- **Cost.** Real app (b): about 35 s for an evening of ~20 taps on one core, so 10 people × 14 days ≈ 1.4 h, 100 ×
  14 ≈ 14 h, too slow to run hundreds of seeds; 4 workers cut it to about a quarter. Model (a) on the same map: well
  under a second for 100 × 14. Hybrid (c): the model for every seed, plus a panel of 10 people × 3 days on the real app
  (≈ 20 min) per iteration. `map.mjs` itself takes about 8 minutes (it taps every button on every signed-in screen once).

## 9. How it plugs into the library

Nothing below is built; this is the shape, so the first iteration is one change and not a rewrite.

1. A **world module** `lib/world/app-explore.mjs` (id, one-line title, `since`, J449, A-row): the app map, the
   policies per trait, the day timeline; it hands chat moments to the existing world and coach.
2. The **coach unchanged**. The coach does not know whether the person tapped or typed; it sees the same events.
3. A **metrics module** per §7 metric (time to first play, screens per session, dead taps, drop-off screen, feature
   discovery, return days), reading the click-insights log a run writes beside its run file.
4. A **report**: the funnel (open → onboarding → first play → check-in → return), held notes from the real-app panel
   (dead taps, covered targets, screens never reached), and its screenshots, into the one export
   (`seriesB-report.json`), so the board and the PDF read it from one place.
5. A **config** on the current best product with `baseline` the last run, pre-registered like every other.

## 10. What the dry run already found (held notes, not changes)

- After the last onboarding question, **Build my first session** opens the chat with a plan, and the plan's **Start**
  goes to `/start`, which asks the goal and the minutes again (already answered in onboarding). A person answers twice
  before chapter 1.
- The chat after onboarding shows a loading skeleton for about four seconds before the plan appears; a person with
  low patience may leave there (the dry run's persona waited once, 4 s).
- Data sources is reached from **Me** (a link, "None connected yet") and from **Progress** (a button). Both work.

These are UI observations: held as notes for the product owner, not acted on by any iteration.
