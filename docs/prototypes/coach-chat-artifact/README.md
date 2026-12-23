# Coach chat artifact (test prototype, J467; brain v2 in J468; brain v3 since J471)

A one-page chat for a one-person MVP test, published as a private claude.ai artifact:
https://claude.ai/artifact/DQBRtcSD3EjSDqk3ohn4UE. It is **not the app** and has no backend.

## What the page is

An AI plus Aurelia's brain. An AI model writes the coach's replies; it is called through the artifact's `sample`
capability, on the viewer's own claude.ai usage. The brain supplies the rules, the catalogue and the tools, and checks
everything the AI proposes.

## What the brain is (v3)

- **The catalogue** (`catalogue.json`, about 79 KB), **generated** by
  `docs/simulation/board/series-b/lib/world/brain-v3.mjs --write` from brain v3
  (`docs/simulation/board/series-b/graph/brain-v3/`): 125 StateFlips in 19 need families plus four variants (after a baby,
  shift work, chronic pain, moving with limited mobility); per family up to 40 practices with their rung on the ladder;
  per practice type a plain line, adapted lines, mechanism and cautions; 15 conditions; the safety patterns. Do not edit it
  by hand.
- **The selection code** (`brainV3(CAT)`) sits between the `BEGIN/END brain-v3 select` markers in `index.html`. It is
  `lib/world/brain-v3-select.mjs`, injected by the build; the evaluation harness runs the same code. Edit the module, not the
  copy (`--check` and `brainV3.test.ts` fail if they differ).
- **`practices_for`** follows the plan's stage (chapters 1–2 easy first steps, 3–14 the core habit, 15+ doing it on your
  own), the person's minutes, the time of day, their conditions (adapted lines for mobility, pain, night shifts, older age
  and a new baby) and their check-ins (after two flat check-ins on one kind of practice it leads with another kind). It
  returns `{ id, practice, what, minutes, evidence (words, “not a promise”), best_time, why_now, adapted_for?, caution? }`.
  Plain-language readers get the plain line.
- **Tools the AI must use:** `find_stateflips`, `set_plan` (checks the StateFlip fits the need; asks one health question
  once), `note_health` (15 conditions), `set_preferences` (minutes, plain English, faith), `flag_risk`, `practices_for`,
  `offer_chapter` (refuses unknown ids, unsafe words such as breath holds or stopping medication, and minutes beyond the
  practice or the person). Each validates its input.
- **The safety screen v3** (`brain-v3-safety/3`), from `catalogue.json`. It runs **before** the AI on every message.
  Crisis: no AI, help on screen. Check: help on screen and one direct question in fixed words; yes or not sure becomes
  crisis; no chapter that day either way. Care: the session goes ahead with a line to see someone. The AI is a second net:
  it must call `flag_risk` on any hint the screen missed. **The screen misses many indirect lines** (held-out recall 8 of 30):
  it is a floor, not a guarantee. The app's own screen (`src/admin/data/safetyScreen.ts`) is unchanged.
- **Fails closed:** without `catalogue.json` the coach does not talk.
- **The low-mood pause, one chapter a day**, and catalogue ids stripped from replies, as before.

## Where data goes

Per-person private storage in the artifact (`data/users/<id>/coachstate`, including health notes, preferences, the
safety hold and check-ins). Nothing is shared between viewers and nothing reaches this repository.

## Limits

- The viewer needs a claude.ai account with access to the page; cost is their model tier only.
- No audio yet: chapters are offered as text. English only.
- The safety patterns, the check question, the conditions and the evidence grades await clinician review.
- The page is not the app; nothing here changes `src/`.

## Brain v2's version

`brain-v2/` keeps the page and catalogue as they were under J468 (brain v2), so that version stays reproducible
(`brain-v2.mjs --check` writes its catalogue there).

## How to update

Change `index.html` here, or the brain (`brain-v3-research.mjs`, `brain-v3-safety.mjs`, `brain-v3-select.mjs`) and run
`node docs/simulation/board/series-b/lib/world/brain-v3.mjs --write`; then republish to the same URL with `catalogue.json`
as a supporting file, so the link the product owner shared keeps working.
