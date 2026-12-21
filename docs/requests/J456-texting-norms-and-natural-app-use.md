# J456 · Naturalness again: texting norms for the chat, and natural use for the app simulation

| | |
| --- | --- |
| **Date** | 2026-12-21 |
| **Requested by** | The product owner |
| **Kind** | Code (simulation library, gate, app-explorer preparation) |
| **Journal** | J456 in `docs/WORK-JOURNAL.md` |
| **Update** | U349 in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Double-check the naturalness of the language again: how a person really communicates and uses [the app].
This also applies later, when we simulate the app." The 9th iteration is still not run.

## Interpretation and assumptions

Two parts. **Part 1, the chat:** a fresh expert pass (linguist, UX writer, psychologist) beyond the gate: read whole
threads of every persona in the 1st and 8th, measure them against human-texting norms from the literature, fix every
class found at the root (words only, outcome-identical), add gate checks that fail before and pass after, and write the
norms into the natural-conversation skill. **Part 2, the app:** prepare, not run, how a persona naturally *uses* the app,
as rules and per-persona parameters the future app explorer must follow, and a naturalness gate for app event logs,
applied to the J449 dry run as a check. Coefficients are assumption **A-use** (labelled, sources cited, nothing
measured). Standing rules: no 9th run, past runs outcome-identical, deliverables in the repo, one data source.

## What was done

**Part 1.** `series-b/audit/texting-norms.mjs` reads every chapter of every persona on the phone as shown (1st and 8th:
661 persona turns, 1,289 coach bubbles), writes the full read logs (`docs/simulation/research/texting-read-J456/`) and
per-persona statistics (`audit/texting-norms.json`: words, one-word share, emoji, abbreviations, case, full stops,
questions, latency, double texts, repairs; for the coach: length, question share, top opener, “…, then.” count).
`docs/simulation/research/texting-norms.md` holds the norms with sources (Baron 2004; Hill, Ford & Farreras 2015;
Pielot et al. 2014; Avrahami et al. 2008; Boutet et al. 2024; Koch et al. 2022; Xiao et al. 2020) and the per-persona
comparison read against each J448 profile. All ten personas sit inside every band. Two classes the gate let through:

| Class | Before | After | Gate |
| --- | --- | --- | --- |
| 1 · the “…, then.” tic | 70 of 713 coach bubbles in the 8th; Maya 15, Tomás 14, Arjun 11 (“Still not great, then.”, “The cue, then.”, “The same, then.”) | at most three short ones a person, then their words without it (“Still not great. Sorry.”, “The cue.”, “The same, okay.”); told-news reflections and the bridge before a referral unchanged | N60 (24–33 a file before; 0 after on every file and seed) |
| 2 · case no keyboard makes | Ken “yes, now.”, “now is fine.”; Arjun “sure.”; Tomás “start.”; Grace “yes, okay.” | phones autocapitalise: a careful typist's slip is a missing full stop (“Yes, now”) | N61 (5–7 a file before; 0 after) |

Read and kept: chip labels capitalised in a lowercase typist's thread (a tap shows the chip's text), no emoji from Maya
or Lina (inside the band), Ken's British register. The skill gains §4.8 (the norms and bands), §4.9 (the same standard
for the app simulation), N60–N61 in its gate table, and a changelog line.

**Part 2.** `docs/simulation/app-explore/NATURAL-USE.md`: ten rules (people read little and skim; reading speed; Hick–Hyman
decision time; scroll before tapping; mis-taps and back taps by trait, age, night and one hand; abandoning after about ten
seconds of waiting; notification-driven opens; partial answers; larger text for older personas; typing only from the
voice banks through the chat gate), the formulas from J448's Big Five, age and routine, a table for the ten personas.
`natural-use.mjs` writes `natural-use/<persona>.json` (`--check`). `use-gate.mjs`: U1–U8 (time order, impossible speed,
reading faster than reading, pauses outside human ranges, a perfect path every time over 3+ sessions, sessions over an
hour, typed text against the persona voice rules, every tap with a reason). On the J449 dry run: 0 findings after one
measurement fix written beside U4 (ten minutes on `/chat` after Minimise is listening in the mini player); U5 not judged
on one session; noted, not changed: no scroll or hesitation detours, an even onboarding pace, nothing typed.

## Files and pages touched

`series-b/iteration1/simulate.mjs` (step 9c, `thenFree`), `iteration1/natural.mjs` (`styleLine`),
`series-b/audit/naturalness.mjs` (N60, N61, `THEN_CAP`, `CAREFUL`), `audit/texting-norms.mjs` + `.json` (new),
`audit/phrasebook.json` + `.md`, `audit/seeds.json`, every run file 1st–8th and its docs copy (text only), the export and
manifests (provenance), `prereg/engine.mjs`, `ENGINE.json`, `prereg/J456-refreeze.md` (new),
`docs/simulation/research/texting-norms.md` and `texting-read-J456/` (new), `docs/simulation/app-explore/NATURAL-USE.md`,
`natural-use.mjs`, `natural-use/*.json`, `use-gate.mjs` (new), `src/admin/data/appExplore/naturalUse.test.ts` (new),
`.claude/skills/natural-conversation/SKILL.md`.

## Staging location

No page changed. The Simulation Board shows the regenerated threads (the words above) on staging after the deploy.

## Goal, baseline and "done when"

Goal: chat text that matches how people text and an app simulation that will move like a person. Baseline: N60 24–33 and
N61 5–7 findings a file; no norms; no app-use rules. Done when: the classes fixed at the root, N60–N61 0 on every file
and seed, every outcome identical, norms in the skill, the app rules, parameters and gate written and run on the dry run.

## Results and numbers

The per-persona norm table is in `docs/simulation/research/texting-norms.md` §2. Natural-use parameters per persona are
in `NATURAL-USE.md` §3 (for example reading speed 201–251 words a minute, share of words read 27–44%, mis-tap on small
targets 2.0–4.8%, abandon per flow step 1–7.6%, wait budget 8–11 s).

## Verification

`strip-compare.mjs` against the files before: every run, variant, power, learner, trend, summary and report file
identical. `naturalness.mjs --check` 0; `lib/gate.mjs --write` 0 on every seed; phrasebook 0 unreviewed;
`prereg/engine.mjs --check`; `manifest.mjs --check`; `snapshot.mjs --check`; `texting-norms.mjs --check`;
`natural-use.mjs --check`; `use-gate.mjs` 0 on the dry run; `npm run check`; `npm run build`; `audit.mjs`; page probe.

## Commits

`3584883` (the change), `0dea126` (a merge of `origin/web_app`), and the records commit; see `docs/UPDATE-LOG.md` U349.

## Open questions and follow-ups

The emoji band is wide because corpus evidence by age is thin; a pilot's real messages would narrow it. The app
explorer reads the natural-use files once READINESS items 2–5 land; the first app-exploration iteration needs its own
pre-registration. The 9th is still not run.

## Related research, reports and patches

`docs/simulation/research/texting-norms.md`, `docs/simulation/research/persona-psychology.md` (J448),
`docs/simulation/app-explore/DESIGN.md`, `REPLAY.md`, `NATURAL-USE.md`, `series-b/prereg/J456-refreeze.md`, J435, J436,
J446, J448, J452, `docs/update-log/patches/U349-3584883.patch` (generated run files left out).
