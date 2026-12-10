# docs/requests: one file per request

**Standing rule from the product owner (10 Dec 2026, J348): every request or change
has its own `.md` file**, so other people and other agents can read exactly what was
asked, what was understood, what was done and how it was checked, without opening
five documents and without the chat.

The list of every file, newest first, is [INDEX.md](INDEX.md).

## The convention

- **One file per request**, in this folder, named `J###-<short-slug>.md`. `J###` is the
  request's id in `docs/WORK-JOURNAL.md`; the slug is a few lowercase words
  (`J343-feature-review-v2.md`).
- When code or content changed, the **`U###` is in the header table** and the file
  links the commit and the patch. A request that changed nothing (a question, a
  discussion, a saved chat) still gets its file, with "Update: none".
- The file is **created in the same push as the request's J-entry** (and U-entry). It is
  not written afterwards.
- A request that is asked again, or follows up an earlier one, gets its **own new
  file**, and the new file links the old one under "Related". Do not edit an old file
  to describe a new request; correct an old file only when it states something that was
  untrue when written, and say so in it.
- Add the request to **[INDEX.md](INDEX.md)** (newest first) in the same push.
- Write for a reader with no context. English. Write "the business owner" and "the
  product owner" and role names, never personal names; no AI model names; **no secrets
  or passwords**. Do not invent facts: write "not recorded" where the log does not say.
- If something is waiting on a decision, it also goes into the journal's Open items
  table; the file points to the item.

`src/guides/records.test.ts` fails `npm run check` when a journal id from J300 on has
no `docs/requests/J###-*.md` file, when the file's heading does not carry the id, or when
INDEX.md does not list it.

## The template

Copy this and fill every section. A section that does not apply says so in one line.

```markdown
# J### · <title>

| | |
| --- | --- |
| **Date** | YYYY-MM-DD |
| **Requested by** | <role: business owner, product owner, product owner as head of design, ...> |
| **Kind** | <Code, Question, Research, Docs, Saved chat, ...> |
| **Journal** | J### in `docs/WORK-JOURNAL.md` |
| **Update** | U### (`<sha>`) in `docs/UPDATE-LOG.md`, or "none" |

## Original request

<the request, paraphrased; Indonesian quotes are fine, with the meaning in English>

## Interpretation and assumptions

<what an abstract ask was taken to mean, and what was assumed>

## What was done

<the work, in the order it happened>

## Files and pages touched

<paths; admin pages and routes>

## Staging location

<in words: where on staging it is, which flag switches it on, whether it reached
production (only on request)>

## Goal, baseline and "done when"

<if applicable: the goal it moves (product goals tree), the baseline, the expected
range, and what "done" means; when met, the next iteration; when not, what changes>

## Results and numbers

<figures, before and after, each labelled simulated, assumed, computed or measured>

## Verification

<typecheck, lint, tests, what was driven in a browser, at 402px and desktop>

## Commits

<short shas: the change, and the commit that logged it>

## Open questions and follow-ups

<what is left, what waits on a decision, with the O / A ids>

## Related research, reports and patches

<`docs/research/...`, `docs/reports/...`, `docs/update-log/patches/U###-<sha>.patch`,
the CHANGE-LOG entry>
```

## Where this sits with the other records

| Record | What it is for |
| --- | --- |
| `docs/requests/J###-*.md` (here) | One readable file per request: the whole story |
| `docs/WORK-JOURNAL.md` | The one-line-per-request ledger and the Open items |
| `docs/UPDATE-LOG.md` + patches | Code changes, with how to revert one |
| `docs/CHANGE-LOG.md` | Which branch and environment each change reached |
| `docs/HANDOFF.md` §4, §17 | Where things stand now, and the copied ledger |
| `docs/AI-KNOWLEDGE.md` | The short, current knowledge another AI needs |

## About the backfill

On 10 Dec 2026 a file was created for every journal entry. J300 onward were built by
a script from the journal, update log, CHANGE-LOG, research documents and git history,
then spot-checked. J001 to J299 are generated stubs from the journal row and update-log row; they
say so in a note at the top. Nothing in a backfilled file is newer than the logs it came from.
