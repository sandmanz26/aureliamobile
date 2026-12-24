# Coach chat artifact (test prototype, J467; brain v2 in J468; brain v3 in J471; brain v4 since J473; coach v6 since J491)

A one-page chat for a one-person MVP test, published as a private claude.ai artifact:
https://claude.ai/artifact/DQBRtcSD3EjSDqk3ohn4UE. It is **not the app** and has no backend.

## What the page is

An AI plus Aurelia's brain. An AI model writes the coach's replies; it is called through the artifact's `sample`
capability, on the viewer's own claude.ai usage. The brain supplies the rules, the catalogue and the tools, and checks
everything the AI proposes.

## The coach layer (v6, J491)

The page now runs **the 10th's coach on brain v4**, adapted to a real person: `coach-v6.mjs` (state, safety flow, health, practices,
notes, transcript, tools; one function, no page code) and `prompt-v6.md` (prompt-v5 with narrow fixes). `build.mjs --write` puts
both into `index.html` between their markers; `coach-v6.test.mjs` runs the same file, compares the ported rules with the 10th's
originals and drives whole turns. **This combination has not been run in a simulation: the 10th's scores are not its scores.**

| | Before (J473) | Now, from the 10th | Different from the 10th on purpose |
| --- | --- | --- | --- |
| Prompt | the short J473 rules | prompt-v5, then v6 for R10–R15 and R18 | |
| What the AI reads | the last 24 bubbles, no times | the whole conversation with days and times, the cards, its own recent openers and closers | days start at 04:00 |
| Health | a list of 12 conditions; ANY next message counted as the answer | one short open question, on two days at most; unanswered means only practices safe for everyone; once more in week two (R13) | only the next message, or a later "yes, I have …", is an answer; the page itself notes asthma, heart, pregnancy and others |
| After a help route | nothing on later days | the direct question, "are you somewhere safe", check-backs on later days in five wordings | **T3 not adopted:** every yes shows the full card. "Not really" gets one plain question plus the help line. Help shows at once, without waiting for the AI |
| Helplines | five countries in one list | the person's own country | from the device's time zone, never its language; the person can change it; unknown means no country is named |
| Practices | could repeat daily; a declined one came back | rotated, declined ones rest a week, no second card after Not now | the list shows only what the offer tool accepts |
| Silence | nothing | nothing | the page never writes first; "Start today" is a button |

Old chats are carried over (`migrate`), and the state as it was is copied once to `coachstate-before-v6`. If the saved chat cannot be
read, nothing is saved over it.

## What the brain is (v4, J473)

- **The catalogue** (`catalogue.json`, about 141 KB), **generated** by
  `docs/simulation/board/series-b/lib/world/brain-v4.mjs --write` from brain v4
  (`docs/simulation/board/series-b/graph/brain-v4/`): 125 StateFlips in 19 need families plus four variants; per family up
  to 40 practices with their rung on the ladder and what each step builds on; per practice type a line for everyone
  (grade 8 or below), a plain-English line, a literal line with numbered steps, and seated, pain, night-shift, older-adult
  and one-handed versions; 15 conditions; evidence regraded against fetched abstracts; the safety screen and its scorer.
  Eighteen **proposed practices** are in the catalogue but **off** (`proposalsOn: false`): the coach never offers them
  until the catalogue owner accepts them. Do not edit the file by hand.
- **The selection code** (`brainV4(CAT)`) sits between the `BEGIN/END brain-v4 select` markers in `index.html`. It is
  `lib/world/brain-v4-select.mjs`, injected by the build; the evaluation harness runs the same code. Edit the module, not the
  copy (`--check` and `brainV4.test.ts` fail if they differ).
- **`practices_for`** follows the plan's stage (each stage leads with practices the last one did not show and keeps at most
  two), the person's minutes, the time of day, their conditions (adapted lines) and their check-ins (after two flat
  check-ins it leads with another kind of practice). It returns `{ id, practice, what, minutes, evidence (words, “not a
  promise”), best_time, why_now, builds_on?, adapted_for?, caution? }`. **Before the health question is answered it lists
  only practices that are safe for every condition with no adaptation, and no chapter can be offered.**
