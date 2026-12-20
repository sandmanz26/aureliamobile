# Aurelia: AI handoff snapshot, 9 December 2026

> **Superseded by `docs/HANDOFF-AI-2026-12-10.md` (J347, U258).** Read that file first: it adds everything from J326 to J347 (feature review v2, predictions, repetition, AI speed, champions, Roadmap v4 with Aurelia Pro, the weekly report, and the business owner's approval of the recommended features) and corrects the three WIP branches (p1-predict is superseded by U251). This file stays as the 9 Dec history.

A self-contained, structured snapshot for an AI that reads this cold and must
continue the work. It is a snapshot of the day it was written: when it
disagrees with `git log`, the logs or the code, believe those. Longer and more
permanent references: `CLAUDE.md` (engineering conventions), `docs/AI-KNOWLEDGE.md`
(short, current rules and traps), `docs/HANDOFF.md` (§4 state now, §17 ledger),
`docs/WORK-JOURNAL.md` (every request), `docs/UPDATE-LOG.md` (every change, with
rollback), `docs/briefs/EUGENE-CONTEXT.md` (§0 every ask of the business owner).

Covers the work through request J325 / change U236, with addenda through J329 / U240 (§6.3, §6.4). Never write the site-lock
password, and never copy it into any document.

## Contents

1. Orientation
2. Standing rules from the product owner
3. The workflow that works
4. RELEASES flags and what each gates
5. Design versions v1 to v8 and the production mapping
6. The admin today
7. Consumer v8
8. The business owner's requests ledger (A-rows)
9. Open and pending work
10. Traps
11. Verification recipes
12. Key file paths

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
all that: AKPs, StateFlips, chapters, personas, an AI Judge, a tournament, cost
and a roadmap.

**Honest state.** Frontend only. React 19 + Vite + TypeScript + Tailwind v4 +
TanStack Query + Zod + Vitest. No backend, no real AI, no real users. Every
figure is simulated or assumed unless it is labelled measured. The sign-in does
not persist. `/admin` has no authentication (the P0 in `docs/PRD.md`). The
backend team's estimate is about 200 hours of setup (from the business owner's
"Backend API Plan v2 (Pilot)" PDF, which has NOT been read here).

**People, by role only.**
- The **product owner** runs these sessions, writes in Indonesian, does the
  vibe coding and wellness logic, uses the admin in dark mode, and is the only
  one who asks for production pushes.
- The **business owner** (founder) sends briefs as WhatsApp screenshots and
  workbooks, thinks in big systems, reads the admin on his phone, decides in
  chat, and will not do reviews of AKPs.
- The **product owner's lead** is above the product owner and not always
  hands-on. The lead's Figma design patterns for the swipe cards are deferred.

**Branches.**

| Branch | What it is |
| --- | --- |
| `web_app` | The React app: consumer client and admin CMS. Staging. All work lands here first. |
| `admin_cms` | Deliberately identical to `web_app`. Push both together. |
| `web_prod` | Production. Allowed to lag. Moves only on an explicit "naikan ke prod" request, by fast-forward. At 9 Dec it is at `1a2d424` ("Logs J288: all to production"), 75 commits behind `web_app`. |
| `mobile_app` | The Flutter app. Stopped at 27 Sep; it lacks roughly U032 onward. |
| `storybook` | A Storybook catalogue of `src/components/`. Stopped at 27 Sep. |

`web_app` head at the time of writing: the commit after `5ef6c52` (the logs of
U235 / J324). Check with `git log --oneline -1 origin/web_app origin/admin_cms`;
the two must be equal.

**Deploys and how to check what is live.** Two Vercel projects: `aureliaprod`
(production) and `aureliamobile` (staging). `aureliaprod` also builds `web_app`
as a preview, which is not production. The truth is in the commit statuses:

```bash
gh api repos/sandmanz26/aureliamobile/commits/<sha>/statuses \
  --jq '.[] | "\(.context) \(.state) \(.description) \(.created_at)"'
```

Newest first. "Deployment rate limited" means the site silently still serves an
older build. The admin header's "Updated <date>" chip and the `/__demo` "This
build" panel show the commit a site really serves.

**Vercel rate-limit history (J287).** Too many pushes in 24 hours produced
"Deployment rate limited, retry in 24 hours". Production then served `4a26cab`
while `web_prod` was `1a2d424`, so U203 to U205 were on the branch but not live.
The 24-hour limit has long reset and `web_app` deploys complete normally (9 Dec),
but the newest statuses on `web_prod` (`1a2d424`) are still the 4 Dec rate-limit
failures with no later success recorded, so production may still serve
`4a26cab`; confirm with the admin header's Updated chip on the production site
and redeploy `aureliaprod` from `web_prod` only on request. The standing answer
is to batch: one push per request, then check the statuses.

## 2 · Standing rules from the product owner

These are the rules in the product owner's own intent. Nothing here is optional.

