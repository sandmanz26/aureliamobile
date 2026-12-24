# J483 · Design v16: what the simulations found

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Code + design |
| **Journal** | J483 in `docs/WORK-JOURNAL.md` |
| **Update** | U371 (`d43f7de`) in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian: "1. Interface first: make a v16, where v16 reads the insights from the simulation. 2. And a
v17 that is truly free, but still thinking as head of product, head of design, senior UX designer and head of brand,
starting with a UX audit." This file is part 1; v17 has its own.

## Interpretation and assumptions

- "Reads the insights": the design changes come from simulation findings. The UI notes held until now become v16.
- A new version only: v1 to v15, production and the mobile layout of older versions do not change.
- A finding from simulated people says where to look; it is not proof about customers.

## What was done

**Design v16: Version 15 changed by what the simulations found.** Six changes, each from a finding (S1 to S6 in `docs/design/v16-simulation-insights.md`): the first question as a list on Create, Play docked in thumb reach, Skip and Not now at the bottom, one health card with taps after chapter 1, 44px tap targets, plainer labels. Targets under 44px at 402px: Create 64 → 0, Discover 99 → 0, Sessions 14 → 0. Staging only (`RELEASES.uiV16`). Findings are from simulated people, not real users.

## Files and pages

`src/v16/` (new), `src/versions/inherits.ts` (new), `docs/design/v16-simulation-insights.md` (new), `HomePage.tsx`,
`OnboardingPage.tsx`, `SessionsPage.tsx`, `KickstartV15.tsx`, `motion.css`, `versions.css`, `versions.ts`, `releases.ts`,
ten pictures in `public/versions/v16/`.

## Where to see it on staging

The Design picker in the top bar → v16. Then Create (before and after a plan: `/home?journey=new`,
`/home?journey=tonight`), Welcome, Start, Sessions and Discover, at phone width.

## Goal, baseline, done when

- **Goal:** the simulation findings about the interface are visible as one version to judge.
- **Baseline:** v15; findings kept as notes.
- **Done when:** each change names its finding, and targets under 44px are gone on the three screens measured.

## Results

Done. Six findings, six changes; four findings held with reasons in the insights document.

## Verification

Types, lint and the consumer tests pass (v16's own six tests included). Built and driven at 402px: Welcome, Create before
and after a plan, Start, Sessions, Discover. Not checked: desktop beyond types and tests, the deployed staging site, and
any real person.

## Commits

`d43f7de`, and the commit that adds this file.

## Open questions

- The admin Changelog page has no v16 tab yet.
- Whether the next app run should use v16, to measure the six changes.
