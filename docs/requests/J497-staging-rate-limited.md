# J497 · Staging still showed the 10th: build limit

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Ops + question |
| **Journal** | J497 in `docs/WORK-JOURNAL.md` |
| **Update** | None (no app code) |

## Original request

Translated: "The last iteration is not in yet; the latest I see is still the 10th." And: "Can the artifact surely send the features we have in Aurelia, such as effects or media?"

## Interpretation and assumptions

The page is missing on the staging site, not in the code.

## What was done

**Iteration 11th was pushed but not visible on staging.** Vercel refused the builds (“Deployment rate limited, retry in 24 hours”) for every push after `b35a1eb` (J491); staging still served that build, so the 11th (`a52a1e1`) was missing. Each push to `web_app` and `admin_cms` starts builds in three projects, and several agents pushed the same morning. Screenshots were sent; one push will follow when the limit opens. Found on the way: CI had been red on every recent run because one report script imports a browser path that exists only in this container; fixed. Also answered: the coach chat artifact cannot send the app’s media or effects yet (text, practice card, check-in and help card only).

## Files and pages

`docs/reports/simulation-iterations/build.mjs`, the logs.

## Where to see it on staging

`/admin/simulation/11`, once a build after `a52a1e1` is live.

## Goal, baseline, done when

- **Goal:** the 11th is visible on staging.
- **Baseline:** staging serves `b35a1eb`.
- **Done when:** `Simulation11Page` is in staging's `sw.js`.

## Results

Waiting for the limit. A check is scheduled.

## Verification

Read from the commit statuses and from staging's own files. The page was opened in a local build of `ba2337e`. The
failing test passes here; CI has not run the fix yet.

## Commits

The commit that adds this file.

## Open questions

Fewer builds per push (for example no builds for `admin_cms`), or a paid Vercel plan: the product owner decides.

## Related documents

`docs/requests/J492-iteration-11th.md`.
