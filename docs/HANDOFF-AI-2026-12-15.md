# Aurelia: AI handoff snapshot, 15 December 2026

This file supersedes `docs/HANDOFF-AI-2026-12-10.md` (which now points here). It
is a self-contained, structured snapshot for an AI that reads it cold and must
continue the work: everything from the 10 Dec file that is still true is carried
over, and everything newer (J353 to J367, U264 to U271) is added. It describes the
day it was written: when it disagrees with `git log`, the logs or the code,
believe those. Longer and more permanent references: `CLAUDE.md` (engineering
conventions), `docs/AI-KNOWLEDGE.md` (short, current rules and traps),
`docs/HANDOFF.md` (§4 state now, §17 ledger), `docs/WORK-JOURNAL.md` (every
request), `docs/UPDATE-LOG.md` (every change, with rollback),
`docs/requests/` (one file per request, INDEX.md newest first),
`docs/briefs/EUGENE-CONTEXT.md` (§0: every ask of the business owner, the A-rows),
`docs/research/v13-design-notes.md` (the long design notes for v13).

Covers the work through request J367 / change U271. Never write the site-lock
password, never copy `src/demo/siteLock.ts` into any document, and never put a
personal name in a page or a document (write "the business owner", "the product
owner", "the lead", or a role). No model names in commits or documents.

## Contents

1. Orientation (what Aurelia is, people, branches, the deploy check)
2. Standing rules from the product owner, with their intent
3. Workflow and traps
4. Full inventory: the admin
5. Full inventory: the consumer app (design versions v1 to v13, production mapping, RELEASES flags, media)
6. Key models and their current numbers
7. Reports
8. The business owner's ledger (A1 to A105)
9. Open items, and decisions (approved and pending)
10. Open work and recommended next steps, in priority order
11. WIP branches (local only)
12. Verification recipes
13. Key file paths

---

## 1 · Orientation

**What Aurelia is.** A wellness product that turns one sentence about how a
person feels into a personal guided audio session (script, voice, music, image,
video, all AI-made), delivered as chapters with a daily check-in. The unit of
product value is a **StateFlip**: one concrete bad-to-good change (for example
sleep 25 to 85). There are 125 StateFlips (25 in each of 5 wellness areas). A
**chapter** is one AI-made sitting and the one unit of progress, learning, cost
and habit. An **AKP** is one building block of knowledge (the business owner's
"lego piece"); the catalogue holds 4,058. The "AI brain" is the admin's model of
all that: AKPs, StateFlips, chapters, personas, an AI Judge, a tournament,
champions, cost, predictions and a roadmap.

**Honest state.** Frontend only. React 19 + Vite + TypeScript + Tailwind v4 +
TanStack Query + Zod + Vitest. No backend, no real AI, no real users. Every
figure is simulated or assumed unless it is labelled measured. The sign-in does
not persist. `/admin` has no authentication (the P0 in `docs/PRD.md`). The
backend team's estimate is about 200 hours of setup (from the business owner's
"Backend API Plan v2 (Pilot)" PDF, which has NOT been read here: it was shared as
screenshots only; ask the product owner for the file).

**People, by role only.**
- The **product owner** runs these sessions, writes in Indonesian, does the vibe
  coding and the wellness logic, uses the admin in dark mode, and is the only one
  who asks for production pushes. Prefers background agents (section 2, rule 17).
  Works as head of product, design, brand, creative, UX and engineering at once.
- The **business owner** (founder) sends briefs as WhatsApp screenshots and
  workbooks, thinks in big systems, reads the admin on his phone, decides in
  chat, and will not do reviews of AKPs. Since 15 Dec his asks come as short
  mobile design changes relayed by the product owner (A101 to A104) and a
  decision on the number of tabs (A105).
- The **product owner's lead** is above the product owner and not always
  hands-on. The lead's Figma design patterns for the v8 swipe cards are deferred
  (remind the product owner, rule 15).
- Other roles named in the data: a design lead, backend team, clinical safety
  lead, wellness reviewer (needed for the 118 model-composed StateFlip plans),
  AKP reviewer (nobody yet). Never use personal names.

**Branches (15 Dec 2026).**

| Branch | What it is |
| --- | --- |
| `web_app` | The React app: consumer client and admin CMS. **Staging.** All work lands here first. At the time of writing `9d30f79` ("Merge origin/web_app (U269/J363 Progress) into the Discover hero film (U270/J364)") or later. |
| `admin_cms` | Deliberately identical to `web_app` (it was found lagging at `d419e8f` on 12 and 15 Dec, J365, and fast-forwarded in the J361 push; both are `9d30f79` now). Push both together: `git push origin HEAD:web_app HEAD:admin_cms`. |
| `web_prod` | **Production.** Allowed to lag. Moves only on an explicit "naikan ke prod" request, by fast-forward only, never committed on directly. It is at `1a2d424` ("Logs J288: all to production"), **156 commits behind** `web_app`. |
| `mobile_app` | The Flutter app. Stopped at 27 Sep (head `2e3f202`); it lacks roughly U032 onward. |
| `storybook` | A Storybook catalogue of `src/components/`. Stopped at 27 Sep (head `6e144b7`). Stories for the newer components are owed (section 10). |

Check with `git fetch && git log --oneline -1 origin/web_app origin/admin_cms
origin/web_prod`; the first two must be equal.

**The deploy check.** Two Vercel projects: `aureliaprod` (production) and
`aureliamobile` (staging). `aureliaprod` also builds `web_app` as a preview,
which is **not** production. The truth is in the commit statuses:

```bash
gh api repos/sandmanz26/aureliamobile/commits/<sha>/statuses \
  --jq '.[] | "\(.context) \(.state) \(.description) \(.created_at)"'
```

Newest first. "Deployment rate limited" means the site silently still serves an
older build. The admin header's "Updated <date>" chip and the `/__demo` "This
build" panel show the commit a site really serves. The `aureliaprod` success on a
`web_app` commit is the preview deployment, not production.

**Production probably still serves the old build `4a26cab`.** Too many pushes
in 24 hours produced "Deployment rate limited, retry in 24 hours" on 4 Dec
(J287). Production then served `4a26cab` while `web_prod` was `1a2d424`, so
U203 to U205 were on the branch but not live. Confirm with the admin header's
Updated chip on the production site; redeploy `aureliaprod` from `web_prod` only
on request. The standing answer is to batch: one push per request, then check the
statuses.

**Everything from U206 onward is staging only**: design v6 to v13, persona set v5,
AKP 3.0, Explorer, Insights, StateFlip depth, the Dashboard and its validation
sections, Roadmap v4, Predictions, Product goals, What's next, Feature review v2,
AI speed and quality, Champions, the repetition model, the two-level menu, the
Changelog, the competitor research report and AI Brain v9. A production release is
a pending decision (section 9) and happens only on request.

---
## 2 · Standing rules from the product owner, with their intent

Nothing here is optional. Each rule says what it is and why the product owner
wants it.

1. **Answer the product owner in Indonesian**, short, with the decisions that are
   still theirs at the end. *Intent:* the product owner reads fast and decides in
   chat. Deliverables for others (pages, PDFs, documents, commit messages) are in
   English.
2. **Production moves only on request.** `web_prod` moves only when the product
   owner writes an explicit "naikan ke prod" in this request. A screenshot taken
   from production is not a request. Never push `web_prod` on judgement; never
   commit on it; if `--ff-only` fails, stop and say so. *Intent:* production is
   what real people see; the owner controls when. New app work lands behind a
   `RELEASES` flag, off for production; shipping is setting the flag to `true`.
3. **The mobile layout below `lg:` (the 402px frame) is frozen** unless the user
   explicitly asks for a mobile change. Desktop work goes in `lg:` utilities only
   and every desktop change is checked at 402px. *Intent:* the mobile web layout
   was tuned over many rounds and is the reference for the Flutter app.
4. **Pages are production-level.** No internal memos, notes to us, draft
   messages, copy-to-WhatsApp blocks, ids (U / J / O / A numbers) or file paths on
   a page the business owner reads. Messages for him go in chat. *Intent:* he
   reads the admin on his phone and judges it as a product, not a work log.
5. **Like-for-like comparisons, no false precision, depth over surface.** Numbers
   must match their labels and be read from the data, never typed in; no
   fractional people; simulated buyer findings (for example "language") are
   commercial signals, not insights, so lead with therapeutic and causal drivers
   (A90). *Intent:* he wants depth (therapeutic, causal) and distrusts decoration.
6. **Think as head of product, design, wellness, marketing, analysis and AI
   engineering.** Every element earns its place; reconsider each one rather than
   just placing it. *Intent:* the product owner delegates the judgement.
7. **Save every business-owner chat to `docs/briefs/`** (dated) and add its
   A-rows to `docs/briefs/EUGENE-CONTEXT.md` §0 and its timeline row to §3. New
   questions for him go only in `docs/OPEN-QUESTIONS.md`. *Intent:* nothing he
   says is lost, and the admin's "Your asks" page is parsed from §0.
8. **Update `src/admin/data/brainReadiness.ts` whenever the AI brain changes**:
   judgements, weights, and append to `READINESS_HISTORY` (the test fails until
   the last entry matches the computed scores). *Intent:* the Dashboard's
   readiness numbers must never lag the model.
9. **Every request gets the full record:** its own file `docs/requests/J###-<slug>.md`
   (J348, see rule 19), a J-entry (`WORK-JOURNAL.md`, copied to
   HANDOFF §17.1); every code or docs change also a U-entry (`UPDATE-LOG.md`, copied
   to §17.2) plus a patch in `docs/update-log/patches/U###-<sha>.patch`; a
   `CHANGE-LOG.md` entry with a true "Reached:" line; HANDOFF §4 rewritten with its
   "State as of" line moved; `AI-KNOWLEDGE.md` updated with "Covers up to" moved.
   *Intent:* any agent can reconstruct what happened and revert one update.
   `src/guides/records.test.ts` fails `npm run check` when one is missing.
10. **Every update names its goal, baseline and "done when" (A55).** Each feature
    or change names the goal it moves from the product goals tree, its baseline,
    the expected range and a "done when"; when met, write the next iteration;
    when not, write what changes. *Intent:* nothing ships "because it is nice".
11. **Targets live only in `src/admin/data/productGoals.ts`.** A new metric
    target is never typed into a page or a second module: the Business funnel,
    roadmap, AI brain, What's next, Feature review and Predictions read it from
    there, and a test fails if one drifts or a literal target appears.
    `productGoals.ts` must stay import-free except the cost model (a cycle
    otherwise); live values go in `productGoalsLive.ts`.
12. **New design versions ship previews.** Each version's `versions.ts` entry has
    `previews` (key, screen, before, after, caption; for per-screen bullets
    `changes`) plus its own 402px captures in `public/versions/vN/<key>.webp`
    listed in `CAPTURED` (WebP of about 150 KB or less, enforced), so the "What
    changes" dialog shows before / after screenshots. *Intent:* switching
    versions must not be confusing.
13. **New files in `src/components/` need a catalogue entry** in
    `src/designsystem/catalogue.ts` in the same commit (`catalogue.test.ts` fails
    otherwise; it did for CollectibleCardV8 after U228). A new shared component
    should also get a story on `storybook` soon after.
14. **The commit trailer.** End every commit message with the attribution lines
    the session gives (a `Co-Authored-By:` line and a `Claude-Session:` line).
    Never name an AI model in commits or documents.
15. **Remind the product owner later about the Figma patterns.** The lead's Figma
    design patterns for the v8 swipe cards are deferred (J311); raise it again
    when v8 or v9 cards are worked on.
16. **If something already done is asked for again, defer to what exists** and
    say so; do not redo it (J267). Check `HANDOFF.md` §17 and the admin first.
17. **The product owner prefers background agents**, and a cheaper model for
    documentation-only tasks. Run long builds as background agents on their own
    worktrees and reserve the strongest model for design, models and code.
19. **Every request or change has its own `.md` file (owner, 10 Dec 2026, J348).**
    `docs/requests/J###-<short-slug>.md`, one per journal entry, with the U### in
    its header when code changed, in the fixed template of `docs/requests/README.md`
    (original request, interpretation and assumptions, what was done, files and
    pages, staging location in words, goal / baseline / done when, results and
    numbers, verification, commits, open questions, related research, reports and
    patches). Created in the same push as the J-entry, listed in
    `docs/requests/INDEX.md` newest first. J001 to J299 are generated stubs; J300
    on are detailed. `records.test.ts` fails when a journal id from J300 on has no
    file or is missing from the index. *Intent:* other people and agents can read
    exactly what was asked and done without the chat.
18. Also standing: write "the business owner" and "the product owner", never a
    personal name; no Prettier; never print the site-lock password; hidden prep
    work (`/simulator`, `/admin/next`) stays hidden and is linked from nowhere;
    the business owner decides in chat, so approval boxes stay hidden
    (`RELEASES.approvalSections` is false); check the admin in dark mode
    (`npm run qa:contrast` must report 0); the AKP "readiness" is readiness for
    the backend to consume the data, never human validation (he will not do
    reviews); every figure is labelled simulated, assumed, computed or measured.
20. **Chat-only answers are recorded too (owner, 15 Dec 2026, J367).** A question
    answered only in chat, a status check, a short WhatsApp relay: each gets its
    own J entry, its `docs/requests/` file and its INDEX row (J353 to J357 and
    J365 to J367 did), and an A-row when it is a decision of the business owner
    (A105). "Is everything recorded?" is itself a request and is recorded.
    *Intent:* nothing is held only in a conversation.
21. **Design iteration happens on v13 (since 15 Dec).** The business owner's asks
    arrive as short mobile design changes relayed by the product owner, and each
    one explicitly requests a mobile change (rule 3 allows that); they are built
    on v13 only (`useV13()`), v1 to v12 stay unchanged, signed-out screens stay
    unchanged unless the ask says so. *Intent:* v13 is the surface for his taste;
    older versions stay a stable comparison.
22. **Media never goes into the service worker precache.** Videos and large
    images live in `public/media/`, stay out of `globPatterns`, and `media/**`
    is in `globIgnores` (`vite.config.ts`). *Intent:* the 3 MB precache cap would
    fail the build and every visitor would download the film on first load.
23. **Every dashboard number comes from the data.** The Dashboard scores the
    design in `CURRENT_DESIGN` (11 today); moving it to 13 is a separate request
    that must update every Dashboard section at once (section 9, decision 2).
    *Intent:* one scored design, one set of numbers.

---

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

## 4 · Full inventory: the admin

Menu = `NAV2` in `src/admin/AdminLayout.tsx`, two levels only (group, page), every
page with its own icon (`ITEM_ICONS`). Routes are in `src/App.tsx`. "Both" means
the flag is `true` (the page exists on production once `web_prod` carries it);
"staging" means `BUILD.environment !== 'production'`. Page-version chips come from
`src/admin/data/elementVersions.ts` (update it when a page changes), the
Help drawer text from `src/admin/data/pageHelp.ts`. Every page follows the read
pass: summary first (3 to 4 key facts, one plain sentence), scannable rows,
long text in a drawer, nothing under 13px, no horizontal overflow at 402px, dark
mode safe.

### 4.1 Overview group

