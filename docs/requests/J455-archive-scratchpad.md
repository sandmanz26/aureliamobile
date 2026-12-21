# J455 · Archive of the December working files: inventory, saved deliverables, regenerate list

| | |
| --- | --- |
| **Date** | 2026-12-21 |
| **Requested by** | The product owner |
| **Kind** | Docs |
| **Journal** | J455 in `docs/WORK-JOURNAL.md` |
| **Update** | U348 (`bae5274`) in `docs/UPDATE-LOG.md` |

## Original request

"Pastikan semua resource kamu harus simpan ya agar tidak ada yang terlewatkan": make sure all your resources are saved so nothing is missed.

## Interpretation and assumptions

"Resources" = everything the agent produced while working: screenshots, PDFs and their HTML sources, blind packs with their keys, report renders, the scripts that made shots and diffs, probe logs and CSV/JSON outputs. They lived in the session scratchpad (~1.7 GB, ~24,500 files), which is cleared with the session. Standing rule (J447): no backend, so every generated record is a file in the repo. Assumed: build outputs, checkouts and npm packages need not be committed if the inventory names the command that recreates them; screenshots may be stored as WebP (same dimensions) to keep the repo lean; budget ~150 MB.

## What was done

1. Hashed every scratchpad file (sha256) and compared with the tracked tree; then checked the rest against all of git history (`git hash-object` + `git cat-file`).
2. Classified each file: save, already in the repo, in git history, duplicate, regenerable (vite builds, `pg`/`idx`/`j422-clean` checkouts, simple-icons package, Playwright's node_modules, the unzipped `cnn` workbook), skipped.
3. Attributed each folder to a request: by the J number in its name, else the first request file committed after its newest file (files before J348 go to `pre-J348-<date>`).
4. Copied 2,338 files into `docs/archive/<J###-slug>/<original path>`: PNG → WebP q80 (518 MB of sources → 126 MB), JSON over 1 MB gzip'd, others byte-identical.
5. Scanned every added file for the site-lock password and for key/token patterns: none. A 12-byte password file in the scratchpad was not archived and its hash is not in the inventory.
6. Ran the Simulation Board "Graph quality" probe J454 skipped.

## Files and pages touched

`docs/archive/INVENTORY.md`, `docs/archive/inventory.json`, 75 request folders under `docs/archive/`, `docs/archive/J455-archive-scratchpad/{scripts,probe}/`. No app code.

## Staging location

Repo only (`web_app` and `admin_cms`). Nothing on screen changes; not on `web_prod`.

## Goal, baseline and "done when"

Baseline: deliverables only in a scratchpad that disappears. Done when every scratchpad file is either in the repo, in git history, or listed with a regenerate command, with reasons for the rest. Met.

## Results and numbers

Computed: save 2,338 files (517.8 MB in scratchpad, 125.7 MB archived); in repo 548 (63.3 MB); in git history 84 (51.5 MB); duplicates 259 (67.7 MB); regenerable 21,253 (949.6 MB); skipped 8 (3.8 MB: password file, four CPU profiles, three pid/done markers). No overflow list (under budget).

Measured (probe, dev server, `/admin/simulation` → Data used): "Graph quality · 278 to review · 226 tags by words · 486 templated definitions · 331 orphan practices · 33 duplicates · first audit" at 1440px and 402px; `scrollWidth` 1440 / 402, no horizontal overflow.

## Verification

`npm run check` (typecheck, lint, tests incl. records) and `npm run build` pass. Lint ignores `docs/**` and vitest includes only `src`/`api`, so archived `.test.ts` and scripts are not executed.

## Commits

`bae5274` (archive), plus the records commit that follows it.

## Open questions and follow-ups

Attribution is a timestamp heuristic; a misplaced folder can be moved without loss (the inventory keeps the original path and hash).

## Related research, reports and patches

`docs/archive/INVENTORY.md`, `docs/update-log/patches/U348-bae5274.patch` (hand-written part only), J454 (`docs/requests/J454-graph-quality-audit.md`), the CHANGE-LOG entry of 21 Dec.
