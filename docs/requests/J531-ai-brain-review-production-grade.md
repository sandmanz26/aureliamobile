# J531 · AI brain review: production grade?

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Review (no code) |
| **Journal** | J531 in `docs/WORK-JOURNAL.md` |
| **Update** | None |

## Original request

Translated: "This is background work with several agents: please review our AI brain again, make sure it is really production grade, something that can be additional knowledge when it works."

## Interpretation and assumptions

- Three reviewers in parallel, read-only, each from one side. Fixes are a second step, not started, because most of the blocking points are clinical and are not the lead's to decide.
- The honesty rule of J525 was given to every reviewer: only what was read or run; "not checked" where not.

## What was done

**AI brain reviewed for production grade by three reviewers in parallel (no code).** Clinical safety and wellness practice; engineering; the brain as knowledge for a model that writes. All three are AI processes, none a clinician. **Answer: not production grade yet.** Holds: deterministic and byte-identical on regeneration; 0 empty lists in 12,288 combinations of health notes, plans, stages and lengths; all 40 practices have a stop line; 41 tests pass. Blocks: the crisis screen (a harmless word or a denial phrase in the same message lets a crisis line pass; on the reviewer’s probe lines indirect 0 of 10, not English 0 of 10, misspelt 1 of 10; three different screens in use, the backend’s the weakest); the pain script’s “it can still be safe”; a plan that never escalates (42 chapters of 42 at the lowest check-in); 8 health notes against 20 conditions; positional practice ids in the backend; the pack loaded unvalidated in the app; no brain version on stored state; minutes not clamped to the script. As knowledge: a good guard, a thin source (about 5% of an audiobook’s words, no script contract, no 15-minute chapter, breath counts lost). Report: `docs/reviews/ai-brain-2026-12/REVIEW.md`; a script layer is proposed in the request file.

## Files and pages

`docs/reviews/ai-brain-2026-12/REVIEW.md` (the findings, with file and line).

## Where to see it on staging

Nothing on staging changed.

## Goal, baseline, done when

- **Goal:** know whether the brain can be trusted as the knowledge and the guard of a model that writes, for real people.
- **Done when:** each side has findings with evidence, ranked, and the fixes are sorted by who may make them.

## Results

See the report. Counts: 10 safety and content findings (all for the clinical lead), 11 engineering findings, 7 gaps as knowledge.

## The script layer proposed (not built)

One record per practice: `pace` (breath counts, lost today), `evidence` (grade, sources, what may and may not be said), `wordBudget`, `beats` (each with a role: arrive, rationale, instruct, permission, sustain, caution, close; the brain's own lines as the core; `mustSay` for caution and permission lines, kept word for word), `variation` (which beats may be reworded on a repeat), `personHooks` (place, body part named, how last time left them, register), `direction` (voice, music, picture, at most 12 words a lyric line), `rules`.

The script guard, run after the model writes and before any voice is made: every must-say beat present, in order and word for word; words within the budget and time summing to the minutes; breath counts equal to `pace` and no holds; health notes checked again at writing and at playing; the claim and crisis checks over the whole script; no technique from another practice; every personal sentence traced to a stored fact; each lyric line 12 words or fewer with a time; a repeat differs only where rewording is allowed; on any failure, the existing timed lines are used, never an unchecked script. Anything clinical in it waits for the clinical lead.

## Verification

Reviewers ran: the generator's check (current, 130 plans, 5,460 chapters); 17 and 24 tests (pass); probes kept outside the repository (12,288 lists, 25,200 picks; the crisis screen on the sealed bank, 95 of 111, and on their own lines). The lead read the three reports and wrote the summary; the lead did not re-run the probes.

## Commits

The records commit.

## Open questions

- May the backend's crisis screen be replaced by the app's stronger one before the clinical lead has seen either? (It changes no pattern, only which set runs.)
- Start the engineering fixes now?
- Who is the clinical lead, and when can they see the ten points?

## Related documents

`docs/requests/J526-ai-brain-audit-what-is-left.md`, `J512`, `J515`, `J471`.