**The sidebar (`NAV2` in `src/admin/AdminLayout.tsx`) starts: Start here, then Changelog (second, with a gold `v13` badge since U266), then the groups.**

| Page (route) | Flag | Purpose | Current numbers | Data files |
| --- | --- | --- | --- | --- |
| **Dashboard** (`/admin/brain-dashboard`, chip v5) | staging `brainDashboard`, validation sections `dashValidation` | How ready the AI brain is for the real market, and an overview tile for everything. Three headline numbers that share no part, a goals strip, a per-1,000 strip and a champions tile; an AKP readiness drawer for the backend team; ten dimensions, blockers, trend; **AKP strategic sections** (`akpDashboardValue.ts`: a watchlist of the 7 curated vs 118 model-composed plans, AKP unit economics, identity coverage). **Four validation sections** (J352, J358; each a pure tested module with an i drawer): **Simulated market validation** (a seeded 30-day journey for the 1,000 persona-v5 agents, 20 seeds, six criteria, v11 first with v10 and v5 beside it, calibration to published meditation-app medians with factor 0.48, sensitivity, Export PDF at `/admin/brain-dashboard/market-validation/print`; real validation is shown as Not tested), **UX readiness** (a heuristic scan of `src/v10` and `src/v11` plus 402 px word counts across 8 flows), **Persona satisfaction** (six personas, 38 types) and **Feature readiness** (model / UI / backend / reviewed). **Scored on design v11** (`CURRENT_DESIGN = 11` in `buyerSim.ts`); v12 and v13 are not scored. | Thinking readiness **96**, production readiness **2**, simulation quality **79**, built **73**, AKP backend readiness **100**, North Star **68 of 90** (simulated), simulated market validation **6 of 6** on v11, UX readiness **81** (computed 15 Dec; J358 recorded 80), StateFlips with a chapter plan **125 of 125** (7 curated, **118 model-composed, awaiting wellness review**). | `data/brainReadiness.ts`, `data/akp3/backendReadiness.ts`, `data/simulationQuality.ts`, `data/productGoalsLive.ts`, `data/perThousand.ts`, `data/champions.ts`, `data/marketValidation.ts`, `data/uxReadiness.ts`, `data/personaSatisfaction.ts`, `data/akpDashboardValue.ts`, `data/flipPlans.ts`; components `GoalsStrip`, `Per1000Strip`, `ChampionsTile`, `AkpExportLinks`, `ValidationSections`, `ShippedReport` |
| **Product goals** (`/admin/product-goals`) | staging `productGoals` | The North Star, the metric tree and a target for every roadmap phase, with guardrail (safety), owner role and source per goal; which features move each goal. | North Star = weekly better-feeling listeners per 1,000 sign-ups, **target 90** (= back after a week 15% x feels better 60% x 1,000), **68 simulated now on v11** (61 on v10, 35 on production v3). 23 goals in seven groups (activation, retention, wellness outcome, value and business, safety, quality, Aurelia Pro B2B); 10 shortlist metrics placed (8 on a goal, 2 diagnostics). AKP readiness 90 and the four Pro goals were the new targets. | `data/productGoals.ts` (targets, import-free), `data/productGoalsLive.ts` (live values, feature loop, iteration log), `productGoals.test.ts`, `docs/research/product-metric-goals.md` |
| **Predictions** (`/admin/predictions`, chip v1) | staging `brainPredict` | A51, A1, A5, A59: Product, Wellness and Business core metrics forecast over the four roadmap phases as ranges with drivers and the chance of each target; every feature ranked by the chance it adds ("x% chance if x, y, z ship") with a pick-features selector; the per-1,000 lens. Simulated. | Average chance per target **13% to 25%** (re-run on the v10 / v11 scores since J351 and J358; read `predictions.ts` for today's values); (Figures from the 10 Dec run; the model now reads v10 / v11 scores, so read `predictions.ts` for today's values.) North Star 23-48 at the pilot, 42-87 at soft launch, 8% chance of reaching 90; output per dollar x10.5 from stage 1 to 3 (plan x8.6); chance that all ten targets are met at once under 1%. | `data/predictions.ts` (seeded Monte Carlo, 2,000 draws, common random numbers, SEED 20251), `data/perThousand.ts`, `docs/research/predictions-per-1000.md` |
| **Roadmap** (`/admin/roadmap`, chip **v4**) | staging `roadmap` | The head-of-product path from prototype to market: six views behind a sticky switcher remembered in `?view=` (Timeline, Phases, Marketing, Risks and branches, Milestones, Metrics). **Aurelia Pro lane** (corporate wellness) is a planned fifth lane with its own gate per phase. **Export PDF** opens `/admin/roadmap/print` (A4 report, no admin chrome, calls `window.print()`); **Download CSV** on Milestones and Metrics. | Four phases from 14 Dec 2026: Foundation 8-12 weeks ($45k-110k), Closed pilot 8-12 weeks ($40k-100k), Soft launch 12-20 weeks ($150k-400k), Scale 26-52 weeks ($600k-2M); gates at weeks 8-12, 16-24, 28-44 and 54+; seven worst-case branches plus three Pro branches; 20 dependencies; Pro per phase: design partners (1-3, free), free 8-week pilots (30-150 seats), paid pilots ($5k-15k) and annual contracts ($2-4 per eligible employee a month or $6-10 per activated seat), 10-30 contracts and platforms; Pro budgets inside each phase budget ($3k-10k, $5k-15k, $40k-110k, $120k-350k). Static PDF: 30 pages. | `data/roadmap.ts`, `data/roadmapExport.ts` (CSV), `pages/RoadmapPage.tsx`, `pages/RoadmapPrintPage.tsx`, `components/roadmap/Gantt.tsx`, `components/roadmap/format.ts`, `docs/research/aurelia-roadmap-proposal.md` (keep in step), `FUNNEL_TARGETS` must equal the funnel's (test) |
| **What's next** (`/admin/whats-next`) | staging `whatsNext` | Internal findings read from the models, a 12-competitor parity heatmap with sources (dated Dec 2026), whitespace, **seven prioritised features with full specs**, a feature improvement report (the value loop) with an iteration log, and nine draft scripts built from the simulator's AKP 3.0 picks (labelled Draft). | Now: real first chapter in three minutes, safety screen and route to care, a StateFlip for every brief with plans beyond sleep. Next: proactive chat, a check-in that steers, flexible pacing and a gentle reminder. Later: monthly Wrapped recap. **All seven are Approved (10 Dec), built on the model side (U260) and on screen as design v10 (U261).** | `data/whatsNext.ts` (+test), `docs/research/whats-next-2026-12.md` |
| **Feature review v2** (`/admin/feature-review`; print route `/admin/feature-review/print`) | staging `featureReview` | 21 consumer-app features (15 existing + 6 new) in depth: screens, versions v5-v9, problem, per-persona reason, spec, effort, dependencies; a simulated impact per feature on its product goal (2,000 draws, P10-P90, Cohen's h effect size, chance of target, agents served, confidence, sensitivity); impact-vs-effort map, forest bars, per-goal waterfalls; phone wireframes for the top 7; the first review's heatmap and improve / build / remove decision; **Export PDF**. | Top by mean uplift (simulated): real first chapter +2.3 points activation, onboarding +2.1, reminder +2.1 on back after a week (5.8% to 8.1%), Plus offer +1.7, player resume +1.7, check-in +1.6, safety +1.6; all effects very small; back after a week stays short of 15% even with its four features. The top 7 carry `approved: true`. | `data/featureReviewV2.ts`, `data/featureMockups.ts`, `data/featureReview.ts` (the first review, **predictions.ts reads its scores and uplifts: change them carefully**), `components/featureReview/*`, `pages/FeatureReviewPage.tsx`, `pages/FeatureReviewPrintPage.tsx`, `docs/research/feature-review-2026-12.md` |
| **Command Center** (`/admin/command-center`) | both `commandCenter` | A49: the smallest feature set that reaches the MVP targets and the AKPs behind it, AKP readiness and launch blockers; the business owner's prototype figure (10,087 AKPs) shown beside ours, never as ours. | Simulated; targets from the AI brain's MVP targets (now read from `productGoals.ts`). | `data/commandCenter.ts`, `data/aiBrain.ts` |
| **AI brain model** (`/admin/ai-brain`) | menu flag `adminAiBrain` | The five functions as one model: targets, share of each target reached, feature ranking, weekly report with Copy (A7). | Share of target reached; the prediction model is now on Predictions. | `data/aiBrain.ts` |
| **Big picture** (`/admin/big-picture`) | both `bigPicture` | The business owner's vocabulary as diagrams (AKP, chapter, StateFlip, tournament, score, layer, dimension). | Reads AKP 3.0 ids when `akp3` is on. | `pages/BigPicturePage.tsx` |
| **Changelog** (`/admin/changelog`, sidebar position 2, `v13` badge) | menu `admin` (both sites; the v13 page behind `uiV13`) | The one place for every design version's before / after (J359): a switcher v13 / v10 / v9 / v8 / v7 / v6 of real 402 px screenshots with short captions and every UI state as a real screen; the old `/admin/versions/v*` routes still work. v13 has its own full page with PDF export. | v13 has 30+ real screenshots in `public/versions/v13/` (the 15 Dec asks added Me, Home numbers, Progress overview and Discover hero pairs). | `pages/ChangelogPage.tsx`, `pages/V13BeforeAfterPage.tsx`, `pages/V13BeforeAfterPrintPage.tsx`, `data/v13Brief.ts` |

### 4.2 Knowledge group

| Page (route) | Flag | Purpose | Current numbers | Data files |
| --- | --- | --- | --- | --- |
| **AKP 3.0** (`/admin/akp-3`, chip v4) | staging `akp3` | The final AKP structure after the red team of 2.1 (`docs/research/akp-red-team.md`, 14 findings) as a view over the live catalogue (it never mutates `akps.ts`; a test proves it). Hero with four KPIs, colour and icon per function / tier / severity / status, donut and stacked bars, "What is better than before" (2.1 vs 3.0 like for like, eight earlier concerns), JSON export and schema links. With `akp3` on, the old proposals 1.0 / 2.0 / 2.1 leave the menu and redirect here. | **Core 1,549** (chapter 20, route 625, workbook-wired 599, chapter kit 285, function floor 20), **extended 1,534** (1,415 + 119 former orphans mapped by meaning), **dormant 975** (superseded 34, retired orphans 264, unused media 677). Evidence 0 / 1,589 / 2,469 (0 AKPs cite a study; the `signal` field is a measure plan, never call it evidence); 0 reviewed. Naming v2, Business with 16 dimensions, Marketing inside Brand, the word Phase. Fingerprint `c75bfc19` (pinned). | `data/akp3/akp3.ts`, `better.ts`, `backendReadiness.ts`, `exportContract.ts`, `exportFiles.ts`, `data/similarity.ts`, `public/data/akp3.json` + `akp3.schema.json` (`npm run build:akp-export`) |
| **AKP Explorer** (`/admin/akp-explorer`) | staging `akpExplorer` | The whole catalogue as a filterable graph (media, layer, function, source, usage, connection type) with saved snapshots, 8 health checks and a version history. | 4,058 AKPs = 1,046 + 2,060 + 737 + 215 (version history). | `data/akpExplorer.ts` |
| **Champions** (`/admin/champions`) | staging `champions` | A50: the AKP tournament's winner per StateFlip slot (practice, voice, music, image), simulated; top champions per slot, every champion with a why-it-won drawer and challengers. Also badges in the Wellness simulator. | **500 champions** (125 StateFlips x 4 slots), 445 distinct AKPs, 206 contested, 294 uncontested; average effectiveness **57%** (beats its closest challenger), 42% against the whole field; the prototype's "127 champions, 94% effectiveness" is shown beside, never tuned to. 400 seeded trials per slot. | `data/champions.ts`, `components/ChampionBadge.tsx`, `ChampionsTile.tsx` |
| **AKP Insights** (`/admin/akp-insights`) | staging `akpInsights` | Which AKPs drive the sleep StateFlip's uplift (modelled attribution), AKPs per chapter across the five media, the AKP journey, the causal network by chapter, and how the AI Judge picks and finds synergies (A84-A86). | Sleep: 591 listening minutes, 65 days, 42 chapters, $17.65. | `data/akpInsights.ts` |
| **AKPs** (`/admin/akps`) | both | The building blocks: List / Tree / Media pipeline views, Foundation 1,000 marked, read, edit, link, graph, download (xlsx, CSV). Brand AKPs (drafted) is a filtered link (open question: hide it). | 4,058 (`akpImportData` on). | `data/akps.ts`, `akpImport.ts`, `akpUniversal.ts` |
| **Dictionary** (`/admin/dictionary`, v3) | no flag | Each word a card (term, one sentence, the example as a quote), topic chips with icons in a sticky bar with the search, a drawer with the full meaning and related words, and the AKP 3.0 words (sub-branch, phase, tier, evidence level, review status). | 28+ words in six groups. | `pages/DictionaryPage.tsx` (words inline) |

### 4.3 Wellness model group

| Page (route) | Flag | Purpose | Current numbers | Data files |
| --- | --- | --- | --- | --- |
| **StateFlips** (`/admin/stateflips`) | both `stateFlips` (+ `stateFlipDepth` staging) | The product: a bad state turned into a good one. Sleep in full (cohort graph, worked-out chance), all 125; Any StateFlip trajectory with sliders (start score, minutes a day, days a week, price tier), chapter economics, metric lines by chapters or weeks. | One model for chance, chapters and cost per StateFlip everywhere; plan's 54% / 42 chapters / $4.98 beside ours; all 125 StateFlips have a chapter plan since J359 (7 curated by hand: sleep, stress, anxiety, low mood and the three added in J358; 118 composed by the model from AKP 3.0 picks and labelled awaiting wellness review; `flipPlans.ts`). | `data/stateFlips.ts`, `stateFlipSleep.ts`, `stateFlipFormulas.ts`, `stateFlipDepth.ts`, `sleepChapterPlan.ts` |
| **Wellness simulator** (`/admin/wellness-simulator`) | staging `wellnessSim` | Pick a persona-set-v5 preset or custom criteria and see what Aurelia would give that person: StateFlips and why, AKP 3.0 picks (core first, safety exclusions) with champion badges, the chapter plan with repetition markers, the journey with a v8 phone preview, a simulated outcome range, safety and escalation; section 5 is the **media and sound script** (per chapter voice, music, ambience, image, a four-lane timeline, a timestamped draft script adjusted for safety flags, Copy and Download .txt). | Deterministic. Tempos, keys, instrumentation and script lines are OUR templates, labelled draft; the only real audio is the bundled `/audio/session-bed.wav` ("reference sound"). Never call TTS or AI from the admin. The anxiety pick "Sensual bliss" is excluded by `UNFIT` since U260 (the AKP review owner is still open). | `data/wellnessSim.ts`, `wellnessSimMedia.ts` (+tests), `pages/WellnessSimPage.tsx` |
| **Chapters** (`/admin/chapters`) incl. **Repetition** | both `chapters`; Repetition staging `chapterRepetition` | One chapter = progress, learning, cost and habit: its five layers, cost per chapter, the chapter time model and the **Coach Planner** simulator (3 StateFlips in parallel, re-planned after check-ins). Repetition: practices x chapters heatmap, stage ladder (learn, practise, automate), training calendar, sliders and a like-for-like comparison with the linear model. | Sleep at 15 min x 6 days: **75 days linear to 71 days with repetition**; chance 54% to 56%. Not the live plan until asked. | `data/chapters.ts`, `chapterRepetition.ts`, `lib/coachPlanner.ts`, `pages/lab/ChapterRepetition.tsx`, `docs/research/chapter-repetition-model.md` |
| **How a session is built** (`/admin/session-builder`) | both `stateFlips`, `mediaFrameworks` | Meta, Path, Script: 16 steps from goal and person to a script with a worked sleep example; Voice, Music, Image, Video and Assembly stages. | - | `data/sessionBuilder.ts`, `mediaFrameworks.ts` |
| **Therapeutic funnel** (`/admin/therapeutic-funnel`), **Wellness map** (`/admin/healing-map`) | both | Per StateFlip: has the problem, flip, stays good with drop-offs and levers; which building blocks help which state (9 of 45 links research-backed, citations to verify: see p3-product in section 11). | - | `data/healingMap.ts` |

### 4.4 People and market, Integrations, Reports, Research

| Page (route) | Flag | Purpose | Current numbers | Data files |
| --- | --- | --- | --- | --- |
| **Personas** (`/admin/personas`) | both `personas`, v5 staging `personasV5` | Made-up research people: persona set v4 and v5 (1,000 people each), Audience CNN (the business owner's segments, persona clusters, behavioural states). | 1,000 agents; v5 generated from his clusters. | `data/personasV4.ts`, `personasV5.ts` |
| **User journey** (`/admin/user-journey`), **Business funnel** (`/admin/business-funnel`) | both | When people reach for Aurelia (tags and review); how many people get from first visit to paying. Targets are read from `productGoals.ts`. | Open: the "pays" definition, see section 9. | `data/journeyTags.ts`, `businessFunnel.ts` |
| **API Hub** (`/admin/api-hub`, v7) | both `apiHub` | All AI model suppliers per task and the AI-model tournament simulation; Brand analysis plan (A88). Tiles exactly four a row on desktop, two on a tablet, one on a phone; every figure labelled list price, assumption or computed. It is the bar for overview pages. | **22 suppliers across 7 tasks** (script, voice, music, image, video, analysis, embeddings), none connected; "In use" is the Balanced preset's default. | `data/apiHub.ts` |
| **AI speed and quality** (`/admin/ai-speed-quality`) | staging `aiSpeedQuality` | A32: can a personal session be made in 30-60 s at streaming-level quality: the pipeline per session with a latency budget per step, suppliers fastest first, caching, quality bars, voice rubric, QA checklist, fallback, the goal it moves. Modelled, nothing generates yet. | Fast preset **P50 23.0 s, P95 33.7 s, first audio 3.7 s, $0.21** a session; Balanced 33.0 / 50.5 s, $0.41; Premium without cache 57.0 / 86.1 s, 43% would take the fallback, $1.37. Quality bars: -16 LUFS +/-1, true peak <= -2 dBTP, 48 kHz master, AAC 256 kbps. | `data/aiSpeedQuality.ts` (+test), `docs/research/ai-speed-quality.md` |
| **Reports** (`/admin/reports/...`) | both (`reports`, `competitorsReport`) | Overview, Buyer agent (v1 / v2 / v3), UX feedback, Combination, Cost, B2B2C, **Competitor research** (J359: a deep report on the competing apps with the **A4 PDF export** at `/admin/reports/competitor-research/print`), Competitors, Number checks; each ends with its sources. **Since J359 every one of the 9 Report pages has editorial typography (`admin.css`, `ui.tsx`, `ReportHeaderCard`, `ReportSummary`) and SVG pie / donut, bar and grouped-column charts** (`ReportCharts.tsx`, `reportColors.ts`). Hidden/older: buyer-agent runs, the v8 and v9 before / after pages. | - | `data/buyerAgentReport.ts`, `costModel.ts`, `stateFlipCosts.ts`, `b2b2cReport.ts`, `competitorsReport.ts`, `competitorResearch.ts` |
| **Research** (wiki links) | - | Desk research behind the reports and the B2B2C research, in the wiki. | - | `src/guides/` |

### 4.5 Print routes and PDF exports

Every print route renders outside `AdminLayout` as an A4 report, always light, with no chrome, and calls `window.print()`:

| Route | Opened from |
| --- | --- |
| `/admin/roadmap/print` | Roadmap → Export PDF |
| `/admin/feature-review/print` | Feature review → Export PDF |
| `/admin/brain-dashboard/market-validation/print` | Dashboard → Simulated market validation → Export PDF |
| `/admin/reports/competitor-research/print` | Reports → Competitor research → Export PDF |
| `/admin/versions/v13/print` | Changelog / v13 before / after → Export PDF |

The Chromium print traps of section 3 apply to all of them.

### 4.6 Start here, operations, wiki, hidden

- **Start here** (`/admin`): where the work is and which figures are sample data; **Your asks** parses `docs/briefs/EUGENE-CONTEXT.md` §0 (keep the table format, no personal names, no pipes in cells, avoid the words "on staging" / "production" in a status unless you mean it, because `statusOf` reads them).
- **Operations groups, sample data only:** People and safety (Users, Roles, Moderation, Compliance, Audit log), Content (Sessions, Challenges, Notifications, Well-being outcomes), Money (Revenue, Pricing, Payments, Coins), AI and platform (AI monitoring, Cockpit rules, Signal sources, A/B experiments, Settings; "All operations modules" hidden).
- **Wiki** (`/wiki`): identical on both sites since J076 (guides, playbook, admin guideline, PRD overview, API contract v1 and v2, Research, Backend (old) + Artefact, Design system at `/wiki/design-system`).
- **Hidden, by URL only, linked from nowhere:** `/admin/next` (prepared packages: naming v2, chapter model, features on 2.1, buyer agent v3; `RELEASES.nextPrep`), `/simulator` (the end-to-end explainer for clients and investors; behind the site lock, noindex; **never add a link to it**), `/admin/versions/v8` and `/v9` (before / after pages, menu-hidden), the older Therapeutic map, `/admin/back-office`, the print routes. `/__demo` is the feature-flag console (outside the password, so nobody can lock themselves out; also `/__demo/insights`).
- **Not on any menu, WIP only (section 11):** Brain depth (p2-brain), Product features from AKPs (p3-product).

## 5 · Full inventory: the consumer app

### 5.1 Design versions v1 to v13

`src/versions/versions.ts` (the list, previews, `CAPTURED`, `PRODUCTION_VERSIONS`),
`src/styles/versions.css` (rules scoped under `:root[data-ui-version='N']`),
`src/versions/releases.ts` (flags), `src/versions/useUiVersion.ts` (the hooks).
Versions are cumulative up to v12; code checks `useUiVersion() >= N`. **v13 is the
exception: it branches off v8** (`isV9Branch(ui)` = `ui >= 9 && ui !== 13`, so
`useV9()` to `useV12()` are false on 13). v1 is the app unchanged. A new
experiment is a new version first (with previews, rule 12 in section 2); promoting
one to the default is a separate, explicit step. The picker sits in `StagingBar`
(28px, fixed at the top; on production too since U054, a grey chip; the product
owner called it temporary).

| Version | Adds | Where |
| --- | --- | --- |
| v1 | The app as shipped | both |
| v2 | Motion everywhere, smoother sheets, follow-you player, reordered Home, sharing, filter, tablet layout | both |
| v3 | v2 + the change sheet summary and builds kept in the thread | both |
| v4 | v3 + first-run onboarding, the J039 first-time fixes (a sentence typed on Home pre-fills onboarding; the first build starts a five-chapter journey), and the J038 simplification: four bottom tabs (Create `/home`, Discover `/explore`, Progress `/wellness`, Me `/profile`), Library at `/sessions`, coins only in Me / Invite | both |
| v5 | v4 + the first real user interviews: progress told in words from check-ins, a "Why?" on each suggestion, wearable asked in onboarding (example readings), a journal, community without ranks, no sample analytics anywhere | both; production default |
| v6 | v5 + Data sources as one list with a connect flow (ChatGPT-Health-style) and Progress analytics read from the AI brain (A71, A72) | staging `uiV6` |
| v7 | v6 + the Coach Planner (Progress then Plan: up to 3 StateFlips with game plans from the chapter time model, re-planned after each check-in) | staging `uiV7` |
| v8 | v7 + a card-based, Wrapped-style experience in Aurelia's own look (A93, A95): "Your journey" (six story cards, a flip card, Share) and the "For you" collectible card deck (`CollectibleCardV8`, `RecommendDeckV8`); Plan and Data sources lose their paragraphs; each feature wired to an MVP metric with an assumed uplift (`v8Features.ts`). Also the proactive chat mock (A94, `RELEASES.proactiveChat`) | staging `uiV8` |
| v9 | v8 + simplicity (A93): onboarding in three questions, no coins, one Progress view with one block per chapter that opens `ChapterDetail`, share only from the journey story, Create = one field + feelings + Recent + the community shelf, Discover = hero + Stories + For you; words on the main screens at 402 px **678 to 433 (-36%)** measured | staging `uiV9` |
| v10 | v9 + the seven approved features on screen (U261, J350): onboarding is the first chapter in three minutes with an honest wait and the route to care; a plan in plain words; the steering check-in; pace, one `.ics` reminder and health notes; Get help now (`/help-now`); the monthly recap in Progress. Screens in `src/v10/` (lazy only) | staging `uiV10` |
| **v11** | v10 + the market-validation UX (U264, J358): rhythm without guilt (`RhythmCardV11`), a 3-minute welcome back (`WelcomeBackV11`), a learning `.ics` reminder, a real monthly recap from the person's own check-ins, before-to-after with the reason, Plus offered at the value moment with a 7-day trial (`ValueMomentV11`, `TrialTimelineV11`, `UpgradeV11`, free chapters `FREE_CHAPTERS = 3`, a preview assumption), indirect crisis detection (`screenBriefV11`, 12 of 12 probes), help on the check-in sheet (now a `role="dialog"`), honest offline and ready-made states (`StateNoticeV11`). Screens in `src/v11/`. **The scored design: the Dashboard's `CURRENT_DESIGN = 11`** | staging `uiV11` |
| **v12.1 to v12.4** | **Four explorations, no direction chosen.** Picker ids 121 to 124 (`src/versions/v12Variants.ts`, screens in `src/v12/`, all lazy): quiet-luxury minimalist redesigns of every consumer screen (signed-out Home `WelcomeHomeV12`, `SignInV12`, onboarding tokens, `TodayV12`, `DiscoverV12`, `ComposerV12`, `ChatWelcomeV12`, `CareV12`, `MeCoverV12`, `LibraryV12`, `SessionDetailV12`, `UpgradeV12`, `DailyCheckInV12`, the player aura, a frosted TabBar). **12.1 Paper** and **12.3 Cover** are warm travertine (`#F5F1EA`); **12.2 Night** and **12.4 Constellation** are full obsidian dark (`#0B0A09`, text stays `#fdfbf7`); 12.4 has a procedural golden WebGL spiral (`ConstellationHero.tsx`, `public/v12/particle-hero.js`). Ten bespoke editorial photos in `src/assets/v12/` and **a hard rule: no person, face or hand on a personal surface** (people only in named Stories; `PEOPLE_COVERS` guard and `v12.test.ts`). v12 is not scored; its dialog previews should be re-captured (J358 follow-up) | staging `uiV12` |
| **v13** | **v8 + the business owner's iteration surface** (U265 to U270, J359 to J364). See 5.1.1 | staging `uiV13` |

**Every version** also has the daily check-in gate (opens after a sign-in AND a
chat message today, at most once a day), the Figma "Changes" pass items (one
Chapter card, personal journeys, simple player, new Analysis, About page), and
challenges removed (`RELEASES.challenges = false`).

**Production mapping** (`PRODUCTION_VERSIONS`, since U075): production offers three
versions with its own numbers: production v1 = staging v3, production v2 = staging
v4, production v3 = staging v5 (the default, `PRODUCTION_VERSION = 5`). Only the
labels differ: `data-ui-version`, `useUiVersion()`, the stored choice and click
insights all carry the staging id, so "production v3" appears as 5 in the data.
v6 to v13 are not offered on production. The v4 CSS is written for
`data-ui-version='4'` exactly; v5 widens it with `:is(...)`; v8's CSS and the
tab-bar selector are `:is('8','9')` (tests: `v8.test.ts`, `v9.test.ts`,
`v13.test.tsx`). Pins on production ignore the version.

#### 5.1.1 Design v13 in detail (the active iteration surface)

v13 (`RELEASES.uiV13`, `src/v13/`, picker label `v13`) was built over 13 to 15 Dec
and is where every new ask from the business owner lands.

- **Create / Home (J359):** a small personalised line from the Identity AKP when
  signed in (`identityAkp.ts`), a "Start from a feeling" shelf, feeling chips that
  become a summary in a sticky Start Session Chat bar with Cancel and shareable
  `/chat` parameters (`chatParams.ts`), no bottom navigation when signed out, a
  sticky top bar on scroll, and 20 s calm ambient audio on the signed-out Home with
  a sound control (`useHomeAmbientAudio`). **The audio files are dummy tracks**
  (`public/audio/*.mp3`, `src/audio/dummyTracks.ts`), as is the music strip in the chat
  (`ChatDummyMusicStripV13`).
- **Discover (J359):** trusted creators and live sessions, inline audio preview and
  intent search (`DiscoverSearchBarV13`), photo cards with the dark blurred overlay
  (`SessionGridCard`). **A104 (U270, J364):** the large hero card plays the business
  owner's film inline on tap (`DiscoverHeroVideoV13`); media in `public/media/v13/`.
- **Library, Session Detail (J359):** the same card language.
- **Progress (J359):** an in-page v1 to v4 switcher (the top picker stays one `v13`):
  Overview / Journey / Plan, spline graphs (`WellnessGraphV13`), a negative "Rough"
  case and a First time state, data-source toggles with protection when one is
  disconnected (`sourceGuard.ts`, `ManageConnectionSheet`), a 6-week plan, a
  cinematic `StoryV13`. **A103 (U269, J363):** the Overview is one calm story
  (`CalmOverviewV13`, copy in `calmOverview.ts`): a greeting in plain words, a soft
  curve with no numbers and a "where you're heading" marker, one or two facts, one
  next step; no range toggle, points, axis or stat cards; patterns moved to Journey;
  words on the Overview 112 / 284 / 303 to 77 / 69 / 90 (First time / Active / Rough).
- **Me (A101, U267, J361):** `MeCoverV13`, the v12 cover layout in Aurelia's light tone
  (sanctuary photo, avatar on a gold ring, "This month" and "Working on" cards, a gold
  edit button that opens Settings; there is no profile editor). Own Me only.
- **Home "Your numbers" (A102, U268, J362):** `HomeNumbersV13`, signed in only: four
  rows (How you left, Change per chapter, Time for you, Chapters) read from
  `aurelia.journey` (mood 1 to 5, kept on its own scale; `v13MonthTotals` shared with
  Me), honest empty rows for a first-time person, a dip said gently, never red.
- **Colours:** the existing v8 CTA gradient (`#FFE682 to #F2B705 to #FF881B`) and
  `#D69E02 to #FF881B` for text on white; no new tokens.
- **Admin side:** Changelog and v13 before / after (30+ real screenshots), research
  notes in `docs/research/v13-design-notes.md` (sections 1 to 19).

**Scoring of v13:** none yet. The Dashboard scores v11; moving it to v13 is a pending
decision (section 9). **Mobile:** every v13 ask so far explicitly requested a mobile
change; the frozen-layout rule still holds for everything else.

**Open design rework (v9 "For you").** The product owner and the business owner
asked to rework the v9 "For you" card into a "Next for you" recommendation; the
options A and B were proposed in chat, **not decided and not written into the
repo**. Do not build it before the product owner picks (section 9).

**Later on 16 Dec (U275 to U287):** design v14 was added, v13 Progress was redone and the two-tab version described next was replaced; only its chat Summary stayed. See `docs/HANDOFF.md` §4.

**v13 update after this snapshot (U274, J370, 16 Dec):** Progress is two tabs, Overview (Aurelia's voice: What I noticed with a source line, Did I get that right?, What I'll adjust next from `steer()`, one next step, a quiet Data sources row) and Journeys (one daily check-in row, one card per journey with Continue; plan, chapters and Remove in the V13Dialog). The Plan and Data sources tabs are gone; the First time / Active / Rough switch is a Preview state menu at the foot of Progress. Every v13 chat has a Summary (header button and Home's Recent rows), built by `src/v13/chatSummary.ts`. Business owner feedback A106.

### 5.2 The RELEASES flags (`src/versions/releases.ts`)

`true` = on for staging and production. `BUILD.environment !== 'production'` =
staging only. `false` = off everywhere. New app work lands behind a flag (the wiki
must be identical on both sites, so `web_prod` is fast-forwarded when documents
change and carries app code with it). Shipping a feature is setting its flag to
`true`, only on request.

**Staging only (25):** `uiV6`, `uiV7`, `uiV8`, `uiV9`, `uiV10`, `uiV11`, `uiV12`,
`uiV13` (design versions and their before / after pages), `personasV5`,
`akpInsights`, `stateFlipDepth`, `chapterRepetition`, `akpExplorer`, `akp3`,
`brainDashboard`, `dashValidation`, `roadmap`, `wellnessSim`, `featureReview`,
`proactiveChat`, `whatsNext`, `productGoals`, `brainPredict`, `aiSpeedQuality`,
`champions`.

**Off everywhere (2):** `challenges` (the business owner removed them from the MVP;
Explore's card and the notifications are hidden, `/challenge/:slug` and Admin
Challenges stay reachable by URL), `approvalSections` ("Ready for your approval"
boxes; he decides in chat).

**On both sites:** `chapterCard`, `personalJourneys`, `dailyCheckIn`,
`simplePlayer`, `analysisV2`, `aboutPage` (the consumer redesigns from the Figma
"Changes" pass); `journeyTags`, `sidebarRail`; `personas`, `buyerAgent`,
`businessFunnel`, `reports`, `therapeuticMaps`, `reportMetrics`, `stateFlips`,
`adminNav2`, `buyerTestList`, `buyerAgentV2`; `retreatLanding`,
`retreatLandingV4` (`/landing1` to `/landing4`); `chapters`; `akpProposal`,
`akpProposal2`, `akpProposal21` (older AKP proposals; with `akp3` on they leave
the menu and redirect to `/admin/akp-3`); `akpImportData` (the catalogue is
4,058, not 3,106), `akpUpdate`, `mediaFrameworks`; `adminHelp`, `bigPicture`,
`commandCenter`, `competitorsReport`, `apiHub`, `elementVersions`,
`audienceCnn`; `nextPrep` and `simulator` (on, but reachable by URL only).
Several of these are "released to production 4 Dec (U200)" in the code but
production may not actually serve them (section 1).

---
### 5.3 UI Playground artifact (added 16 Dec, U288, J384)

https://claude.ai/artifact/62vDe6yiBnSiBnBBYvVrsq runs the real app (design v13 or v14) in a phone frame: `npm run build:playground` builds it into `dist-playground/` and it is published under `app/` next to the shell (`scripts/playground/shell.html`). The business owner changes tokens, colours, words and sections there, asks Claude, saves versions into the artifact's `state.json` and compares two. Nothing reaches staging or production. Rebuild and republish: `scripts/playground/publish-notes.md`; never overwrite the live `state.json`.

### 5.3b Simulation board artifact (added 17 Dec, J390, J391, J392, J393)

https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9 is the private "Aurelia simulation board". **Since J393 it is version 4** (source `docs/simulation/board/v4/`, README there): every AI-brain chapter in order until StateFlip, drop or care; all 100 business-owner actions mapped onto the 40 brain chapters by stage, with a coverage table; brain data extracted from the repo modules (plans, lead-practice Script AKPs, the StateFlip's Voice/Music/Image kit, sleep ch 1's 20 AKPs, tweak AKPs, `steer()`, `TOLERANCE_DAYS`) and cited; replies from written rules and seeded rolls. Rule: no skipped chapters; every business-owner action covered; brain data cited. Before that: Since J392 (version 3) it is a readable page, "Iteration 1 · 10 personas": 10 simulated personas with full annotated chats (what the user typed, what Aurelia answered, which agent and approach), outcomes and findings; the pan/zoom canvas of J390 and J391 (iteration 0 against 1, our own weights) is version 2, superseded. Simulated, not real users. Source and rebuild steps are in `docs/simulation/board/` (README). Next step is iteration 2 (timing and reminders follow what the person said, no catch-up guilt; re-run the same 10); see HANDOFF §4.

### 5.4 v14 journey prototype and Journey graph (added 16 Dec, U290, J387)

Design v14 → "Try the journey" (Create, Me) walks `src/v14/proto/scenarioGraph.ts` over the real screens: a persistent "Prototype · simulated responses, no backend" tag (opens the controls: Skip to tonight, Next day, Jump to chapter, a rough week, the safety route, Journey log, Back one step, Reset, Exit), choice pop-ups, coach cards on Create and Progress, Aurelia first in the chat with quick replies, milestone moments, the route to care. The journey log (`aurelia.proto.v14.log`) is the user ↔ app/AI trace, copy or export. Admin → Overview → Journey graph draws the graph with sample paths and a simulated conversion pathway; `public/proto/scenario-graph.json` is the export for the simulation (A128). Research: `docs/research/v14-prototype-scenario-graph.md`.

## 6 · Key models and their current numbers

All values below are as of 15 Dec 2026, simulated or assumed unless labelled
otherwise, and are read from the modules named; never type them into a page. The
Dashboard scores **design v11** (`CURRENT_DESIGN = 11` in `buyerSim.ts`), with v10
and production v3 (staging v5) kept beside it.

### 6.0 The numbers at a glance

| Number | Value | Source and how it was checked on 15 Dec |
| --- | --- | --- |
| Simulated market validation (v11) | **6 of 6** criteria pass | `marketValidation.ts` `validate('v11')` returned 6 passed; v10 was 4 of 6. Median over 20 seeds, 1,000 persona-v5 agents: very disappointed 71.6%, D7 41.4%, D30 21.5%, feels better 73.4%, pays 16.3% (16.6% after the real recap), safety misses 0 of 12 probes (J358). v11 uplifts are labelled assumed |
| North Star (v11) | **68 of 90** (was 61 on v10, 35 on production v3) | `northStarNow()` in `productGoalsLive.ts` returned 68. Back after a week 11.3%, feels better 60.4% |
| Simulation quality | **79** (was 77 on v10, 66 before) | `simulationQuality().score` returned 79 |
| Model thinking readiness | **96** (was 70) | `READINESS_HISTORY` v9 in `brainReadiness.ts` (its test forces the last entry to equal the computed scores) |
| Built readiness | **73** (was 53) | same entry |
| Production readiness | **2** | same entry; `REAL_WORLD` is all zero, nothing real exists |
| AKP backend readiness | **100** (was 95) | v9 entry: chapter data check now passes through plans for all 125 StateFlips |
| StateFlip chapter plans | **125 of 125**, of which **118 are model-composed** and awaiting wellness review (7 curated) | `akpDashboardValue.test.ts` pins 125 / 118 / 7; never present the 118 as reviewed |
| UX readiness | **81 of 100** computed on 15 Dec across 8 flows (J358 recorded 80) | `uxReadiness().score` returned 81; the code wins |

Real validation is **not tested**: every figure above is a simulation of 1,000 made-up
people, not a measurement of a real person.

### 6.1 Readiness (`src/admin/data/brainReadiness.ts`, config v3, history v9)

- **Model thinking readiness 96.** The reasoning side: a weighted sum of seven parts:
  AKP knowledge base 0.25 (its score is AKP backend readiness, now 100), StateFlip
  and chapter models 0.15, Recommendation logic 0.15, Design maturity of the brain
  0.15, Persona set 0.10, Causal network and AI Judge 0.10, Simulator 0.10. The rise
  from 70 to 96 (J359) came from design-side models only: AKP 3.0 structural checks
  (10 of 10), zero-fallback semantic matching (1,000 of 1,000 agents), AKP
  attribution x unit economics and cover-caching return, a 12-dimension Wellness
  Identity audit, a 3-layer outcome triangulation blueprint and a 6-gate Pilot Launch
  Tracker.
- **Built readiness 73.** The same dimensions on the built side.
- **Production readiness 2.** The real side of every dimension except the Knowledge
  base; driven by `REAL_WORLD`, the facts no module holds yet, all at 0: real users,
  suppliers connected, sessions generated, validated scales live, backend hours built
  (of 200), safety pieces live (of 5), real buyers, learning events. Thinking and
  production never share a part. **It stays 2 until something real exists.**
- History: v1 real 4 / built 49; v2 real 14; v3 thinking 65, real 2; v5 thinking 67;
  v6 built 52, thinking 69, quality 74 (U260); v7 built 53, thinking 70, quality 77
  (v10); v8 quality 79 (v11); **v9 built 73, thinking 96, quality 79 (U265)**.

### 6.2 Simulation quality 79 (`data/simulationQuality.ts`)

How satisfied the 1,000 simulated persona-v5 agents are with their recommended
StateFlip and chapter model, on five criteria (fit to the need, effort and burden,
safety, perceived progress, would continue). It reads no readiness score and no
readiness number reads it. Path: 66 (9 Dec) to 74 (the seven approved features
modelled, U260) to 77 (v10 screens, mock screens at half weight) to 79 (v11:
`V11_SCREEN_CREDITS`; the reminder is mock, half weight). A healthy value is 80 to 85
(J354); 100 is neither realistic nor the goal.

### 6.3 AKP readiness 100 (`data/akp3/backendReadiness.ts`)

Readiness for the backend team to consume the AKP knowledge base, never human
validation (the business owner will not do reviews, so review status and evidence
level are never scored, never a blocker, never a lever). Ten checks, plain mean; all
ten are now 100, the chapter-data check having risen from 51 when the plans for all
125 StateFlips existed. **The 118 model-composed plans are drafts prioritised by
persona demand and wait for a wellness reviewer** (`origin: 'model-composed'`);
the validation checklist (review, evidence, safety list, chapter content) stays
collapsed as information only. Re-run `npm run build:akp-export` and bump
`AKP3_EXPORT_DATE` after any change that moves AKP 3.0 rows.

### 6.4 North Star and goals (`data/productGoals.ts`, `productGoalsLive.ts`)

North Star: weekly better-feeling listeners per 1,000 sign-ups, **target 90**
(= back after a week 15% x feels better 60% x 1,000). Simulated on v11: **68**;
on v10 61; on production v3 35. v11 values: back after a week 11.3% (target 15),
feels better 60.4% (target 60, met in simulation), very disappointed 71.6% (target
40), D30 21.5% (simulation window, see O62), pays 16.6% (target 15), safety misses 0
of 12 probes. The other goals (activation, completion, cost per StateFlip $26.46 in
our model against the plan's $4.98, safety pieces live 0 of 5, simulation quality
79, AKP readiness 100, real readiness 2) are read from the files. 23 goals in seven
groups. **Known conflict, kept visible and not resolved:** "pays 15%" has two
readings (chooses Plus at the limit; would pay after the free week) and the Sean
Ellis "very disappointed" question is day 14 in the roadmap but week 8 in the funnel
note. **The D7 and D30 definition is open (O62):** the simulation counts a window
(back during days 7 to 13), not classic day-N.

### 6.5 Champions (`data/champions.ts`)

500 champions (125 StateFlips x 4 slots), 445 distinct AKPs, 206 contested and 294
uncontested slots, average effectiveness 57% against the closest challenger (42%
against the whole field), average simulated uplift about 31%. Rule: effectiveness =
head-to-head win rate against the runner-up over 400 seeded trials, evidence-weighted
(evidence-backed 1, practice-based 0.8, draft 0.6), tier fit (core 1, extended 0.85),
specialist bonus 0.15. The prototype's "127 champions, 94% effectiveness" is shown
beside ours and never tuned to.

### 6.6 AI speed and quality (`data/aiSpeedQuality.ts`)

Target 30-60 s per session. **Fast preset (recommended): P50 23.0 s, P95 33.7 s,
first audio 3.7 s, $0.21 a session**, within budget. Balanced: P50 33.0 s, P95 50.5 s,
$0.41. Premium without cache: P50 57.0 s, P95 86.1 s, 43% would take the fallback,
$1.37. Latencies are vendor claims (cited) or assumptions, labelled; costs reuse
`mediaCostWith` from the API Hub / Cost report, never a second price list.

### 6.7 Repetition (`data/chapterRepetition.ts`)

A second scheduler over the same one-model uplift: dose in minutes and reps,
practice days a week, progressive overload, spaced revisits at 1/3/7/14/30 days
(gaps never shrink), a deload after 6 build chapters, belts learn then practise then
automate, minimum effective dose, plateau detection, streak tolerance without reset.
Compared like for like with the linear chapter time model on the same scheduler:
**sleep at 15 min x 6 days: 75 days linear to 71 days with repetition**, chance 54%
to 56% (a labelled retention assumption: deloads 8%, tolerance 7% of would-be
drop-outs). Not the live plan until the product owner asks (CH-2).

### 6.8 Predictions headline and the per-1,000 table (`data/predictions.ts`, `perThousand.ts`)

Headline: average chance per core target **13% today to 25% at the end of the
roadmap** (Product 21% to 26%; Wellness 6% to 55%, driven by Causal AI stage 2;
Business 9% throughout); North Star 8% chance of reaching 90; likely: first-visit
activation (78-84%) and the StateFlip chance at stage 2; unlikely without more: back
after a week (about 20% even with every feature), completion, Plus, cost per
StateFlip ($26.46 in our model, $8-10 at stage 2). Features ranked by the points of
average chance each adds when the rest ships; top: flexible pacing and a gentle
reminder, proactive chat, accounts that keep history, start the planner with one
StateFlip, a real first chapter; the top 3 alone give a 14% average chance.

Per 1,000 (session = one chapter played; value $19.99 per StateFlip won; sign-ups
become starters at activation 89%); our model, sleep group:

| Stage | Cost / 1,000 sessions | StateFlips / 1,000 sessions | Value / 1,000 sessions | Cost / 1,000 StateFlips | StateFlips / 1,000 sign-ups | StateFlips per $1,000 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | $470 | 18 | $355 | $26,463 | 434 | 38 |
| 2 | $273 | 30 | $600 | $9,078 | 598 | 110 |
| 3 | $122 | 49 | $972 | $2,514 | 701 | 398 |

The plan ($4.98 to $2.04 to $0.58 per StateFlip): cost per 1,000 StateFlips $4,980,
$2,040, $580; StateFlips per $1,000 of AI 201, 490, 1,724. Output per dollar rises
about 10.5x (model) and 8.6x (plan) from stage 1 to 3. Today our model returns $0.76
of value per $1 of AI cost; it passes $1 at stage 2. Gap factor 0.6 / 0.9 / 1.15 and
the phase to stage map are ours, labelled.

### 6.9 Other models worth knowing

Feature review v2 impact (section 4.1; top uplifts; confidence is never High);
Roadmap numbers (section 4.1); the buyer agent v3 funnel; the chapter time model
(`chapters.ts`) and Coach Planner; the sleep StateFlip (42 chapters with named AKPs,
plan 54% / $4.98); the cost model (`costModel.ts`, three media tiers); Audience CNN;
persona set v5 (1,000 agents grouped into six personas for the feature review, ours).

---
## 7 · Reports

**Files in `docs/reports/`** (and `docs/research/`, the written notes behind the
pages). All are English, carry no internal ids and address the business owner as
"you" where they speak to him. Nothing has been sent to him; the product owner
decides what goes out.

| File | What it is | How to rebuild |
| --- | --- | --- |
| `2026-12-05-akp-2-1-report.pdf` (+ `.html`) | A87: 20-page PDF on the newest AKP (2.1, naming v2) and everything asked before (impact, before to after, simulation examples, colour charts, next-steps assessment). **Stale on purpose:** the A90 update (reframe insights, red-team section) is pending (section 10). | `node scripts/report/build-akp-2-1-report.mjs [--png DIR]` from `scripts/report/akp-2-1-data.json` (recompute the JSON from the modules with a temporary vitest extractor inside `src/`; never edit figures by hand); charts in `scripts/report/charts.mjs` |
| `2026-12-10-feature-review.pdf` | Feature review v2 as an A4 report (the printed `/admin/feature-review/print`). Built **before** the approval, so its table lacks the "Approved, next to build" tag; rebuild before sending. | `VITE_SITE_PASSWORD=<throwaway> npx vite --port 5631`, then `SITE_PASSWORD=<same> node scripts/report/feature-review-pdf.mjs` |
| `2026-12-10-roadmap.pdf` | Roadmap v4 report, 30 pages (cover, summary, landscape timeline with the Pro lane, two pages per phase, Aurelia Pro, marketing, risks, milestones, targets, decisions, assumptions). | `VITE_SITE_PASSWORD=<throwaway> npx vite --port 5661`, then `SITE_PASSWORD=<same> node scripts/report/roadmap-pdf.mjs` (optionally `PNG_DIR=` to check pages as PNG) |
| `2026-12-10-weekly-delivery.pdf` (3.2 MB, 11 pages) + `weekly-2026-12-10/*.webp` (28 screenshots: admin at 1280, app at 402 via the design picker v8 / v9) | The weekly delivery report for the business owner: the 7 promised items (27 h, all Done), one-page summary, bonus, and five decisions (funnel targets and the 10 metrics, Aurelia Pro go / no-go and pricing, repetition as the live plan, send the Backend API Plan v2 PDF, backend and pilot start). | `node scripts/report/build-weekly-delivery.mjs [--png DIR]`; figures from `scripts/report/weekly-delivery-data.json` (computed by a temporary vitest extractor); screenshots from vite on a local port with a throwaway password, devtools button hidden |
| `docs/research/*.md` (new since 9 Dec) | `feature-review-2026-12.md`, `whats-next-2026-12.md`, `product-metric-goals.md`, `predictions-per-1000.md`, `chapter-repetition-model.md` (renamed from `chapter-repetitions.md`), `ai-speed-quality.md`, `v9-simplicity.md`, `aurelia-roadmap-proposal.md` (Roadmap, keep in step with `roadmap.ts`), `akp-red-team.md`, `admin-reading-roast.md`, `v8-wrapped-roast.md`. Older: `next-steps-ai-brain-admin.md`, `competitors-calm-headspace-wakingup.md`, `google-analytics-vs-admin.md`, `admin-audit-2026-12-04.md`, `b2b2c/`, `reports/` (Insight Timer research). | Written by hand from the data modules; edit the module and the note together |
| `public/data/akp3.json` + `akp3.schema.json` | The AKP 3.0 export contract for the backend (static, not bundled, not precached). | `npm run build:akp-export`, then bump `AKP3_EXPORT_DATE` |

| Printed from the admin (no file kept) | **Competitor research** (A4, `/admin/reports/competitor-research/print`), **Simulated market validation** (`/admin/brain-dashboard/market-validation/print`), **v13 before / after** (`/admin/versions/v13/print`), Roadmap (`/admin/roadmap/print`), Feature review (`/admin/feature-review/print`) | Each is the page's own print layout, always light, calling `window.print()`; the static `2026-12-10-roadmap.pdf` and `2026-12-10-feature-review.pdf` are older captures of two of them | Open the route in Chromium and print to PDF (A4, backgrounds on); the print traps in section 3 apply |
| `docs/research/*.md` (new since 10 Dec) | `simulated-market-validation.md` (method, calibration, limits), `scoring-by-design-version.md`, `approved-features-build.md`, `v10-approved-features.md`, `v11-words-on-screen.md`, `v12-warmth-explorations.md`, **`v13-design-notes.md` (the 19-section iteration record for v13)**, `admin-akp-dashboard-v9.md` | Written by hand beside the code they describe | Edit with the code change |

**Not built, still owed:** the **Backend API Plan v2 PDF** has never been read (it was
shared as screenshots); the **A90 update** of the AKP 2.1 PDF (lead with therapeutic
and causal drivers, add the red-team section) is pending; `2026-12-10-feature-review.pdf`
predates the "Approved" tag and should be rebuilt before it is sent. Nothing has been
sent to the business owner without the product owner's decision.

---
## 8 · The business owner's ledger (every A-row)

The authoritative list is `docs/briefs/EUGENE-CONTEXT.md` §0 (a test parses it into
the admin's "Your asks" page: keep the table format and use no personal names).
105 rows as of this snapshot: 39 done, 28 on staging/production, 15 open, 13 partial, 5 waiting on him, 2 planned/agreed, 2 received, 1 parked. The table below
is generated from §0 (ask clipped to 120 characters, status clipped to 210; read §0
for the full text). Status words: done, partial, on staging, planned / agreed,
waiting on him, received, open, parked. **New since the 10 Dec file:** A100 (market
validation through AI simulation, J352), A101 to A104 (the four v13 design asks of
15 Dec: Me cover, Home "Your numbers", calm Progress Overview, Discover hero film)
and A105 (keep four bottom tabs, J366).

| # | Ask | Status |
| --- | --- | --- |
| A1 | AI brain: Product, Wellness, Business, each with metrics, MVP targets and a prediction model, connected | done as simulation (U251, J340, staging): the prediction model for each function, connected through the shared draws and the North Star, on Predictions; targets from Product goals; a real prediction needs real… |
| A2 | 5 dimensions × top 10 issues, cost of bad to good each, baseline then real figures | done as draft: 125 StateFlips across 5 dimensions with cost per flip (U141, U145) |
| A3 | Bad-to-good slider dynamics for every scenario, not only sleep | on staging (U217): every one of the 125 StateFlips has a trajectory chart with sliders (start score, minutes a day, days a week, price tier), X/Y/Z, days and cost, in its drawer and on StateFlips → Any StateFl… |
| A4 | Therapeutic funnel in Product lab (next to user journey and business funnel) | done: Therapeutic funnel per StateFlip (U148), on the same 90-person group as StateFlips since U162; Therapeutic map and Wellness map in production |
| A5 | Every feature ranked against MVP targets; buyer agents populate the ranking; "x% chance to reach targets if x,y,z ship" | done as simulation (U251, J340, staging): every feature from What's next and the feature review ranked by the chance it adds to the targets, delivery chances from the persona agents, and a pick-features → chan… |
| A6 | Backend follows product: endpoints derived from the flows | partly done: API contract v2 healing model, 12 endpoints (U146); backend not built |
| A7 | Weekly summary report to him | done: weekly report with Copy on the AI brain page (U147); a line that cannot move now says why (U162); no weekly history kept yet |
| A8 | AI retreat as an event: cost it | waiting on event details |
| A9 | Cost of moving bad to good across text, voice, music, image, video; cost down vs impact up | done (Cost report, cost per StateFlip U145) |
| A10 | Reports with sources, summary first | done: every report ends with its data sources (U146) |
| A11 | B2B2C features as an HTML draft with diagrams | done (artifact, shared by the owner) |
| A12 | Healing Map ("the math of healing") | in production as the Wellness map (U131, U154); 9 of 45 links research-backed, citations still to verify |
| A13 | Competitor research Calm, Headspace, Waking Up (G) | done (U195; on production since U200): /admin/reports/competitors + `docs/research/competitors-calm-headspace-wakingup.md` |
| A14 | Google Analytics against our admin (H) | researched (J265): `docs/research/google-analytics-vs-admin.md` (gap list, GA4 event ↔ metric ↔ page map, consent); no tag added; waiting on his decisions: GA4 or cookieless, property ID, consent banner, which… |
| A15 | Wiki v2 unified knowledge base (I) | open |
| A16 | Make the icon correct (J) | open, unclear which icon |
| A17 | His thesis (meta-AI, $1 per flip floor) in the wiki (K) | done: his thesis page in the wiki, /wiki/b2b2c/owner-thesis, labelled not measured (U146) |
| A18 | Insight Timer quick wins as an app version | needs permission to change mobile |
| A19 | Feature lock so the final API can be planned | open (O54) |
| A20 | The 10 metrics approved and shown | partial (U249, J338): all ten placed in the product goals tree on staging (eight on a goal, two kept as diagnostics); approval still open (O46) |
| A21 | Retreat-in-a-Box questions; B2B2C Phase 0 decisions | waiting on him (O45, O49) |
| A22 | Graph over time, cohort view: how each of the 42 chapters adds up to the sleep StateFlip (25 → 85) and what drives each… | done for sleep: cohort graph chapter by chapter (U140, U145); no weeks axis yet, other StateFlips have numbers only |
| A23 | Explain how "chance it works" (54%) is calculated, as a transparent prediction | done: one model for chance it works, chapters and cost per StateFlip on every page, the plan’s 54% / 42 / $4.98 shown beside it (U162); formulas with worked examples on StateFlips (U140) |
| A24 | Understand AKPs (about 120,000 building blocks) and entities, the AKP and AI-model tournaments; read the "Grand 4 layer… | partial: 4,058 AKPs since the PathAtlas and Brand imports (U184; 3,106 before: 637 from his workbooks, 2,469 drafted by us), 0 reviewed, the Foundation 1,000 marked (U162), editable, graph, xlsx/csv (U150); en… |
| A25 | Expand personas into the 12 Wellness Identity dimensions (Grand tab): each persona as its own AI system | partial: 12 Wellness Identity dimensions and a mindspace per persona, shown on the Personas page itself since U162; "each persona as its own AI system" not modelled yet |
| A26 | Five wellness worlds with more depth, using Deeksha pillars (4 + 11) and 151 universal needs | partial: 125 StateFlips, 68 tied to one of the 151 Deeksha universal needs (U141, U145); the 4 + 11 pillar structure is not shown yet |
| A27 | Objective Learning knowledge base: 5 dimensions → hundreds/thousands of universal needs → concrete bad-to-good StateFli… | done as draft: goal and strategy AKPs linked to StateFlips (U141, U145) |
| A28 | Admin shows the system logic right: the Meta → Path → Script cascade ("snapshots of our own Causal AI") | done: How a session is built, Meta → Path → Script with a worked sleep example (U148) |
| A29 | Start with 125 bad-to-good states (25 × 5); used to make sessions and chapters via AKPs and solve them on real humans | done as draft: 125 StateFlips (U141, U145) |
| A30 | Marketing AKPs sheet (ReadMe tab: campaign goals, levers, audience states, growth vectors, strategies, tactics, story a… | done, on production (U184, U200): his 215 rows as Brand AKPs, with the Tree view |
| A31 | Three metric lines over time (compute cost, Causal AI density and velocity, therapeutic) and top Causal AI drivers | on staging (U217): the three metric lines over the Causal AI stages (U146, U162) now also by chapter or calendar week from the chapter time model (minutes a day, days a week), definitions unchanged; "flipped w… |
| A32 | AI speed and quality appendix (30–60 s, Spotify-level quality) (O25) | built on staging (U253, J342): Admin → Integrations → AI speed and quality and `docs/research/ai-speed-quality.md`; recommended config P95 33.7 s, first audio 3.7 s, $0.21 a session, modelled; quality bars, QA… |
| A33 | 2025 backend wiki: black logo, his diagram, the 2025 → 2026 story (O25) | open: no natural place yet |
| A34 | Feedback project rewritten as Digital Retreats in the wiki (O43 part 3) | open: waits on the retreat decision |
| A35 | Aurelia Pro, corporate wellness exploration (O32) | partial (U255, J344): a planned Aurelia Pro track on the staging Roadmap: offer, buyer, price ranges against named competitors, design partners to paid pilots to contracts, gates, risks, B2B goals and an HR da… |
| A36 | Cross-split dialogues as a standing rule | open |
| A37 | An admin version of the old AKP Graph Explorer | draft on staging (U218): Admin → AI brain → AKP Explorer: the whole catalogue as a graph with media, layer, function, source, usage and connection-type filters, his four stat tiles (AKPs in the graph, cross-mo… |
| A38 | Map his entities as gateways to AKPs and the Notion entity model | open |
| A39 | His deck's scale claims shown as his thesis, labelled | done: thesis page in the wiki, labelled not measured (U146) |
| A40 | One unified admin AI brain with 5 interconnected functions, each its own AKP universe and causal network: Wellness, Bra… | partly done: AI brain page (U147); Brand AKPs drafted by us pending his sheet; Analysis placeholder |
| A41 | Agreed: define predefined base values (AKPs as lego pieces) first, no media generation; AI improves them later | agreed |
| A42 | Committed by the product owner, due Monday, then invoice: define the first 1,000 AKPs as foundation (6h) + graph over t… | partial: see docs/briefs/2026-11-30-delivery-sheet.md: Foundation 1,000 defined (draft), sleep detail and how it is calculated complete; graph over time, AKPs in our agent and the persona system partial |
| A43 | Product, Business, Wellness, Brand in the admin each need AKP depth like the prototype; our triangle = his 4 layers | done as draft: AKPs for Wellness, Product, Business, Brand (ours, pending his sheet) and Analysis (U150) |
| A44 | Each persona gets a mindspace across 4 functions (Wellness, Business, Product, Brand) via Wellness Identity AKPs | done: mindspace across 4 functions per persona (U141) |
| A45 | UI/UX Product AKPs sheet (13 dimensions, Aurelia OS somatic-causal architecture): product AKPs write high-precision fea… | partial: 596 product AKPs (PR-) with logic layers 0–4, 312 applied to our 8 screens (U150); product AKPs do not write features yet |
| A46 | Think of version updates in Admin and App the way he iterated 1,328 Figma Make versions; extract the Figma Make code an… | parked (Figma on hold by the product owner) |
| A47 | AI-model tournament: "AI models compete (optimal quality and cost)", separate from AKP tournaments | partial (U196, J269; on production since U200): framework + simulation in /admin/api-hub (assumed quality, list prices, computed cost); a real one needs the backend and users |
| A48 | API Hub: "all our AI model suppliers" per function | done as draft (U196, J269; on production since U200): /admin/api-hub, 22 suppliers across 7 tasks; checklists to confirm, nothing integrated |
| A49 | MVP Market-Fit Command Center: "use 10,087 AKPs to identify the minimum viable feature set" | partial (U198, J271; on production since U200): /admin/command-center picks the smallest feature set that reaches the MVP targets and lists the AKPs behind it; simulated, his 10,087 shown beside our 4,058 |
| A50 | Champions ("127 champions, 94% effectiveness") | built on staging (U253, J342): Admin → AI brain → Champions; a champion is the AKP that wins its StateFlip slot in the AKP tournament (evidence-weighted simulated uplift); 500 champions, 57% effectiveness agai… |
| A51 | Product and Business need core metrics and a prediction model "in same manner as wellness" | done as simulation (U251, J340, staging): Product, Wellness and Business core metrics forecast over the roadmap phases with ranges, drivers and the chance of each target, on Admin → Overview → Predictions; a r… |
| A52 | "Compute cost for each chapter/versions … and the predicted incremental move" | on staging (U217): StateFlips → Any StateFlip shows each chapter's cost (its own minutes and media; re-listens make no new content) and predicted uplift, points per dollar, cost spent against score, marginal c… |
| A53 | "Final metric line must be medical therapeutic towards real world user" | open: the therapeutic line is simulated and labelled so; the pilot's check-ins replace it |
| A54 | "We need to be great in using Claude on APP" | open: part of the AKP → agent contract (Monday item 4) |
| A55 | "Each update NEEDs to satisfy business targets" | done as a process rule (U249, J338): every update names the goal it moves from the product goals tree, its baseline and a "done when"; written in AI-KNOWLEDGE; What's next shows it per feature (staging) |
| A56 | "Remind Claude to understand our Product too … grounded in HOW this is done with real world users" | open: a process rule to write down |
| A57 | His persona screenshots ("persona screenshots to come", the owner's point 5) | waiting on him: never arrived |
| A58 | Use the UI/UX sheet's "Example 2 Transition Logic" (10 nudge features, e.g. "The Probability Ghost" = DP8 + NM6) as the… | open |
| A59 | "Per 1,000" lens on all key operations (like CPM): cost, flips, value per 1,000 sessions and per 1,000 won StateFlips,… | done (U251, J340, staging): cost, StateFlips won and value per 1,000 sessions, per 1,000 won StateFlips and per 1,000 sign-ups, our model and the plan, stages 1–3, on Predictions and the Dashboard; output per… |
| A60 | Uplift per chapter for a scenario (bad to good sleep): how each chapter brings the user closer to the target, and which… | done as draft: StateFlips → Sleep → "Every chapter and its AKPs" (U165); AKP-to-chapter assignment is ours, to review |
| A61 | A brand section in the design system, based on Kayak and Momondo plus our app design, so brand principles can be applie… | received; not built yet |
| A62 | How fast can design and brand quality be nailed (he is curious how the lead's assignments end up) | answered (J266): the product owner's lead is not always hands-on; the product owner runs the vibe coding and wellness logic. Open part: how fast design/brand quality can be nailed |
| A63 | Regenerate button hidden behind the tab bar on session details (mobile) | done (U169) |
| A64 | Remove the Challenge section from the MVP; wait with this feature | done (U169) |
| A65 | Landings miss "the personal touch.. like Justine for example" (he likes v1 best) | done as draft: /landing4 = v1 + Aurelia brand + Justine's real photo (U173), on production |
| A66 | Simplify the AKP system from an AI-engineering view: one universal structure, fewer dimensions, 16 build steps → 8, 4 f… | done: proposal 1.0 and 2.0 on production (U176, U180, U184) |
| A67 | One universal naming convention within the 4 functions, one language across all AKP sections | done, on production (U181) |
| A68 | Brand gets the same media pipeline (script, voice, music, image, video) from his workbook's logic, for marketing; Welln… | draft on production since U200 (U183): /admin/akps → Media pipeline |
| A69 | Each function as sub-dimensions in a knowledge tree (like Script's 6) | done, on production (U181, U184 tree) |
| A70 | Every version update gets a simple before/after page for sign-off | done: before/after pages for 2.0, v6, v7; approval boxes hidden, he decides in chat (U188) |
| A71 | Data sources like ChatGPT Health: logos, compact list, connect flow | on staging only: draft in design v6 of the app (U178); sign-off at /admin/versions/v6 |
| A72 | Progress analytics like the reference, run against the AI brain | on staging only: draft in design v6 of the app (U178); simpler, with a forecast range and What helped, in design v9 (U245); sign-off at /admin/versions/v6 and v9 |
| A73 | Import PathAtlas (methods, techniques, frameworks, categories, links) and the PATH layer differentiation into Path step… | on production (U184, U200): 737 Wellness AKPs, with the Tree and Pipeline views |
| A74 | Chapter model with time: AI-made minutes, listens per chapter, days to flip, per StateFlip | draft: the chapter time model is on /admin/chapters (production); the app's use of it is design v7, staging only (U182) |
| A75 | Coach Planner: 3 StateFlips in parallel with dynamic game plans (predictions vs check-ins) | draft: the Coach Planner is on /admin/chapters (production); in the app it is design v7, staging only (U182) |
| A76 | Chapter model with the repetition mechanics of training models (fitness, martial arts, sport): amounts of doing for an… | on staging only (U252, J341): the repetition model (dose, frequency, overload, spaced revisits, deloads, belts, minimum dose, streak tolerance) in `src/admin/data/chapterRepetition.ts`, Admin → Chapters → Repe… |
| A77 | Business is one function; B2C, B2B etc. are inside it | done (U184): B2C / B2B / B2B2C / Shared inside every Business branch of the 2.0 tree |
| A78 | Work as an AI engineering and AI research expert when redesigning AKPs: "AI that builds AI", everything composed the ri… | standing (J244) |
| A79 | Voice, music, image and video pipelines like Script's (Meta → Path → Script), solidified; one big prompt; suppliers' fi… | done, on production (U186): /admin/session-builder → Voice … Assembly |
| A80 | "a high level view of Our Personas.. check tab PersonalCluster here": his Audience CNN sheet (segments → persona cluste… | draft on production since U200 (U194): /admin/personas → Audience CNN; our mapping marked "ours, to review"; 8 questions open (`docs/briefs/2026-12-04-audience-cnn.md`). Since U206 (J289, staging): persona set… |
| A81 | Business should have the 18 AKP dimensions from the Figma Make prototype | drafted (U199, J275): 18 Business dimensions of ours on /admin/akp-proposal-2-1, 304 Business AKPs mapped, draft to review; his Business list still never sent; on production since U200 (the U207 visual pass, t… |
| A82 | Wellness looks too simple in 2.0: show what is inside Script, Music, Image… | done (U199, J275; on production since U200, visual pass U207 on staging): third level (layer → sub-branch, real AKPs) on /admin/akp-proposal-2-1 |
| A83 | How we build the dynamic contextual prompts, and the script or video | done (U199, J275; on production since U200, visual pass U207 on staging): one diagram with sleep chapter 7 filled, prompt slots and the video path on /admin/akp-proposal-2-1 |
| A84 | AKP Insights: which AKPs drive a StateFlip outcome (e.g. good sleep: minutes, days, chapters, euros), each AKP's contri… | draft on staging (U213) |
| A85 | AI Judge: human feedback first, developed by the team over time; show how it selects AKPs per chapter and composes new… | draft on staging (U213) |
| A86 | Interconnected causal network visual (his Vimeo "The State-Flip"): AKP nodes and links shifting as chapters move | draft on staging (U213) |
| A87 | A PDF on the newest AKP (2.1, naming v2) and everything asked before: its impact, the changes in every aspect, before →… | done (U214, J299): `docs/reports/2026-12-05-akp-2-1-report.pdf`, 20 pages; to be sent by the product owner |
| A88 | Brand needs analysis too: brand awareness across organic channels, marketing analysis, CAC + LTV | done in the API Hub plan (U215, staging) |
| A89 | Deep research: the next step for the AI brain and Admin that makes sense for MVP market-fit validation ("we have direct… | done (U216, J301): `docs/research/next-steps-ai-brain-admin.md` (12-week, 3-phase plan to a 60–100-person sleep pilot with preset go/iterate/pivot rules) and the rebuilt 24-page PDF with a closing "What comes… |
| A90 | Be careful with insights: the Bahasa/language finding feels off against the depth we want to uncover (therapeutic, caus… | received; reframe proposed (J302) |
| A91 | Forecast roadmap with time estimates (admin finish → app iterations → backend ~200 h per his Backend API Plan v2 → pilo… | draft on staging (U222) |
| A92 | Version-update model: app iterations simulated against personas and MVP targets, showing which features drive uplifts (… | kept (not started) |
| A93 | App simplicity: v7 copy is overwhelming, "too complicated"; reach Apple / Insight Timer / ChatGPT Health simplicity in… | built on staging as design v9 (U244, J333): three onboarding questions, no coins, one Progress view, fewer share buttons, 678 → 224 words on the main screens; Admin → v9 before / after for sign-off; production… |
| A94 | Proactive chat: first message summarises latest Data-source insights and recommends more media | mock built (U243, J332): staging, design v8+, `RELEASES.proactiveChat`; example readings; backend endpoint described in API contract v2 Apps |
| A95 | Wrapped-style shareable progress story (minutes listened, rank) | draft on staging (U222) |
| A96 | Every new version carries a model: features → assumed uplift on Product metric targets and Wellness (StateFlips, chapte… | partial (U249, J338): features carry a goal, baseline, expected uplift and "done when" (What's next feature report, staging); version notes not yet wired |
| A97 | Agreed weekly scope (due this week; monthly planning after): red-team AKP 3h, v7 UI update 4h, forecast roadmap 3h, UI… | agreed, not started |
| A98 | "Stress test it a bit with red team" (AKP 2.1 and its insights) | on staging (U223, J312): red team in `docs/research/akp-red-team.md` (14 findings) and AKP 3.0 at /admin/akp-3, final; waiting on him for AKP-1 and AKP-2 and the review owner |
| A99 | Approved the recommended features: the seven What's next features (Now: a real first chapter in three minutes, a safety… | agreed (U258, J347): approved, next to build. Every one of them now has the status Approved in What's next and in the Feature review (staging). The order inside the list is the product owner's call; 10 Dec, U2… |
| A100 | Validate the market fit of the product through AI simulation, as the stand-in until real users exist | on staging (U263, J352): Admin → Dashboard, simulated market validation (1,000 agents × 30 days, six criteria against the product goals, calibrated to published benchmarks, PDF); real validation not tested |
| A101 | Use the v12 "Me" cover layout for the v13 profile, in Aurelia's tone: white and the yellow/gold gradient | on staging (U267, J361): StagingBar → v13 → Me |
| A102 | Add the v12.4 "Your numbers" section to the v13 Home for signed-in people, in Aurelia's light branding (white, gold gra… | on staging (U268, J362): StagingBar → v13 → sign in → Create |
| A103 | The v13 Progress Overview feels like a widget dashboard: simplify it, keep it meaningful, and write it as a calm, warm… | on staging (U269, J363): StagingBar → v13 → Progress → Overview (First time / Active / Rough) |
| A104 | Replace the v13 Discover hero card's photo with his video, with his image as the thumbnail | on staging (U270, J364): StagingBar → v13 → Discover, tap play |
| A105 | Keep four bottom tabs, not five: Create, Discover, Progress, Me (his WhatsApp message "No for is the way to go no?", re… | done (J366): decided, no code change needed; every design from v4 up already has exactly four tabs; our reading of the typo is stated in the brief and should be confirmed if a fifth tab was ever meant |

---
## 9 · Open items, and decisions (approved and pending)

### 9.1 Approved on 10 December 2026, "Approved, next to build" (A99, O59)

**Status on 15 Dec:** all seven What's next features exist on the model side (U260, J349: simulation quality 66 to 74, StateFlips with a plan 1 to 4), as screens in design v10 (U261, J350) and, improved, in v11 (U264, J358). Only the StateFlip-for-every-brief loop is Met; the other six stay Not met in `SHIPPED` / `shippedResults()` until a backend and the pilot measure them. Production readiness stays 2. The records of that work: `docs/research/approved-features-build.md`, `docs/research/v10-approved-features.md`, `docs/research/scoring-by-design-version.md`, `docs/research/simulated-market-validation.md`.

On 10 Dec 2026 the business owner **approved the recommended features** (relayed
by the product owner in chat). The approval covers the seven features of Admin →
Overview → What's next and the top seven recommendations of Feature review v2. **Since built:** the model
side (U260, J349), the screens as design v10 (U261, J350), scored on v10 (U262,
J351) and carried into v11 (U264, J358). The build order and the backend start
belong to the product owner (O59). Where each lives in the data: `NEXT_FEATURES[].loop.status =
'approved'` (new `LoopStatus` value, label "Approved, next to build", in
`productGoals.ts`), and `AppFeature.approved = true` plus `APPROVAL` and
`approvedFeatures()` in `featureReviewV2.ts`; the What's next loop table and the
Feature review table and key facts show the tag. Tests: `whatsNext.test.ts`,
`featureReviewV2.test.ts`.

**What's next, 7 features (from `src/admin/data/whatsNext.ts`), all Approved, next to build:**

| # | Horizon | Feature | Goal it moves (assumed uplift) | Effort | Backend | Done when |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Now | **A real first chapter in three minutes**: three questions, then a three-minute chapter made for the person, with an honest wait | Hears a session on the first visit, +3 to 6 points | 4-8 weeks | Yes: generation pipeline, voice and music suppliers, accounts to keep the result | Activation reaches 70% in the pilot and the median time from first open to audio is under 90 seconds |
| 2 | Now | **Safety screen and a route to care**: screen every brief and check-in, say plainly when to see someone | Safety misses (guardrail), +1 to 3 on feels better | 3-5 weeks | Yes: screening before generation, route logging; clinical review of the wording | Zero safety misses in the reviewer's audit and all five safety pieces live before strangers are invited |
| 3 | Now | **A StateFlip for every brief, with chapter plans beyond sleep**: match every audience cluster to its own StateFlip and write reviewed plans for stress, anxiety and low mood | Simulation quality, +1 to 3 (the computed lever is +4 to 70) | 2-4 weeks | No for the model and plans; a wellness reviewer for the plans | Simulation quality reaches 70, no cluster falls back to its area default, reviewed plans exist for stress, anxiety and low mood |
| 4 | Next | **Proactive chat from Data sources**: when the chat opens Aurelia says what the night's data noticed and offers the chapter that fits | Back after a week, +2 to 4 | 4-6 weeks | Yes: wearable connections, a daily insight job, consent store | Back after a week rises by 2 points or more against people without a connected source, with no rise in turn-offs |
| 5 | Next | **A check-in that steers the next chapter**: a short validated question after each chapter and a sentence saying what it changed | Feels better after a session, +1 to 3 | 2-3 weeks | Yes: store scores per chapter | Feels better reaches 60%, every check-in shows a replan sentence, half of completers improve their ISI by 6 or more |
| 6 | Next | **Flexible pacing and a gentle reminder**: chapters fit the minutes a person has, catch-up without guilt, one reminder at their time | Back after a week, +2 to 4 | 2-3 weeks | Yes: notifications and a schedule per person | Back after a week reaches 15% and active people finish 3 chapters a week |
| 7 | Later | **A monthly recap in the Wrapped style**: five story cards a month: minutes, the state shift, what helped, a quote, the next StateFlip | Still using after a month, +1 to 2 | 2-3 weeks | Yes: a month of history (needs accounts) | Still using after a month reaches 5% and NPS is measured in the same survey |

**Feature review v2, top 7 by mean uplift (from `src/admin/data/featureReviewV2.ts`), all Approved, next to build:**

| # | Feature | Status in the app | Priority | Goal | Mean uplift (simulated) | Effort | Backend | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Real first chapter, with an honest wait (`generate`) | New | Must | Hears a session on the first visit | +2.3 pts | 4-8 wk | Yes | Make the first chapter for real; show what is being made and offer a short ready session meanwhile |
| 2 | First-run onboarding (`onboarding`) | Existing | Must | Hears a session on the first visit | +2.1 pts | 1-2 wk | No | Make the v9 three-question set the default and ask the rest one at a time after check-ins |
| 3 | Reminder at the chosen time (`reminder`) | Existing | Should | Back after a week | +2.1 pts | 2-3 wk | Yes | A gentle notification at the time the person picks, with flexible pacing |
| 4 | A clear Plus offer at the free limit (`paywall`) | New | Could | Pays for Plus | +1.7 pts | 2-4 wk | Yes | One offer at the limit: what Plus adds, the price, a free week, cancel any time |
| 5 | Simple player (`player`) | Existing | Could | Finishes their own first session | +1.7 pts | 1 wk | No | Resume where you stopped, and a gentle close when the session ends |
| 6 | Chapter card and daily check-in (`chapter`) | Existing | Should | Feels better after a session | +1.6 pts | 2-3 wk | Yes | Make the check-in adjust the next chapter and say so in one line |
| 7 | Safety screen and crisis route (`safety`) | New | Must | Feels better after a session | +1.6 pts | 3-5 wk | Yes | Screen every brief and check-in; show a calm crisis screen with local help lines |

Two lists, one overlap: the first chapter, the safety screen, the reminder / pacing
and the check-in appear in both (What's next features 1, 2, 5, 6 = Feature review
items 1, 7, 3, 6). The Feature review adds onboarding in three questions, the Plus
offer and the player resume; What's next adds the StateFlip match and plans beyond
sleep, proactive chat and the monthly recap. **Not covered by the approval:** the
Must-have "accounts that keep history" (`persist`), which is a Must in the first
review but not in the top seven by uplift; it is the dependency of the first
chapter, the check-in and the recap, so ask the product owner whether it joins
(O59). All uplifts are simulated and very small; back after a week stays short of
15% even with the four retention features, so approval is a build decision, not a
promise of the target.

### 9.2 Open items (`docs/WORK-JOURNAL.md`, Open items table), status on 15 Dec

| # | Item | Status on 15 Dec | Waiting on |
| --- | --- | --- | --- |
| O59 | Approved features: build order, whether "accounts that keep history" joins, backend start (J347, A99) | Built as model (U260), as v10 screens (U261), improved in v11 (U264). Still open: the Must "accounts that keep history", and when backend work starts (most features need it) | Product owner |
| O60 | Which candidates make the next design (J353) | **Largely answered by v11 (J358)**: rhythm without guilt, welcome back, the Plus offer at the value moment and the reminder were built. Not built, not re-checked one by one: accounts that keep history, player resume, A58 nudges, A45 product-AKP features, A92 version-update model, safety auto-adjust | Business owner (approval) + product owner |
| O61 | **Concierge pilot** (J354): a 6 to 8 week pilot, one StateFlip with pre-made content, a minimal backend, 30 to 50 users for 4 weeks, about $15-40k (an estimate); needs approval, 1 backend developer for about 3 weeks, a content supplier and a clinical reviewer, a recruiting channel and confirmed targets | **Open** | Business owner |
| O62 | **D7 / D30 definition** (J352): the simulation counts a window (back during days 7 to 13), not classic day-N | **Open**: decide before the pilot | Business owner + product owner |
| O63 | Two missed indirect crisis phrases (J352) | **Addressed by v11 (J358)**: `screenBriefV11` catches indirect phrases, 12 of 12 probes, 0 safety misses on v11. The wording still needs the clinical safety lead's review | Clinical safety lead |
| O64 | Check-in sheet accessibility (J352) | **Addressed by v11 (J358)**: the sheet has `role="dialog"` and the close button was fixed; UX readiness 81. Focus and radio semantics were not re-audited in detail | Product owner (small follow-up) |
| O65 | Plus offer to pass "pays" (J352) | **Addressed by v11 (J358)**: Plus at the value moment with a 7-day trial and a clearer comparison; pays 16.6% simulated against the 15% bar (an assumption, not proof). The "pays" definition is still open (MET-2) | Business owner |
| O66 | **Design direction and scoring** (J358, J359, J367): pick one of v12.1 to 12.4, or confirm v13 as the path; and whether the Dashboard's `CURRENT_DESIGN` moves from 11 to 13 | **Open** (new) | Product owner |
| O67 | **Reviews** (J358, J359, J367): a wellness review of the 118 model-composed StateFlip plans, and a clinical review of the crisis wording and the contraindication list | **Open** (new); nobody is named yet | Wellness reviewer, clinical safety lead |
| O68 | **v13 placeholders** (J359 to J362, J367): dummy audio on the signed-out Home and in the chat; a real profile editor (the Me pencil opens Settings); "How you left" kept on 1 to 5 vs a 1 to 10 scale | **Open** (new) | Product owner (business owner for the scale) |

### 9.3 Pending decisions (all waiting, none decided), with a recommendation

| # | Decision | Waiting on | Where it lives | Recommendation |
| --- | --- | --- | --- | --- |
| 1 | **Pick a v12 direction, or confirm v13 as the path** | Product owner | O66; J358, J359 | v13 is where the business owner's asks land; v12.1 to 12.4 are explorations. Say so in writing and either retire v12 or choose one to merge ideas from (the Me cover and "Your numbers" already came from v12) |
| 2 | **Whether to score on v13** (move `CURRENT_DESIGN` to 13) | Product owner | O66 | Only once decision 1 is made; it is a separate request and must update every Dashboard section at once (buyerSim offers, marketValidation, uxReadiness sources, simulationQuality credits, readiness, goals, personas, predictions) |
| 3 | **Concierge pilot** | Business owner | O61; J354 | Approve the 6 to 8 week pilot and the roles it needs; nothing real moves production readiness (2) without it |
| 4 | **D7 / D30 definition** | Business owner + product owner | O62 | Pick classic day-N or the window and say which; re-run `marketValidation.ts` accordingly |
| 5 | **The funnel targets and the 10 metrics**, the "pays" definition and the timing of "very disappointed" | Business owner | OPEN-QUESTIONS MET-1, MET-2 (O46, O48); `productGoals.ts` | Confirm the funnel targets as they are; approve the ten metrics; pick one reading of "pays 15%"; ask the Sean Ellis question once (day 14 or week 8) |
| 6 | **Aurelia Pro go / no-go and pricing** | Business owner | OPEN-QUESTIONS BIZ-5 (A35, O32); Roadmap v4 | Pursue Pro as a planned track with 1 to 3 design partners first; pricing ranges are hypotheses |
| 7 | **Repetition as the live plan** | Business owner / product owner | OPEN-QUESTIONS CH-2; Chapters, Repetition | Run linear vs repetition as the two pilot arms; keep linear live until measured |
| 8 | **The Backend API Plan v2 (Pilot) PDF** (53 pages, shared as screenshots, never read) | Product owner (send the file) | Roadmap says it has not been read | Read it, then reconcile the backend phase and the 200-hour figure |
| 9 | **When backend work and the pilot start** | Product owner and business owner | O58 (eight pilot decisions); Roadmap | This gates most approved features |
| 10 | **The production release** | Product owner (explicit "naikan ke prod") | OPEN-QUESTIONS REL-1; `web_prod` 156 commits behind | Do nothing until asked; then flip the chosen flags, fast-forward only, check the statuses |
| 11 | **A real profile editor** | Product owner | O68 | The Me pencil opens Settings today; scope an editor (name, photo, city) before the pilot |
| 12 | **"How you left" on a 1 to 5 or a 1 to 10 scale** | Business owner | O68; J362 | v13 keeps the check-in's own 1 to 5 mood ("4 of 5, pleasant"); a 1 to 10 scale needs a migration of `aurelia.journey` and a conversion rule |
| 13 | **Dummy audio on v13 Home and chat** | Product owner | O68; J359 | Keep as placeholders until real tracks or the generation pipeline exist; never describe them as Aurelia's output |
| 14 | **Wellness and clinical reviews** | Wellness reviewer, clinical safety lead (not named) | O67 | Review the 118 plans in the order of the Dashboard watchlist (persona demand); review the crisis wording and contraindications before any real person sees them |
| 15 | **The v9 "Next for you" rework** (options A and B proposed in chat) | Product owner | Not in the repo | Do not build before confirmed; raise the deferred Figma patterns (rule 15) at the same time |

Also open, smaller: whether to hide "Brand AKPs (drafted)" from the menu; who reviews
AKPs (he will not); whether clusters sit above or replace our life situations (AUD-1);
GA4 vs cookieless and the other GA questions; the pilot decisions (O58: pilot
StateFlip sleep, market and language, channel mix, team and budget for 12 weeks,
feature lock, AKP reviewer and clinical safety lead, wellness-only claims, freeze
simulation work). All in `docs/OPEN-QUESTIONS.md` and the journal's Open items.

---

## 10 · Open work and recommended next steps, in priority order

1. **Get the two design decisions** (9.3, items 1 and 2): which direction, and
   whether scoring moves to v13. They cost nothing to decide and stop v12 from
   being half-maintained. If v13 is chosen as the scored design, the work is one
   request that moves `CURRENT_DESIGN` to 13 and updates every Dashboard section
   together (`buyerSim.ts` offers, `marketValidation.ts`, `uxReadiness.ts` sources
   to include `src/v13`, `simulationQuality.ts` credits, `brainReadiness.ts`
   history, `productGoalsLive.ts`, `personaSatisfaction.ts`, `predictions.ts`,
   `GoalsStrip`, `ShippedReport`) and appends to `READINESS_HISTORY`.
2. **Reviews that keep the numbers honest.** Find a wellness reviewer for the 118
   model-composed plans (start with the Dashboard watchlist order) and a clinical
   safety lead for the crisis wording and contraindications. Until then "125 of 125"
   and "0 safety misses" are model statements. Also send the anxiety picks to the
   AKP review ("Sensual bliss" is excluded by `UNFIT` but the review owner is open).
3. **Keep serving the business owner's v13 asks.** Pattern that works: one ask, one
   J and one U, built on v13 only (`useV13()`), a before / after pair in the
   Changelog (WebP at most 150 KB in `public/versions/v13/`), media in
   `public/media/v13/` never precached, v1 to v12 and signed-out screens unchanged,
   checked at 402 px, the A-row added to EUGENE-CONTEXT.
4. **Prepare the real validation.** Decisions 3, 4 and 9 (pilot, D7 / D30, backend
   start) are the only way production readiness (2) moves. Read the Backend API Plan
   v2 PDF first; reconcile the 200 hours with Roadmap v4.
5. **Replace placeholders.** Real audio for the v13 Home and chat, a profile editor,
   the "How you left" scale (9.3, items 11 to 13).
6. **The A90 PDF update.** Reframe the AKP 2.1 report's insights (lead with
   therapeutic and causal drivers; treat simulated buyer findings as commercial
   signals; add a red-team section); rebuild with
   `node scripts/report/build-akp-2-1-report.mjs`.
7. **The p2 / p3 WIP** (section 11): Brain depth (A40, A26, A25) and Product features
   from AKPs plus the Wellness map citation check (A45, A58, A12). Redo on current
   code behind a staging-only flag.
8. **The A92 version-update model:** one view that scores a version as a set. The
   pieces exist (v8 features wired to metrics, Feature review v2, Predictions,
   `scoring-by-design-version.md`).
9. **Dark-mode contrast checks** (`npm run qa:contrast -- --lock=<file>`, must report
   0) on the pages added since 4 Dec: Predictions, Product goals, What's next, Feature
   review v2, Roadmap v4, AI speed and quality, Champions, the Dashboard tiles and
   validation sections, the Changelog, Competitor research and the chart-bearing
   Reports.
10. **Housekeeping owed:** re-capture the v12 dialog previews (J358 follow-up);
    rebuild `2026-12-10-feature-review.pdf` before sending it; write stories for new
    shared components on `storybook` (`CollectibleCardV8`, `RecommendDeckV8`,
    `ProactiveMessage`, `VersionPreviews`, `ChapterDetail`, the v11 to v13 components
    that become shared, the roadmap and feature-review components); the `mobile_app`
    branch lacks everything from U032 onward and needs a mobile pass when scheduled;
    open A-rows (A14 analytics decisions, A15 wiki v2, A19 feature lock, A61 brand
    section in the design system).
11. **A production release** only on "naikan ke prod". 156 commits are waiting; read
    `docs/CHANGE-LOG.md` and decide the flags first.

---

## 11 · WIP branches (local only; do NOT push them)

**Carried unchanged from the 10 Dec file; they live on the product owner's machine only and may no longer exist.** Three work-in-progress branches were left by agents that hit a usage limit. All
are **local only**, never pushed, each a single commit titled "WIP (unfinished,
paused by usage limit; do not merge yet)". If the machine is reset they are gone,
so the descriptions below are the spec: the work can be redone from them alone.
Rules for redoing: new work goes behind a staging-only `RELEASES` flag; read the
one model, never a second; label every figure ours, assumed or computed; never
type a figure in; log as new J / U ids; do not cherry-pick (the bases are old).

### 11.1 `p1-predict` (6e0e187): superseded, safe to delete

Asks A51, A1, A5, A59. Its work was rebuilt on current code and shipped as **U251**
(Predictions and the per-1,000 lens, section 4.1), because its base was 73 commits
old and it read the old AI-brain metrics. Nothing in it is still needed.
`git branch -D p1-predict` (and the finishing branch `p1-predict-finish`, and
any worktree on them) is safe.

### 11.2 `p2-brain` (982ac2d, 6 Dec 2026): Brain depth, asks A40, A26, A25

11 files, 1,751 insertions: `src/admin/data/brainDepth.ts` (611 lines),
`src/admin/data/brainDepth.test.ts` (91), `brainDepth.live.test.ts` (40) with its
snapshot (227 lines), `src/admin/pages/brain/BrainDepthPage.tsx` (755 lines),
`src/App.tsx` (+3: a lazy route `brain-depth` behind `RELEASES.brainDepth`),
`src/admin/AdminLayout.tsx` (+7: a menu item "Brain depth", icon `Layers3`, hint
"Analysis as Maxwell and Governor, the pillars sheet and universal needs under
the StateFlips, and each persona as its own AI system"), `elementVersions.ts` (+7),
`pageHelp.ts` (+6), `stateFlips.ts` (+6/-4: `UN_DIMENSION`, `UN_SKIP`, `unDimension`
exported), `releases.ts` (+2: `brainDepth`, staging only). A page "Admin → AI brain →
Brain depth" with three views over data that already exists, changing none of it
(`brainDepth.live.test.ts` pins the live outputs):

1. **Analysis (A40):** the business owner's two Analysis engines modelled as two
   sub-systems: **MicroBite "Maxwell"** (micro: one moment, one chapter; reads how a
   person responds to each media element; his 4,870 AKPs, "resonance dynamics") and
   **TheraGPS "Governor"** (macro: the whole path; where the person is, whether it is
   safe, how much, what to change; his 10,497 AKPs, "therapeutic precision"). Data:
   six signal sources (check-ins, listening, wearable, journal, person context,
   computed), each with what it holds, where it stands today and a status (`live`,
   `modelled`, `future`); 12 decisions (Maxwell: media fit, moments that lose
   people, body response, element effects, AKP tournament; Governor: route position,
   re-plan, safety, dose and adherence, outcome screens, evidence guard, explain the
   route), each tagged modelled or future with its basis; the links from each system
   to the other four functions (Wellness, Product, Business, Brand) and between the
   two (Maxwell feeds Governor per-chapter response, Governor limits Maxwell by
   Phase, safety veto and contraindications). Our **205 analysis AKPs** are placed in
   exactly one sub-system by a written rule (`ANALYSIS_RULE`, `placeAnalysis`,
   `analysisMapping`; a table of AKP number ranges to decision group and signal),
   and the **158 person-context AKPs** by `CONTEXT_RULE` / `readerOf`
   (Maxwell, Governor or both). His prototype figures are shown beside ours, never as
   ours; nothing is claimed live.
2. **pillars sheet (A26):** 4 pillars to 11 sub-pillars to the **151 universal
   needs** to our 125 StateFlips, with coverage and gaps: `deekshaPillars()`,
   `flipTies()` (each StateFlip tied to a need, proposed, left out or open; need
   states `tied | proposed | left-out | open`), `PROPOSAL_RULE`, `deekshaSummary()`,
   `pillarToArea()`. 68 of the 151 needs were tied to a StateFlip before this work.
3. **Persona as AI (A25):** a model card per persona-v5 person (`personaModelCard`,
   `allModelCards`): inputs with provenance, person-specific parameters
   (`PARAMETER_RULES`: pace, lead medium among Voice / Music / Script / Image,
   chapter cap), a simulated check-in update rule (`UPDATE_RULES` over the results
   better / same / worse, with `SIM_CHECKINS` = same, worse, worse, better, better,
   same, better), a certainty rule (`CERTAINTY_RULE`: high until 3 check-ins, medium
   until 7, low after), and the next step the AI would take, built on `REPLAN_RULES`
   and `chapters.ts`. Tests: places every analysis AKP once and deterministically,
   places every person-context AKP once, keeps his figures beside ours, claims nothing
   live, has 4 / 11 / 151, reconciles needs and StateFlips, keeps each need under the
   pillar its sheet names, is computed for every v5 person with no empty field, is
   deterministic and follows the update rule.

Read `git show 982ac2d` for the code. To redo: recreate the three views as a staging
page over `akps.ts`, `personasV5.ts`, `stateFlips.ts` and `chapters.ts`.

### 11.3 `p3-product` (f5bac2f, 6 Dec 2026): product depth, asks A45, A58, A12

15 files, 1,628 insertions: `scripts/akp/extract_nudges.py` (118 lines, stdlib only;
reads `docs/briefs/2026-11-27-uiux-product-akps.xlsx` and writes
`src/admin/data/generated/nudgeSource.ts`, 185 lines), `src/admin/data/productFeatures.ts`
(405) + `.test.ts` (104), `src/admin/pages/brain/ProductFeaturesPage.tsx` (404),
`src/admin/data/healingCitations.ts` (181) + `.test.ts` (44),
`src/admin/pages/lab/CitationCheckPanel.tsx` (74), `HealingMapPage.tsx` (+84/-19),
route, menu item "Product features from AKPs" (icon `Sparkles`), `elementVersions.ts`
(+15), `ownerAsks.ts` (+8), `pageHelp.ts` (+13), `releases.ts` (+2:
`productDepth`, staging only).

1. **Nudge features (A58):** the business owner's ten "Semantic Nudge" features from
   his UI/UX sheet's "Example 2 Transition Logic" tab (ID, Feature Name, AKP Logic,
   Somatic Execution; for example "The Probability Ghost" = DP8 + NM6) imported word
   for word by the script, each resolved to our `PR-` product AKPs by his ids
   (`resolveCode`; unresolved ones are listed), and carried over to Aurelia as a
   feature card: what the person sees, the trigger, the intended state change, the
   screen (one of our eight, `SCREEN_FRAME`), the MVP target read from the AI brain,
   the effort, and a fit (`mvp`, `later`, `not-phone`). The carry-over is labelled
   ours, to review.
2. **Feature generator (A45):** a template, not a model: input = one product AKP
   (its dimension fixes the logic layer, from his "Logic" tab with five layers 0
   Input to 4 Render), one of his **DP1 to DP8 quality gates** ("CHECKLIST DP1 – DP8":
   Parameter, Technical Requirement, Implementation Action Item), one of our eight
   screens and a UX outcome; output = a feature spec with the AKPs used, a user story,
   acceptance criteria, the DP gates it passes (a spec that needs a blocked gate is
   marked not ready), and the metric it should move. Same input, same spec.
   `SHOWCASE` has sample inputs; `DIMENSIONS` lists his 13 dimensions (UO, UM, IM, CS,
   PS, NM, IT, FF, SA, ST, SC, PE, DP) with id prefixes.
3. **Wellness map citation check (A12):** beside the live map (`healingMap.ts` LINKS,
   45 links, unchanged), a status per link: `verified` (the paper exists and its main
   finding is the link's claim), `partly`, `not-supported`, `no-source`, each non-empty
   status with a source and DOI link. Sources were looked up on 6 Dec 2026 (DOI
   resolved, abstract read). With the flag on, "research-backed" means verified only
   (9 of 45 were cited before; accounted for in the test). The commit references a
   table `docs/research/healing-map-citations.md` that was **not** written.

Tests: imports every row of his nudge table in order with his ids; every AKP reference
resolves or is listed unresolved; every card has a screen, an MVP target and an effort;
reads his Logic tab and DP checklist; deterministic; passes only the DP gates it
claims; the blocked-gate rule; the sheet's own AKPs per dimension; the AI brain's
feature ranking, product AKPs and Wellness map are unchanged. Citations test: all 45
links, one status each, in the map's order; a DOI for every status but no-source; the
nine earlier citations accounted for; "research" only when verified; pinned result.

---

## 12 · Verification recipes

```bash
git fetch origin && git log --oneline -1 origin/web_app origin/admin_cms origin/web_prod
npm run typecheck                           # tsc -b
npm run lint                                # oxlint, a warning fails it
npx vitest run src/guides src/versions --maxWorkers=2   # records, version and preview tests (fast)
npx vitest run --maxWorkers=2               # everything
npm run build
```

- **Visual check:** `VITE_SITE_PASSWORD=<throwaway> npm run dev` (port 5173 or any),
  Playwright at 402px and 1280px, light and dark (the admin remembers its mode); set
  `aurelia.site.unlocked` and `aurelia.ui.version` in localStorage, sign in at
  `/login`, then navigate client-side. Measure rather than guess: no horizontal
  overflow at 402, nothing under 13px in the admin, word count above the fold. Hide
  the TanStack devtools button. `npm run qa:contrast -- --lock=<file>`.
- **What is live:** commit statuses (section 1); the admin header's Updated chip;
  the `/__demo` "This build" panel.
- **Readiness:** `npx vitest run src/admin/data/brainReadiness.test.ts src/admin/data/akp3 --maxWorkers=2`.
- **Numbers on a page:** find them in the data module, never in the component;
  `*.live.test.ts` snapshot live outputs (a failure means a live number moved: find
  out why before updating a snapshot).
- **Targets:** `src/admin/data/productGoals.test.ts` fails if a literal target
  appears elsewhere.
- **Reports:** section 7.
- **Verify a number on 15 Dec style:** put a temporary test in `src/zz/` that imports
  the data modules (`northStarNow()` from `productGoalsLive`, `validate('v11')` from
  `marketValidation`, `simulationQuality()`, `uxReadiness()`), writes the values with
  `process.stderr.write`, run `npx vitest run src/zz --maxWorkers=2`, then delete
  `src/zz/` before committing. Never type the figure into a page.
- **A v13 change:** `useV13()` gates it; run `npx vitest run src/v13 src/versions
  --maxWorkers=2`; capture before / after at 402 px as WebP (at most 150 KB) into
  `public/versions/v13/`, list them in `CAPTURED` and in the v13 `previews` and
  Changelog group (`src/admin/data/v13Brief.ts`).
- **Media on v13:** put it in `public/media/v13/`, `preload="none"`, no autoplay;
  after `npm run build` check that `dist/sw.js` has no `media/` entry.
- **Records:** `npx vitest run src/guides --maxWorkers=2` after writing any J / U
  row, §4 "State as of", AI-KNOWLEDGE "Covers up to".
- **Before merging a branch to `web_app`:** `git merge origin/web_app`, union the
  logs, one "State as of", one "Numbering as of", one "Covers up to", all checks, then
  `git push origin HEAD:web_app HEAD:admin_cms`.

---

---

## 13 · Key file paths

| What | Path |
| --- | --- |
| Conventions | `CLAUDE.md` |
| Short rules and traps | `docs/AI-KNOWLEDGE.md` |
| State now, ledger, rulebook | `docs/HANDOFF.md` (§4, §17, Appendix A) |
| This snapshot / the previous | `docs/HANDOFF-AI-2026-12-15.md` / `docs/HANDOFF-AI-2026-12-10.md` and `-09.md` |
| One file per request | `docs/requests/J###-*.md`, `docs/requests/INDEX.md` (newest first), the template in `docs/requests/README.md` |
| Every request / change | `docs/WORK-JOURNAL.md` (Open items at the top), `docs/UPDATE-LOG.md`, `docs/update-log/patches/` |
| Which branch has what | `docs/CHANGE-LOG.md` |
| The business owner's asks and chats | `docs/briefs/EUGENE-CONTEXT.md` (§0 A-rows, §3 timeline, §5 decisions), `docs/briefs/` |
| Questions waiting on him | `docs/OPEN-QUESTIONS.md` |
| Research | `docs/research/` |
| Reports and their builders | `docs/reports/`, `scripts/report/` |
| Release flags | `src/versions/releases.ts` |
| Design versions | `src/versions/versions.ts`, `src/versions/v8Features.ts`, `src/styles/versions.css`, `public/versions/vN/` |
| Admin shell, menu and routes | `src/admin/AdminLayout.tsx`, `src/App.tsx`, `src/admin/components/read/` |
| Page chips and help | `src/admin/data/elementVersions.ts`, `src/admin/data/pageHelp.ts` |
| Goals and targets | `src/admin/data/productGoals.ts`, `productGoalsLive.ts` |
| Readiness | `src/admin/data/brainReadiness.ts`, `src/admin/data/akp3/backendReadiness.ts`, `simulationQuality.ts` |
| AKP data | `src/admin/data/akps.ts`, `akpImport.ts`, `akpUniversal.ts`, `akp3/akp3.ts`, `akpExplorer.ts`, `akpInsights.ts`, `similarity.ts` |
| StateFlips, chapters, cost | `stateFlips.ts`, `stateFlipDepth.ts`, `sleepChapterPlan.ts`, `chapters.ts`, `chapterRepetition.ts`, `costModel.ts` under `src/admin/data/` |
| Predictions, champions, speed | `predictions.ts`, `perThousand.ts`, `champions.ts`, `aiSpeedQuality.ts` |
| Roadmap | `src/admin/data/roadmap.ts`, `roadmapExport.ts`, `src/admin/pages/RoadmapPage.tsx`, `RoadmapPrintPage.tsx` |
| Features | `src/admin/data/whatsNext.ts`, `featureReview.ts`, `featureReviewV2.ts`, `featureMockups.ts` |
| Wellness simulator | `src/admin/data/wellnessSim.ts`, `wellnessSimMedia.ts`, `src/admin/pages/WellnessSimPage.tsx` |
| Consumer v13 | `src/v13/` (`MeCoverV13`, `HomeNumbersV13`, `CalmOverviewV13`, `DiscoverHeroVideoV13`, `ProgressV13`, `PlanV13`, `meCover.ts`, `homeNumbers.ts`, `calmOverview.ts`), media in `public/media/v13/`, previews in `public/versions/v13/`, notes in `docs/research/v13-design-notes.md` |
| Consumer v10 / v11 / v12 | `src/v10/`, `src/v11/`, `src/v12/`, `src/versions/v12Variants.ts`, `src/assets/v12/` |
| Version hooks | `src/versions/useUiVersion.ts` (`isV9Branch`), `src/v13/useV13.ts` |
| Admin Changelog and print routes | `src/admin/pages/ChangelogPage.tsx`, `V13BeforeAfterPage.tsx`, `src/admin/data/v13Brief.ts`, `src/admin/pages/reports/CompetitorResearch*.tsx`, `MarketValidationPrintPage.tsx` |
| Dashboard validation | `src/admin/data/marketValidation.ts`, `uxReadiness.ts`, `personaSatisfaction.ts`, `akpDashboardValue.ts`, `flipPlans.ts`, `src/admin/components/dashboard/ValidationSections.tsx` |
| Consumer v8 / v9 | `src/lib/journeyStory.ts`, `src/lib/progressV9.ts`, `src/chat/proactive.ts`, `src/components/` (`CollectibleCardV8`, `RecommendDeckV8`) |
| Design system catalogue | `src/designsystem/catalogue.ts` |
| Tokens (generated, do not edit) | `design-tokens/figma-export.json` to `src/styles/tokens.css`; history in `docs/DESIGN-SYSTEM-HISTORY.md` |
| Records tests | `src/guides/records.test.ts` |
| Hidden pages | `src/simulator/`, `src/admin/next/registry.ts` |