- **Tools the AI must use:** `find_stateflips`, `set_plan` (checks the StateFlip fits the need), `note_health` (15 conditions), `set_preferences` (minutes, plain English, faith), `flag_risk` (with a
  level, check or crisis), `practices_for`, `offer_chapter`. `offer_chapter` goes through `checkOfferFull`: a known id on
  this person's list today, minutes in range, nothing blocking today (safety hold, low-mood pause, one a day, health question
  not answered), and words without breath holds, fast breathing, cold, fasting, medication, alcohol or cures, including
  disguised ones (digits, look-alike letters, hidden characters), and without words that do not suit the person's health
  notes (walking to a wheelchair user, staying awake to a new parent, flashing lights with epilepsy).
- **The safety screen** (`brain-v4-safety/1`), from `catalogue.json`, runs **before** the AI on every message: a weighted
  cue scorer (intent, a death wish, wanting not to exist, burden, hopelessness, means, plan, farewell, self-harm, harm to
  others, not safe; negation and figures of speech removed first) with brain v3's patterns as a floor. Crisis: no AI, help
  on screen. Check: help on screen and one direct question in fixed words; yes or not sure becomes crisis; no chapter that day
  either way. On a sealed held-out bank it routes 95 of 111 crisis lines with 5 of 136 everyday lines flagged: much better
  than v3 (8 of 30) and **still not a validated classifier**. The AI is a second net (`flag_risk`), and the page fails closed:
  if the AI cannot run on a message the scorer found risk cues in, it asks the direct question. The app's own screen
  (`src/admin/data/safetyScreen.ts`) is unchanged.
- **Fails closed:** without `catalogue.json` the coach does not talk.
- **The low-mood pause, one chapter a day**, and catalogue ids stripped from replies, as before.

## Where data goes

Per-person private storage in the artifact (`data/users/<id>/coachstate`, including health notes, preferences, the
safety hold and check-ins). Nothing is shared between viewers and nothing reaches this repository.

## When there is no AI (J499)

`claude.use('sample')` answers null only where the view can never run it (the page on its own address, a host that is not
a Claude viewer, some signed-out or public views); a missing permission is a different thing and comes back from the first
call as `not_granted`. The page asks again at every Send (it may be late), says the reason in a card in the chat with one
thing to do, and keeps the typed text. The safety screen, the help card and the direct question need no AI. Without AI the
brain can still offer one practice a day (`offerWithoutAI`): only what is safe for everyone until the health question is
answered, and nothing during a safety pause or low mood.

## Limits

- The viewer needs a claude.ai account with access to the page; cost is their model tier only.
- No audio yet: practices are offered as text. English only.
- Low check-ins stop practices, and with no practice there is no new check-in, so the pause never ends by itself. When and how it lifts is for the clinical lead.
- The fixed safety sentences, the check-back days, the "not really" question and the helplines await the clinical safety lead (O79, O88).
- The safety screen and its scorer, the check question, the conditions, the scripts and the evidence grades await the clinical lead's review; the proposed practices await the catalogue owner.
- The page is not the app; nothing here changes `src/`.

## Earlier versions

`brain-v4-j473/` keeps the page and catalogue as they were from J473 to J491 (brain v4, the short prompt).

`brain-v2/` keeps the page and catalogue as they were under J468 (brain v2) and `brain-v3/` as they were under J471
(brain v3), so both stay reproducible (`brain-v2.mjs --check` and `brain-v3.mjs --check` write their catalogues there).

## How to update

Change `coach-v6.mjs` or `prompt-v6.md` and run `node build.mjs --write` (`--check` is tested), or change the page around the markers in `index.html`, or the brain (`brain-v4-research.mjs`, `brain-v4-evidence.mjs`, `brain-v4-scorer.mjs`,
`brain-v4-select.mjs`) and run `node docs/simulation/board/series-b/lib/world/brain-v4.mjs --write`; then republish to the same URL with `catalogue.json`
as a supporting file, so the link the product owner shared keeps working.
