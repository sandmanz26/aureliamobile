## 3 · Workflow and traps

**Workflow that works.**
- **Parallel worktree agents, each on its own branch name** (never a local branch
  called `web_app`): `git worktree add ../wt-uNNN -b uNNN origin/web_app`. Several
  agents and the main checkout share the `web_app` ref; a commit from an index
  based on an older HEAD silently reverts others' work. Check
  `git show --stat HEAD` before logging. Commit your files promptly (another
  agent's `git add` can sweep them into its commit).
- **Before pushing:** `git fetch && git merge origin/web_app`. **Union-resolve the
  logs** (WORK-JOURNAL, UPDATE-LOG, CHANGE-LOG, HANDOFF §17): keep BOTH sides.
  Then leave exactly one "State as of" line (HANDOFF §4), one "Numbering as of"
  line (HANDOFF §9) and one "Covers up to" line (AI-KNOWLEDGE), each naming the
  highest ids.
- **Renumber when a parallel agent took your number.** Ids go to whoever pushes
  first. Check the highest `| J###` in the journal and `| U###` in the update log
  on `origin/web_app` just before writing, then rename yours (rows, patch file
  name, CHANGE-LOG, HANDOFF) if needed.
- **Memory:** `npm run check` can be killed for memory. Run `npm run typecheck`,
  `npm run lint`, then `npx vitest run --maxWorkers=2` (subset first:
  `npx vitest run src/guides --maxWorkers=2`). Always `--maxWorkers=2`.
- **Worktrees have no `node_modules`:** symlink the main checkout's
  (`ln -s <main>/node_modules node_modules`) instead of reinstalling.
- **Push once per request:** `git push origin HEAD:web_app HEAD:admin_cms`. NEVER
  `web_prod` unless the product owner asks in that request; then
  `git push origin web_app:web_prod` (fast-forward only) and check the statuses.
- **Usage limits stop agents.** A background agent can pause mid-task (three
  agents did: the WIP branches in section 11). Resume it with a message
  (`SendMessage`) rather than starting over; if it cannot be resumed, redo the work
  from the description, not from a half-finished commit.
- **Figures in reports** come from a temporary vitest extractor placed inside
  `src/` (it writes JSON), deleted afterwards; never type a figure into a report.

**Traps.**
- **The auto-mode classifier blocks `git reset --hard` on the main checkout.**
  Do not try to "clean up" the main checkout that way: fast-forward with
  `git merge --ff-only`, or work in your own worktree.
- **"could not read git config" when spawning a worktree is transient.** Retry the
  spawn once or twice before assuming something is broken.
- **Run vite with a throwaway password:** `VITE_SITE_PASSWORD=<anything>` for the
  dev server and the same value in the script that unlocks it; never reuse or
  print the real one. Set `aurelia.site.unlocked` and `aurelia.ui.version` in
  localStorage, sign in at `/login` ("Continue with Google"), then navigate
  client-side: sign-in does not persist on reload.
- **Print and PDF traps (Roadmap and Feature review reports):** Chromium lays
  every page out at the FIRST page's width, so a landscape page must set its own
  width (`.rmp-land { width: 285mm; page: rmland }`) and the SVG a fixed height
  (167mm). Wrapping two `.frp-page` elements in a `div` makes the last one
  `:last-child` and drops its page break, so use a React `Fragment` instead. The
  report renders through a portal outside `AdminLayout`, `body:has(.frp) #root`
  is hidden, and the page is always light. Embed screenshots in a PDF as JPEG
  (WebP made one PDF 13.7 MB). A report page carries no internal ids.
- **Tailwind v4:** `--spacing: 1px`, so `p-16` is 16px, not 4rem. **The radius
  scale is closed** (0/2/4/8/12/16/24/32/full): `rounded-6`, `rounded-10`,
  `rounded-20` are not classes and render square, silently. `rotate-*` sets the CSS
  `rotate` property, not `transform`. v4 orders utilities by layers, so a baked-in
  `w-full` beats a caller's `w-[228px]`. `.u-tap` sets `position: relative`
  and beats an `absolute` class on the same node.
- **`vercel.json` takes no comments of any kind**; an unknown key fails the build.
- **`npm run typecheck` is `tsc -b`**, not `tsc --noEmit` (the root tsconfig has
  `"files": []`, so `--noEmit` checks nothing and passes on a broken tree).
- **A personal name in docs or pages fails tests** (the asks page parses
  EUGENE-CONTEXT §0 into the admin). Write roles.
- **`records.test.ts`** needs every J and U in HANDOFF §17, §4's "State as of
  J### / U###" equal to the latest ids, and AI-KNOWLEDGE's "Covers up to J###"
  equal to the latest J.
- **Admin text in dark mode:** never give admin text a fixed colour; use `adm-*`
  ink tokens. Inside `.adm-root`, `text-11` and `text-12` render at 13px; write
  explicit px in new admin code. `npm run qa:contrast` must report 0.
- **Never read a gesture ref inside a React state updater** (crashed `/admin/akps`
  on pan). Sheets and modals render through a portal (a transformed ancestor
  breaks `position: fixed`).
- **A new AKP number must come from the data**, never typed; catalogue ids are
  pinned by a fingerprint test, and after any change that moves AKP 3.0 rows,
  re-run `npm run build:akp-export` and bump `AKP3_EXPORT_DATE`.
- **The daily check-in** opens only after a sign-in AND a chat message sent today
  (`aurelia.chat.sentOn`, `markMessageSent`); a screenshot of a freshly signed-in
  screen no longer meets the sheet. Send one chat message to show it.
- **The palm-tree button bottom-left in dev screenshots** is the TanStack devtools
  (`.tsqd-open-btn-container`), not the app; hide it before capturing.
- **Do not run Prettier.** Never put a test or helper file directly in `api/`.
  A cloud session can open on a near-empty scaffold branch: check out
  `origin/web_app` first.
- **Vercel rate limit:** batch pushes; verify with statuses, not by the push.
- **"I still see the old build":** the Reload toast (`UpdatePrompt`) may not have