1. **Answer in Indonesian**, short, with the decisions still theirs at the end.
   Deliverables for others (pages, PDFs, docs) are in English.
2. **Production only on request.** `web_prod` moves only when the product owner
   writes an explicit "naikan ke prod" in this request. A screenshot taken from
   production is not a request. Never push `web_prod` on judgement; never
   commit on it; if `--ff-only` fails, stop and say so.
3. **The mobile layout below `lg:` (the 402px frame) is frozen** unless the user
   explicitly asks for a mobile change. Desktop work goes in `lg:` utilities
   only, and every desktop change is checked at 402px.
4. **Pages are production-level.** No internal memos, notes to us, draft
   messages, copy-to-WhatsApp blocks, ids (U / J / O), or file paths on a page
   the business owner reads. Messages for him go in chat.
5. **Like-for-like comparisons, no false precision, depth over surface.**
   Numbers must match their labels and be read from the data, never typed in.
   No fractional people. Simulated buyer findings (for example "language") are
   commercial signals, not insights; lead with therapeutic and causal drivers.
6. **Think as head of product, design, wellness, marketing, analysis and AI
   engineering.** Every element earns its place; reconsider each one rather than
   just placing it.
7. **Save every business-owner chat to `docs/briefs/`** (dated) and add its
   A-rows to `docs/briefs/EUGENE-CONTEXT.md` §0 and its timeline row to §3.
   New questions for him go only in `docs/OPEN-QUESTIONS.md`.
8. **Update `src/admin/data/brainReadiness.ts` whenever the AI brain changes**:
   judgements, weights, and append to `READINESS_HISTORY` (the test fails until
   the last entry matches the computed scores).
9. **Every request gets a J-entry** (`WORK-JOURNAL.md`, copied to HANDOFF
   §17.1). **Every code or docs change gets a U-entry plus a patch** in
   `docs/update-log/patches/U###-<sha>.patch`, a `CHANGE-LOG.md` entry with a true
   "Reached:" line, a HANDOFF §17.2 row, HANDOFF §4 rewritten with its "State as
   of" line moved, and `AI-KNOWLEDGE.md` updated with "Covers up to" moved.
10. **The commit trailer.** End every commit message with the attribution lines
    the session gives (a `Co-Authored-By:` line and a `Claude-Session:` line).
11. **Remind the product owner later about the Figma patterns.** The lead's
    Figma design patterns for the v8 swipe cards are deferred (J311); raise it
    again when v8 is worked on.
12. **If something already done is asked again, defer to what exists** and say
    so; do not redo it (J267).
13. Also standing: write "the business owner" and "the product owner", never a
    personal name; no AI model names in commits or docs; no Prettier; never print
    the site-lock password; hidden prep work (`/simulator`, `/admin/next`) stays
    hidden; the business owner decides in chat, so approval boxes stay hidden;
    check the admin in dark mode (`npm run qa:contrast` must report 0).

## 3 · The workflow that works

- **Parallel worktree agents, each on its own branch name** (never a local
  branch called `web_app`): `git worktree add ../wt-uNNN -b uNNN origin/web_app`.
  Several agents and the main checkout share the `web_app` ref; a commit from an
  index based on an older HEAD silently reverts others' work. Check
  `git show --stat HEAD` before logging.
- **Before pushing:** `git fetch && git merge origin/web_app`. Resolve log
  conflicts (WORK-JOURNAL, UPDATE-LOG, CHANGE-LOG, HANDOFF §17) by keeping BOTH
  sides (a union). Then leave exactly one "State as of" line (HANDOFF §4), one
  "Numbering as of" line (HANDOFF §9) and one "Covers up to" line
  (AI-KNOWLEDGE), each naming the highest ids.
- **Renumber when a parallel agent takes your number.** Ids are taken by whoever
  pushes first. Check the highest `| J###` in the journal and `| U###` in the
  update log on `origin/web_app` just before writing, and rename yours (rows,
  patch file name, CHANGE-LOG, HANDOFF) if needed.
- **Memory.** `npm run check` can be killed for memory. Run `npm run typecheck`,
  `npm run lint`, then `npx vitest run --maxWorkers=2` (subset first:
  `npx vitest run src/guides --maxWorkers=2`).
- **Worktrees have no `node_modules`:** symlink the main checkout's
  (`ln -s <main>/node_modules node_modules`) instead of reinstalling.
- **Visual work** is checked by screenshot at 402px and 1280px, light and dark
  (Playwright script in the scratchpad; see §11).
- **Push once per request:** `git push origin HEAD:web_app HEAD:admin_cms`.
  NEVER `web_prod` unless the product owner asks in that request; then
  `git push origin web_app:web_prod` (fast-forward only) and check the statuses.
- Commit your files promptly (another agent's `git add` can sweep them into its
  commit), and write the logs in the same push as the work.

## 4 · RELEASES flags and what each gates

