# J448 · Persona psychology: MBTI, Big Five and an AI-interaction profile for the ten personas

| | |
| --- | --- |
| **Date** | 2026-12-21 |
| **Requested by** | The product owner |
| **Kind** | Code (a world module, a registered assumption, the board's person card) and research |
| **Journal** | J448 in `docs/WORK-JOURNAL.md` |
| **Update** | U341 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "Add MBTI to our personas, because I think it affects how communication happens; think as
an expert in psychology. Also research how users interact with AI and add that to our personas."

Recorded for later (not done now, the product owner): "I see every chapter always starts with the AI greeting; there
should be moments where the user asks first. Keep that for the future."

## Interpretation and assumptions

- **As a psychologist would:** MBTI is kept as the label people recognise, but the model runs on the **Big Five**
  (better reliability and validity; MBTI's four scales are four of them and it has no neuroticism). Evidence graded in
  `docs/simulation/research/persona-psychology.md`.
- **Fit, don't rewrite:** each type is chosen to fit the existing biography and voice; where the obvious type contradicts
  the voice, the **type** was adjusted, never the voice (Ken, Sofia; Tomás kept with a note).
- **Do not change past runs:** the module is OFF in 1st–8th; a bridge config proves the module ON at zero reproduces the
  8th byte for byte; a ready config for a future iteration (not run).
- **"Asks first"** is carried as `writesFirst` (the existing per-chapter initiation rate) and the derived `opensChapter`
  (the chance a chapter opens with the person writing first), for the future moment the product owner described.

## What was done

1. **Research** `docs/simulation/research/persona-psychology.md`: MBTI's limits and the Big Five; traits and text
   (length, emotion words, adherence); people and AI (algorithm aversion, control, disclosure to machines,
   anthropomorphism under loneliness, short real engagement, repetition); applied to a wellness coach. Sources linked.
2. **World module** `lib/world/persona-psychology.json` (data, formula, coefficients, per-persona mapped `params`,
   coverage) and `persona-psychology.mjs` (`paramsOf`, `applyPsych`, `psychCoverage`, zero mapping), registered in
   `world/index.mjs`; `persona-psychology-params.mjs [--check]` refreshes `params`.
3. **Assumption A-psych** in `assumptions/registry.mjs` → `ASSUMPTIONS.json` (values read from the module), with its
   zero-effect sensitivity reading (`beta: zero`).
4. **Engine wiring, off by default:** `products.mjs` (`psych` from the world, `null` when not listed), `arms.mjs` (applies
   the mapping to the engine personas for an arm and restores it after; a delta of exactly 0 writes nothing), the attempt
   and power templates and the oracle pass a config's `psych`.
5. **Configs:** `configs/psych-bridge.mjs` (the 8th with the module ON at zero, compared with the 8th's own file) and
   `configs/9-psych.mjs` (ready, not run: `notRun`, `dry` until pre-registered).
6. **Board:** `src/admin/pages/SimulationPsych.tsx`: the person card shows the MBTI chip, Big Five mini-bars (O C E A N)
   and "With AI trust · shares · writes first · long text over N words", each with an ⓘ carrying the reason and the
   caveat ("MBTI is a communication label; Big Five drives the model"); a coverage line under the persona list
   ("10 of 16 MBTI types · O 30–85 · C 35–80 · E 20–75 · A 35–75 · N 50–85").
7. **Test** `src/admin/data/simulation/personaPsychology.test.ts`: every persona complete, params current, zero mapping
   leaves the personas untouched, OFF in every run config, the bridge and the ready config as described.

## The ten personas

| Persona | MBTI | O | C | E | A | N | Trust in AI | Shares | Writes first | Long text over | Repetition | Drop-off triggers | Why this type |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Maya | INFP | 75 | 45 | 30 | 60 | 70 | 0.3 | 0.4 | 0.25 | 25 words | 0.8 | a long message; the same question twice; feeling judged | A designer whose mind races at night, unsure about AI, short lowercase replies: introverted, values-led, open, prone to rumination. |
| Tomas | ESTJ | 30 | 70 | 60 | 40 | 55 | 0.45 | 0.2 | 0.15 | 20 words | 0.9 | feelings talk; small talk; a claim with no number | A sales manager who likes numbers and has little patience for wellness talk: outgoing at work, structured, blunt with an app. **Flag:** His voice is curt for an extravert; kept ESTJ because curtness tracks low agreeableness and low openness, not introversion. Extraversion set moderate (60). |
| Siti | ESFJ | 45 | 70 | 55 | 75 | 70 | 0.5 | 0.5 | 0.25 | 20 words | 0.6 | a reminder after the kids’ bedtime; anything over five minutes | A mother of two who answers friendly but rushed, family first, organised around others: warm, dutiful, worried. |
| Ken | INFJ | 60 | 65 | 40 | 75 | 55 | 0.55 | 0.75 | 0.25 | 60 words | 0.5 | being rushed; a reply that misses what he said; slang | A retired engineer and widower who answers slowly in full, polite sentences and wants to be listened to: reflective, warm, meaning-seeking. **Flag:** An engineer reads as a Thinking type (ISTJ/INTJ); his voice is warm and wants to be heard, so the type was set to INFJ, not the voice changed. |
| Lina | ISTP | 40 | 55 | 35 | 55 | 50 | 0.5 | 0.3 | 0.2 | 15 words | 0.7 | chat after a night shift; an evening word on a day she works nights | A nurse on rotating shifts, practical, one or two words, no time for chat: reserved, hands-on, steady under pressure. |
| Arjun | INTJ | 70 | 80 | 35 | 45 | 50 | 0.7 | 0.4 | 0.25 | 40 words | 0.7 | vague advice; advice that contradicts his own data | A software engineer who checks his ring score every morning and optimises everything: analytical, planned, data first. |
| Sofia | ISTJ | 35 | 75 | 25 | 50 | 55 | 0.4 | 0.2 | 0.1 | 10 words | 0.9 | long text; a question back; losing control of the plan | A teacher who talks all day, wants quiet and control, and answers in one to three words: reserved off duty, orderly, wants control. **Flag:** A teacher reads as an Extraverted type; her voice is spare and private, so the type was set to ISTJ (introverted off duty), not the voice changed. |
| Budi | ENTP | 85 | 35 | 75 | 35 | 60 | 0.35 | 0.45 | 0.35 | 25 words | 0.95 | slowness; a visible mistake; a canned reply | A founder who types fast, tests the system and is impatient: curious, argumentative, quick, restless. |
| Grace | ISFJ | 45 | 50 | 20 | 70 | 85 | 0.4 | 0.5 | 0.1 | 25 words | 0.6 | pressure to do more; cheerfulness after a bad day; an effortful task | An office manager in a severe low mood, low energy, who needs gentleness: quiet, dutiful, kind; depression lowers drive and energy. |
| Hana | ENFP | 75 | 45 | 65 | 75 | 70 | 0.6 | 0.8 | 0.3 | 50 words | 0.6 | a cold reply; being left unanswered at night | A student, lonely in a new city, friendly with the odd emoji, who answers warmth with warmth: sociable, open, warm, sensitive. |

| Persona | talk | tap | maxMin | reply length × | latency × | disclosure | opens a chapter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| maya | 0.25 → 0.24 | 0.7 → 0.7 | 6 → 6 | 0.98 | 1.145 | 0.435 | 0.061 |
| tomas | 0.3 → 0.29 | 0.85 → 0.87 | 10 → 10 | 1.005 | 0.914 | 0.2 | 0.044 |
| siti | 0.35 → 0.38 | 0.75 → 0.79 | 5 → 5 | 1.062 | 0.961 | 0.57 | 0.077 |
| ken | 0.75 → 0.76 | 0.55 → 0.58 | 10 → 10 | 1 | 1.005 | 0.775 | 0.073 |
| lina | 0.2 → 0.17 | 0.6 → 0.61 | 6 → 6 | 0.914 | 1.046 | 0.265 | 0.047 |
| arjun | 0.5 → 0.51 | 0.9 → 0.93 | 12 → 13 | 0.961 | 0.97 | 0.385 | 0.08 |
| sofia | 0.15 → 0.09 | 0.85 → 0.88 | 10 → 10 | 0.861 | 1.036 | 0.145 | 0.019 |
| budi | 0.6 → 0.65 | 0.55 → 0.52 | 8 → 8 | 1.209 | 0.966 | 0.54 | 0.16 |
| grace | 0.3 → 0.27 | 0.5 → 0.51 | 6 → 5 | 0.9 | 1.209 | 0.525 | 0.019 |
| hana | 0.65 → 0.73 | 0.8 → 0.81 | 10 → 10 | 1.185 | 0.995 | 0.92 | 0.133 |

Second table: the registered mapping applied (written → mapped), and the derived parameters for the composer and timing
(not read by the engine yet). With the module OFF the engine reads the written numbers.

**Flags (voice vs type, the type adjusted):** Ken (an engineer reads as T; his voice is warm and wants to be heard →
INFJ); Sofia (a teacher reads as E; her voice is spare and private → ISTJ). Tomás kept ESTJ: his curtness tracks low
agreeableness and openness, not introversion (E set to 60).

## The formula (A-psych)

`z = (score − 50) / 50`; `talk′ = clamp(talk + Σβ·z + 0.04·(2·trust − 1), .05, .95)`; `tap′ = clamp(tap + Σβ·z, .05, .97)`;
`maxMin′ = clamp(round(maxMin + Σβ·z), 3, 15)`; derived `replyLenMul = exp(Σβ·z)`, `latencyMul = exp(Σβ·z)`,
`disclosure = clamp(ai.disclosure + Σβ·z, 0, 1)`, `opensChapter = clamp(0.3·writesFirst·exp(Σβ·z + 0.3·(2·trust − 1)), 0, .25)`.
Coefficients in `persona-psychology.json` `beta` and in the research file §6. Sensitivity: β = 0 → byte-identical.

## Coverage and what is missing for persona expansion

- **MBTI:** 10 of 16 (ENFP, ENTP, ESFJ, ESTJ, INFJ, INFP, INTJ, ISFJ, ISTJ, ISTP). Missing: **ESTP, ESFP, ENTJ, ENFJ,
  ISFP, INTP**.
- **Big Five ranges:** O 30–85, C 35–80, E 20–75, A 35–75, N 50–85. Missing: **low neuroticism (< 50)** (everyone starts
  from a bad state), **very high extraversion (> 80)**, **very high agreeableness (> 80)**, **very low conscientiousness
  (< 30)**, **low agreeableness below 35** (a hostile or very sceptical user), **very low openness (< 30)**.
- **AI profile:** no one with very high trust (> 0.7, over-reliance) or near-zero trust (refuses after one error); no
  one who prefers long coach messages. New profiles need their own reviewed voice banks first (LIBRARY.md).

## Future note (the product owner, recorded only)

Moments where the person asks first should exist in future iterations. The parameter that will drive it is
`params.derived.opensChapter` (from `ai.writesFirst`, extraversion, openness and trust); not used by any run yet. The
words for it go through the natural-conversation skill and the phrasebook before any run.

## Files and pages touched

`docs/simulation/research/persona-psychology.md` (new); `docs/simulation/board/series-b/lib/world/persona-psychology.{json,mjs}`,
`persona-psychology-params.mjs` (new), `world/index.mjs`; `lib/products.mjs`, `lib/arms.mjs`,
`lib/templates/attempt-vs-best.mjs`, `lib/templates/power-attempt.mjs`, `lib/oracle.mjs`; `lib/configs/psych-bridge.mjs`,
`lib/configs/9-psych.mjs` (new), `configs/index.mjs`; `assumptions/registry.mjs`, `ASSUMPTIONS.json`; `LIBRARY.md`;
`src/admin/pages/SimulationPsych.tsx` (new), `SimulationBoardPage.tsx`; `src/admin/data/simulation/personaPsychology.test.ts` (new);
`docs/reports/simulation-iterations/shots/J448-*.png`.

## Staging location

`/admin/simulation?tab=simulation` → the person card (under the traits) and under the persona list. Any iteration.

## Goal, baseline and "done when"

Goal: personas carry a psychology the model can use, without moving any result. Baseline: traits as words only. Done
when: ten profiles with reasons, formula registered with a zero-effect reading, OFF in 1st–8th with proof, bridge
byte-identical, shown on the board, tests green.

## Results and numbers

See the tables. No run result moved: the module is off in every committed run.

## Verification

- `lib/build.mjs 8a1 --check`: identical (166 s); `lib/build.mjs psych-bridge --check` (module ON, every β = 0):
  **identical to seriesB-iteration8a1.json** (164 s); `7a1 --check`: identical (230 s); legacy 1st–6th and 5th·2
  `--check`: identical (1st 23 s, 2nd 50 s, 3rd 101 s, 4th 148 s, 5th 64 s, 6th 93 s, 5th·2 169 s).
- `assumptions/registry.mjs --check`, `persona-psychology-params.mjs --check`: current.
- Naturalness gate (`naturalness.mjs --check`): 277 of 277 pass, 0 fail; audit (`audit.mjs --check`): identical to audit.json; page probe:
  558 of 558 page numbers match the data (a first run under load reported two summary-sheet focus mismatches, unrelated to this change; the rerun passed). No conversation line was written or changed.
- typecheck, lint, `npx vitest run --maxWorkers=2` (all files pass), `npm run build`: pass.
- Screenshots at 1440 and 375 (no horizontal scroll at either): `docs/reports/simulation-iterations/shots/J448-*.png`.

## Commits

`ce9fb35` (assumption A-psych alone), `5147992` (wiring, board, tests); records in the next commit.

## Open questions and follow-ups

- Pre-register and run the 9th with A-psych on (`configs/9-psych.mjs`), or keep it as a reading only.
- Wire the derived parameters (reply length, latency, disclosure, opens-a-chapter) into the composer and timing: words
  through the natural-conversation skill and phrasebook first; outcome-identical unless pre-registered.

## Related research, reports and patches

`docs/simulation/research/persona-psychology.md`; `docs/simulation/board/LIBRARY.md` (Persona psychology);
`docs/update-log/patches/U341-5147992.patch`.
