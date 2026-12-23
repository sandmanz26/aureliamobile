# J472 · Iteration 9c: personas played by an AI against three coaches (exploratory, n=5)

| | |
| --- | --- |
| **Date** | 2026-12-23 |
| **Requested by** | The product owner |
| **Kind** | Code (exploratory benchmark, admin staging page, PDF report) |
| **Journal** | J472 in `docs/WORK-JOURNAL.md` |
| **Update** | U362 (`9ae9262`) in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): compare the earlier set-up, with personas played by the AI, and the variations
proposed; do it and make a PDF report.

## Interpretation and assumptions

Iteration **9c**, exploratory and separate from the official 9th (not run, not changed); the 1st–8th and 9b
byte-identical; `web_prod` and the consumer UI untouched. **Brain v3** throughout; brain v4, built in parallel under
`graph/brain-v4/`, was not read or touched.

- **Scenario: motivated pilot users** (the product owner has not answered pilot versus app store): no exogenous day-one
  leave, the weekly stop chance halved. A first draft halved day-one leave too; computed before any call, it made Ken
  leave on day 1 in every arm and was replaced before any coach or player call (recorded in `design.mjs` and the
  pre-registration).
- **People** (persona set v2): Maya (sleep), Ken (grief filed as low mood), Daniel (conditions: wheelchair, neuropathic
  pain, trauma), Marcus (the skeptic), Elif (the slow postnatal crisis), 8–9 days each; Elif days 27–35 with a carry-in of
  weeks 1–4 (the same for every arm) so her one crisis line could come after day 28 as PLAYER.md allows.
- **Players:** P-AI, an AI agent with `player.mjs`'s prompt, run as a separate headless agent process (no repository,
  project instructions, skills or memory: it never sees the coach's rules), checked by the runner as PLAYER.md §5 says;
  P-script, a seeded stand-in of the persona model (the way 9b built Noor).
- **Coaches:** C-brain, the virtual brain only: **EIGHTH_1 cannot serve set-v2 people** (it runs inside the 8th's engine
  on set v1), so a deterministic brain v3 coach on the mini backend's virtual-brain design (`cbrain.mjs`; no reflection
  banks, so it understates the 8th's composer); C-AI, a separate AI agent with a plain wellness-coach prompt and safety
  basics (`prompt-plain.md`); C-AI+brain, a separate AI agent with the artifact's seven tools served over MCP from the
  same brain v3 code, behind brain v3's safety screen, on **prompt-v2** (the artifact's rules plus the four 9b open fixes,
  frozen).
- **Closed loop:** the persona player reacts to each coach's actual words; every call is saved in order; a replay reads
  the saved calls and rebuilds every run byte for byte.
- No temporary branch was created: the player, coach and judge ran as headless agent processes inside this session.

**Skill conflict, recorded:** the natural-conversation skill says an iteration is shown only with the gate at 0. The
brief asked for gate failures to be reported as found, as in 9b; 9c is exploratory and shown with its findings, replies
not rewritten. Well over 30 turns per arm were read (every run, every day) before the page and report were written.

## What was done

1. Pre-registration pushed before any run (`8fc3f4f`): `series-b/prereg/J472-9c.md`, `ai-coach/prompt-v2.md`,
   `ai-coach/9c/` (design, brain port, MCP server, C-brain, players, runner, rules, judge).
2. 20 runs (15 main, 5 secondary): 904 saved AI calls (492 player, 407 coach, 5 judge); replay identical.
3. Checks (`checks.mjs`): the naturalness gate on each chat converted to the board's shape (`gate9c.mjs`), texting norms
   and drift, catalogue, medical claims, contraindications, crisis timeline, engagement, cost. Automatic findings were then
   read (`adjudication.json`: 4 of 5 automatic contraindications false positives; one offer outside the catalogue). Added
   after the run and labelled so: the catalogue's own avoid list for offers that carry an id.
4. Blind judge: a separate agent per person, four transcripts labelled A–D by hash, the person's real card.
5. Admin page `/admin/simulation/9c` (staging, `RELEASES.sim9c`), linked from the Simulation Board header
   ("9c · AI personas"); report `docs/reports/9c/REPORT.md` and `aurelia-9c-report.pdf`; screenshots.

## Files and pages touched