`src/versions/releases.ts`. `true` = on for staging and production.
`BUILD.environment !== 'production'` = staging only. `false` = off everywhere.
New app work lands behind a flag (the wiki must be identical on both sites, so
`web_prod` is fast-forwarded when documents change and carries app code with
it). Shipping a feature is setting its flag to `true`, only on request.

**Staging only today:** `uiV6`, `uiV7`, `uiV8` (design versions of the app),
`personasV5`, `akpInsights`, `stateFlipDepth`, `akpExplorer`, `akp3`,
`brainDashboard`, `roadmap`.

| Flag | State | Gates |
| --- | --- | --- |
| `chapterCard`, `personalJourneys`, `dailyCheckIn`, `simplePlayer`, `analysisV2`, `aboutPage` | both | The consumer redesigns from the Figma "Changes" pass (one Chapter card, personal journeys, daily check-in and journal, simple player, new Analysis, session About page) |
| `journeyTags`, `sidebarRail` | both | Tags and review in User journey; the desktop rail that folds to icons |
| `personas`, `buyerAgent`, `businessFunnel`, `reports`, `therapeuticMaps`, `reportMetrics`, `stateFlips`, `adminNav2` | both | Admin modules: Personas (set v4), older Buyer agent runs, Business funnel, Reports, Therapeutic and Wellness maps, Number checks, StateFlips, the regrouped rail |
| `buyerTestList`, `buyerAgentV2` | both | Buyer agent report: test list and the v1 to v2 switch |
| `retreatLanding`, `retreatLandingV4` | both | `/landing1` to `/landing3`, `/landing4` |
| `challenges` | off everywhere | Consumer challenge entry points (removed from the MVP) |
| `chapters` | both | Admin Chapters: the chapter unit, time model, Coach Planner simulator |
| `akpProposal`, `akpProposal2`, `akpProposal21` | both | The older AKP proposal pages 1.0, 2.0, 2.1. With `akp3` on (staging) they leave the menu and redirect to `/admin/akp-3` |
| `akpImportData` | both | The imported AKPs: catalogue is 4,058 not 3,106 |
| `akpUpdate` | both | `/admin/akps` List / Tree / Media pipeline views |
| `mediaFrameworks` | both | How a session is built: Voice, Music, Image, Video, Assembly |
| `approvalSections` | off everywhere | "Ready for your approval" boxes (he decides in chat) |
| `adminHelp`, `bigPicture`, `commandCenter`, `competitorsReport`, `apiHub`, `elementVersions`, `audienceCnn` | both | Help drawer; Big picture; Command Center; Competitors report; API Hub + tournament simulation; version chips on admin pages; Audience CNN on Personas |
| `personasV5` | staging | Persona set v5 and the v4 to v5 switch |
| `akpInsights` | staging | `/admin/akp-insights` |
| `stateFlipDepth` | staging | StateFlips: Any StateFlip trajectory with sliders; chapter economics; metric lines by chapters or weeks |
| `akpExplorer` | staging | `/admin/akp-explorer`: graph, health monitor, version history |
| `akp3` | staging | `/admin/akp-3` and 3.0 ids and names across AKPs, Explorer, Insights, Big picture |
| `brainDashboard` | staging | `/admin/brain-dashboard`: the Dashboard with the readiness numbers |
| `roadmap` | staging | `/admin/roadmap`: Roadmap v2 |
| `uiV6` / `uiV7` / `uiV8` | staging | Design versions 6, 7, 8 of the consumer app and their before / after pages `/admin/versions/v6|v7|v8` |
| `nextPrep` | both, but URL only | `/admin/next` and its packages (naming v2, chapter model, features on 2.1, buyer agent v3). In no menu until the business owner approves |
| `simulator` | both, but URL only | `/simulator`: the end-to-end explainer for clients and investors. Behind the site lock, noindex, linked from no menu, wiki or admin nav. Never add a link to it |

## 5 · Design versions v1 to v8 and the production mapping

`src/versions/versions.ts` (the list), `src/styles/versions.css` (rules scoped
under `:root[data-ui-version='N']`). Versions are cumulative; code checks
`useUiVersion() >= N`. v1 is the app unchanged. A new experiment is a new
version first; promoting one to the default is a separate, explicit step.

| Version | Adds | Where |
| --- | --- | --- |
| v1 | The app as shipped | both |
| v2 | Motion everywhere, smoother sheets, follow-you player, reordered Home, sharing, filter, tablet layout | both |
| v3 | v2 + the change sheet summary and builds kept in the thread | both |
| v4 | v3 + first-run onboarding, the J039 first-time fixes, the four bottom tabs (Create, Discover, Progress, Me) | both |
| v5 | v4 + the first user interviews: progress in words, a "Why?" on each suggestion, wearable asked in onboarding, a journal, community without ranks | both; production default |
| v6 | v5 + Data sources as one list with a connect flow, Progress analytics from the AI brain | staging (`uiV6`) |
| v7 | v6 + the Coach Planner (up to 3 StateFlips with game plans, re-planned after each check-in) | staging (`uiV7`) |
| v8 | v7 + a card-based, simple consumer experience (section 7) | staging (`uiV8`) |

