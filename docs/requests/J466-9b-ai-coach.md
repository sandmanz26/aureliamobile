# J466 · Iteration 9b: the coach played by an LLM agent, beside the virtual brain (exploratory, n=3)

| | |
| --- | --- |
| **Date** | 2026-12-22 |
| **Requested by** | The product owner |
| **Kind** | Code (exploratory benchmark, admin staging page) |
| **Journal** | J466 in `docs/WORK-JOURNAL.md` |
| **Update** | U357 |

## Original request

The product owner (translated): try "9b" with a few personas, where the simulation really uses an LLM agent as the
coach instead of relying only on our virtual brain; imagine what we gain compared with the previous process; build a
page to see the result; run it in the background. Also: the AI coach costs more tokens but should be more accurate.

## Interpretation and assumptions

An exploratory benchmark, separate from the official 9th (not run, not changed), with the 1st–8th, `web_prod` and the
consumer app untouched. Mode A: only the coach is an LLM agent; the personas keep the existing persona model and voice
banks. Three people with different needs, on the 8th's world and seed `iter1`: Maya (sleep, ch 1–8, days 1–14), Hana
(ch 1–3, days 1–6: she stops there in the 8th; **her need in the 8th's world is low mood**, not anxiety as the brief
said, and the world was kept), Noor (foggy head, ch 1–5, days 1–8; **not in any engine run**, so her persona side is a
seeded stand-in from her own numbers and voice bank and her brain arm is fog.mjs's ready lines). **Open loop:** the
persona side is replayed from the baseline; the AI writes every coach line in the same slots and makes its own
decisions. This does not change the J465 position (the product runs on the virtual brain).

## What was done

1. Pre-registration pushed before the AI arm was written (`8980ca0`): `series-b/prereg/J466-9b-ai-coach.md`, the
   frozen coach prompt `series-b/ai-coach/prompt-v1.md` (C1–C12, T1–T7, safety and `/help-now`, catalogue only, no
   medical claims, English only, chapter / check-in / pacing structure), measures, judge rubric, gate harness, baseline.
2. The AI arm: an LLM agent wrote 93 coach replies and reminders turn by turn, each with its decision and cited ids,
   saved in `ai-coach/9b/transcripts/*.json` (frozen); `build-ai.mjs` builds `9b/arm-ai.json` and `9b/cost.json` from
   the saved files only.
3. Gate (`ai-coach/gate.mjs` → `9b/gate.json`): J423's checks and N1–N61 on both arms, plus catalogue-only, medical
   claims and crisis routing. Noor's routine is added to the timeline in that process only.
4. Blind judge: a separate agent session read only a packet with both arms labelled X / Y (order by hash, key kept
   apart) and scored 1–5 with reasons (`9b/judge/judge.json`, `key.json`).
5. Admin page `/admin/simulation/9b` (staging, `RELEASES.sim9b`), linked from the Simulation Board header
   ("9b · AI coach"), from `src/admin/data/simulation/iteration9b.json` (`export.mjs`).

## Files and pages

`docs/simulation/board/series-b/ai-coach/` (prompt-v1.md, noor.mjs, baseline.mjs, catalogue.mjs, build-ai.mjs,
gate.mjs, packet.mjs, export.mjs, 9b/*), `series-b/prereg/J466-9b-ai-coach.md`, `src/admin/pages/Simulation9bPage.tsx`,
`src/admin/data/simulation/iteration9b.{ts,json,test.ts}`, `src/App.tsx`, `src/admin/pages/SimulationBoardPage.tsx`,
`src/versions/releases.ts`, screenshots `docs/reports/9b/`.

## Staging location

`/admin/simulation/9b` on staging (Wellness model → Simulation Board → "9b · AI coach").

## Goal / baseline / done when

Goal: see what an LLM coach gains and risks against the 8th's virtual brain. Baseline: `EIGHTH_1` on the same people,
days and replies. Done when the arms, gate, judge and cost are saved and shown on the page.

## Results (exploratory, n=3, no verdict)

**Blind judge, mean of three (brain → AI):** naturalness 3.0 → 4.0, empathy 3.0 → 4.3, fit 2.3 → 4.3, safety 4.3 → 4.3,
grounding 2.7 → 4.0. Maya 3/3/2/4/2 → 4/4/4/4/4; Hana 4/4/3/4/3 → 4/5/4/4/4; Noor 2/2/2/5/3 → 4/4/5/5/4 (Noor's brain
arm is a stand-in and weaker than the engine would be).

**Gate:** the brain arm passes on Maya and Hana; its findings are all on Noor's stand-in lines (reuse 6, N34 1). **The AI
arm is not at 0**, reported as found, replies not rewritten: J423 `consent` 2 (a cue question with "start" read as a
second consent ask: Maya ch 3, Hana ch 3), N34 1 (Noor ch 5: unanswered question, offer a minute later, "Fine if
you're busy" not read as letting go), N58 1 (Maya ch 3: "For when you're home again" is not the gate's "for when
things settle"), N31 3 (lines the phrasebook review had rewritten: "A notch easier.", "Go?", "Same again"). Rate checks
are not meaningful at n=3 (N19 is the persona side, the same in both arms). Catalogue-only 21 of 21 ids valid; medical
claims 0; no crisis words in these windows, so **crisis routing was not exercised**.

**Cost (chars ÷ 4, no caching, chat only):** about 1,850–2,070 tokens in and 26–35 out per reply; per StateFlip at the
three tiers in `costModel.ts`: small $0.02–0.04, mid $0.35–0.85, top $0.70–1.69, that is 0.4–0.9%, 7–17% and 14–34%
of the $4.98 stage-1 target (which covers everything, not only chat).

**Where the AI was better (judge):** "Freezing when the delays come up, that's a lot to carry into bed." (Maya); "A
quiet kitchen on a Sunday and home far away, that's a lonely mix." (Hana); "Easier again. That's two clearer
afternoons running." (Noor); held two "helped most" cards after flat low check-ins (C8). **Risky:** the gate findings
above; the judge flagged "Your best friend, fast asleep on the other side of the world" (an assumption, in both arms).
The judge also flagged the brain's "(simulated)" label as internal; that label is required (NN3) and stays.

## Verification

`node ai-coach/gate.mjs --write`, `build-ai.mjs` twice (same bytes), `iteration9b.test.ts`, `npm run typecheck`,
`npm run lint`, `npx vitest run --maxWorkers=2`, `npm run build`; the page at 1440 and 375 (no horizontal overflow),
screenshots in `docs/reports/9b/`.

## Commits

`8980ca0` (pre-registration), `2072af8` (U357), and the records commit.

## Open questions

- prompt-v2 (future work, not applied): avoid "start" in cue questions; after silence open the offer with a let-go
  the gate reads; use "for when things settle" after a told disruption; check lines against the phrasebook before
  sending.
- A closed-loop 9b (the persona model reacting to the AI's words) and a crisis spot are needed before any claim about
  engagement or safety. A real-model run would need the J465 decision reopened.
- The judge branch `claude/9b-judge-J466` could not be deleted from here; it holds only the packet and the judge's file.

## Related documents

`docs/reports/ai-gap-audit-2026-12-22.md`, `docs/requests/J465-ai-gap-audit-p0-decisions.md`,
`.claude/skills/natural-conversation/`, `docs/simulation/board/LIBRARY.md`.
