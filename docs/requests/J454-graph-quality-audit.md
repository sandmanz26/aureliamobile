# J454 · Graph quality: the whole catalogue audited, a review queue, a curation overlay and a scale plan

| | |
| --- | --- |
| **Date** | 2026-12-21 |
| **Requested by** | The product owner |
| **Kind** | Code (simulation library, admin board) |
| **Journal** | J454 in `docs/WORK-JOURNAL.md` |
| **Update** | U347 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "Cross-check what else we can improve in the graph data so it is better. Note: our data
is in the thousands and there is a lot of it." The 9th is still not run.

## Interpretation and assumptions

- **The graph data** = the whole admin catalogue (4,058 AKPs, every field, not only the 1,680 practices runs use) plus
  J452's `graph.json`. The business owner speaks of 10,087, ~50,000 and ~120,000 rows, so design for 10×–100×.
- **Better** = measured (counts and examples per check), fixed where safe and reversible on the graph layer only (an
  overlay file, never the admin catalogue), and everything else queued for a human, ranked by impact on the simulation.
- Runs 1st–8th must not move: `graph.json` and its version stay as they are; nothing a run reads changes.

## What was done

1. `lib/world/graph-quality.mjs --write | --check`: ten linear-time checks on all 4,058 rows (duplicates and near
   duplicates, casing, missing fields, enums, ids and legacy ids, links / cycles / contradictions, orphans, StateFlip
   coverage and modality balance, tags by words vs meaning for every StateFlip, provenance and review). Writes
   `graph/QUALITY.md` (report), `graph/quality.json` (counts, trend, history), `graph/review-queue.json` + `.csv`
   (ranked), `graph/curation.json` (overlay; `curatedView()` applies it in memory).
2. `lib/world/graph-scale.mjs --write` → `graph/scale-bench.json`; `graph/SCALE.md`: the v2 layout (sharded by type,
   columnar, CSR edges, provenance table, hash per shard), id and version rules, provenance and review per node and edge.
3. Board → Data used: a "Graph quality" line under Graph health (to review, tags by words, templated definitions,
   orphans, duplicates, trend; ⓘ).
4. `graph.test.ts` fails when the quality files are stale or the overlay leaves a dangling edge. LIBRARY.md section.

## Files and pages touched

`docs/simulation/board/series-b/lib/world/{graph-quality,graph-scale}.mjs` (new), `series-b/graph/{QUALITY.md,SCALE.md,
quality.json,review-queue.json,review-queue.csv,curation.json,scale-bench.json}` (new), `docs/simulation/board/LIBRARY.md`,
`src/admin/data/simulation/graph.test.ts`, `src/admin/pages/SimulationTabs.tsx`. Page: `/admin/simulation` → Data used.

## Staging location

Admin only, staging (`web_app`, `admin_cms`): Simulation Board → Data used → under "Graph health". Not on production.

## Goal, baseline and "done when"

Done when every check has a count and examples over the whole catalogue, safe fixes sit in an overlay, the rest is in a
ranked queue, a 50k / 120k benchmark exists, and runs 1st–8th are byte-identical.

## Results and numbers

Graph `a2514c0e9c6ec062` (unchanged), catalogue 4,058 / 1,680.
- **Tags by words, not meaning:** of 1,528 StateFlip tags on practices, 424 rest on one shared word; 226 suspect, 52 of
  them a polysemous word on a craft practice ("Low warm baritone" → low mood, "Soft focus" → foggy head). On the five
  needs: low mood 11, fog 6, sleep 2, stress 1. 9 already rejected (J452) and dropped in the overlay.
- **Definitions:** 486 practices have a templated definition that only repeats layer and name; 27 rows under 25
  characters; 1,132 practices have no "used for". 16 templated ones sit on a plan lead or a need's StateFlip (queue top:
  "Paradoxical intention for sleep", "Three good things").
- **Orphans:** 737 practices carry no StateFlip tag; 331 have no tag and no link (all PathAtlas methods, frameworks,
  script guidance: e.g. "Resonant Breathing", "Sama Vritti").
- **Duplicates:** 7 same-name groups with different definitions, 26 near-duplicate groups ("Emotional Stability" /
  "Emotional Stability (States)"); 0 exact copies; superseded drafts and their successors excluded (34, all valid).
- **Links:** 3,938 links, 0 dangling, 0 unknown StateFlips, 12 cycles (33 rows, identity layer), 3 same-type reciprocal
  pairs (brand "supports" both ways). **Ids:** 0 convention breaks, 0 uId collisions, 1 legacyId shared by two rows.
- **StateFlips:** all 125 have ≥ 3 practices and every one of script / voice / music / image (median 9, max 124); the
  needs' StateFlips carry 1 voice / music / image each (sleep, stress, anxiety).
- **Provenance:** 2,469 rows drafted by us, 852 from the business owner's workbooks, 737 from an external taxonomy;
  0 reviewed; no row carries who or when; 49 of 1,756 graph edges name a reviewer.
- **Review queue:** 278 items (wrong-need tag 217, near-duplicate 26, missing definition 16, cycle 12, same name 7); 27
  have impact ≥ 100 (on a need's StateFlip). **Overlay:** 9 ops (untag).
- **Scale** (synthetic): 120,000 nodes, 213,308 edges: v1 28.1 MB, load 233 ms, heap 46 MB; v2 8.4 MB, 53 ms, 17 MB;
  lookups < 0.35 µs both; integrity 312 ms (linear); one renamed row rewrites one shard of 15. 50,000: v1 11.6 MB / 89 ms,
  v2 3.4 MB / 35 ms.

## Verification

`graph.mjs --check` identical 8/8; `catalogue-snapshot.mjs --check`; `graph-quality.mjs --check`; `manifest.mjs --check`
(7a1, 8a1 identical, graph version recorded unchanged); `mapping.mjs --check`; `engine.mjs --check`; `naturalness.mjs
--check` 0; `fog-check.mjs` 0; no run file, manifest or `graph.json` in the diff (runs 1st–8th byte-identical);
`npm run check` (237 files, 1,666 tests); `npm run build`.

## Commits

`afada6f` (the change) and the records commit; see `docs/UPDATE-LOG.md` U347.

## Open questions and follow-ups

The review queue needs the catalogue owner and a wellness reviewer (top 27 first); whether to drop the 52 polysemous craft
tags in the admin's matcher itself (needs the business owner, changes the catalogue); when to move to the v2 layout (~10k
rows); adding who / when / reviewed to the admin's rows.

## Related research, reports and patches

`series-b/graph/QUALITY.md`, `series-b/graph/SCALE.md`, `docs/simulation/board/LIBRARY.md`, J452,
`docs/update-log/patches/U347-afada6f.patch`.