**Production mapping** (`PRODUCTION_VERSIONS`): production offers three versions
with its own numbers, the default being the last. Production v1 = staging v3,
production v2 = staging v4, production v3 = staging v5 (the default,
`PRODUCTION_VERSION = 5`). Only the labels differ; `data-ui-version`,
`useUiVersion()`, the stored choice and click insights all carry the staging id,
so "production v3" appears as 5 in the data. v6 to v8 are not offered on
production. The v4 CSS is written for `data-ui-version='4'` exactly; v5 widens it
with `:is(...)`, and v8's CSS is `'8'` only, so a v9 that keeps it must widen the
selectors.

## 6 · The admin today

### 6.1 Menu (two levels only, since U235)

The rail (`NAV2` in `src/admin/AdminLayout.tsx`) has a group level and a page
level, nothing deeper, no dividers. Every page has its own icon (`ITEM_ICONS`).
Groups: **Start here**, **Overview** (Dashboard, Roadmap, Command Center, AI
brain model, Big picture), **Knowledge** (AKP 3.0, AKP Explorer, AKP Insights,
AKPs, Brand AKPs (drafted), Dictionary), **Wellness model** (StateFlips,
Chapters, How a session is built, Therapeutic funnel, Wellness map),
**People and market** (Personas, User journey, Business funnel),
**Integrations** (API Hub), **Reports**, **Research**, and the operations groups
(People and safety, Content, Money, AI and platform: all sample data), then
**Wiki**. Open question: whether to hide the "Brand AKPs (drafted)" item (its
marketing sheet will replace the drafts and there are no brand targets yet); it
is still shown.

### 6.2 Type, spacing and the read primitives

- **Type scale (U231, decided over Mulish for density and tabular figures):**
  Source Sans 3. h1 32/40, h2 22 to 24, h3 18, body 16/1.6, caption 14, the
  eyebrow in 12px small caps (the only 12px text). Inside `.adm-root`, `text-11`
  and `text-12` render at 13px, so there is a 13px floor; write explicit px in
  new admin code. Tabular figures; AA muted ink.
- **Tightened spacing (U235):** `READ.sections` 48 to 32 on desktop and 40 to 24
  on phone, card padding 20 to 16, ScanList rows `py-14` to `py-10`, KeyFacts
  gap 12 to 8, admin `<main>` padding 24 to 20; `admin.css` caps page-level gaps
  at 24 / 32 inside the admin only. Section headings sit over a hairline with the
  eyebrow.
- **Read primitives** (`src/admin/components/read/`, U224): `READ` scale,
  `ReadPage`, `Section`, `KeyFacts`, `ScanList` that opens a `DetailDrawer`,
  `Disclosure`. Summary first (3 to 4 key facts, one plain sentence), then
  scannable rows; long text goes into a drawer or disclosure, never deleted; a
  test (`readPass.test.tsx`) proves every old field is reachable. Drawers take
  `icon` (40px) and `meta`; give every drawer an icon. Target under 60 words
  above the fold at 402px, measured on `main`.
- **API Hub v6 is the bar for overview pages:** compact tiles (about 200 to
  240px wide, 32px icon, 16px title, 24px count, 2 to 3 short lines), then a
  readable grouped table whose rows open the drawer. Text is fine; oversized
  boxes are not.

### 6.3 Dashboard v5: two readiness numbers and simulation quality

`/admin/brain-dashboard` (staging, `RELEASES.brainDashboard`), model in
`src/admin/data/brainReadiness.ts` (config version v3). Two headline numbers
that never share a part:

- **Model thinking readiness: 65.** The reasoning side. A weighted sum of seven
  parts (`READINESS_CONFIG.thinking.weights`): AKP knowledge base 0.25 (its score
  is AKP backend readiness, 95 since U240, was 84), StateFlip and chapter models 0.15, Recommendation
  logic 0.15, Design maturity of the brain 0.15 (our judgement, 70), Persona set
  0.10, Causal network and AI Judge 0.10, Simulator 0.10. Each non-AKP part is a
  built-side dimension score.
- **Production readiness: 2.** The real side of every dimension except the
  Knowledge base (whose real score is AKP backend readiness and belongs to
  thinking), re-weighted to 100%. Driven by `REAL_WORLD`, the facts no module
  holds yet, all at 0: real users, suppliers connected, sessions generated,
  validated scales live, backend hours built (of 200), safety pieces live (of 5),
  real buyers, learning events.
