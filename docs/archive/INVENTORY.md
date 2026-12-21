# Archive of the December 2026 working files (J455 / U348)

**Why this exists.** The product owner (21 Dec 2026): "make sure all your resources are saved so nothing is missed."
Until this request, screenshots, PDFs, blind packs, report renders, probe logs and the scripts that made them lived in the
agent's session scratchpad (about 1.7 GB, ~24,500 files), which is cleared with the session. This folder is the durable copy.

**Standing rule from here on:** deliverables are written into the repo directly (`docs/reports/...`, `docs/archive/<J###-slug>/`,
or the request's own folder). The scratchpad is for throwaway files only.

## What is here

- `inventory.json`: every scratchpad file that is not a build output, one row each: path, size, modified time, sha256,
  status, the request it is attributed to, and where it now lives (`archived_as`) or how to get it back. Build outputs and
  checkouts are listed as `regenerable_groups` (folder, file count, bytes, command).
- `<J###-slug>/` or `pre-J348-YYYY-MM-DD/`: the saved files, under their original relative scratchpad path.
- `J455-archive-scratchpad/scripts/`: the scripts that made this inventory (`inv.py` hash + classify, `post.py` build-folder
  and git-history check, `reattr.py` request attribution, `copy.py` conversion, `fix.py` the hand-checked leftovers, `inv_out.py` the tables).
- `J455-archive-scratchpad/probe/`: the Simulation Board "Graph quality" probe that J454 skipped (see below).

## How files were stored

- PNG screenshots are WebP (quality 80, same pixel dimensions; ~15x smaller). A WebP keeps the PNG's name with `.webp`.
- JSON larger than 1 MB is gzip'd (`.json.gz`; `gunzip -k` restores the exact bytes; the sha256 in the inventory is of the original).
- Text files with no usual extension (`.out`, `.new`, `.bak`, `.sed`, `.err`, `p1`, `p3`) got `.txt` appended. The hero source video is kept as `.mp4`.
- PDFs, HTML, CSS, scripts, CSV, logs and patches are byte-identical copies.

## Status meanings

| Status | Meaning |
| --- | --- |
| `save` | Copied into this archive (`archived_as`). |
| `in-repo` | The same bytes are already tracked (`repo_path`), or a WebP of the same name is (screens committed earlier as WebP). |
| `in-git-history` | Not in the current tree, but the exact blob is in git history: `git cat-file -p <git_blob>` restores it (older run outputs, `before/`/`after/` snapshots). |
| `duplicate` | Same bytes as another scratchpad file (`of`); only the first copy is archived. |
| `regenerable` | Build output, checkout or package: listed with the command that recreates it, not committed. |
| `skipped` | Not committed, with the reason (secret, profiler dump, process marker). |

## Attribution to requests

A folder whose name carries a request number (`j421`, `j452before`, `before-j440`) goes to that request. Otherwise a folder (or a
loose file) goes to the first request whose request file was committed after the folder's newest file was modified: the work was
done for the request recorded next. Files older than J348 (when per-request files began) go to `pre-J348-<date>`. This is a
heuristic from timestamps; when a file looks misplaced, the request files in `docs/requests/` and `inventory.json`'s `mtime` decide.

## Totals

| Status | Files | Size in scratchpad (MB) |
| --- | --: | --: |
| save | 2,338 | 517.8 |
| in-repo | 548 | 63.3 |
| in-git-history | 84 | 51.5 |
| duplicate | 259 | 67.7 |
| regenerable | 21,253 | 949.6 |
| skipped | 8 | 3.8 |

Saved files take **125.7 MB** in the repo (from 518 MB in the scratchpad). Nothing went over the 150 MB budget, so there is no overflow list.

## Simulation Board probe (the one J454 skipped)

`J455-archive-scratchpad/probe/graph-quality-probe.mjs` (reads the site-lock value from the source at run time; nothing secret
in the file) opened `/admin/simulation` → Data used on the dev server at 1440px and 402px. The line read, at both widths:
"Graph quality · 278 to review · 226 tags by words · 486 templated definitions · 331 orphan practices · 33 duplicates ·
first audit", with page `scrollWidth` 1440 and 402 (no horizontal overflow). Screens: `graph-quality-1440.webp`,
`graph-quality-402.webp`; log: `graph-quality-probe.log`. Run: `npx vite --port 5191 --strictPort` then
`node docs/archive/J455-archive-scratchpad/probe/graph-quality-probe.mjs "$PWD" <out-dir>`.

## Regenerable (not committed)

| Folder | Files | MB | How to regenerate |
| --- | --: | --: | --- |
| `__pycache__` | 2 | 0.0 | python bytecode, regenerated on import |
| `akpupdate/dist-prod` | 453 | 25.8 | npm run build (vite output) at the commit of the request |
| `chapters/dist` | 381 | 19.0 | npm run build (vite output) at the commit of the request |
| `cnn` | 1 | 0.0 | unzip docs/briefs/2026-12-03-pathatlas-cnn.xlsx |
| `cnn/_rels` | 1 | 0.0 | unzip docs/briefs/2026-12-03-pathatlas-cnn.xlsx |
| `cnn/xl` | 39 | 0.4 | unzip docs/briefs/2026-12-03-pathatlas-cnn.xlsx |
| `dist` | 688 | 39.1 | npm run build |
| `fix2/prod` | 198 | 9.6 | npm run build (vite output) at the commit of the request |
| `idx` | 1210 | 100.5 | checkout of web_app (git worktree add) |
| `j421/dist` | 734 | 44.1 | npm run build (vite output) at the commit of the request |
| `j422-clean` | 9322 | 408.2 | git worktree of web_app at the J422 commit (git archive <commit>) |
| `j422-dist` | 734 | 44.1 | npm run build at the J422 commit |
| `media/dist-prod` | 345 | 21.0 | npm run build (vite output) at the commit of the request |
| `naming/sweep` | 2 | 0.0 | npm run build (vite output) at the commit of the request |
| `naming/sweep/assets` | 553 | 16.5 | npm run build (vite output) at the commit of the request |
| `pg` | 2393 | 149.4 | checkout of web_app (git worktree add) |
| `pglook/app` | 182 | 21.4 | npm run build (vite output) copied into the playground |
| `pgsite/app` | 182 | 21.4 | npm run build (vite output) copied into the playground |
| `pw/node_modules` | 338 | 7.6 | npm install / tool cache |
| `si` | 3495 | 21.6 | npm pack simple-icons@16.39.0 |
## Skipped (not committed)

| File | Reason |
| --- | --- |
| `.pw` | holds the site-lock password; never committed (a secret) |
| `vite.pid` | process marker (pid / done flag), no content |
| `j420/gen.done` | process marker (pid / done flag), no content |
| `j420/vitest.done` | process marker (pid / done flag), no content |
| `prof/CPU.20261220.175011.29912.0.001.cpuprofile` | V8 CPU profiles from a one-off performance check (throwaway, machine-specific); rerun with node --cpu-prof |
| `prof/CPU.20261220.175012.29912.1.002.cpuprofile` | V8 CPU profiles from a one-off performance check (throwaway, machine-specific); rerun with node --cpu-prof |
| `prof2/CPU.20261220.175141.30029.0.001.cpuprofile` | V8 CPU profiles from a one-off performance check (throwaway, machine-specific); rerun with node --cpu-prof |
| `prof2/CPU.20261220.175141.30029.1.002.cpuprofile` | V8 CPU profiles from a one-off performance check (throwaway, machine-specific); rerun with node --cpu-prof |
## By scratchpad folder

| Folder | Files | Size MB | Saved (MB in repo) | Already in repo | In git history | Regenerable | Duplicate | Skipped | Request(s) |
| --- | --: | --: | --: | --: | --: | --: | --: | --: | --- |
| `(loose files)` | 1053 | 164.1 | 1017 (41.3) | 6 | 9 | 0 | 19 | 2 | 69 requests by date, see inventory.json |
| `__pycache__` | 2 | 0.0 | 0 (0.0) | 0 | 0 | 2 | 0 | 0 | J389-business-owner-chat-agent-team-plane-simulation |
| `after` | 23 | 9.2 | 0 (0.0) | 13 | 10 | 0 | 0 | 0 | J446-mapping-and-naturalness-recap |
| `after2` | 2 | 0.5 | 0 (0.0) | 2 | 0 | 0 | 0 | 0 | J450-simulation-board-app-replay |
| `akp2` | 7 | 3.1 | 7 (0.9) | 0 | 0 | 0 | 0 | 0 | pre-J348-2026-12-03 |
| `akpprop` | 6 | 3.5 | 6 (1.0) | 0 | 0 | 0 | 0 | 0 | pre-J348-2026-12-02 |
| `akpprop2` | 5 | 2.2 | 5 (0.6) | 0 | 0 | 0 | 0 | 0 | pre-J348-2026-12-02 |
| `akpupdate` | 478 | 33.0 | 24 (1.6) | 0 | 0 | 453 | 1 | 0 | pre-J348-2026-12-03 |
| `ask` | 12 | 0.1 | 12 (0.1) | 0 | 0 | 0 | 0 | 0 | J388-design-v15-guided-journeys |
| `assets` | 14 | 1.2 | 0 (0.0) | 14 | 0 | 0 | 0 | 0 | J384-ui-playground-real-app |
| `before` | 26 | 9.6 | 0 (0.0) | 15 | 10 | 0 | 1 | 0 | J450-simulation-board-app-replay |
| `before-j440` | 20 | 8.0 | 0 (0.0) | 11 | 6 | 0 | 3 | 0 | J440-iteration8 |
| `before-j440b` | 22 | 9.0 | 0 (0.0) | 12 | 2 | 0 | 8 | 0 | J440-iteration8 |
| `before-label` | 18 | 6.6 | 0 (0.0) | 10 | 7 | 0 | 1 | 0 | J438-5th-attempt-2 |
| `before0` | 18 | 6.6 | 0 (0.0) | 10 | 0 | 0 | 8 | 0 | J439-iteration7-to-10 |
| `before1` | 20 | 8.0 | 0 (0.0) | 11 | 1 | 0 | 8 | 0 | J439-iteration7-to-10 |
| `before2` | 2 | 0.5 | 0 (0.0) | 2 | 0 | 0 | 0 | 0 | J450-simulation-board-app-replay |
| `chapters` | 399 | 20.8 | 18 (0.6) | 0 | 0 | 381 | 0 | 0 | pre-J348-2026-12-01 |
| `cnn` | 41 | 0.4 | 0 (0.0) | 0 | 0 | 41 | 0 | 0 | pre-J348-2026-12-03 |
| `cost-ticker` | 10 | 0.8 | 10 (0.2) | 0 | 0 | 0 | 0 | 0 | J442-iterations-1-to-8-against-the-metrics |
| `dev7` | 2 | 0.0 | 2 (0.0) | 0 | 0 | 0 | 0 | 0 | J439-iteration7-to-10 |
| `dev8` | 1 | 0.0 | 1 (0.0) | 0 | 0 | 0 | 0 | 0 | J441-v15-scrubber-me-sources-progress-v14-look |
| `dist` | 688 | 39.1 | 0 (0.0) | 0 | 0 | 688 | 0 | 0 | J386-v14-journey-prototype-scenario-graph |
| `dl` | 4 | 0.6 | 3 (0.6) | 1 | 0 | 0 | 0 | 0 | J384-ui-playground-real-app |
| `fix2` | 358 | 23.0 | 13 (0.6) | 147 | 0 | 198 | 0 | 0 | pre-J348-2026-12-03 |
| `h` | 15 | 0.1 | 15 (0.1) | 0 | 0 | 0 | 0 | 0 | J365-status-check-other-agent-work |
| `header-trend` | 15 | 1.2 | 15 (0.4) | 0 | 0 | 0 | 0 | 0 | J433-simulator-header-trend |
| `hero` | 2 | 13.4 | 2 (13.4) | 0 | 0 | 0 | 0 | 0 | J362-v13-home-your-numbers |
| `hold` | 9 | 0.1 | 2 (0.0) | 5 | 2 | 0 | 0 | 0 | J441-v15-scrubber-me-sources-progress-v14-look |
| `idx` | 1210 | 100.5 | 0 (0.0) | 0 | 0 | 1210 | 0 | 0 | pre-J348-2026-12-03 |
| `img` | 11 | 0.9 | 0 (0.0) | 11 | 0 | 0 | 0 | 0 | J384-ui-playground-real-app |
| `it4fix` | 52 | 7.6 | 48 (1.6) | 0 | 4 | 0 | 0 | 0 | J430-iteration4-perfected |
| `it56` | 13 | 3.7 | 13 (1.0) | 0 | 0 | 0 | 0 | 0 | J431-iteration5-way-back |
| `it5b` | 14 | 3.1 | 14 (0.8) | 0 | 0 | 0 | 0 | 0 | J439-iteration7-to-10 |
| `it7` | 14 | 3.4 | 14 (0.8) | 0 | 0 | 0 | 0 | 0 | J439-iteration7-to-10 |
| `it8` | 14 | 3.3 | 14 (0.8) | 0 | 0 | 0 | 0 | 0 | J444-simulation-library |
| `j420` | 25 | 1.7 | 22 (0.5) | 0 | 0 | 0 | 1 | 2 | J420-simulator-verdict-power-responsive |
| `j421` | 745 | 44.2 | 11 (0.1) | 0 | 0 | 734 | 0 | 0 | J421-simulator-feature-needs |
| `j422-clean` | 9322 | 408.2 | 0 (0.0) | 0 | 0 | 9322 | 0 | 0 | J422-simulator-validity-audit |
| `j422-dist` | 734 | 44.1 | 0 (0.0) | 0 | 0 | 734 | 0 | 0 | J422-simulator-validity-audit |
| `j424` | 8 | 1.0 | 8 (0.9) | 0 | 0 | 0 | 0 | 0 | J424-real-checkin-pilot |
| `j452after` | 23 | 9.2 | 0 (0.0) | 22 | 1 | 0 | 0 | 0 | J452-before-9th-list-and-tidy-graph |
| `j452before` | 23 | 9.2 | 0 (0.0) | 13 | 0 | 0 | 10 | 0 | J452-before-9th-list-and-tidy-graph |
| `landing2` | 43 | 27.1 | 43 (1.2) | 0 | 0 | 0 | 0 | 0 | pre-J348-2026-12-01 |
| `landing3` | 57 | 34.3 | 57 (1.5) | 0 | 0 | 0 | 0 | 0 | pre-J348-2026-12-01 |
| `landing4` | 66 | 53.9 | 66 (2.1) | 0 | 0 | 0 | 0 | 0 | pre-J348-2026-12-02 |
| `library` | 8 | 1.4 | 8 (0.5) | 0 | 0 | 0 | 0 | 0 | J446-mapping-and-naturalness-recap |
| `mapcheck` | 28 | 0.3 | 23 (0.2) | 0 | 0 | 0 | 5 | 0 | J446-mapping-and-naturalness-recap |
| `media` | 351 | 27.9 | 5 (2.1) | 0 | 0 | 345 | 1 | 0 | pre-J348-2026-12-03 |
| `naming` | 795 | 34.2 | 22 (0.6) | 142 | 0 | 555 | 76 | 0 | pre-J348-2026-12-03 |
| `nat` | 6 | 0.4 | 6 (0.4) | 0 | 0 | 0 | 0 | 0 | J424-real-checkin-pilot |
| `natural` | 168 | 45.6 | 92 (14.3) | 3 | 11 | 0 | 62 | 0 | J430-iteration4-perfected |
| `natural2` | 104 | 23.7 | 50 (6.2) | 15 | 7 | 0 | 32 | 0 | J435-simulator-phrasebook-natural-gate |
| `natural3` | 132 | 23.0 | 115 (8.9) | 8 | 7 | 0 | 2 | 0 | J436-simulator-no-strange-chat-4th-to-6th |
| `out7` | 2 | 0.6 | 1 (0.5) | 0 | 1 | 0 | 0 | 0 | J396-simulation-board-v7-visual-first |
| `pdf` | 3 | 0.1 | 1 (0.0) | 2 | 0 | 0 | 0 | 0 | J393-simulation-board-v4-rigorous |
| `pdfpages` | 9 | 1.0 | 9 (0.3) | 0 | 0 | 0 | 0 | 0 | J444-simulation-library |
| `persona-psych` | 12 | 0.5 | 8 (0.1) | 4 | 0 | 0 | 0 | 0 | J449-app-exploration-prepared |
| `pg` | 2393 | 149.4 | 0 (0.0) | 0 | 0 | 2393 | 0 | 0 | J389-business-owner-chat-agent-team-plane-simulation |
| `pglook` | 184 | 21.5 | 2 (0.0) | 0 | 0 | 182 | 0 | 0 | J384-ui-playground-real-app |
| `pgsite` | 191 | 21.6 | 6 (0.1) | 1 | 0 | 182 | 2 | 0 | J384-ui-playground-real-app |
| `planner` | 39 | 7.3 | 39 (1.9) | 0 | 0 | 0 | 0 | 0 | pre-J348-2026-12-03 |
| `png` | 24 | 4.1 | 24 (1.1) | 0 | 0 | 0 | 0 | 0 | pre-J348-2026-12-05 |
| `probe` | 2 | 0.0 | 2 (0.0) | 0 | 0 | 0 | 0 | 0 | J349-approved-features-build-part1 |
| `prof` | 3 | 1.9 | 1 (0.0) | 0 | 0 | 0 | 0 | 2 | J444-simulation-library |
| `prof2` | 2 | 1.9 | 0 (0.0) | 0 | 0 | 0 | 0 | 2 | J444-simulation-library |
| `pw` | 356 | 7.6 | 18 (0.0) | 0 | 0 | 338 | 0 | 0 | J425-simulator-natural-conversation |
| `py` | 7 | 0.1 | 7 (0.1) | 0 | 0 | 0 | 0 | 0 | pre-J348-2026-12-09 |
| `raw` | 28 | 9.9 | 1 (0.1) | 26 | 0 | 0 | 1 | 0 | pre-J348-2026-12-10 |
| `replay` | 7 | 2.2 | 0 (0.0) | 4 | 3 | 0 | 0 | 0 | J450-simulation-board-app-replay |
| `replay2` | 7 | 1.5 | 2 (0.1) | 5 | 0 | 0 | 0 | 0 | J451-app-exploration-own-page |
| `report18` | 13 | 2.3 | 11 (0.8) | 2 | 0 | 0 | 0 | 0 | J446-mapping-and-naturalness-recap |
| `roast` | 10 | 0.0 | 10 (0.0) | 0 | 0 | 0 | 0 | 0 | J426-v15-ask-fab-social-impact-create-top |
| `rule-v3` | 18 | 1.6 | 18 (0.8) | 0 | 0 | 0 | 0 | 0 | J434-verdict-rule-v3-mood-retention |
| `sb1` | 2 | 0.0 | 2 (0.0) | 0 | 0 | 0 | 0 | 0 | J406-series-b-iteration-1 |
| `shots` | 221 | 66.4 | 208 (8.0) | 0 | 0 | 0 | 13 | 0 | J406-series-b-iteration-1 |
| `si` | 3495 | 21.6 | 0 (0.0) | 0 | 0 | 3495 | 0 | 0 | pre-J348-2026-12-04 |
| `sim-ui` | 31 | 1.7 | 10 (0.0) | 19 | 0 | 0 | 2 | 0 | J453-simulation-phone-matches-app |
| `simboard` | 33 | 5.2 | 23 (1.2) | 6 | 2 | 0 | 2 | 0 | J397-simulation-board-v8-phone-ui |
| `summary` | 10 | 1.4 | 10 (0.4) | 0 | 0 | 0 | 0 | 0 | J437-simulator-progress-summary |
| `trend2` | 12 | 0.6 | 12 (0.2) | 0 | 0 | 0 | 0 | 0 | J447-trend-for-many-steps-and-formula-manifests |
| `u301` | 6 | 0.0 | 6 (0.0) | 0 | 0 | 0 | 0 | 0 | J407-simulation-board-simpler |
| `v13calm` | 2 | 0.0 | 1 (0.0) | 0 | 1 | 0 | 0 | 0 | J363-v13-progress-overview-calm |
| `v15-asks` | 66 | 32.4 | 60 (2.8) | 6 | 0 | 0 | 0 | 0 | J442-iterations-1-to-8-against-the-metrics |
| `v6` | 40 | 5.7 | 39 (0.9) | 0 | 0 | 0 | 1 | 0 | pre-J348-2026-12-03 |
| `v8aur` | 10 | 7.1 | 10 (0.2) | 0 | 0 | 0 | 0 | 0 | pre-J348-2026-12-09 |
| `v8deck` | 6 | 0.0 | 6 (0.0) | 0 | 0 | 0 | 0 | 0 | pre-J348-2026-12-08 |
| `v9c` | 6 | 0.0 | 6 (0.0) | 0 | 0 | 0 | 0 | 0 | pre-J348-2026-12-10 |
| `xl` | 2 | 0.1 | 2 (0.1) | 0 | 0 | 0 | 0 | 0 | J386-business-owner-brief-coach-loop-universal-chat |