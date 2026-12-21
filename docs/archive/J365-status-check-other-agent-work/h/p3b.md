
**Traps learned since 10 Dec (J358 to J367).**
- **Parallel agents renumber each other.** Two agents took U269 / J363 and the
  Discover hero film was renumbered to U270 / J364 (commit `6317a54`). Ids go to
  whoever pushes first: before writing, read the highest `| J###` and `| U###`
  on `origin/web_app`; after `git merge origin/web_app`, re-check, and rename
  yours (rows, patch file, CHANGE-LOG, HANDOFF §4 and §17, request file, INDEX,
  A-row text) if needed. A worktree can also start well behind `origin/web_app`
  (117 commits on 15 Dec): fast-forward it before you read the "latest" ids.
- **A push without its records is a debt.** U265 / J359 landed without any
  record and was back-filled on 15 Dec (J359, J360). Write the J and U rows, the
  patch, the CHANGE-LOG entry, HANDOFF §4 and §17, AI-KNOWLEDGE and the
  `docs/requests/` file in the same push as the change.
- **The 150 KB preview limit.** `src/versions/previews.test.ts` fails when any
  captured version preview image in `public/versions/vN/` is over 150 KB. Save
  WebP at 402 px and quality about 80; the v13 captures are 20 to 32 KB. A fat
  PNG or a full-page capture breaks `npm run check`.
- **The media no-precache rule** (rule 22): `public/media/v13/discover-hero.mp4`
  is 5.9 MB, mp4 is not in `globPatterns`, and `media/**` is in `globIgnores`.
  Keep `preload="none"` and no autoplay on any new video. Offline the card shows
  its gradient floor; that is by design.
- **v13 branching.** v13 is built on **v8**, not v12: `isV9Branch(ui)` is
  `ui >= 9 && ui !== 13` (`src/versions/useUiVersion.ts`), so `useV9()` to
  `useV12()` are false on 13. Never widen a v9 to v12 CSS selector or a
  `>= 9` check to include 13; a v13 screen is gated by `useV13()`. The v8 CSS
  and tab-bar selector are `:is('8','9')` and v13 gets its own rules.
- **The review-annotations pen.** A floating, draggable pen button over the app
  is the `annotations` flag (below 500 px, never on `/__demo`), not part of the
  design. It can cover a control at the right edge of a screenshot; J363 put the
  Progress state switcher on its own line under the title for that reason.
- **The Dashboard scores v11, not v13.** A v13 change moves no Dashboard number.
  UX readiness is computed from `src/v10` and `src/v11` sources: the code
  returned 81 on 15 Dec while J358 recorded 80; believe the code.
- **The TanStack palm-tree button** is now hidden unless `VITE_QUERY_DEVTOOLS=1`
  (`src/main.tsx`, J358), so the old "hide it before capturing" step is only
  needed when that variable is set.
- **Do not leave one-off dumps in `src/`.** A local `zzAudit.test.ts` that wrote
  to `/tmp` sat uncommitted until J360 removed it; a temporary extractor test
  belongs in `src/zz/` and is deleted before the commit.
- **A "Reached:" line in CHANGE-LOG must be true.** U265 and U266 said "Not
  `admin_cms` yet"; that was correct when written and wrong a day later. Check
  `git log origin/admin_cms` before you write it.
- **`admin_cms` can silently lag** because pushes sometimes go to `web_app`
  only. Always push `HEAD:web_app HEAD:admin_cms` and compare the two heads.

---