- **Since U240:** model thinking readiness **67** (was 65) because AKP backend readiness rose to **95**; production readiness stays **2**; simulation quality stays **66** (fallback clusters now matched by meaning where the score reaches 0.17: 31 agents).
- **Simulation quality: 66** (since U239). How satisfied the 1,000 simulated persona v5 agents are with their recommended StateFlip and chapter model, on five criteria (fit to the need, effort and burden, safety, perceived progress, would continue), from `src/admin/data/simulationQuality.ts`. Simulated, not real users. It reads no readiness score and neither readiness number reads it; its drawer shows per persona type scores, the weakest types and levers computed as reruns.
- **Design maturity: 49** (stage "Prototype") stays as a secondary figure: it
  exists as a design, a model or a simulation. History is in `READINESS_HISTORY`
  (v1: real 4, design 49; v2: real 14 after the AKP score; v3: thinking 65, real
  2).
- A dimension's score is the mean of its indicators (a judgement counts as one),
  the overall score is the weighted sum, stages come from thresholds
  (Concept, Prototype, Pilot-ready, Market-ready). `brainReadiness.test.ts`
  checks that no part counts in both numbers and that the last history entry
  matches the computed scores.

### 6.4 AKP readiness (backend-consumable) and the validation checklist

**AKP readiness means readiness for the backend team to consume the AKP
knowledge base, never human validation.** The business owner will not do
reviews, so review status and evidence level are never scored, never a blocker,
never a lever. `src/admin/data/akp3/backendReadiness.ts` computes ten checks
from the AKP 3.0 rows; the score is their plain mean: **95** since U240 (was 84), which is the
Knowledge base dimension's real score.

| Check | Score today |
| --- | --- |
| Schema completeness | 100 |
| Unique stable ids | 100 |
| Naming rules | 100 |
| No orphans (0 left: 119 mapped, 264 retired) | 100 (was 91) |
| Taxonomy integrity | 100 |
| No duplicates | 100 |
| Core covers every StateFlip | 100 |
| Exportable JSON contract | 100 (was 0) |
| Version fingerprint | 100 |
| Chapter data | 51 |

**Levers** are engineering steps. Since U240 the JSON export and its schema
exist (`npm run build:akp-export`, `public/data/akp3.json` + `akp3.schema.json`,
`AKP_CONTRACT` on) and the 383 orphans are mapped by meaning (119, score kept,
`mappedBy: 'similarity'`) or retired (264). The one lever left is **chapter plans
(+5)**.

**Validation checklist (not counted):** review, evidence, a safety list and
chapter content, shown collapsed on the Dashboard as information only.

### 6.5 Other admin pages worth knowing

- **API Hub v7** (`/admin/api-hub`): 22 suppliers across 7 tasks (script, voice,
  music, image, video, analysis, embeddings), none connected. Tiles exactly four
  a row on desktop, two on a tablet, one on a phone; a vendor initial leads every
  supplier row; suppliers, function matrix and the AI-model tournament simulation
  open in one drawer. "In use" is the Balanced preset's default. Every figure is
  labelled list price, assumption or computed.
- **Dictionary v3** (`/admin/dictionary`): each word a card (term, one sentence,
  the example as a quote), topic chips with icons in a sticky bar with the
  search, a drawer with the full meaning and related words, and the AKP 3.0 words
  (sub-branch, phase, tier, evidence level, review status).
- **AKP 3.0, final** (`/admin/akp-3`, `src/admin/data/akp3/`): the red-team roast
  of 2.1 (`docs/research/akp-red-team.md`, 14 findings) and its fixes as a view
  over the live catalogue (it never mutates `akps.ts`; a test proves it).
  Tiers: **core 1,549** (chapter 20, route 625, workbook-wired 599, chapter kit
  285, function floor 20), **extended 1,534** (1,415 + 119 former orphans mapped by
  meaning, U240), **dormant 975** (superseded 34, retired orphans 264, unused
  media 677; before U240: extended 1,415, dormant 1,094 with 383 orphans). Naming v2 adopted, Business with 16 dimensions,
  Marketing inside Brand, the word Phase. Evidence 0 / 1,589 / 2,469 (0 AKPs cite
  a study; the `signal` field is a measure plan, never call it evidence); 0
  reviewed. Ids are frozen by `akp3Fingerprint` (pinned): a change to the AKP data
  that moves ids must update the pin deliberately.
- **Roadmap v2** (`/admin/roadmap`, data in `src/admin/data/roadmap.ts`, markdown
  `docs/research/aurelia-roadmap-proposal.md`; keep both in step): six views
  behind a sticky, scrollable switcher remembered in `?view=` (Timeline, Phases,
  Marketing, Risks and branches, Milestones, Metrics). Four phases from 14 Dec
  2026: Foundation 8 to 12 weeks ($45k to 110k), Closed pilot 8 to 12 weeks
  ($40k to 100k), Soft launch 12 to 20 weeks ($150k to 400k), Scale 26 to 52
  weeks ($600k to 2M); gates at weeks 8 to 12, 16 to 24, 28 to 44 and 54+, each
  with KPIs and a "branch below this line". Seven worst-case branches (backend
  late to a hosted stack; suppliers to a generated-audio fallback; safety to a
  pause with sleep only; retention to an extended pilot; CAC to B2B; funding to
  hold at pilot scale; no pay to a free tier plus employer seats), each with
  trigger, early warning, contingency, time and cost impact, owner role, next
  fork. Also hiring by role and week, what we will not do, RACI-lite, 20
  dependencies and the critical path, a go-to-market plan per phase, a month by
  month table. Desktop Gantt, vertical timeline below `lg`; tables stack as
  cards; nothing under 13px. It says the Backend API Plan v2 PDF has not been
  read. `FUNNEL_TARGETS` must equal the Business funnel's (test).