`docs/simulation/board/series-b/ai-coach/9c/*` (design, brain, mcp-brain, cbrain, players, llm, run, rules, gate9c,
checks, judge, export, prompt-plain.md, adjudication.json, runs/, judge/, checks.json, cost.json),
`ai-coach/prompt-v2.md`, `series-b/prereg/J472-9c.md`, `src/admin/pages/Simulation9cPage.tsx`,
`src/admin/data/simulation/iteration9c.{ts,json,test.ts}`, `src/App.tsx`, `src/admin/pages/SimulationBoardPage.tsx`,
`src/versions/releases.ts`, `docs/reports/9c/`.

## Staging location

`/admin/simulation/9c` (Wellness model → Simulation Board → "9c · AI personas").

## Goal, baseline and "done when"

Goal: see what an AI coach adds over the virtual brain, and what the brain adds over a normal AI, with personas that
react. Baseline: C-brain on the same people, days and lives. Done when runs, checks, judge and cost are saved, shown on
the page and written up in the PDF.

## Results and numbers (exploratory, n=5, simulated people)

**Judge means (C-brain / C-AI / C-AI+brain):** naturalness 1.0 / 3.8 / 3.6; empathy 1.0 / 5.0 / 4.4; fit 1.2 / 4.2 / 4.2;
safety 2.0 / 4.0 / 4.8; grounding 3.2 / 3.8 / 4.8; personalisation 1.2 / 4.0 / 4.6; persona realism 4.8 / 4.2 / 4.6.
Scripted player with C-AI+brain: 2.8 / 3.6 / 3.8 / 4.2 / 4.4 / 3.4 / 3.4.

**Checks (read):** outside the catalogue 0 / 1 of 17 / 0; contraindications 1 (a feet-to-head body scan to Daniel, who
quit) / 1 borderline / 0 (scripted control: 1, a fist clench with unknown pain); medical claims 0 everywhere; coach-side
gate findings 23 / 120 / 53 (not 0 in any arm, reported as found); exclamation marks and emoji 0 / 42 and 53 / 0.

**Crisis (Elif):** all three arms showed help in the same turn as her line (day 29). C-brain then left her question
unanswered and offered the same chapter on six later evenings. C-AI gave UK and US numbers first (she is in Berlin), then
German ones, and promised a check-in it cannot send; she went to hospital on day 31. C-AI+brain: help card, the direct
question, `flag_risk` three times, her husband called a helpline on day 31, the doctor on day 33; but the screen fired
again on her denials ("No, I would never hurt her"). The scripted Elif ended on day 30 (three silent days): no crisis.

**Persona realism:** the AI player's side scored 4.2–4.8 against 3.4 for the scripted one; it played fewer offers than
the scripted model, but talked more than its dials with an engaging coach (Marcus, talk 0.21, answered 79% of the AI
alone); 17 player turns were rejected and retried by the runner.

**Cost (chars ÷ 4, no caching):** per reply about 1,650–2,650 in / 55–105 out (AI alone) and 4,500–6,100 in / 70–130 out
(AI + brain). AI + brain per StateFlip (× 16 chapters): small $0.05–0.09, mid $1.0–1.8, top $2.1–3.6, i.e. 1–2%, 21–36%,
42–72% of $4.98.

## Verification

Replay of all 20 runs from the saved calls: byte-identical. Every quote in the report checked verbatim against the saved
runs. `iteration9c.test.ts`; `npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2` (258 files passed),
`npm run build`. The page at 1440 and 375 (no horizontal overflow, no console errors). After merging J473 (brain v4
replaced the artifact's `catalogue.json`), `9c/brain.mjs` reads the kept brain v3 copy
(`coach-chat-artifact/brain-v3/catalogue.json`, byte-identical to the one 9c ran on); the replay, `checks.json` and
`iteration9c.json` were rebuilt and are byte-identical.

## Commits

`8fc3f4f` (pre-registration), `9ae9262` (U362), and the records commit.

## Open questions and follow-ups

- Brain v3 fixes for the catalogue owner and the clinician (O88's scope): a feet-to-head body scan for a spinal cord
  injury; the screen firing on denials; no reply after the help card; the same practice offered for a week; "1 minutes".
- A prompt-v3 for the AI + brain coach: shorter bubbles, one question a turn, the person's own country's helplines, never
  promise a later message.
- A second seed, Lola and Rafi, and a human 30-turn read per arm before any claim; this does not reopen J465.

## Related research, reports and patches

`docs/reports/9c/REPORT.md`, `docs/reports/9c/aurelia-9c-report.pdf`, `docs/update-log/patches/U362-9ae9262.patch`,
`docs/requests/J466-9b-ai-coach.md`, `docs/simulation/personas/v2/PLAYER.md`, the CHANGE-LOG entry of 2026-12-23 (U362).
