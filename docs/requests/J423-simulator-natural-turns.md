# J423 · Simulator: natural coach turns, a real clock, and a standing naturalness gate

| | |
| --- | --- |
| **Date** | 2026-12-19 |
| **Requested by** | product owner |
| **Kind** | Code |
| **Journal** | J423 in `docs/WORK-JOURNAL.md` |
| **Update** | U316, filled in when the work lands |

## Pre-registration (committed before any verdict was recomputed)

Written and committed before Iterations 3rd and 4th, the 20-seed comparisons and the power check were rerun. While the
composer was being built, Iterations 1st and 2nd were regenerated locally to debug it, and their outcome lines were seen
(Iteration 1st: Siti ended "drop at chapter 2" before and "care at chapter 6" after; Iteration 2nd's as-is and assumed
headline lines). No verdict, no seed table and no power number had been looked at.

**What changes (one thing: how the coach's messages are composed, in every arm of every iteration):**

1. The shared engine gets the coach's turn composer (`MODE.compose`, `docs/simulation/board/series-b/iteration1/compose.mjs`),
   on for every Series B run: both arms of every iteration, every seed, the learned-weights variants and the power
   check. It is off only for the Series A reproduction checks, which must still pass byte for byte.
2. Its rules, fixed now: one turn has at most two bubbles and one question; one consent ask per chapter, last; the
   branch follows the person's answer; before a chapter at most two questions (a data ask counts) and one change sheet,
   and nothing more is asked after a question goes unanswered; a question the person answered is not asked again (one
   left unanswered is asked once more at most); agents' and the playbook's lines merge by priority (text joins the next
   bubble, a weekly or ranking card waits a chapter, a playbook card that does not fit is dropped); the chapter is
   referred to naturally, its length said once, its title never; a question the person asks back is answered first;
   one check-in per chapter in every iteration (the playbook's later check-ins fold into it); the brain's "already ok"
   line and the data card's question become statements (no one answers them).
3. Roll keys do not change. The person-side rules do not change. The persona voice rule (HANDOFF §2 rule 16) and J420's
   reply-length mix do not change.

**What can move a number, and why (expected, not observed):** fewer questions before a chapter, so the existing play
rule's −0.10 per unanswered question and the chip rule's −0.07 per earlier question bite less often; the play decision
now sits after the chapter's questions (it used to sit at the first of up to three consent asks), so an unanswered
question before it now counts; the ranking or weekly card can wait a chapter; Iterations 1st and 2nd lose the
duplicated "same check-in" cards of merged chapters. Expected direction: slightly more chapters played; typed and chip
answers counted over fewer asks. Expected effect on verdicts: none expected, because both arms of every comparison get
the same composer; but this is not assumed.

**Verdicts are recomputed, not chosen.** Every verdict, chip, power figure, audit number, feature need and validity
number is recomputed by the existing code (`verdict.ts`, `power.mjs`, `audit.mjs`, `featureNeeds.ts`) on the regenerated
files, with no threshold, assumption, seed or rule changed. Whatever they say is reported, before → after, in this file,
in the iterations' Changes blocks and in HANDOFF §4.8. No tuning toward a result: if a verdict moves, it is reported as it
lands, and the composer is not adjusted to move it back.

**The gate.** `docs/simulation/board/series-b/audit/naturalness.mjs` (and `naturalness.test.ts` in `npm run check`)
must fail on the files before this change and pass on the regenerated ones.

## Original request

The product owner sent a screenshot of the phone in the simulator: "Look at this, it's completely unreasonable and not
natural. I want every iteration to be more natural and produce the best result. Re-check so no mistakes happen."

(The rest of this file is completed when the work lands.)