- **Other staging pages:** AKP Explorer (graph, 8 health checks, version
  history 1,046 + 2,060 + 737 + 215 = 4,058), AKP Insights (sleep: 591 listening
  minutes, 65 days, 42 chapters, $17.65, 49%), StateFlips depth, Command Center,
  Big picture, Chapters, Personas (Audience CNN, set v4 and v5), Buyer agent v2.

## 7 · Consumer v8

Staging only (`RELEASES.uiV8`), asks A93 and A95. A **Wrapped-style collectible
card deck**, styled as Aurelia rather than copied from the reference.

- Progress, Journey opens "Your journey" (six story cards, a flip card for the
  top technique, Share) and the "For you" swipe deck. Plan and Data sources lose
  their paragraphs (details behind More).
- **Aurelia styling (U229, replaced a first Wrapped-like look after "replicates
  Spotify too much"):** keep the Wrapped interaction, never its look.
  `CollectibleCardV8` is the one collectible flip card: espresso body with a gold
  hairline, a gold-foil ribbon with the Aurelia mark and a phase chip (Mood red,
  Habit amber, Skill green), dawn-to-night gold and espresso skies with a light
  leak and the constellation motif, Mulish with calm weight contrast,
  brand-gradient Play and cream Share pills.
- **Stacked cards (U230):** `RecommendDeckV8` renders the top card and up to three
  real cards behind it, offset down-right, tilted, scaled and dimmer with layered
  shadows, keyed by item so the next card moves forward on swipe. The stack is
  shifted 16px left to fit 402px.
- `src/lib/journeyStory.ts` is the one source of the story and deck figures:
  whole numbers, shares to 5%, never a decimal on a consumer screen.
  `src/versions/v8Features.ts` wires each feature to an MVP metric with an
  assumed uplift (Admin, `/admin/versions/v8`); check-in rate and share rate have
  no brain target yet. Style note and roast: `docs/research/v8-wrapped-roast.md`.
- Deferred: the lead's Figma patterns for the swipe cards (remind the product
  owner). Proactive chat (A94) is a backend-engine feature, not built.

## 8 · The business owner's requests ledger (A-rows)

The full list with every row is `docs/briefs/EUGENE-CONTEXT.md` §0 (a test
parses it into the admin's "Your asks" page: keep the table format and no
personal names). Status words: done, partial, pending. Rows below are grouped;
numbers are A-ids.

**Done (draft or live):** A2, A4, A7, A9 to A11, A13, A17, A22, A23, A27 to A30,
A39, A43, A44, A48 (API Hub), A60, A63 to A70, A73, A77, A79, A80 (Audience CNN),
A81 to A83 (2.1, drafted), A87 (the AKP 2.1 PDF), A88, A89 (next-steps research),
A98 (red team, AKP 3.0).

**On staging (draft):** A3, A31, A52 (StateFlip depth); A37 (AKP Explorer); A71,
A72 (design v6); A74, A75 (chapter time, Coach Planner, v7); A84 to A86 (AKP
Insights, AI Judge, causal network); A91 (roadmap, Roadmap v2); A93, A95 (v8).

**Partial:** A1, A5, A6, A12 (9 of 45 links research-backed), A24, A25, A26,
A40, A42, A45, A47, A49, A51 (no prediction model for Product and Business), A76
(repetitions researched, not applied).

**Pending (not built, or waiting):** A14 (analytics decisions), A15, A16, A18,
A19, A20, A21, A32 to A36, A38, A41 (agreed), A46 (parked), A50, A53 to A59 (A58
Product AKP feature cards, A59 the "per 1,000" lens, A61 a brand section in the
design system), A62 (answered, open part remains), A78 (standing), A90 (reframe
proposed, see 9), A92 (version-update model), A94 (proactive chat), A96 (every
version carries a metric model, agreed), A97 (weekly scope with hours: red-team
AKP 3h done, forecast roadmap 3h done, UI iteration 8h partly, wellness
simulator 6h open).

## 9 · Open and pending work

**1. Three paused work-in-progress branches (local only, may be lost).**
`p1-predict`, `p2-brain` and `p3-product` are local git branches that exist
only on one machine, each holding a single commit titled "WIP (unfinished,
paused by usage limit; do not merge yet)": **982ac2d**, **6e0e187**, **f5bac2f**.
They were never pushed. If the machine is reset they are gone, so treat the
descriptions below as the spec and redo them from scratch rather than
depending on the branches (cherry-picking is a bonus if they still exist).

| Branch | WIP commit | Asks | What it contained |
| --- | --- | --- | --- |
| `p1-predict` | 6e0e187 | A51, A1, A5, A59 | A prediction model for Product and Business "in the same manner as wellness" (core metrics, share of target reached, a probability from features shipped), the feature ranking fed by buyer-agent runs ("x% chance to reach targets if x, y, z ship"), and the "per 1,000" lens (cost, flips and value per 1,000 sessions and per 1,000 won StateFlips). Files: `src/admin/data/predictions.ts`, `perThousand.ts` with tests and live snapshots, an admin page, nav, help, element-version and asks entries. |
| `p2-brain` | 982ac2d | A40, A26, A25 | The unified AI brain with five interconnected functions, each its own AKP universe and causal network (Wellness, Brand, Product, Business, Analysis); five wellness worlds with depth using the 4 + 11 pillar structure and the 151 universal needs; each persona as its own AI system. Files: `src/admin/data/brainDepth.ts` (about 600 lines) with tests and a live snapshot, `src/admin/pages/brain/BrainDepthPage.tsx` (about 750 lines), route, nav, help, a small `stateFlips.ts` change. |
| `p3-product` | f5bac2f | A45, A58, A12 | Product AKPs that write features (the UI/UX sheet's 13 dimensions; the "Example 2 Transition Logic" with 10 nudge features, for example "The Probability Ghost", as the first product-AKP feature cards), and the Wellness map's citations to verify (9 of 45 links research-backed). Files: `scripts/akp/extract_nudges.py`, generated `nudgeSource.ts`, `healingCitations.ts`, `productFeatures.ts` with tests, route, nav, help. |

Rules if you redo them: new work goes behind a staging-only `RELEASES` flag;
read the one model (never a second); label every figure ours, assumed or
computed; never type a figure in; log as new J / U ids.

**2. The AKP 2.1 PDF update.** Reframe the insights (A90): the business owner
felt the "Bahasa / language" finding was off against the depth he wants
(therapeutic, causal). Lead with therapeutic and causal drivers; treat simulated
buyer findings as commercial signals, not insights. Add a red-team section (the
14 findings and AKP 3.0). Rebuild with `node scripts/report/build-akp-2-1-report.mjs`
from `scripts/report/akp-2-1-data.json` (recompute the JSON from the modules
with a temporary vitest extractor inside `src/`; never edit figures by hand).
The report addresses him as "you" and carries no internal ids.

**3. The wellness simulator** (A97, 6h): not started. The business owner's line
"AI builds a castle with lego blocks, someone must judge" and his answer that the
judge is developers and mathematicians. Keep it a simulation labelled as such.

**4. The forecast roadmap needs the "Backend API Plan v2 (Pilot)" PDF.** It is 53
pages, was shared as screenshots only, and has not been read. Roadmap v2 uses his
200-hour figure and says so. Ask the product owner for the file, read it, then
reconcile the backend phase.

**5. The AKP improvement plan** (engineering steps, in order of the score
levers): (a) the JSON export contract and its schema (done, U240); (b)
orphan mapping (done, U240, by TF-IDF meaning, not embeddings: 119 mapped, 264 retired); (c) near-duplicate merge; (d)
metadata enrichment; (e) chapter plans for more than sleep (+5; only sleep has a
per-chapter AKP plan); (f) contraindications labelled by AI; (g) evidence tagging
per core technique; (h) coverage gaps; (i) persona journey simulation; (j) an
AKP changelog. Item (e) is the one left that moves the readiness number; do them with the
backend team's contract in mind.

**6. The "Brand AKPs (drafted)" menu item:** open question for the product owner
whether to hide it.

**7. Production release is pending.** `web_prod` is at `1a2d424`, 75 commits
behind `web_app`; everything staging-only above (v6 to v8, personas v5, AKP 3.0,
Explorer, Insights, StateFlip depth, Dashboard, Roadmap v2, the two-level menu,
the density pass) is not on production. Do nothing until the product owner
writes "naikan ke prod"; then flip the chosen flags, fast-forward only, and check
the statuses (section 1).

**8. Waiting on the business owner:** the 8 pilot decisions from the next-steps
research (O58); his Business dimension list; whether clusters sit above or replace
our life situations (AUD-1); who reviews AKPs (he will not); the analytics,
feature-lock and metrics decisions. All in `docs/OPEN-QUESTIONS.md`.

## 10 · Traps

- **Tailwind v4:** `--spacing: 1px` so `p-16` is 16px, not 4rem. **The radius
  scale is closed** (0/2/4/8/12/16/24/32/full): `rounded-6`, `rounded-10`,
  `rounded-20` are not classes and render square, silently. `rotate-*` sets the
  CSS `rotate` property, not `transform`. v4 orders utilities by layers, so a
  baked-in `w-full` beats a caller's `w-[228px]`.
- **`npm run typecheck` is `tsc -b`**, not `tsc --noEmit` (the root tsconfig has
  `"files": []`, so `--noEmit` checks nothing).
- **`vercel.json` takes no comments of any kind**; an unknown key fails the build.
- **A personal name in docs or pages fails tests** (the asks page parses
  EUGENE-CONTEXT §0 into the admin). Write roles.
- **`src/guides/records.test.ts` needs every J and U** in the journal and update
  log present in HANDOFF §17, §4's "State as of J### / U###" equal to the latest
  ids, and AI-KNOWLEDGE's "Covers up to J###" equal to the latest J.
- **Parallel agents sharing the `web_app` ref broke the checkout** more than
  once (a commit from an older index reverts others; another agent's `git add`
  sweeps your files). Own worktree, own branch name, merge `origin/web_app`, check
  `git show --stat HEAD`.
- **Vercel rate limit:** batch pushes; verify with statuses, not by the push.
- **"I still see the old build":** the Reload toast (`UpdatePrompt`) may not have
  been tapped; compare the admin's build chip with the commit.
- **Admin text in dark mode:** never give admin text a fixed colour; use `adm-*`
  ink tokens; `npm run qa:contrast` must report 0 in light and dark.
- **Never read a gesture ref inside a React state updater** (crashed
  `/admin/akps` on pan). Sheets and modals render through a portal.
- **A new AKP number must come from the data**, never typed; the catalogue ids
  are pinned by a fingerprint test.
- **Do not run Prettier.** Never put a test or helper file directly in `api/`.
- A cloud session can open on a near-empty scaffold branch: check out
  `origin/web_app` first.

## 11 · Verification recipes

```bash
git fetch origin && git log --oneline -1 origin/web_app origin/admin_cms origin/web_prod
npm run typecheck                           # tsc -b
npm run lint                                # oxlint, a warning fails it
npx vitest run src/guides --maxWorkers=2    # the records tests (fast)
npx vitest run --maxWorkers=2               # everything
npm run build
```

- **Visual check:** run `npm run dev` (port 5173), screenshot the page with
  Playwright at 402px and 1280px, light and dark (set `data-theme` or the
  preference; the admin remembers its mode), and measure rather than guess: no
  horizontal overflow at 402, nothing under 13px in the admin, word count above
  the fold. `npm run qa:contrast` for contrast.
- **What is live:** commit statuses (section 1); `/__demo` "This build" panel.
- **Readiness:** `npx vitest run src/admin/data/brainReadiness.test.ts
  src/admin/data/akp3 --maxWorkers=2`.
- **Numbers on a page:** find them in the data module, never in the component;
  `*.live.test.ts` snapshot live outputs (a failure means a live number moved:
  find out why before updating the snapshot).

## 12 · Key file paths

| What | Path |
| --- | --- |
| Conventions | `CLAUDE.md` |
| Short rules and traps | `docs/AI-KNOWLEDGE.md` |
| State now, ledger, rulebook | `docs/HANDOFF.md` (§4, §17, Appendix A) |
| Every request / change | `docs/WORK-JOURNAL.md`, `docs/UPDATE-LOG.md`, `docs/update-log/patches/` |
| Which branch has what | `docs/CHANGE-LOG.md` |
| The business owner's asks and chats | `docs/briefs/EUGENE-CONTEXT.md` (§0, §3), `docs/briefs/` |
| Questions waiting on him | `docs/OPEN-QUESTIONS.md` |
| Research | `docs/research/` (roadmap proposal, red team, next steps, competitors, reading roast, v8 roast) |
| Reports | `docs/reports/`, `scripts/report/` |
| Release flags | `src/versions/releases.ts` |
| Design versions | `src/versions/versions.ts`, `src/versions/v8Features.ts`, `src/styles/versions.css` |
| Admin shell and menu | `src/admin/AdminLayout.tsx`, `src/admin/components/read/` |
| Readiness | `src/admin/data/brainReadiness.ts`, `src/admin/data/akp3/backendReadiness.ts` |
| AKP data | `src/admin/data/akps.ts`, `akpImport.ts`, `akpUniversal.ts`, `akp3/akp3.ts`, `akpExplorer.ts`, `akpInsights.ts` |
| StateFlips, chapters, cost | `stateFlips.ts`, `stateFlipDepth.ts`, `chapters.ts`, `flipModel.ts`, `costModel` under `src/admin/data/` |
| Roadmap | `src/admin/data/roadmap.ts`, `src/admin/pages/RoadmapPage.tsx` |
| Consumer v8 | `src/lib/journeyStory.ts`, `src/components/` (`CollectibleCardV8`, `RecommendDeckV8`) |
| Tokens (generated, do not edit) | `design-tokens/figma-export.json` to `src/styles/tokens.css` |
| Records tests | `src/guides/records.test.ts` |
| Hidden pages | `src/simulator/`, `src/admin/next/registry.ts` |
