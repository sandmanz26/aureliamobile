# Aurelia — handoff

The complete picture for whoever (human or model) picks this project up next:
the context, the people and how they work, the state of every branch and
environment, how the code is put together, how work is recorded and shipped,
how to verify it honestly, and what is still open.

> **Status:** §4 rewritten 4 Dec 2026 (J292) and rewritten again with every
> request. `web_app` = `admin_cms` is staging; `web_prod` is production and may
> lag. **§17 is the complete ledger of every request (J) and every code change
> (U)**, kept current in the same push as the work. If the branch heads have
> moved, trust `git log` and the logs (§9) over any prose.

### Start here for a new agent (the first 10 minutes)

1. **Get the real branch.** A fresh container can open on a near-empty scaffold
   branch: `git fetch origin && git checkout -B web_app origin/web_app && npm install`.
2. **Read, in this order:** `CLAUDE.md` → `docs/AI-KNOWLEDGE.md` (short, the
   standing rules, people, words, numbers, traps) → this file's §4 (state now)
   → `docs/WORK-JOURNAL.md` Open items → `docs/OPEN-QUESTIONS.md` (what we ask
   the business owner) → `docs/briefs/EUGENE-CONTEXT.md` §0 (every ask of the
   business owner, with status). Then the section your task touches.
3. **Verify state, do not trust prose:**
   - `git log --oneline -1 origin/web_app origin/admin_cms origin/web_prod` (web_app and admin_cms must be equal);
   - what is actually deployed: `gh api repos/sandmanz26/aureliamobile/commits/$(git rev-parse origin/web_prod)/statuses --jq '.[] | "\(.context) \(.state) \(.description) \(.created_at)"'` (newest first; project `aureliaprod` = production, `aureliamobile` = staging; "Deployment rate limited" means the site still serves an older build);
   - which features are on where: `src/versions/releases.ts` (table in §4).
4. **Next ids:** the highest `| J### |` in WORK-JOURNAL.md and `| U### |` in UPDATE-LOG.md, plus one. Check both before writing; parallel agents take ids too.
5. **Checks under the memory limit:** `npm run check` can be killed for memory. Run `npm run typecheck`, `npm run lint`, then `npx vitest run --maxWorkers=2` (or a subset first: `npx vitest run --maxWorkers=2 src/guides src/admin/data/aiBrain.test.ts src/admin/data/ownerAsks.test.ts`). `src/guides/records.test.ts` fails if §4's "State as of" line, §17 or AI-KNOWLEDGE's "Covers up to" is behind.
6. **Avoid the shared-ref trap.** Several agents (and worktrees) share the `web_app` ref, and a commit from an index based on an older HEAD silently reverts others' work. Work in your own worktree on your own branch (`git worktree add ../wt-uNNN -b uNNN origin/web_app`), then `git fetch && git merge origin/web_app` before pushing, resolve log conflicts by keeping both rows, and check `git show --stat HEAD` before logging.
7. **Log every request in the same commit:** J row (WORK-JOURNAL) + its copy in §17.1, §4 rewritten with its "State as of" line, AI-KNOWLEDGE updated and "Covers up to" moved; code also gets a U entry, a patch in `docs/update-log/patches/`, a CHANGE-LOG entry and a §17.2 row. Write "the business owner", never a personal name.
8. **Push once per request, batched:** `git push origin web_app web_app:admin_cms`. Vercel rate-limits deploys (J287). **Never push `web_prod`** unless the product owner explicitly asks in this request; then `git push origin web_app:web_prod` (fast-forward only) and check the statuses above.
9. **Never print or write the site-lock password.** It lives only in `src/demo/siteLock.ts`.
10. **Answer the product owner in Indonesian**, short, with the decisions still theirs at the end.

**The one-file cold-start snapshot is `docs/HANDOFF-AI-2026-12-09.md`** (orientation, standing rules, workflow, flags, versions, the admin, v8, the A-row ledger, open work, traps, verification, file paths). Read it first, then the rest.

**Read order for a cold start:** §1 → §2 (and Appendix A, the complete rulebook) → §3 → §4, then `CLAUDE.md` (the
authoritative engineering conventions), then whichever later section your task
touches. §12 lists the traps that cost the most time; skim it before your
first change.

---

## Contents

1. [What Aurelia is, and who is involved](#1--what-aurelia-is-and-who-is-involved)
2. [Standing rules (non-negotiable)](#2--standing-rules-non-negotiable)
3. [Repository, branches, environments](#3--repository-branches-environments)
4. [Where things stand right now](#4--where-things-stand-right-now)
5. [Stack and architecture](#5--stack-and-architecture)
6. [Design versions (v1–v5, and production's own two)](#6--design-versions-v1v5-and-productions-own-two)
7. [Feature map by version, with files](#7--feature-map-by-version-with-files)
8. [Admin CMS](#8--admin-cms)
9. [How work is recorded (U / J / O / CHANGE-LOG / patches)](#9--how-work-is-recorded)
10. [How work is shipped (staging, production, CI, deploys)](#10--how-work-is-shipped)
11. [How to verify (recipes that work here)](#11--how-to-verify)
12. [Traps this project has actually hit](#12--traps-this-project-has-actually-hit)
13. [Research, reports and deliverables](#13--research-reports-and-deliverables)
14. [Open decisions and known gaps](#14--open-decisions-and-known-gaps)
15. [Tools and connectors available to an agent](#15--tools-and-connectors)
16. [Glossary](#16--glossary)
17. [Ledger: every request and every change](#17--ledger-every-request-and-every-change)
- [Appendix A · The rulebook: every rule of the game, with its source](#appendix-a--the-rulebook-every-rule-of-the-game-with-its-source)
- [Appendix B · Research compendium: every result](#appendix-b--research-compendium-every-result)

---

## 1 · What Aurelia is, and who is involved

**Aurelia** is a generative wellness app. A person says how they feel or what
they want ("I can't fall asleep, my mind keeps racing"). Aurelia builds a
personal audio-visual session for it (meditation, breathwork, sleep), and the
person changes it through a conversation (the "cockpit"). Sessions can be
published, played and recreated by others. A community layer (Discover,
creators, challenges) and a coin economy sit around it. A wearable or other
"signal sources" can inform the sessions.

**Everything is a front-end demo on mock data.** There is no backend: no
accounts, no real AI, no real wearable data. The plumbing (TanStack Query,
typed HTTP, storage, error reporting, three small serverless endpoints on
Upstash KV) is production-grade, so a backend can plug in. The data is
deliberately realistic and invented. Treat every figure in `src/lib/` and
`src/admin/data/` as sample data.

**Two clients.** The React web app in this repository (`web_app`) is the
**reference implementation**. The Flutter app (`mobile_app`) follows it, and
is currently far behind (§4).

### People

| Who | Role | How they show up |
| --- | --- | --- |
| **The product owner** | Runs these Claude sessions and decides day to day (vibe coding, wellness logic). Writes in **Indonesian**. Asks for production pushes. | The requests in the work journal. Often forwards the business owner's or users' feedback as screenshots. |
| **The business owner** | Founder / stakeholder. Sends briefs, workbooks and feedback, often by WhatsApp screenshot; reads the admin on his phone and decides in chat. Everything he asked: `docs/briefs/EUGENE-CONTEXT.md` §0. | Quoted in J038, J047–J048, J054 and most of J140 onward. **Write "the business owner" in docs, never his name** (tests check page text). |
| **The product owner's lead** | Above the product owner; not always hands-on (J266). | Rarely in the logs; no name in docs. |
| **Ishmeet, Olivia, Bryan** | The first three real users interviewed (late Oct 2026). Their feedback produced design v5. | J049; the v5 proposal report. |
| **Six simulated personas** | Maya, Sari, Tom, Raka, Dewi, Leo: the AI-simulated first-time users of the retention simulation. | J039, J046; the retention and owner reports. |

Use **they/them** for anyone whose pronouns have not been stated.

### How the session owner likes to work

- **Reply in Indonesian.** Deliverables for others (reports, PDFs, user
  updates) are in **English**, in plain language.
- **Act as a senior PM / product designer**, not only an engineer: interpret
  feedback, propose, recommend, and say what the recommendation rests on.
- Reports for the owner use a fixed format: before → suggestion → now →
  impact. They tag figures **Measured** vs **Predicted** and carry the label
  "AI analysis · Based on Claude self-analysis and deep research" (§13).
- They often forward a screenshot with one line of text. Read the
  screenshot carefully: the red markings are the request.
- They like a short status in chat and the detail in the logs.

---

## 2 · Standing rules (non-negotiable)

Each of these came from the owner, or from a mistake that was expensive once.

1. **Staging first; production moves only on explicit request.** Every commit
   lands on `web_app` (and `admin_cms`). `web_prod` is fast-forwarded *only*
   when the session owner asks ("naikkan ke production", "di prod juga …").
   Work being finished is not a reason. Never commit on `web_prod`. If
   `--ff-only` fails, stop and say so.
2. **`admin_cms` is byte-identical to `web_app`.** After every push to
   `web_app`, run `git checkout admin_cms && git merge --ff-only web_app &&
   git push origin admin_cms`.
3. **The mobile web layout (below `lg:`, the 402px frame) is frozen**, unless
   the user explicitly asks for a mobile change. Desktop work goes in `lg:`
   utilities. Check every desktop change at 402px.
4. **Do not dirty earlier design versions.** "Jangan sampai mengotori v2." A new
   idea goes into a new version (or the version the owner names). Prove v1–vN
   are unchanged with a pixel comparison (§11.4).
5. **Every request is logged, code or not** (§9): a J-entry for every request;
   for code, also a U-entry, a patch file and a CHANGE-LOG entry, all in the
   same push. Anything awaiting a decision goes into **Open items**.
6. **No secrets in any document or commit message.** That covers site
   passwords, pairing codes and tokens. The site passwords are given in chat
   only; they live in `src/demo/siteLock.ts` and can be overridden by
   `VITE_SITE_PASSWORD`.
7. **Never run Prettier** (no config; it would reformat the tree).
8. **Never edit `src/styles/tokens.css`.** It is generated from
   `design-tokens/figma-export.json` (`npm run build:tokens`).
9. **Commit messages** end with the attribution trailer the session provides
   (`Co-Authored-By: …` and `Claude-Session: …`). Do **not** put a model
   identifier in commits, PR text, code or docs.
10. **No pull request** unless asked. The workflow is direct pushes to the
    branches above.
11. Verify before claiming. Run `npm run check`, build, and drive the real app
    in a browser for anything visual. Report failures as failures.
12. **Every request and every change also lands in this file** (owner,
    17 Nov 2026: "pastikan semua permintaan, changes selalu disimpan dalam
    handoff md agar tidak ada yang terhilang"). In the same push as the
    work: add the J row (and the U row, for code) to §17, and update §4 when
    the state moves. `src/guides/records.test.ts` fails `npm run check` (and
    CI) when a J or U id in the journal or the update log is missing here.
14. **Keep `docs/AI-KNOWLEDGE.md` current** (owner, J129): every request adds
    what was learned (people, rules, state, positions, traps), rewriting stale
    lines, and moves its "Covers up to J###". A test fails when it is behind.
13. **The knowledge-base repository is updated only on request** (J114).
    `danielaurelia26/aureliabase_knowledge` holds the wiki as Markdown, made
    by `scripts/knowledge/export.py`. Run and push it only when the owner
    asks; never as part of other work.
15. **Every request or change has its own `.md` file** (owner, 10 Dec 2026,
    J348): `docs/requests/J###-<short-slug>.md`, one per journal entry, with
    the U### in its header when code changed, in the template of
    `docs/requests/README.md`; created in the same push as the J row and listed
    in `docs/requests/INDEX.md` (newest first). `records.test.ts` fails when a
    journal id from J300 on has no file or is missing from the index.

---

## 3 · Repository, branches, environments

Repository: **`sandmanz26/aureliamobile`** (GitHub). One app per branch:

| Branch | What | Head (1 Nov) | Moves |
| --- | --- | --- | --- |
| `web_app` | React app: consumer client + admin CMS. **Work happens here.** Staging. | `e5c3dcf` | every change |
| `admin_cms` | Identical to `web_app` | `e5c3dcf` | ff after every `web_app` push |
| `web_prod` | Production cut of `web_app` | same as `web_app` (U064) | ff **on request only** |
| `mobile_app` | Flutter 3.x client | `2e3f202` (27 Sep) | stale, see §14 |
| `storybook` | Storybook catalogue of `src/components/` | `6e144b7` (27 Sep) | stale, see §14 |
| `claude/figma-variable-check-t6kazm` | The branch a fresh cloud session may open on: an almost empty Flutter scaffold, reverted. **Not the app.** | `ea49ba6` | — |

> **First thing in a fresh container:** `git fetch origin web_app && git
> checkout -B web_app origin/web_app && npm install`. A cloud session can
> start on the scaffold branch above, where `CLAUDE.md`, `docs/` and
> `package.json` do not exist. That looks like data loss, but it is only the
> wrong branch.

### Deployments (Vercel)

| Vercel project | Branch | What it is |
| --- | --- | --- |
| `aureliamobile` | `web_app` (Vercel "preview" = **Staging**) | staging site |
| `aureliaprod` | `web_prod` (Vercel "production") | **https://aureliaprod.vercel.app** (admin: `/admin`) |
| `storybook` | `storybook` | component catalogue |

- Deploy status is visible on GitHub as commit statuses ("Vercel –
  aureliaprod", etc.): `gh api repos/sandmanz26/aureliamobile/commits/<sha>/statuses`.
- `VERCEL_ENV` is read at build time:
  - it sets the environment label (Production / Staging / Local) in the build badge and in `/__demo`;
  - it picks the KV key scope (production uses the bare key; other deployments append the branch);
  - it decides which design version is the default (§6).
- **Both sites are behind a shared password** (`src/demo/siteLock.ts`). It
  differs between staging and production. It is a courtesy, not security: it
  is inlined into the bundle. The password values are not written here.
  `/__demo` (the flag console) sits outside the lock.
- **Environment variables:**
  - `KV_REST_API_URL` / `KV_REST_API_TOKEN` (or the `UPSTASH_*` equivalents): Upstash, used by `/api/config`, `/api/annotations` and `/api/clicks`. Without them every endpoint reports `configured: false`.
  - `VITE_SITE_PASSWORD`: overrides the default site password.
  - `VITE_PRODUCTION_URL`, `VITE_STAGING_URL`: optional cross-links in `/__demo`.
- **CI:** `.github/workflows/ci.yml` runs typecheck, lint, test and build on
  every push to the web branches. A red run is never promoted.

---

## 4 · Where things stand right now

**State as of J370 / U274** (16 Dec 2026). This line is checked by `src/guides/records.test.ts`: it must name the latest J and U, so §4 is rewritten with every request (owner, J214: "HANDOFF must be done and never fall behind again"; repeated J292: "always do this").

**Start a cold session with `docs/HANDOFF-AI-2026-12-15.md`** (it supersedes the 10 Dec and 9 Dec snapshots), then this section.

**Newest (J370 / U274, 16 Dec, consumer, staging, v13 only):** the business owner said Journey and Plan were the same content twice and Progress felt overwhelming. v13 Progress is now two tabs: Overview, in Aurelia's voice (`AiVoiceV13`, `aiVoice.ts`: What I noticed with a source line, Did I get that right? stored in `aurelia.v13.noticedFeedback`, What I'll adjust next from `steer()`, one next step, a quiet Data sources row that opens the sources view with a Progress back link), and Journeys (`JourneysV13`, `journeys.ts`: the daily check-in once, then one card per journey with a plain name, Chapter N of M, one soft bar, a status word and Continue; the plan, chapters, what helped, Talk about this in chat and Remove in its V13Dialog). The First time / Active / Rough switch is a collapsed Preview state menu at the foot. Every v13 chat has a Summary (`ChatSummaryV13`, `chatSummary.ts`) from the header and each Recent row; reopened threads keep what they made (`withStored`). A106.

**Before that (J369 / U273, 15 Dec, consumer, staging, v13 only):** the product owner's ask on v13 Home and Progress: the "Start from a feeling" photo shelf is removed (`StartFromFeelingV13.tsx` deleted, the feeling chips stay); the hero has a fixed height (the Identity AKP personal line is always present, without a name when signed out, `h-18` + `truncate`; the headline is `line-clamp-2 min-h-[2lh]` with a break after the cycling word, so it is two lines at 402 and 1280); "Your numbers" shows a fixed Example set (`v13SampleNumberRows()` in `src/v13/homeNumbers.ts`: 4 of 5 pleasant, +0.5 lifting, 42 min, 6 chapters) with an "Example" chip until the first check-in; Progress → Overview's "About this" button is replaced by the sentence as a 12px caption under Watch your month. Previews `create`, `home-numbers`, `progress-overview-calm` recaptured. Not on production.

**Before that (J368 / U272, 15 Dec, consumer, staging, v13 only):** the product owner's ask: v13 Home's "Recent" lists the person's own last three chats (`src/v13/RecentChatsV13.tsx`, records in `src/v13/recentChats.ts`, written by v13 `/chat` into `aurelia.v13.recentChats`, reopened at `/chat?thread=<id>`), with one quiet line when empty; "Your numbers" and Need someone now? / Explore other sessions moved to the bottom of the page as on v12.4; Progress → Journey details (each journey, When you tend to dip, Full trajectory & check-ins) open `src/v13/V13Dialog.tsx` (portal; sheet below `lg`, dialog from `lg`; focus trap, Escape, backdrop, focus return) with "Talk about this in chat" (`/chat?state=empty&from=journey&ask=…`, pre-filled, not sent). Previews in Changelog 02/09 and the v13 version dialog. Not on `web_prod`.

**Before that (J365 to J367 / U271, 15 Dec, docs only):** the product owner asked "Is everything recorded?" ahead of a possible hand-over to another AI. Done: `docs/HANDOFF-AI-2026-12-15.md` (about 127 KB, supersedes the 10 Dec file, which now points to it): branches (`web_app` = `admin_cms` = `9d30f79` or later, `web_prod` `1a2d424`, 156 commits behind), every standing rule, the traps learned (parallel agents renumbering, the 150 KB preview limit, media never precached, v13 branching, the review pen), the admin inventory, design versions v1 to v13 (v11 is the scored design, `CURRENT_DESIGN = 11`; v12.1 to 12.4 are explorations with no direction chosen; v13 is built on v8 and is where the business owner's asks A101 to A104 land), the current numbers verified in code (simulated market validation 6 of 6 on v11, North Star 68 of 90, simulation quality 79, thinking 96, built 73, production 2, AKP backend 100, StateFlip plans 125 of 125 of which 118 are model-composed and await wellness review, UX readiness 81 computed), the ledger A1 to A105, open items and 15 pending decisions. The chat-only answers are now entries: J365 (status check: `admin_cms` lag found, fixed by J361), J366 (the business owner's WhatsApp "No for is the way to go no?", read as "No, four is the way to go": keep four bottom tabs, A105, no code change) and J367 (this). O63 to O65 are marked addressed by v11 (J358); O66 to O68 are new. Nothing in the app changed.

**Before that (J364 / U270, 15 Dec, consumer, staging, v13 only):** the business owner's ask: the v13 Discover hero card shows their image as the poster and plays their film inline with sound on tap (`src/v13/DiscoverHeroVideoV13.tsx`). Media lives in `public/media/v13/` (MP4 5.9 MB, poster 103 KB), `preload="none"`, no autoplay, and `media/**` is in the service worker's `globIgnores`, so it is never precached. v1–v12 and the other v13 cards unchanged. `admin_cms` fast-forwarded with this push; `web_prod` untouched.

**Before that (J363 / U269, 15 Dec, consumer, staging, v13 only):** the business owner's ask: v13 Progress → Overview is one calm story (`src/v13/CalmOverviewV13.tsx`, copy in `src/v13/calmOverview.ts`): greeting in plain words, a soft curve without numbers (4 weeks ago → now, where you're heading), two facts, one next step, for First time, Active and Rough; the range toggle, points, scale, guide and stat cards left the Overview, patterns and the full trajectory moved to Journey, the source line is a tiny note, and the state switcher sits under the title. Previews in Changelog 06/07 and the v13 version dialog. Not on `web_prod`.

**Before that (J362 / U268, 15 Dec, consumer, staging, v13 only, signed in):** the business owner's ask: v13 Home shows the v12.4 "Your numbers" in Aurelia's light tone (`src/v13/HomeNumbersV13.tsx`, data in `homeNumbers.ts`): four rows from `aurelia.journey` check-ins with the same month totals as Me (`v13MonthTotals`), honest empty rows for a first-time person, a gentle word beside a dip, then Need someone now? and Explore other sessions, above the composer. Signed-out Home and v1–v12 unchanged. `admin_cms` fast-forwarded with this push; `web_prod` untouched.

**Before that (J361 / U267, 15 Dec, consumer, staging, v13 only):** the business owner's ask: v13's own Me uses the v12 cover layout in Aurelia's light tone (`src/v13/MeCoverV13.tsx`): sanctuary photo with a scrim and gold wash, avatar on a gold ring, This month (from `aurelia.journey`) and Working on cards, gold edit button; v1–v12 unchanged. `admin_cms` fast-forwarded with this push; `web_prod` untouched.

**Before that (J359–J360 / U265–U266, 14–15 Dec, code, consumer + admin, staging only):** **Design v13** (`RELEASES.uiV13`, branched off v8; `isV9Branch` keeps `useV9`…`useV12` false on 13) is on `web_app`: Create/Home with Identity AKP hints, a "Start from a feeling" shelf and feeling chips that turn into a sticky Start Session Chat (shareable `/chat` params, `src/v13/chatParams.ts`), a signed-out sticky bar with 20 s ambient audio and no bottom nav; Discover with trusted creators, live sessions, inline audio preview and intent search; Progress with an in-page v1–v4 switcher (Overview / Journey / Plan, spline graphs, rough and first-time states, data-source toggles with disconnect protection in `sourceGuard.ts`, a 6-week plan, `StoryV13`). **AI Brain v9** (admin only): thinking 70 → 96, built 53 → 73, AKP backend 95 → 100, 125 of 125 StateFlips have a chapter plan (7 curated, 118 model-composed and labelled awaiting wellness review), AKP strategic sections on the Dashboard; simulation quality 79 and production 2 do not move. Admin also gained the Competitor Research report with A4 PDF, `/admin/versions/v13` (30 real screenshots + print), one `/admin/changelog` page for v6–v13 (U266 put it second in the sidebar with a `v13` badge), editorial report typography and SVG charts on all 9 Reports. The Dashboard still scores **v11** as `CURRENT_DESIGN`; v13 is not scored yet. `admin_cms` is still at `d419e8f` (not fast-forwarded), `web_prod` untouched. The records for U265 / U266 were written late (15 Dec). Detail: `docs/research/v13-design-notes.md`, `docs/research/admin-akp-dashboard-v9.md`.

**Before that (J358 / U264, 12 Dec, code, consumer + admin, staging only):** Design v11 (`RELEASES.uiV11`) and Design v12.1–12.4 (`RELEASES.uiV12`) landed on staging (`web_app` and `admin_cms`; `web_prod` untouched). **v11** adds market-validation UX (rhythm without guilt, 3-min welcome back, learning `.ics` reminder, real monthly recap from own check-ins, UpgradeV11 7-day trial, indirect crisis detection 12/12 probes, dialog semantics on check-in) and becomes `CURRENT_DESIGN = 11` across Dashboard and scoring models: simulated market validation 6/6 (pays 16.6%, 0 safety misses; v11 uplifts labelled assumed), North Star 68/90, D7 11.3%, feels better 60.4%, simulation quality 79, thinking 70, production 2, UX readiness 80/100, and 7 of 125 StateFlips with chapter plans (added `SF-REL-01`, `SF-PHY-09`, `SF-PHY-07`). **v12.1–12.4** (Paper, Night, Cover, Constellation) delivers four quiet-luxury minimalist explorations across the whole consumer app — signed-out Home (`WelcomeHomeV12`), Sign In (`SignInV12`), Auth/Onboarding dark & light tokens, Today (`TodayV12`), Discover (`DiscoverV12`), Chat (`ChatWelcomeV12` + 56px capsule), Progress (`CareProgressV12` + unified `SoftCloseV12`), Player breathing aura, Me (`MeCoverV12`), Library (`LibraryV12`), Session Detail (`SessionDetailV12`), Upgrade (`UpgradeV12`), Daily Check-in (`DailyCheckInV12`), and frosted TabBar — with warm travertine alabaster (`12.1`/`12.3`), full app-wide obsidian dark (`12.2`/`12.4`, keeping `--color-text-inverse` white), 10 bespoke editorial `.webp` photos with zero people on personal surfaces, and a procedural golden WebGL spiral constellation in `12.4`. Dashboard continues scoring v11 while v12.1–12.4 remain explorations. Research: `docs/research/v11-words-on-screen.md`, `docs/research/v12-warmth-explorations.md`.

**Before that (J353 to J357, 11 Dec, docs only, no U):** five product-owner questions answered in chat on 10-11 Dec were logged late, each with its own `docs/requests/` file. J353: v11 is not planned (v10 = the 7 approved features; candidates and the pick-by-furthest-goal proposal in O60). J354: simulation quality / readiness 100% is not the goal (80-85 and about 20-30 are enough); validation criteria and the 6-8 week concierge pilot (about $15-40k) await the business owner (O61). J355: simulated market validation is pre-validation, built in J352. J356: landing pages are done (J223 to J233), A34 stays open. J357: the handoff is current through J352 / U263. Open items O62 to O65 added from J352 (D7/D30 definition, two missed crisis phrases, check-in sheet accessibility, Plus offer for "pays").

**Before that (J352 / U263, 11 Dec, code, admin, staging only):** the Dashboard has four new sections (`RELEASES.dashValidation`), each computed by a pure tested module with an i drawer, design v10 first and production v5 beside it. **Simulated market validation** (`marketValidation.ts`): a seeded day-by-day journey (days 0–36) for the 1,000 persona v5 agents, 20 seeds, six criteria against productGoals: 4 of 6 pass on v10 (very disappointed 68.0%, D7 36.8%, D30 16.0%, feels better 71.3%; pays 13.0% and 2 safety-probe misses fail) and 4 of 6 on v5; calibrated on a generic meditation app to Adjust (D1 9.9%, D7 3.6%, D30 1.2%) and RevenueCat (2.1% download to paid), factor 0.48, mean absolute error 0.47 pts; sensitivity; Export PDF at `/admin/brain-dashboard/market-validation/print`. **UX readiness** (`uxReadiness.ts`) 81. **Persona satisfaction** +3 per persona v5 → v10. **Feature readiness**: no backend and no review anywhere. Research `docs/research/simulated-market-validation.md`.

**Before that (J351 / U262, 11 Dec, code, admin, staging only):** the scores are computed on design v10, the current design with the approved features on screen, instead of production v3 (staging v5), which stays beside it as "Live on production (v5)". `buyerSim.ts` takes a `ScoreDesign` (`CURRENT_DESIGN = 10`, `LIVE_DESIGN = 3`); `V10_OFFERS` describes each v10 screen with its credit, and mock screens (no real generation, example readings, example month, unreviewed rules) count at half weight and never improve a step. v5 → v10 (simulated): North Star 35 → 61, activation 88.9% (unchanged), completion 53.1% → 62.5%, D7 6.5% → 10.4%, D30 2.6% → 4.4%, feels better 54.5% → 58.4%, very disappointed 43.3% → 51.2%, Plus 9.0% → 12.8%, free limit 15.2% → 21.9%, simulation quality 74 → 77, thinking 69 → 70, design maturity 52 → 53, production readiness 2 (unchanged). Verdicts unchanged (StateFlip for every brief Met, six Not met), reasons now read on v10. Dashboard, Product goals, Predictions (design selector) and the shipped report show both. Report `docs/research/scoring-by-design-version.md`.

**Before that (J350 / U261, 10 Dec, code, staging only):** the seven approved features are on screen as design v10 = v9 + approved features (`RELEASES.uiV10`, staging only, picker → v10): onboarding is the first chapter in three minutes with an honest wait and the route to care; a plan in plain words for every brief on Create and chat; the steering check-in over your own chapter (fills the daily check-in); pace, one .ics reminder and health notes in Settings; Get help now (`/help-now`) in Me and chat and safety notes on Session details; the proactive opener recommends the plan chapter; Progress's story is the monthly recap; Next for you on Create. Screens in `src/v10/`, lazy only. Admin → v10 before / after. Scores re-run: nothing moves (buyer agents read production v3; North Star 35, quality 74, production 2). Report: `docs/research/v10-approved-features.md`.

**Before that (J349 / U260, 10 Dec, code, staging only):** the seven approved What's next features (A99) are built on the model side as pure, tested modules (part 1 of 2; the consumer screens are design v10, part 2). `SHIPPED` in `productGoals.ts` lists them as "Shipped (sim)" and the models read it: simulation quality 66 → 74 (fallbacks 307 → 0, the contraindication list and pacing modes), thinking 67 → 69, design maturity 49 → 52, StateFlips with a chapter plan 1 → 4, production readiness stays 2 and the North Star stays 35 (no screen and no backend shipped). Loop verdicts: StateFlip for every brief **Met**; first chapter, safety, check-in, pacing, proactive and recap **Not met**, each with its reason. The app imports the brain from `src/brain/index.ts`. Admin: Dashboard and What's next show the shipped report, Chapters the new plans, the Wellness simulator a safety screen demo. Plans and crisis wording wait for the wellness reviewer and the clinical lead. Report: `docs/research/approved-features-build.md`.

**Before that (J348 / U259, 10 Dec, docs plus one test):** the product owner set a new standing rule: every request or change has its own `.md` file, so other people and agents can read it. Done: `docs/requests/` with a README (the convention and the fixed template), `INDEX.md` (newest first), a file for J300 to J347 built from the journal, update log, CHANGE-LOG, research documents and git (J306 to J308 do not exist), generated stubs for J001 to J299, and this request's own file `J348-requests-folder.md`. `src/guides/records.test.ts` now fails when a journal id from J300 on has no `docs/requests/J###-*.md`, has two, or is missing from INDEX.md. The rule is in CLAUDE.md, AI-KNOWLEDGE, HANDOFF §2 (rule 15) and HANDOFF-AI-2026-12-10 §2 (rule 19). Nothing in the app changed; staging and production are as they were. **From now on every request writes its file in the same push as its J row.**

**Before that (J347 / U258, 10 Dec, docs plus one data change):** the product owner asked for all memory and context to be complete, very detailed and current for a possible hand-over to another AI. Done: `docs/HANDOFF-AI-2026-12-10.md` (about 100 KB: orientation and the deploy check, every standing rule with its intent, workflow and traps, the full admin and consumer inventory, key models and values, the reports and how to rebuild them, every A-row, decisions, prioritised next steps, the local WIP branches in detail, verification, paths); CLAUDE.md, AI-KNOWLEDGE and this section updated. **The same day the business owner approved the recommended features** (A99, O59): the seven What's next features and the Feature review v2 top seven are "Approved, next to build" (new `LoopStatus` value `'approved'` in `productGoals.ts`; `AppFeature.approved`, `APPROVAL` and `approvedFeatures()` in `featureReviewV2.ts`; the tag shows in the What's next loop table and the Feature review table and key facts; tests updated). Nothing is built yet; the build order is the product owner's call (recommended start: StateFlip plans for stress, anxiety and low mood, the safety screen and contraindications, the three-question first chapter). The static `2026-12-10-feature-review.pdf` predates the tag and should be rebuilt before it is sent.

**Where things stand (10 Dec 2026), by area.**
- **Overview group (all staging only, flags in `releases.ts`):** Dashboard (v5; scored on design v10 since U262: thinking 70, production 2, simulation quality 77, design maturity 53; goals strip with the North Star 61 of 90 on v10, 35 live on production (v5); per-1,000 strip; champions tile), Product goals (23 goals in seven groups, `productGoals.ts` the only home of targets), Predictions (average chance per target 13% to 25%; output per dollar x10.5 stage 1 to 3), Roadmap v4 (six views, Aurelia Pro lane, Export PDF at `/admin/roadmap/print`, CSV, 30-page static PDF), What's next (seven features, 12 competitors, nine draft scripts), Feature review v2 (21 features, simulated impact, mockups, PDF), Command Center, AI brain model, Big picture.
- **Knowledge and wellness model:** AKP 3.0 (core 1,549 / extended 1,534 / dormant 975; export contract; AKP readiness 95, chapter data 51 the one failing check), AKP Explorer, Champions (500, 57% effectiveness), AKP Insights, AKPs, Dictionary v3; StateFlips (and depth), Wellness simulator (media and sound script, champion badges, repetition markers), Chapters with Repetition (sleep 75 to 71 days), session builder, therapeutic funnel, Wellness map. Integrations: API Hub v7 (22 suppliers, 7 tasks), AI speed and quality (Fast preset 23 s P50 / 34 s P95, $0.21 a session).
- **Consumer app:** design versions v1 to v10 (v10 = v9 + the seven approved features, U261, `uiV10`); production offers its own three (production v1 = staging v3, v2 = v4, v3 = v5, the default); v6 to v9 are staging only (`uiV6` to `uiV9`); v8 = collectible card deck and proactive chat mock; v9 = simplicity (three onboarding questions, no coins, one Progress view with chapter blocks and detail, 678 to 433 words, -36%); the daily check-in opens only after the first chat message of the day. The v9 "For you" to "Next for you" rework (options A and B) is undecided.
- **Production:** `web_prod` is at `1a2d424` (J288), 125 commits behind `web_app`; `aureliaprod` probably still serves `4a26cab`; nothing from U206 onward is on production. A production release is pending and only on an explicit "naikan ke prod".
- **Paused work (local only, never push):** `p1-predict` is superseded by U251 (safe to delete); `p2-brain` 982ac2d (Brain depth: A40, A26, A25) and `p3-product` f5bac2f (nudge features, DP gates, Wellness map citation check: A45, A58, A12) are described in detail in section 11 of the 10 Dec snapshot.
- **Pending decisions (all waiting):** funnel targets and the 10 metrics; the "pays" definition and the timing of "very disappointed"; Aurelia Pro go / no-go and pricing; repetition as the live plan; the Backend API Plan v2 PDF (never read); when backend work and the pilot start; the v9 "Next for you" rework; the production release.
- **Next steps in order:** build the approved features; AKP review of "Sensual bliss" (anxiety's first pick); the A90 PDF update; the p2 / p3 WIP; the A92 version-update model; dark-mode contrast checks on the new pages; stories on `storybook`; a mobile pass on `mobile_app`.

Recent history in one line each (full text in §17 and the journal): J346 / U257 weekly delivery report PDF; J345 / U256 Roadmap export (PDF report, CSV, static PDF); J344 / U255 Roadmap v3, Aurelia Pro; J343 / U254 Feature review v2; J342 / U253 AI speed and quality and Champions; J341 / U252 chapter repetition model; J340 / U251 Predictions and per-1,000; J339 / U250 v9 dialog, shifts and chapter blocks; J338 / U249 Product goals; J337 / U248 What's next; J336 / U247 version dialog previews; J335 / U246 Wellness simulator media and script; J334 / U245 daily check-in gate and v9 Progress analytics; J333 / U244 design v9; J332 / U243 proactive chat; J331 / U242 AKP 3.0 redesign; J329 / U240 AKP export, orphans, meaning matches (readiness 95); J328 / U239 simulation quality; J327 / U238 Wellness simulator; J326 / U237 Feature review; J325 / U236 the 9 Dec handoff; J324 / U235 density, two readiness numbers, two-level menu; J323 / U234 Roadmap v2; J312 / U223 AKP 3.0; J311 / U222 v8; J305 / U218 AKP Explorer; J304 / U217 StateFlip depth; J301 / U216 next steps; J299 / U214 AKP 2.1 PDF; J298 / U213 AKP Insights.

### 4.1 Branches, SHAs and what is actually live

| Branch / site | Commit | Notes |
| --- | --- | --- |
| `web_app` = `admin_cms` (staging) | check `git log --oneline -1 origin/web_app origin/admin_cms` | Always equal. |
| `web_prod` (production branch) | `1a2d424` "Logs J288: all to production" | Moves only on request, fast-forward only. 125 commits behind `web_app` on 10 Dec. Holds everything through U205 only. |
| **Production site** (Vercel `aureliaprod`) | **probably still `4a26cab`** (Logs J280) | The newest statuses on `web_prod` (`1a2d424`) are the 4 Dec "Deployment rate limited" failures and no later success is recorded, so U203 to U205 are on the branch but may not be live. Confirm with the admin header's Updated chip on the production site, then redeploy `aureliaprod` from `web_prod` (Vercel dashboard, or one new push on request). |
| **Staging site** (Vercel `aureliamobile`) | the newest `web_app` commit | Deploys completed normally on 10 Dec. |
| `mobile_app`, `storybook` | stopped at 27 Sep | See §4.7. |

**Feature notes (newest first, from earlier requests):**

**StateFlip depth** (U217, J304; staging only, `RELEASES.stateFlipDepth`; A3, A52, A31 on staging): StateFlips → Any StateFlip (`/admin/stateflips?tab=detail&view=any&flip=<id>`) picks any of the 125 and shows the trajectory (sliders: start score, minutes a day, days a week, price tier; X/Y/Z; chapters, days, weeks, journey cost, cost per StateFlip, chance), then each chapter's cost and predicted uplift, marginal cost per point by phase and today vs the repetitions proposal. Every StateFlip drawer carries the trajectory. The Cost report's metric lines (`#metric-lines-time`) and the Reports overview add a chapters/weeks view. Data in `src/admin/data/stateFlipDepth.ts`; it only reads the model, and `stateFlipDepth.live.test.ts` snapshots the live outputs (42 chapters, 65 days, $17.65, 49%, every StateFlip's group numbers). Only sleep has an AKP plan per chapter; the others are labelled model path. Waiting on: the business owner's view; production on request.
**AKP 3.0** (U223, J312; staging only, `RELEASES.akp3`): /admin/akp-3 is the one AKP view: the red-team roast of 2.1 (`docs/research/akp-red-team.md`, 14 findings) and its fixes as a view over the live catalogue (`src/admin/data/akp3/`): core 1,549 / extended 1,415 / dormant 1,094, naming v2 adopted, evidence 0 / 1,589 / 2,469, 0 reviewed, Business 16 dimensions, Marketing inside Brand, Phase. Proposals 1.0/2.0/2.1 are off the menu and redirect there on staging; production still shows them.

**AKP Explorer** (U218, J305; staging only, `RELEASES.akpExplorer`; A37 "draft on staging"): /admin/akp-explorer is the admin version of the business owner's prototype AKP Graph Explorer. Graph explorer: the whole catalogue filtered by media, universal layer, function, source, StateFlips served and connection type, his four tiles (4,058 AKPs / 3,938 links, 116 cross-modality links, 1,763 underused, snapshots), a connected slice of up to 60 AKPs in the shared AkpGraph (drag-to-link with undo, edit drawer, pan fix, minimap; phone = list), snapshots saved per browser. Health monitor: 8 checks, 2 good / 1 warning / 5 critical (orphans 383; media AKPs in no StateFlip or chapter 1,042 of 1,985; names over four words 1,022, naming v2 would fix 2,601; duplicates 4; no evidence 1,779; reviewed 0 of 4,024) and Foundation 1,000 by function × layer. Version history: 1,046 + 2,060 + 737 + 215 = 4,058 with dates, admin edits by day, naming v2 prepared · not live, a version diff and per-AKP ids. All counts from `akpExplorer.ts`; /admin/akps unchanged.

**Design v8** (U222, J311; staging only, `RELEASES.uiV8`; A93 and A95 “draft on staging”): v7 + a card-based, simple consumer experience. Progress → Journey opens the “Your journey” story (six Wrapped-style cards, flip card for the top technique, Share) and the For you swipe deck; Plan and Data sources lose their paragraphs (details behind More). Each feature is wired to an MVP metric with an assumed uplift: Admin → v8 before / after (`/admin/versions/v8`). Deferred: the lead’s Figma patterns for the swipe cards. Not on production.

**Next steps toward market-fit validation** (U216, J301; docs only): the business owner asked what comes next for the AI brain and Admin "for MVP market fit validation". Answer: `docs/research/next-steps-ai-brain-admin.md`. Headline: stop adding simulation, build the thinnest real loop and run a pilot. Phase 1 (weeks 1–4) admin sign-in (P0), minimum backend (accounts, consent, check-ins, exposure log, payments), real session production with a human spot-check, safety layer, ISI/PHQ-4 measures, DPIA and claims, an evaluation harness; Phase 2 (weeks 5–10) 60–100 people on sleep plus one employer cohort of 30–50 seats; Phase 3 (weeks 11–12) read results against preset go/iterate/pivot rules (Sean Ellis ≥ 40%, week-4 retention ≥ 25%, ISI −6 in ≥ 50% of completers, ≥ 15% pay, zero safety misses). Waiting on the business owner's 8 pilot decisions (O58).

**AKP 2.1 report (PDF)** (U214, J299; rebuilt U216, J301; docs only): `docs/reports/2026-12-05-akp-2-1-report.pdf` (24 pages since U216, with its HTML; adds AI suppliers per function, the re-plan chart's planned path, and the closing section "What comes next") is the business owner's full explanation of AKP 2.1 and everything he asked before: structure 26 → 39, Wellness depth, Business 18, naming v2, chapters and Phases, repetitions 65 vs 79 days, how a session is built, AKP Insights, personas v4/v5, buyer agent v2/v3, features on 2.1, the four simulator cases, what got better, modelled vs measured and 13 decisions with our defaults. Rebuild with `node scripts/report/build-akp-2-1-report.mjs` (reads `scripts/report/akp-2-1-data.json`; recompute that JSON from the modules if the model changes, never edit figures by hand). Waiting on: the product owner to send it, his answers to the decisions page.

**AKP Insights** (U213, J298; staging only, `RELEASES.akpInsights`; A84–A86 "draft on staging"): /admin/akp-insights answers the business owner's 5 Dec ask for sleep: the outcome from the one model (591 listening min, 65 days, 42 chapters, $17.65 ≈ €15.18 at an assumed 0.86 EUR/USD, 49%) beside his example (150 min, 24 days, 33 chapters, €25), a modelled attribution of each chapter's uplift to its AKPs (`akpInsights.ts`, `ROLE_SHARE` by role and phase: top Relaxation Routines 7.15 of 60.7 points), 5 AKPs per chapter (2 script, 1 voice, 1 music, 1 image, 0 video), the AKP journey by Phase, the causal network (20 nodes, 58 links, chapter scrubber, media/layer filters) and the AI Judge with 3 modelled synergy pairs. Only sleep has AKPs per chapter, so no StateFlip picker. Waiting on his review; production only on request.

**Prepared for approval** (U211, J295; U212, J296 added `features` — the MVP set and AKP readiness on 2.1, same 7 features, 458 AKPs needed — and `buyers` — buyer agent v3 prepared on persona v5, 289/1,000 vs v2's 294/975; both sites, `RELEASES.nextPrep`, URL only, no menu entry): /admin/next lists work built ahead of the business owner's yes, from `src/admin/next/registry.ts` (other agents add packages there). Universal naming v2 (/admin/next/naming): 2.1 ids for all 4,058 AKPs (2,642 change: Wellness gets the sub-branch, Business the 18 dimensions) and 2,601 fixed names, the live catalogue proven untouched by test. Chapter model explained (/admin/next/chapters): one chapter, the three Phases, today vs the repetitions proposal (sleep 65 → 79 days, same chapters and minutes). Nothing switches on until he approves 2.1, the word Phase and the repetitions rules.

**Simulator** (U210, J294; both sites, `RELEASES.simulator`): /simulator explains how Aurelia works end to end for clients and investors: four cases from the model (sleep, stress, employer-invited burnout, a worse check-in re-planned), each a step-through with a phone mock and the system diagram, an end state, the four-layer overview and Present mode. Reachable by URL only: behind the site lock, noindex, linked from no menu, wiki or admin nav.

**Persona set v5** (U206, J289; staging, `RELEASES.personasV5`; A80): /admin/personas opens on set v5 on staging: 1,000 people generated from the business owner's 195 Audience CNN clusters (assumption: clusters are the targeting layer above, AUD-1 open), each with his onboarding answers placing them back in their type (tested), his or drafted states, two StateFlips (67 clusters on a marked fallback) and a buyer side; "What changed from v4" compares the same six measures. Set v4 untouched. Buyer agent v2 not switched to v5 yet (a v3, on request). Assumptions: `docs/briefs/2026-12-04-persona-v5-assumptions.md`. Committed locally, not pushed (Vercel deploy limit).

How to check (newest status first; `aureliaprod` = production project, `aureliamobile` = staging project; `aureliaprod` also builds `web_app` as a preview, which is not production):

```bash
gh api repos/sandmanz26/aureliamobile/commits/$(git rev-parse origin/web_prod)/statuses \
  --jq '.[] | "\(.context) \(.state) \(.description) \(.created_at)"'
```

The admin header's "Updated <date time>" chip (U187, U202) and the `/__demo` "This build" panel show the commit a site is really serving; the business owner checks the chip on his phone. If the commit matches and a screen still looks old, the Reload toast (`UpdatePrompt`) has not been tapped.

### 4.2 Every `RELEASES` flag (`src/versions/releases.ts`)

`true` = on for staging and production. `BUILD.environment !== 'production'` = staging only. `false` = off everywhere.

| Flag | State | What it gates |
| --- | --- | --- |
| `chapterCard` | both | One Chapter card + Review sheet instead of the fanned deck (consumer) |
| `personalJourneys` | both | Personal journeys on Explore and the story page |
| `dailyCheckIn` | both | Daily check-in and Journal (J079) |
| `simplePlayer` | both | Simplified Player (J080) |
| `analysisV2` | both | Analysis redesign: mood-face chart, "What helped me?" (J082) |
| `aboutPage` | both | Session About page in every version (J083) |
| `journeyTags` | both | Tags, review, coverage in Admin → User journey |
| `sidebarRail` | both | Desktop sidebar that folds to an icon rail |
| `personas` | both | Admin → Personas |
| `buyerAgent` | both | Older Buyer agent runs page (hidden from the rail) |
| `businessFunnel` | both | Admin → Business funnel |
| `reports` | both | Admin → Reports (Buyer agent, Combination, …) |
| `therapeuticMaps` | both | Therapeutic map and Wellness map |
| `reportMetrics` | both | Reports → Number checks |
| `stateFlips` | both | Admin → StateFlips |
| `adminNav2` | both | The regrouped admin rail, Summary/Detail tabs |
| `buyerTestList` | both (U200) | Buyer agent report: every test newest first with drawers |
| `buyerAgentV2` | both (U200) | Buyer agent v1 ↔ v2 switch and v2 |
| `retreatLanding` | both | /landing1–3 retreat wireframes |
| `retreatLandingV4` | both | /landing4 (v1 + brand + the guide's real photo) |
| `challenges` | **off everywhere** | Consumer challenge entry points (removed from MVP, J225) |
| `chapters` | both (U200) | Admin → Chapters (chapter unit, time model, Coach Planner simulator) |
| `akpProposal` | both | AKP proposal 1.0 |
| `uiV6` | **staging only** | Design v6 (Data sources list, Progress analytics) + /admin/versions/v6 |
| `uiV7` | **staging only** | Design v7 (Coach Planner in the app) + /admin/versions/v7 |
| `akpProposal2` | both | AKP proposal 2.0 |
| `akpProposal21` | both (U200) | AKP proposal 2.1 |
| `akpImportData` | both | The 952 imported AKPs (PathAtlas 737 + Brand 215): catalogue 4,058, not 3,106 |
| `akpUpdate` | both (U200) | /admin/akps List / Tree / Media pipeline views |
| `mediaFrameworks` | both (U186) | How a session is built → Voice, Music, Image, Video, Assembly |
| `approvalSections` | **off everywhere** | "Ready for your approval" / "Your decisions" boxes (he decides in chat, J249) |
| `adminHelp` | both (U200) | Admin header Help drawer |
| `bigPicture` | both (U200) | Admin → Big picture |
| `commandCenter` | both (U200) | Admin → Command Center |
| `competitorsReport` | both (U200) | Reports → Competitors |
| `apiHub` | both (U200) | Admin → API Hub + AI-model tournament simulation |
| `elementVersions` | both (U200) | Version chip ("v4 · 4 Dec · was v3") on admin pages |
| `audienceCnn` | both (U200) | Audience CNN on top of Personas |
| `personasV5` | **staging only** | Persona set v5 and the v4 ↔ v5 switch on Personas |
| `akpInsights` | **staging only** (U213) | Admin → AKP Insights |
| `akp3` | **staging only** (U223) | Admin → AKP 3.0; hides and redirects AKP proposals 1.0/2.0/2.1; 3.0 ids/names on AKPs, Explorer, Insights, Big picture |
| `akpExplorer` | **staging only** (U218) | Admin → AKP Explorer (graph filters, health monitor, version history) |
| `uiV8` | **staging only** (U222) | Design v8: Journey story, For you swipe deck, simpler Plan/Data sources; Admin → v8 before / after |
| `stateFlipDepth` | **staging only** (U217) | StateFlips → Any StateFlip trajectory with sliders, chapter economics, metric lines by chapters or weeks |
| `brainDashboard` | **staging only** (U226) | Admin → Dashboard: model thinking readiness, production readiness, design maturity, AKP readiness, blockers |
| `dashValidation` | **staging only** (U263) | Admin → Dashboard: simulated market validation (with its print route), UX readiness, persona satisfaction, feature readiness |
| `roadmap` | **staging only** (U232, U234) | Admin → Roadmap v2 (six views) |
| `nextPrep` | both, URL only (U211) | `/admin/next` prepared packages (naming v2, chapter model, features on 2.1, buyer agent v3); in no menu |
| `simulator` | both, URL only (U210) | `/simulator` explainer for clients and investors; behind the site lock, noindex, linked from nowhere |

Staging only today: `uiV6`, `uiV7`, `uiV8` (mobile app design versions, frozen for production), `personasV5`, `akpInsights`, `stateFlipDepth`, `akpExplorer`, `akp3`, `brainDashboard` and `roadmap`. Production only moves them on an explicit request. `challenges` and `approvalSections` are off everywhere.

### 4.3 Admin page inventory

Rail order (NAV2 in `src/admin/AdminLayout.tsx`). "Both" = staging and production (production shows the version as of `4a26cab` until the redeploy). Version = the chip from `src/admin/data/elementVersions.ts` (— = no chip).

| Page | Path | Purpose | Sites | Version |
| --- | --- | --- | --- | --- |
| Start here | `/admin` | Reading order, the business owner's asks with status (from EUGENE-CONTEXT §0), which figures are sample data | both | — |
| Dashboard | `/admin/brain-dashboard` | Model thinking readiness 65, production readiness 2, design maturity 49, AKP readiness 84 (backend-consumable), blockers, validation checklist (not counted) | **staging** | v4 |
| Roadmap | `/admin/roadmap` | Roadmap v2: six views, phases, budgets, gates, seven worst-case branches, go-to-market | **staging** | v2 |
| AKP 3.0 | `/admin/akp-3` | Final AKP structure: core 1,549 / extended 1,415 / dormant 1,094, red team, naming v2 | **staging** | — |
| Command Center | `/admin/command-center` | Smallest feature set that reaches the MVP targets and the AKPs behind it (simulated) | both | v1 |
| API Hub | `/admin/api-hub` | AI suppliers per task (list prices), tiles 4 a row, AI-model tournament simulation | both (v7 on staging) | v7 |
| Big picture | `/admin/big-picture` | The vocabulary as diagrams and node trees | both | v4 |
| Dictionary | `/admin/dictionary` | Plain meanings (from `glossary.ts`) | both | — |
| AI brain overview | `/admin/ai-brain` | Five functions, share of each MVP target reached, feature ranking, weekly report | both | — |
| AKPs | `/admin/akps` | 4,058 AKPs: list, tree, media pipeline, graph, edit, export | both | v7 |
| AKP Insights | `/admin/akp-insights` | Sleep: what each AKP adds (modelled), AKPs per chapter across 5 media, AKP journey, causal network by chapter, AI Judge and synergies | **staging** | v1 |
| AKP Explorer | `/admin/akp-explorer` | Whole catalogue as a filterable graph with snapshots, AKP Health Monitor, AKP Version History | **staging** | v1 |
| AKP proposal 1.0 | `/admin/akp-proposal` | Simplification proposal (frozen at 3,106) | both | 1.0 (simpler) |
| AKP proposal 2.0 | `/admin/akp-proposal-2` | 1.0 → 2.0, universal naming and knowledge trees | both | 2.0 |
| AKP proposal 2.1 | `/admin/akp-proposal-2-1` | 2.0 → 2.1: his five questions answered in the titles | both (prod live = v2.2; v2.3–v2.4 wait on redeploy; v2.5 + U208 staging) | v2.5 |
| StateFlips | `/admin/stateflips` | Sleep in full, all 125, chapter time | both | v6 |
| Chapters | `/admin/chapters` | The chapter as the one unit, time model, Coach Planner simulator | both | v3 |
| How a session is built | `/admin/session-builder` | Meta → Path → Script → Voice … Assembly | both | v3 |
| Therapeutic funnel | `/admin/therapeutic-funnel` | Per StateFlip drop-offs and levers | both | — |
| Personas | `/admin/personas` | Audience CNN on top; persona sets v4 (both) and v5 (staging) | both (v5 staging) | v5 staging / v4 prod |
| User journey | `/admin/user-journey` | Moments, screens, tags | both | — |
| Business funnel | `/admin/business-funnel` | Visit → paying, targets, decision log | both | — |
| Wellness map | `/admin/healing-map` | Building blocks per state (route keeps old name) | both | — |
| Therapeutic map (older) | `/admin/therapeutic-map` | Replaced by Wellness map; hidden | both | — |
| Brand AKPs | `/admin/akps?family=brand` | Brand AKPs filter | both | — |
| Reports overview | `/admin/reports` | Every report | both | — |
| Buyer agent | `/admin/reports/buyer-agent` | Tests 1–9 (v1) and v2 cluster × persona | both | v2 |
| UX feedback | `/admin/reports/ux-feedback` | Feedback group | both | — |
| Combination | `/admin/reports/combination` | Journey, personas, buyers together | both | — |
| Cost | `/admin/reports/cost` | Cost to serve, cost per StateFlip | both | — |
| B2B2C | `/admin/reports/b2b2c` | Partner channels | both | — |
| Competitors | `/admin/reports/competitors` | Calm, Headspace, Waking Up | both | — |
| Number checks | `/admin/reports/metrics` | Every report number traced | both | — |
| v6 before / after | `/admin/versions/v6` | Sign-off for design v6 | **staging** | v6 |
| v7 before / after | `/admin/versions/v7` | Sign-off for design v7 | **staging** | v7 |
| v8 before / after | `/admin/versions/v8` | Design v8 with each feature wired to an MVP metric | **staging** | v8 |
| Buyer agent runs (older) | `/admin/buyer-agent` | First runs; hidden | both | — |
| Research, B2B2C research | `/wiki/research`, `/wiki/b2b2c` | Wiki links | both | — |
| Operations · sample data | `/admin/users`, `/roles`, `/moderation`, `/compliance`, `/audit`, `/sessions`, `/challenges`, `/notifications`, `/outcomes`, `/revenue`, `/pricing`, `/payments`, `/coins`, `/ai`, `/cockpit-rules`, `/signal-sources`, `/experiments`, `/settings`, `/back-office` (hidden) | The 2025-style operations modules, all mock; Help says "sample data" | both | — |
| Help drawer | header button | Per-page explanation (`pageHelp.ts`) | both | v2 |

### 4.4 Open work and pending decisions

| Item | State | Where / ID |
| --- | --- | --- |
| Production release | `web_prod` is `1a2d424`, 125 commits behind `web_app`; `aureliaprod` probably still serves `4a26cab` (the 4 Dec redeploy was rate limited). Everything from U206 on is staging only. Only on the product owner's explicit "naikan ke prod": flip the chosen flags, fast-forward, check statuses | J287, J288; `docs/HANDOFF-AI-2026-12-09.md` §9 |
| Admin audit decisions | 4 open: ids in version histories; which header chip gives way at 402px; "Layer" vs "Stage"/"Phase" for chapter stages; where his prototype figures (10,087 AKPs, 127 champions) sit | O57; OPEN-QUESTIONS VOC-1, CC-2 |
| Persona set v5 | Staging only. Assumption: clusters are the targeting layer above (AUD-1 open). **Known weakness:** each v5 person borrows a v4 body matched only on age band and gender (plus life-situation keywords where the cluster has some), so identity can sit loosely on the cluster. Buyer agent v2 still draws cluster × v4; moving it to v5 is a buyer agent v3 | J289, U206; AUD-1, AUD-5; `docs/briefs/2026-12-04-persona-v5-assumptions.md` |
| PathAtlas revision | `2026-12-04-pathatlas-cnn-1.xlsx` (same 7 tabs and row counts as the imported 3 Dec file, small cell edits) received and **not imported** | J276; re-run `scripts/akp/extract.py` on request |
| Chapter repetitions | Research drafted, not applied; chapter model unchanged | A76; CH-2; `docs/research/chapter-repetitions.md` |
| Design v6 / v7 (mobile app) | Staging only; mobile below `lg` frozen for production; sign-off pages /admin/versions/v6, v7 | A71–A75; REL-1 |
| AKP proposal 2.1 | Waiting for his reply and his Business 18 list (ours drafted) | A81; FILE-7 |
| AKP Insights | Draft on staging (U213); waiting on the business owner's review. The attribution split is our assumption; real contributions need check-ins and the AI Judge backend | A84–A86 |
| AKP review | 0 of 4,058 reviewed; review is the bottleneck for the Command Center | CC-1, AKP-9 |
| Hidden prep work | Built and hidden behind URLs, in no menu: `/simulator` (U210) and `/admin/next` (U211, U212). Do not link either from a rail or page until the business owner approves | J292–J296 |
| Pilot toward market fit | Research done (U216): 12-week plan, 3 phases; nothing starts until the business owner decides the pilot StateFlip, market/language, channel mix, team and budget, feature lock, reviewer and clinical safety lead, claims policy, simulation freeze | J301; O58; `docs/research/next-steps-ai-brain-admin.md` |
| Paused work-in-progress branches | Local only, never pushed, may be lost: `p1-predict` (6e0e187: A51, A1, A5, A59), `p2-brain` (982ac2d: A40, A26, A25), `p3-product` (f5bac2f: A45, A58, A12). Redo from the descriptions | `docs/HANDOFF-AI-2026-12-09.md` §9 |
| AKP 2.1 PDF update | Reframe the insights (A90: language finding vs depth) and add a red-team section; rebuild with `scripts/report/build-akp-2-1-report.mjs` | A90, A98 |
| Wellness simulator | Not started (A97, 6 h) | A97 |
| Forecast roadmap, backend phase | Needs the business owner's "Backend API Plan v2 (Pilot)" PDF (53 pages), not read; Roadmap v2 uses his 200-hour figure | A91 |
| AKP improvement plan | JSON export contract and schema, orphan mapping via embeddings, near-duplicate merge, metadata enrichment, chapter plans, AI-labelled contraindications, evidence tagging per core technique, coverage gaps, persona journey simulation, AKP changelog | `docs/HANDOFF-AI-2026-12-09.md` §9 |
| Menu question | Hide "Brand AKPs (drafted)"? Asked of the product owner | J324 |
| Figma patterns (deferred) | Remind the product owner about the lead's Figma patterns for the v8 swipe cards | J311 |
| Everything else for him | 58 + 7 questions, top 5 and WhatsApp block | `docs/OPEN-QUESTIONS.md` |

**People.** The product owner runs these sessions (vibe coding, wellness logic). The business owner sends the briefs and decides product direction. **The product owner's lead** is above the product owner and not always hands-on (J266); treat requests as coming from the product owner unless stated.

### 4.5 Waiting on whom

**What the business owner is waiting on (from us):**
- Production to show the 4 Dec admin fixes (U203–U205) once `aureliaprod` is redeployed; everything from U206 on (persona v5, AKP 3.0, Dashboard, Roadmap v2, v6 to v8) reaches production only when the product owner asks.
- Nothing else promised: the remaining items are drafts on the site that he reviews in chat.

**What we are waiting on from him:**
- The 8 pilot decisions from the next-steps research (O58, A89): without them the 12-week plan cannot start.
- A reply on AKP proposal 2.1 and his Business 18-dimension list (FILE-7, A81).
- Whether clusters sit above our life situations or replace them (AUD-1), and his onboarding placement logic.
- Who reviews AKPs (AKP-9, CC-1); what his 10,087 AKPs contain (CC-2).
- Decisions on Google Analytics (GA-1–GA-6), feature lock (BIZ-1, O54), the 10 metrics (MET-1, O46), retreat and B2B2C (BIZ-2, BIZ-3), suppliers (HUB-1).
- The O57 audit decisions (via the product owner).

**What we are waiting on from the product owner:** a request to move anything to production (U206–U208, v6/v7), and the O57 answers.

### 4.6 Where the history is

Everything older than this snapshot is in §17 (every J and U), `docs/WORK-JOURNAL.md` and `docs/UPDATE-LOG.md`. Feature notes per area are in `docs/AI-KNOWLEDGE.md` §9.

### 4.7 Branches that have fallen behind

- `mobile_app` (Flutter) stopped at 27 Sep. It lacks roughly U032 onward,
  including v3–v5, onboarding, tabs and offline.
- `storybook` stopped at 27 Sep. It lacks stories for, among others,
  `TabBar`, `ChapterCheckIn`, `NextChapterCard`, `FeelingProgress`, the
  taller `ChatComposer` and the admin outcomes page.
- `CHANGE-LOG.md` and `PRD.md` are meant to be identical on every branch.
  Since late September they have only been updated on
  `web_app`/`admin_cms`/`web_prod`.

---

## 5 · Stack and architecture

Full conventions are in `CLAUDE.md`. In short:

- **React 19, Vite, TypeScript, Tailwind CSS v4, React Router 7, TanStack
  Query 5, Zod 4, Vitest + Testing Library, oxlint, vite-plugin-pwa,
  three.js** (lazy, behind a flag). Node ≥ 20.19.
- **Scripts:**
  - `npm run dev` (port 5173);
  - `npm run check` = `tsc -b` + `oxlint --deny-warnings` + `vitest run` (what CI runs);
  - `npm run build`;
  - `npm run build:tokens`.
  - Use `npm run typecheck`, not `tsc --noEmit`, which checks nothing here.
- **Tailwind v4 specifics:**
  - `--spacing: 1px`, so `p-16` = 16px.
  - The radius scale is closed (0/2/4/8/12/16/24/32/full; anything else renders square).
  - Utilities order by layer, not by string order.
  - `rotate-*` sets the CSS `rotate` property.
- **Layout of `src/`:**
  - `pages/`: one file per consumer screen.
  - `admin/`: `AdminLayout`, `pages/`, `components/` (DataTable, Charts, ui), `data/` (mock, outcomes, commerce, challenges).
  - `components/`: `chat/` (cockpit), `ui/` (shared), `wellness/` (check-in, progress), `network3d/`.
  - `layouts/AppLayout.tsx`: drawer, shell, `TabBar` in v4+, floating player.
  - `lib/`: catalogue data and pure helpers (sessions, journey, onboarding, signals, people, challenges, build, http, storage, monitoring, queryClient).
  - `chat/`: cockpit state and pure data.
  - `versions/`: design versions.
  - `demo/`: `/__demo` console, flags, annotations, click insights, site lock.
  - `api/`: typed fetchers.
  - Top-level `api/`: Vercel functions `config.ts`, `annotations.ts`, `clicks.ts`, with shared code in `api/_lib`. **Never put a non-route file directly in `api/`.**
- **Foundation rules (U048):**
  - Server state through TanStack Query.
  - HTTP through `requestJson` (timeout, abort, Zod-validated).
  - Storage through `lib/storage.ts` (`readJson`/`writeJson`/`readString`/`writeString`/`removeKey`; never throws; schema-validated).
  - Errors through `reportError`.
  - Pure data outside component files.
- **Offline (U049):**
  - The service worker precaches everything.
  - A new deploy waits for the user to tap **Reload** in the update toast. "I pushed and can't see it" is often this, or the deploy not being finished yet.
- **Routing guards:**
  - `RequireAuth`: a signed-out user who *types or reloads* a protected URL gets the **404 page** (with Sign in). In-app navigation goes to `/login`.
  - Sign-in deliberately **does not persist**, so every load starts signed out.
- **Portals:** sheets and modals must use `createPortal`, because `.u-page`
  animates with a transform (§12).

### Browser storage keys (all per browser; no accounts exist)

| Key | Holds |
| --- | --- |
| `aurelia.site.unlocked` | the site password the browser unlocked with |
| `aurelia.ui.version` | chosen design version (staging ids 1–5) |
| `aurelia.onboarding` | onboarding answers (goal, feeling, style, `wearable` in v5, `done`) |
| `aurelia.journey` | the five-chapter journey: goal, name, slug, href, `checkIns[{at,mood,note?}]`, `reminder`, `notes[]` (v5 journal) |
| `aurelia.demo.flags` | local feature-flag draft |
| `aurelia.demo.annotations`, `aurelia.demo.annotationsButton` | review pins (offline cache) and FAB position |
| `aurelia.insights.sid`, `aurelia.insights.clicks` | click-insights session id and local fallback |
| `aurelia.notifications.seen`, `aurelia.audio.muted` | small UI state |

---

## 6 · Design versions (v1–v5, and production's own two)

The project's way of shipping experiments without disturbing what works. **v6** (U178, staging only behind `RELEASES.uiV6`) = v5 + the Data sources list and connect flow and Progress analytics from the AI brain.

- **Files:**
  - `src/versions/versions.ts`: the list, the dialog text, the production mapping and `readVersion`/`storeVersion`.
  - `src/versions/useUiVersion.ts`: the hook.
  - `src/versions/StagingBar.tsx`: the 28px bar at the top, holding the picker.
  - `src/versions/VersionSwitcher.tsx`: the picker and its "what changes" dialog.
  - `src/styles/versions.css`: version-scoped CSS and the staging-bar offsets.
- **Mechanics:**
  - The chosen version is written to `<html data-ui-version="N">`; v1 has no attribute.
  - Versions are **cumulative**: code checks `useUiVersion() >= N`.
  - v2's CSS is scoped `:root[data-ui-version]` (any version above 1).
  - The v4 tab-bar CSS is scoped `:root:is([data-ui-version='4'],[data-ui-version='5'])`. **A v6 that keeps the tabs must add `'6'` there.**
- **Defaults (`DEFAULT_VERSION`):** staging opens on **v1**; production opens on
  `PRODUCTION_VERSION = 5` (since U075; it was 4).
- **Production's own list (U075; U055 had two):** prod v1 = staging v3, prod v2 = staging v4, prod v3 = staging v5 (default).
  - `PRODUCTION_VERSIONS` in `versions.ts` maps production labels to staging ids: `{id:1, ui:4}`, `{id:2, ui:5}`.
  - Only the labels differ. `data-ui-version`, the stored value, `useUiVersion()`, click insights and pins all carry the **staging id**, so "prod v2" appears as `5` in data.
  - To offer something else on production, edit that array (the test `versions.test.ts` checks every `ui` exists and the default is offered).
  - Production pins ignore the version (`IS_PRODUCTION` in `DemoAnnotator`).
- **To add v6:**
  1. Append it to `UI_VERSIONS` with a `changes` dialog.
  2. Gate code with `useUiVersion() >= 6`.
  3. Widen the v4/v5 CSS selectors if the tabs stay.
  4. Run the pixel regression for v1–v5 (§11.4).
  5. Production gets it only on request, via `PRODUCTION_VERSIONS` and/or `PRODUCTION_VERSION`.

---

## 7 · Feature map by version, with files

### v1: the app as originally built from Figma

Consumer screens:
- Home with Ask, Quick Start, Live Sessions map and community.
- Chat/cockpit with the recommendation deck and the "+" sheet.
- Player with a details sheet, Session detail, Recreate, Explore, Sessions, Profile, Settings, Invite, Help.
- Credits/Upgrade, Notifications, Wellness (Progress) and Signal sources.
- Auth screens.

### v2 (U020+): motion, the floating player, and more

Page transitions, scroll reveals, draggable sheets, pull to refresh, the
floating mini player, the share sheet, the sheet filter, the tablet layout,
Wellness Analysis (U039–U041) and the player analysis drawer.

### v3 (U038): change summary, every build kept in the thread

The "+" sheet gets a summary, and each Apply keeps its version (v1.2, v1.3…)
in the conversation.

### v4 (U047, U050, U051): production default (= prod v1)

- **Onboarding** `/welcome` (`pages/OnboardingPage.tsx`, `lib/onboarding.ts`):
  - steps: Welcome → goal → feeling → style → editable summary;
  - Skip keeps answers;
  - Settings → Replay onboarding runs it again.
- **First-session fixes (U050, from the J039 simulation):**
  - a sentence typed on Home pre-fills onboarding and becomes the first brief;
  - every path opens the person's *own* thread;
  - the deck follows their goal;
  - the free limit counts only after the first build.
- **Journey** (`lib/journey.ts`, `components/wellness/ChapterCheckIn.tsx`, `NextChapterCard.tsx`):
  - five chapters;
  - the player asks "How do you feel now?" (1–5);
  - "Chapter 2 is ready tomorrow" with a calendar `.ics` reminder at a goal-based time;
  - signed-in Home leads with the next chapter.
- **Simplification D1–D7 (U051):**
  - four bottom tabs below `lg` (`components/ui/TabBar.tsx`): Create `/home`, Discover `/explore`, Progress `/wellness`, Me `/profile`;
  - the hamburger is hidden;
  - Library is `/sessions`;
  - coins appear only in Me, Invite and challenges;
  - Insights is folded into Session details;
  - one list of changes in the chat (the deck opens the "+" sheet).

### v5 (U053, J049): v4 + the three real interviews (= prod v2)

- **Progress in words** (`components/wellness/FeelingProgress.tsx`, `feelingSummary` in `lib/journey.ts`):
  - the person's own check-ins, with no percentages;
  - the date of the two-week report;
  - "See what's behind this" for detail;
  - the sample analysis cards are hidden;
  - `/wellness/analysis/*` redirects to `/wellness`.
- **No analytics on the player** (`PlayerPage.tsx`).
- **"Why?" on every suggested change** (`components/chat/AddSheet.tsx`, `basis` prop; `ChatPage.tsx` builds `basisLine` from goal, last check-in and wearable):
  - experiments say they are untested;
  - the experiments count is corrected in v5 only.
- **After a check-in** (`ChapterCheckIn.tsx`):
  - a wearable reading (labelled example data);
  - a journal line (`noteLastCheckIn`);
  - what the next chapter changes.
- **Wearable asked in onboarding:**
  - Apple Watch / Whoop / Oura Ring / Not now (`WEARABLES` in `lib/onboarding.ts`);
  - only that source is on (`connectionsForWearable` in `lib/signals.ts`; Whoop added as `V5_SOURCES`).
- **Journal** on Progress (`addJournalNote`).
- **Community:**
  - cards show `summary` instead of the "reduce stress by 43%" description (`SessionGridCard.tsx`);
  - tags have no "#" (`TagRow.tsx`);
  - the challenge has no podium or ranks (`ChallengeDetailPage.tsx`, "Made for this journey");
  - Publish has a privacy note (`PublishSheet.tsx`).
- **Visitor Home:** the headline "Sessions made for how you feel *today*." and no live map (`HomePage.tsx`).

### Every version (changes that were explicitly requested for all)

- **U043:** Session settings is full width below `lg`.
- **U056:** the chat composer is 75px tall (`ChatComposer.tsx`).
- **U056:** the Explore/Discover header is sticky (`ExplorePage.tsx`):
  - it is transparent at rest and frosted once content passes under it (IntersectionObserver sentinel);
  - a measured spacer keeps the hero at 92px (lg: 122px).

---

## 8 · Admin CMS

- `/admin` is under `AdminLayout` (`src/admin/`). It has 19 modules, each
  behind a flag `admin*` in `src/demo/modules.ts` and wrapped in `ModuleGuard`
  in `App.tsx`:
  - Dashboard; Users (+ detail); **Well-being outcomes**; Roles;
  - Sessions; Challenges; Moderation; AI monitoring; Cockpit rules;
  - Revenue; Pricing; Payments; Coins; Experiments; Notifications;
  - Compliance; Signal sources; Audit; Settings.
- **Experimentation → Feedback group · v1 and · v2 (U058, U060; on production since U061):** the 30-person, 8-week outcomes pilot. U059 hid it and U060 reopened it. v1 (`ExperimentationPage`) covers criteria, participants, measures and data quality. v2 (`ExperimentationV2Page`, `/admin/experimentation/v2`) covers Wins (clinical bands), This week (a task list) and Engagement (dose). Both are kept for review until O23 picks one. **U062 (on production since U064):** v2 opens on **Milestones** (`milestones()` in `study.ts`; the same M0–M5 as the PM playbook, change both together), and each participant page has a **coaching log** (`data/coachingLog.ts`, `aurelia.admin.study.log`, per browser). Rules are in `admin/data/study.ts`; the protocol PDF is in `docs/reviews/`. Outcome criteria are not judged before week 8. **Every admin module is described in the guideline: in the app at `/guide/admin` (both sites), generated with the standalone `docs/guidelines/admin-guideline.html` by `scripts/guides/admin_guideline.py`.**
- **No authentication on `/admin`.** This is the P0 in `docs/PRD.md`.
- Data comes from seeded mock data (`admin/data/mock.ts`) through
  `AdminDataContext`. Edits live in memory only.
- **Well-being outcomes (U056, Eugene's request "how well have each user
  improved their well-being therapeutically"):**
  - `admin/data/outcomes.ts`: model, rules and seeded sample. `admin/pages/OutcomesPage.tsx`: the page. Plus a panel on `UserDetailPage`.
  - Proposed measure: **WHO-5** (0–100), at the start and then every two weeks.
  - **±10 points** = improved / declined; fewer than two scores = "too early".
  - A **latest score ≤ 28** is flagged "follow up" for a human.
  - Also shown: check-ins (first three vs last three) and resting heart rate where a wearable is connected.
  - Explicitly labelled self-reported, observational, not causal or clinical.
  - **The consumer app does not ask WHO-5 yet** (open item O21).

---

## 9 · How work is recorded

Four documents in `docs/`, plus patch files, updated **in the same push** as
the work.

| File | One entry per | Format notes |
| --- | --- | --- |
| `WORK-JOURNAL.md` | **every request** (questions included) | **Index** table row `\| J0NN \| date \| kind \| request \| U-ref or — \|`, then a `### J0NN — title` section appended at the **end** of the file. **Open items** table at the top (`\| O## \| … \|`). |
| `UPDATE-LOG.md` | every code change | **Index** row `\| U0NN \| \`sha\` \| date \| summary \| [patch](patches/U0NN-sha.patch) \|`, then a `### U0NN — title` section inserted **right after `## Entries`** (newest first). Fields: Commit, Patch, Request (verbatim), Interpretation, Changed, Verified, Revert. |
| `update-log/patches/U0NN-<sha>.patch` | every code change | `git format-patch -1 <code-commit> --stdout > …` |
| `HANDOFF.md` §17 | every request and every code change | Copy the J index row into §17.1 and the U index row into §17.2 (patch links as `update-log/patches/…`). Update §4 when the state moves. |
| `CHANGE-LOG.md` | every change | Newest entry **at the top of the entries**. The entries sit inside the fenced block that starts under "## Entry format": an old quirk, so keep inserting there. Each ends with `Branches: …` saying which branches it reached. |

**Numbering as of 16 Dec 2026:** last U = **U274**, last J = **J370** (U274/J370: v13 Progress as Overview + Journeys, Aurelia's voice, chat Summary; U273/J369: v13 fixed-height hero, no feeling shelf, Example numbers, About as a caption; U272/J368: v13 Recent chats, Your numbers at the end, Journey pop-ups; U271/J367: the 15 Dec handoff snapshot; J366: the business owner keeps four bottom tabs (A105); J365: status check of other-agent work, no code; U270/J364: v13 Discover hero film; U269/J363: v13 Progress Overview as one calm story; U268/J362: v13 Home Your numbers in white and gold; U267/J361: v13 Me cover in white and gold; U266/J360 and U265/J359: v13 and the admin Changelog; U264/J358: v11 and v12; J357 to J353: chat answers logged late, no code; U263/J352: Dashboard market validation, UX, persona and feature readiness; U262/J351: scores computed on design v10, production v5 kept beside it; U261/J350: design v10, the seven approved features on screen, staging only; U260/J349: the seven approved features built on the model side, scores read what shipped; U259/J348: one `.md` file per request in `docs/requests/`, with a test; U258/J347: handoff snapshot of 10 Dec and the approval of the recommended features (A99, O59); U257/J346: weekly delivery report PDF; U256/J345: Roadmap export, Export PDF report, CSV downloads and a static PDF; U255/J344: Roadmap v3, Aurelia Pro corporate wellness track and B2B goals; U254/J343: Feature review v2 with simulated impact, mockups and a PDF; U253/J342: AI speed and quality appendix (A32) and Champions (A50); U252/J341: chapter repetition model (A76), Admin Chapters Repetition; U251/J340: Predictions, feature ranking with chances, per-1,000 lens (A51, A1, A5, A59); U250/J339: v9 dialog bullets beside each screenshot, shift tiles, chapter block chart with detail sheet; U249/J338: product metric goals, North Star, feature loop; U248/J337: What's next research page and report; U247/J336: before/after screenshots in the version dialog; U246/J335: wellness simulator v2, media and sound script; U245/J334: daily check-in after the first message, v9 Create community back, v9 Progress analytics; U244/J333: design v9, simplicity (A93); U243/J332: proactive chat mock (A94); U242/J331: AKP 3.0 visual redesign; U241/J330: catalogue lists CollectibleCardV8; U240/J329: AKP 3.0 JSON export, orphans mapped by meaning, clusters matched by meaning; U239/J328: simulation quality on the Dashboard, AKP 3.0 better than before; U238/J327: Wellness simulator; U237/J326: Feature review page, v8 before / after hidden from the menu; U236/J325: the cold-start handoff snapshot, §4 rewritten, AI-KNOWLEDGE current; U235/J324: admin density, thinking and production readiness, two-level menu; U234/J323: roadmap v2, six views and phone layout; U233/J322: AKP readiness for the backend team, review and evidence not counted; U232/J321: roadmap proposal page; U231/J320: admin typography, API Hub 4-up, Dictionary cards, AKP readiness on the Dashboard; U230/J319: v8 For you as a real 3-4 card stack; U229/J318: v8 cards in Aurelia's own story style; U228/J317: v8 For you as collectible flip cards, Wrapped-style story; U227/J316: API Hub v6, the middle ground; U226/J315: AI brain Dashboard, readiness model; U225/J314: API Hub v5, tiles and one drawer; U224/J313: admin reading pass, read primitives, API Hub, Dictionary and Personas summary-first; U222/J311: design v8 on staging (cards, simple copy, metric targets); U223/J312: AKP 2.1 red team and AKP 3.0, final, staging only; U218/J305: AKP Explorer on staging (A37); U217/J304: StateFlip depth, trajectory for every StateFlip, cost per chapter, metric lines by week, staging; J303/J302: a question and feedback, no code; U216/J301: next-steps research for the AI brain and Admin + report rebuilt, 24 pages; U215/J300: Brand analysis in API Hub; U214/J299: the AKP 2.1 report PDF and its generator; U213/J298: AKP Insights on staging; J297: the business owner's AKP Insights chat saved; U212/J296: prepared feature analysis on 2.1 and buyer agent v3; U209/J293: v6 Data sources brand logos; U208/J291: no internal notes on reader pages; U207/J290: proposal 2.1 visual pass, titles answer his five questions; U206/J289 reserved for the persona work; U204/J283: admin audit, landed after U205; U205/J284: proposal 2.1 like-for-like before → after, Q&A removed; U203/J282: API Hub wording; U202/J279: build time in admin header; U201/J278: proposal 2.1 phone pass + example script; U200/J276: admin work released to production; U199/J275: AKP proposal 2.1, staging; U198/J271: Command Center, staging; U197/J270: Buyer agent v2 and versioning, staging; U196/J269: API Hub and AI-model tournament, staging; U195/J265: Competitors report and GA research, staging; U194/J264: Audience CNN on Personas and version tags, staging; J263: Coach Planner explained, answered; U193/J262: Big picture level labels, chapter, DOJO, term map, staging; J261: sharing the business-owner chat, answered; U192/J260: Big picture node trees, staging; U191/J259: Big picture page, staging; U190/J253: /admin/akps picker, pan crash and rail fixes, staging; U189/J252: admin Help drawer, staging; J251: what Brand AKPs are for, answered; J250: U188 on production; U188/J249: approval and decision sections hidden, staging; U187/J248: admin header "Updated <date>" chip; U186/J247: media frameworks released to production; U185/J246: media production frameworks, staging only; U184/J244: proposal 2.0 fix, canonical tree with Business segments, approval audit, AKP data split; chapter repetitions deferred), last
O = **O56**. Before numbering, check the files for anything newer.

**And this file:** every J row and every U row is copied into §17 in the same
push. `src/guides/records.test.ts` enforces it.

**Commit pattern used throughout:**

1. Commit the code alone (message body explains what and why), with the
   session's trailer.
2. Generate the patch from that commit. Write the U-, J- and CHANGE-LOG
   entries, referencing the code commit's short SHA.
3. Commit the docs (`Docs: U0NN log and patch, J0NN, change log`).
4. Push `web_app`, fast-forward and push `admin_cms`. Push `web_prod` only on
   request.

A docs-only request (a question, a report) gets just a J-entry; the U column
reads `—` or `docs only`.

**Journal entry style:** **Asked** (quote the request verbatim, in the
original language), **Answered/Done**, **Open items** affected. Never include
passwords.

---

## 10 · How work is shipped

```bash
# staging (every change)
npm run check && npm run build
git push origin web_app
git checkout admin_cms && git merge --ff-only web_app && git push origin admin_cms && git checkout web_app

# production (ONLY when the session owner asks)
git checkout web_prod && git pull --ff-only origin web_prod && git merge --ff-only web_app && git push origin web_prod && git checkout web_app
```

- `package.json` `version` (0.1.0) is the human-maintained release name. It
  has not been bumped and nobody asked. The short SHA is the truth.
- **Check CI** for the pushed SHA:
  `gh api "repos/sandmanz26/aureliamobile/actions/runs?head_sha=<sha>" --jq '.workflow_runs[] | [.head_branch,.conclusion]'`.
  In this environment, wait with an until-loop, not a bare `sleep`.
- **Check the deploy** via commit statuses (§3). `/__demo` on each site shows
  the commit it was built from.
- If the session owner says "I can't see it", check in this order: the deploy
  status, the commit in `/__demo`, then the Reload toast.
- When production moves, log it in the U/J entries and in CHANGE-LOG
  (`Branches: … web_prod (fast-forwarded from <old>)`), and update §4 here.

---

## 11 · How to verify

Visual claims need the real app in a browser. Recipes that work in the cloud
container:

### 11.1 Playwright

Chromium and Playwright are preinstalled. **Do not** run `playwright
install`.

```js
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
```

Serve a build with `npx vite preview --outDir <dir> --port <p> --strictPort`.
Build in staging or production mode explicitly:

```bash
VERCEL_ENV=preview    VERCEL_GIT_COMMIT_REF=web_app  npx vite build --outDir /tmp/…/stg
VERCEL_ENV=production VERCEL_GIT_COMMIT_REF=web_prod npx vite build --outDir /tmp/…/prod
```

### 11.2 Getting past the lock, picking a version, signing in

```js
await page.addInitScript(() => {
  localStorage.setItem('aurelia.site.unlocked', '<site password for this build>') // see src/demo/siteLock.ts
  localStorage.setItem('aurelia.ui.version', '5')
  localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false }))
})
await page.goto(url + '/home')
// In-app navigation (a typed/reloaded protected URL shows the 404 by design):
const go = (u) => page.evaluate((u) => { history.pushState({ usr: null, key: Math.random().toString(36).slice(2), idx: 1 }, '', u); dispatchEvent(new PopStateEvent('popstate')) }, u)
await go('/login'); await page.getByRole('button', { name: /continue with google/i }).click()
await go('/explore')
```

To exercise the first-run flow end to end at 402×874:

1. On Home, type in **Ask Aurelia**, press Enter, then **Continue with Google**.
2. **Let's begin**. In v5, pick a wearable radio.
3. **Build my first session**.
   - The recommendation deck "Open 3 recommended changes" exists for about 2s while it builds.
   - Click it then to see the "Aurelia suggests" sheet.
4. Play the session (aria-label "Play session").
5. Drag up the sheet grabber `[data-sheet-grabber]`, tap a mood radio ("Pleasant"), and type in `#checkin-note`.

Screenshots: clip `y: 28` to drop the staging bar. Use `deviceScaleFactor: 2`
for documents.

### 11.3 Admin

`/admin/...` needs only the lock. No sign-in.

### 11.4 Proving earlier versions are unchanged (pixel regression)

1. Make a worktree of the base commit: `git worktree add <scratch>/before HEAD`.
2. Symlink `node_modules` into it and build both trees in staging mode. Serve
   them on two ports.
3. For each version, route and width (402 and 1280), screenshot both after
   disabling animations (`*{animation:none!important;transition:none!important;caret-color:transparent!important}`)
   and aborting Unsplash requests. Compare the images.
4. Earlier runs covered v2/v3/v4 × 25 routes × 2 widths (150 pairs), all
   identical.
5. Text anti-aliasing can differ when an element gets its own layer (e.g. a
   sticky header). Confirm by eye that positions and colours match.
6. Remove the worktree afterwards (`git worktree remove --force …`).

### 11.5 Reports and PDFs

- Write the HTML in `docs/reviews/` (owner-facing) or `docs/user-updates/`
  (user-facing), with images in a sibling folder.
- Render with Playwright `page.pdf({ format: 'A4', printBackground: true, … })`
  after injecting the local font
  (`@font-face{font-family:'Mulish';src:url('file:///…/public/fonts/mulish-variable.woff2')}`)
  and awaiting `document.fonts.ready`. Google Fonts is blocked in the
  container.
- Preview pages with `python3 -c "import pymupdf …"` (`pdftoppm` is not
  installed).
- Marking screenshots: record each element's `boundingBox()` at capture time
  (subtract the 28px clip; ×2 for the scale). Draw orange
  (`#E8770F`) rounded boxes with numbered badges using PIL. Never guess
  coordinates.
- Owner reports are also published as **private** claude.ai artifacts (the
  Artifact tool; images through its `files` map). Send PDFs with the send-file
  tool (`display: render`); the session owner once could not download one
  otherwise.

---

## 12 · Traps this project has actually hit

- **Wrong branch in a fresh container:** it looks like the repo is empty (§3).
- **`versions.css` moves every `.lg:top-0` under the staging bar** (meant for
  sticky sidebars). For an absolutely positioned layer that must sit at 0 on
  `lg`, use `lg:top-[0px]` (U056).
- **A sticky element only sticks inside its parent.** Wrapped in a short band,
  it scrolls away. Paint the band behind instead (U056, ExplorePage).
- **The menu button is hidden on `lg` and in v4+**, so header heights differ
  by version. Don't hard-code spacers; measure (U056).
- **`.u-tap` sets `position: relative` in a later layer** and beats
  `absolute` on the same element. Put positioning on a wrapper.
- **`.u-page` has a transform**, so `position: fixed` inside a page is
  relative to the page. Overlays must use `createPortal`.
- **Grid and flex children need `min-w-0`** or wide content overflows.
- **One rule per gap:** a gap set by both a parent `pb-*` and a child `mt-*`
  produces numbers that appear nowhere in the source.
- **The radius scale is closed.** `rounded-10` renders square, silently.
- **Rules of hooks:** hoist `useUiVersion()` to the top of the component
  (`const v5 = useUiVersion() >= 5`). Never call it inside a condition.
- **Typecheck with `npm run typecheck`** (`tsc -b`).
- **`vercel.json` accepts no comments**; it failed a build once.
- **Shared admin `BarChart`:** negative values used to draw a full bar. Now
  clamped (U056).
- **String joins in UI copy:** a "replace the last comma with *and*" trick
  matched a comma inside a quoted label (U057). Join arrays instead.
- **Click insights and pins store staging version ids**, even on production.
- **Shell in this environment:**
  - `pkill -f <pattern>` can kill the calling shell when the pattern matches its own command line.
  - `rm -rf $VAR/*` is blocked by a safety check; use a literal path or `"${VAR:?}"`.
  - A bare `sleep` is blocked; use an until-loop.
- **Unsplash covers fail offline.** Flat gradients mean no network, not a bug.
- **Simulated vs real research:** the six-persona simulation was wrong about
  two things the real users corrected: scores do not motivate everyone, and
  wearables are wanted with consent. Weight real interviews above the model.

---

## 13 · Research, reports and deliverables

All in the repository unless noted.

| Date | Document | What it is |
| --- | --- | --- |
| 18 Oct | `docs/reviews/Aurelia-Logic-Review-2026-10-18.pdf` | Product logic review; 15 decisions with defaults (O1) |
| 25 Oct | `docs/reviews/Aurelia-Simplification-Plan-2026-10-25.pdf` | J038: audit plus D1–D7 (built in U051) |
| 25 Oct | `docs/reviews/Aurelia-Retention-Simulation-2026-10-25.pdf` | J039: six simulated personas on v4, questionnaire, D1/D7/D30 model |
| 27 Oct | `docs/reviews/Aurelia-Owner-Report-2026-10-27.pdf` (+ HTML, 14 images) | J047–J048: before / suggestion / now / impact; labelled AI analysis. Private artifact: https://claude.ai/artifact/VTjHzkzYfBXnGbZFKcDTJ5 |
| 27 Oct | `docs/reviews/Aurelia-v5-Proposal-2026-10-27.pdf` (+ HTML, 16 images) | J049: interviews vs simulation, v4 → v5 pairs, predicted impact. Private artifact: https://claude.ai/artifact/PXDGCwz7BXzv5ASr67bS84 |
| 30 Oct | `docs/user-updates/Aurelia-Whats-New-v5.pdf` (+ HTML, 9 marked images) | J058: **for end users**; eight changes, how to switch to v2 |
| 11 Nov | `docs/reviews/Aurelia-Feedback-Group-Playbook-2026-11-11.pdf` (+ HTML), at `/guide/playbook` | J067, J069: for the project manager: six milestones, daily rhythm, iteration, admin map; **the study protocol is its appendix** (P1–P11). Private artifact: https://claude.ai/artifact/RUUUiUx8C2N8reRYceCKPJ |
| 11 Nov | `docs/PRD-OVERVIEW.md`, at `/guide/prd` | J065: the whole product on one page: users, principles, feature status by version, AI, privacy, business model, metrics, roadmap, risks, decisions |
| 11 Nov | `docs/guidelines/admin-guideline.html` (+ 25 screenshots), at `/guide/admin` | J064: interactive guide to every admin module (purpose, actions, rules, permissions, environment, backend) |
| 10 Nov | `docs/reviews/Aurelia-Feedback-Group-Study-2026-11-10.pdf` (+ HTML, 6 images) | J062: protocol for the 30-person, 8-week therapeutic-outcomes pilot, and the admin Experimentation section (U058) |
| 10 Nov | `docs/api/API-CONTRACT.md` + `docs/api/openapi.yaml` | J061: **API contract plan** for production (prod v1/v2): conventions, data model, every consumer and admin endpoint, the AI system (routes, models, safety, evals), phasing and decisions |
| — | `docs/PRD.md`, `FOR-*.md`, `DESIGN-SYSTEM-HISTORY.md` | Requirements and reader-specific guides. `FOR-AI-AGENT.md` dates from 20 Sep; **this file supersedes it for current state.** |

### The retention model, in numbers (all **Predicted**, not measured)

Columns: activation, then the share of new users active on day 1, day 7 and day 30.

| State | Activation | D1 | D7 | D30 |
| --- | --- | --- | --- | --- |
| Before the work (v1/v2 era) | 45% | 12% | 3.8% | 1.5% |
| v4 as built (J046) | 54.3% | 20.8% | 8.3% | 4.1% |
| v4 recalibrated with the interviews | 54.3% | 20.7% | 8.1% | 3.9% |
| **v5** | 57.1% | 24.0% | **11.4%** (9.6–13.6) | **6.9%** (5.2–9.3) |

Largest single v5 levers at D7, in percentage points: wearable up front +0.6;
progress in words +0.6; "Why?" +0.5; next-chapter plan +0.4; journal +0.3;
landing +0.2; community without ranks +0.1.

Benchmark band used for wellness apps: D1 20–27%, D7 8–13%, D30 3–8%. The
J039 model and persona scripts are archived in
`docs/reviews/retention-sim-2026-10-25/simulation-scripts.txt`. The v5
recalibration is described in Appendix B.9. **Every research result in full is
in Appendix B.**

**What the three interviews said (J049):**
- **Confirmed:** invented numbers are distrusted; minimal input with Aurelia deciding; one list with toggles.
- **Corrected:** scores make some people anxious (a report every few weeks, detail on demand); wearables are wanted, with consent.
- **Missed by the simulation:**
  - the "why" behind suggestions;
  - no competitive challenges (stories, friends, local groups instead);
  - the landing "space" plus map read as co-working;
  - a journal;
  - voice quality;
  - the "#" on tags;
  - sharing privacy and incentive.
- They most likely tested a v2 build: they mention the sample "7% REM sleep" conversation.

---

## 14 · Open decisions and known gaps

The authoritative list is the **Open items** table at the top of
`docs/WORK-JOURNAL.md` (O1–O31). The ones most likely to come up next:

| # | Decision / gap | Notes |
| --- | --- | --- |
| **O34** | Journey tags | Review the eight tag groups and the proposed tagging on staging, then release to production. |
| **O33** | Knowledge-base repository access | The export is ready; install the Claude GitHub App on `danielaurelia26/aureliabase_knowledge`, then push on request. |
| **O32** | Aurelia Pro (corporate wellness, B2B2C) | Eugene asks for a feature-proposition exploration (J110). Proposed format: the retention-simulation method with employee and HR personas. |
| **O31** | The 2025 backend code | The three sources hold prompts and shapes, no code (B.12). Ask Eugene for the 2025 repository and access; then decide what to port. |
| **O29** | Shared entity model first | `src/domain/`, seeded from the 2025 taxonomy (B.12 #2), before admin rebuilds. |
| **O28** | Admin redefinition | Structure proposed in J100. |
| **O24–O27, O30** | Insight Timer recommendations, Eugene's remaining asks, founder-test fixes, default document versions, design-system token gaps | See the journal. |
| **O19** | v5: make it production's default? | Built, on prod as v2 only. Real wearable data, voice choice, friends/groups, push and a share reward need a backend or assets. |
| **O20** | Clean up the production version bar | Temporary per the owner. It takes 28px for every visitor. Options: behind a flag or URL parameter, or remove once a default is chosen. |
| **O21** | Well-being outcomes | Confirm WHO-5 and when to ask it; backend; Compliance wording; who owns follow-ups at ≤ 28; prod promotion. |
| O17 / D2 | Persist sign-in | Needed before any real retention number. The journal and check-ins are per browser until then. |
| O18 | S1–S7 second simplification | Sent to users for feedback (J044). |
| O16 | D7 Figma pass | The new screens follow drafts, not a designer's pass. |
| O7 | Flutter parity | `mobile_app` is about a month behind. |
| O14 | Production hardening | Error reporting service, E2E suite, `vercel.json` blocks the microphone (`Permissions-Policy`), bundle trimming. |
| O1 | 15 product decisions | Defaults proposed in the logic review. |

### Known bugs and gaps

- `/admin` has no authentication (P0).
- v4 (and prod v1) counts goal-deck items as "experiments" in the change-sheet
  summary. It was fixed in v5 only, so v4's pixels stay as shipped.
- Production v2 still shows the pre-U057 "Why?" sentence until production is
  promoted.
- `storybook` has no stories for the components added since 27 Sep (§4).
- Real AI replies after the first message are demo text. The reminder is a
  calendar `.ics` file, not a push notification.

---

## 15 · Tools and connectors

What a Claude session in this project has had available:

- **GitHub MCP** (`mcp__github__*`) and `gh api` through the session proxy,
  scoped to `sandmanz26/aureliamobile`. Use them for CI runs, statuses and
  files on other branches.
- **Figma Console MCP** (`mcp__FigmaConsole__*`): read variables, components
  and images. It was used for the token audit and Figma checks.
- **Higgsfield** (custom connector `https://mcp.higgsfield.ai/mcp`, connected
  at J051). It is **read-only**: workspaces, models, credits, past
  generations. It cannot generate media. `*.higgsfield.ai` is blocked from
  the container network.
- **Artifact tool:** private claude.ai pages for reports (§13).
- **Network:** the container cannot reach Google Fonts or most third-party
  hosts. Use the local Mulish font file.

---

## 16 · Glossary

| Term | Meaning |
| --- | --- |
| **Cockpit** | The chat screen where a session is built and changed (`ChatPage`, `components/chat/`) |
| **Deck** | The fanned recommendation cards in the chat. In v4+ it opens the "+" sheet. |
| **"+" sheet / AddSheet** | The one list of changes; v5 adds "Why?" |
| **Chapter / journey** | v4+: the first five sessions of a goal, one per day, each followed by a check-in |
| **Check-in** | "How do you feel now?", 1–5 (Very unpleasant … Very pleasant) |
| **Signal sources** | Wearables and other data Aurelia may read (`lib/signals.ts`) |
| **Staging bar** | The 28px top bar with the build badge and version picker |
| **prod v1 / prod v2** | Production's own labels for staging v4 / v5 (U055) |
| **U / J / O** | Update-log entry (code) / work-journal entry (every request) / open item |
| **D1–D7** | Eugene's simplification decisions (J038), built in U051. In the model, D1/D7/D30 instead mean day-1/7/30 retention. Context tells which. |
| **S1–S7** | The second simplification proposal (J043), not built |
| **R1–R10** | Retention-simulation recommendations (J039) |
| **V1–V7** | v5 levers in the v5 proposal |
| **WHO-5** | The five-item WHO well-being index, 0–100. Proposed outcome measure (U056). |

---

## 17 · Ledger: every request and every change

Copied from the index tables of `WORK-JOURNAL.md` (§17.1) and
`UPDATE-LOG.md` (§17.2), and extended in the same push as every new request.
The details stay in those files; this is the one place where the whole
history can be read without opening four documents.
`src/guides/records.test.ts` fails the build when an id is missing here.

### 17.1 Requests (J)

| ID | Date | Kind | Request (short) | Code |
| --- | --- | --- | --- | --- |
| J001 | ≤2026-10-14 | Question | URL for the owner panel | — |
| J002 | 2026-10-14 | Bug | Mobile still showed the old generating animation | U026 |
| J003 | 2026-10-14 | Code | Make the animated generating card the default | U026 |
| J004 | 2026-10-14 | Code | New Home logo, Invite/Help icons | U027, U028 |
| J005 | 2026-10-14 | Ops | Promote all of staging v2 to production | U029 |
| J006 | 2026-10-15 | Code | Desktop fixes: Quick Start, Live Sessions, Monthly Challenge | U030, U031, U033 |
| J007 | 2026-10-15 | Code | Click-detection tool, then per-element detail | U032, U034 |
| J008 | 2026-10-15 | Code + Proposal | Six product points (feelings, sign-in width, limit, reply, Play icon, sticky player idea) | U036 |
| J009 | 2026-10-15 | Code | Home network artwork in Three.js, hidden behind a flag | U035 |
| J010 | 2026-10-18 | Question | "Do you understand this app?" | — |
| J011 | 2026-10-18 | Code | Card heights, See All, player Close, version history, publish date | U037 |
| J012 | 2026-10-18 | Analysis | PDF of odd or missing logic | U037 (docs) |
| J013 | 2026-10-18 | Discussion | Eugene: "remove parts without removing?" | — |
| J014 | 2026-10-18 | Question | Why did Eugene mention the backend? | — |
| J015 | 2026-10-18 | Proposal | What to hide for beta | — |
| J016 | 2026-10-19 | Ops | Figma pairing code (×1) | — |
| J017 | 2026-10-20 | Ops | Figma pairing code (×2) | — |
| J018 | 2026-10-20 | Check | Does Publish have loading/success states? | — |
| J019 | 2026-10-20 | Code | Figma "My Wellness – Connect" | U038 |
| J020 | 2026-10-20 | Code | Sheet width + v3 change summary + every build kept | U038 |
| J021 | 2026-10-20 | Process | Record everything in an md | this file |
| J022 | 2026-10-21 | Ops | Figma pairing code | — |
| J023 | 2026-10-21 | Code | Figma 16885:1622: Wellness Analytics cards + Analysis page, v2 + v3 | U039 |
| J024 | 2026-10-21 | Ops | Figma pairing code | — |
| J025 | 2026-10-21 | Code | Analysis: metric list + chart text not balanced | U040 |
| J026 | 2026-10-21 | Code | Figma 16886:1623 (player drawer + Feedback) and 16883:13096 (Settings/Script), v2 + v3 | U041 |
| J027 | 2026-10-21 | Code | Current style should not be removable | U042 |
| J028 | 2026-10-21 | Code | Settings at 470–480px should stretch | U043 |
| J029 | 2026-10-21 | Ops | Promote v2 to production | U044 |
| J030 | 2026-10-21 | Code | Eugene feedback: move the filter into the "+" sheet | U045 |
| J031 | 2026-10-21 | Ops | Promote U045 to production | U046 |
| J032 | 2026-10-22 | Code | v4: onboarding for first login | U047 |
| J033 | 2026-10-22 | Question | "Try again" after v4 | — |
| J034 | 2026-10-22 | Doc | Prompt to install click tracking + the floating review button elsewhere | docs only |
| J035 | 2026-10-23 | Code + Check | Re-check staging; production-grade code quality; install libraries (cache etc.) | U048 |
| J036 | 2026-10-23 | Question | Did U048 change the user experience? | — |
| J037 | 2026-10-25 | Code | Offline: some pages must still open; 404 when forcing a signed-in page | U049 |
| J038 | 2026-10-25 | Analysis | Simplification research + plan PDF with annotated screenshots and drafts (no code) | docs only |
| J039 | 2026-10-25 | Research | First-time-user retention simulation: 6 personas on the real v4 build, sequenced questionnaire, D1/D7/D30 predictions per suggestion (no code) | docs only |
| J040 | 2026-10-26 | Code | J039 refinements applied to v4 (U050), after: validity question, summary of what to refine, "is it already in v4?" | U050 |
| J041 | 2026-10-26 | Question | Status of Eugene's simplification (J038) after U050 | docs only |
| J042 | 2026-10-26 | Code | Simplification D1–D7 applied to v4 without touching v2 (U051) | U051 |
| J043 | 2026-10-26 | Analysis | Second simplification audit of v4 after U051 (no code) | docs only |
| J044 | 2026-10-26 | Operational | Owner is sending the J043 proposal (S1–S7) to users before deciding | docs only |
| J045 | 2026-10-27 | Release | Production moved to v4; `web_prod` fast-forwarded (U052) | U052 |
| J046 | 2026-10-27 | Analysis | Production v4 compared with the J039 retention report; model re-scored for what was actually built | docs only |
| J047 | 2026-10-27 | Report | Owner report: before / suggestion / now / impact (HTML + PDF, no code) | docs only |
| J048 | 2026-10-27 | Report | Owner report labelled as AI analysis by Claude (self-analysis + deep research) | docs only |
| J049 | 2026-10-27 | Code + report | Three real user interviews vs the simulation; staging v5 built from v4; v5 proposal report (HTML + PDF) | U053 |
| J050 | 2026-10-28 | Code + Ops | Design-version picker on production too (default stays v4); `web_prod` fast-forwarded | U054 |
| J051 | 2026-10-29 | Question + Code + Ops | Production status (no code); Higgsfield connector; production limited to two versions with its own numbers | U055 |
| J052 | 2026-10-29 | Question | Is the interview version v3 + interviews or v4 + interviews? | — |
| J053 | 2026-10-30 | Question | What is the difference between staging v4 and v5? | — |
| J054 | 2026-10-30 | Code | Chat box taller, Explore header follows the scroll, admin well-being outcomes | U056 |
| J055 | 2026-10-30 | Question | v5 changes as an English bullet list | — |
| J056 | 2026-10-30 | Question | Shorter version of the v5 update | — |
| J057 | 2026-10-30 | Question | v5 update formatted for WhatsApp | — |
| J058 | 2026-10-30 | Report + Code | What's New PDF for users (v5 / prod v2), changes marked on screenshots; Why? text fix | U057 |
| J059 | 2026-11-01 | Doc | Full technical and context handoff for another person or model (`docs/HANDOFF.md`) | docs only |
| J060 | 2026-11-01 | Doc | Handoff completed with every working rule and every research result (Appendices A and B) | docs only |
| J061 | 2026-11-10 | Doc | API contract plan in English for the production version, including the AI features (`docs/api/`) | docs only |
| J062 | 2026-11-10 | Question + Code + Report | Where admin lives (same app on staging and production); Experimentation section for the 30-person feedback-group study; protocol PDF | U058 |
| J063 | 2026-11-10 | Code | Hide the Experimentation section until the client's pricing arrives | U059 |
| J064 | 2026-11-11 | Code + Doc | Reopen Experimentation with a version 2 for review; detailed admin guideline in HTML | U060 |
| J065 | 2026-11-11 | Code + Doc + Release | Guideline, a whole-product PRD and the API contract readable on production at `/guide`; production promoted | U061 |
| J066 | 2026-11-11 | Question | Production showed a 404 at `/guide/prd`: the browser was still on the cached build `bc028a6`; how to load `17b053f` | — |
| J067 | 2026-11-11 | Report + Code | Eugene: a PDF for the project manager on the two-month feedback group, linked to the admin as source of truth; Milestones and coaching log in admin | U062 |
| J068 | 2026-11-11 | Question | All the URLs (production, staging, artifacts), and where Eugene's request lives | — |
| J069 | 2026-11-11 | Code + Doc | The study protocol put inside the playbook HTML as its appendix | U063 |
| J070 | 2026-11-11 | Doc | The playbook as one HTML file instead of a PDF, to send to Eugene | docs only |
| J071 | 2026-11-11 | Code + Release | Eugene's playbook was not found on production `/guide`: put first and production promoted on request | U064 |
| J072 | 2026-11-11 | Question | What Eugene asked for, and whether it needs admin features (it does; they exist on sample data) | — |
| J073 | 2026-11-11 | Code + Doc | `/guide` front page without a person's name and more detailed; Aurelia branding on every document, strongest on the playbook | U065 |
| J074 | 2026-11-11 | Doc | Branded, self-contained HTML files for all four documents, to send | docs + scripts |
| J075 | 2026-11-12 | Discussion | Figma change list for every version on staging and production (being written by the owner): (1) chat proposal deck → Chapter card + Review sheet; (2) Personal journeys on Explore + story page | waiting on the full list |
| J076 | 2026-11-12 | Release + Code | `/guide` kept identical on both sites (production promoted for it); app work staging-only via `RELEASES`; Chapter card + Review sheet and Personal journeys built | U066, U067 |
| J077 | 2026-11-12 | Question | Staging showed the old deck: the browser was on build `9c8f298` (10 Nov), not `3cba602` | — |
| J078 | 2026-11-12 | Doc | Shared documents: no personal names, no internal ids, plainer wording; `/guide` synced to production | docs only |
| J079 | 2026-11-13 | Code + Release | Daily check-in after every sign-in, and its Journal, in every version on staging and production | U068 |
| J080 | 2026-11-13 | Code + Release | Player simplified to the Figma frame, every version, staging and production | U069 |
| J081 | 2026-11-13 | Code | "Daily check-in does not show in the journal": found and fixed where it was easy to miss (staging; production waiting on confirmation) | U070 |
| J082 | 2026-11-13 | Code + Release | My Wellness → Analytics redesigned to Figma (analysis page), staging and production; U070 shipped with it | U071 |
| J083 | 2026-11-13 | Question + Code + Release | Summary of every change and its status; then Journal moved to About as in Figma, and every release switched on for production (v5 left as is) | U072 |
| J084 | 2026-11-13 | Question | Version map: staging v1–v5 against production v1/v2, and the changes on every version | — |
| J085 | 2026-11-13 | Code + Release | v3 still showed the Journal on My Wellness: a cached pre-U072 build; plus a long note overflowing its card, fixed | U073 |
| J086 | 2026-11-13 | Code | "Ada bug di UI": the Journal note overflow again (production lacks U073); a wrapping fallback added | U074 |
| J087 | 2026-11-13 | Code + Release | Production remapped to three versions (v1 = staging v3, v2 = staging v4, v3 = staging v5), opening on v3; production updated | U075 |
| J088 | 2026-11-13 | Question | The owner's new requests read and summarised, nothing done yet: playbook tone, Insight Timer replica, buyer agents, the 2025 backend docs into /guide, AI speed/quality research, design system, main-menu rail | — |
| J089 | 2026-11-13 | Research | Insight Timer replica study, agent-run: every public feature mapped to Aurelia v1, 2,000 App Store reviews ranked; report in `docs/reviews/` | — |
| J090 | 2026-11-13 | Research | Read the owner's three sources: the Technical Architecture Deep Dive is readable and read in full; the second Google Doc and the Notion wiki need a sign-in | — |
| J091 | 2026-11-14 | Research | founder-skill installed; board (3 lenses) and a 100-buyer panel tested production v1, v2 and v3 on real screen captures; report in `docs/reviews/` | — |
| J092 | 2026-11-14 | Question | What founder-skill can do (11 skills summarised) | — |
| J093 | 2026-11-15 | Question | Recap of everything the owner asked for, with status | — |
| J094 | 2026-11-15 | Research | Insight Timer deep research: features, strategy and business, users and backlash, AI landscape and fit with Aurelia; report in Markdown, HTML and PDF | — |
| J095 | 2026-11-15 | Code + Release | The Insight Timer deep research as an easy-to-read Research tab in /guide, on staging and production; the two backend source PDFs received | U076 |
| J096 | 2026-11-15 | Question | What the owner means by "make the feedback playbook more simple and playful": the same content and accuracy, a mission tone, plain words | — |
| J097 | 2026-11-15 | Code + Release | Playbook versioning: v1 Original, v2 Mission guide, v3 Quick start (much shorter), on staging and production | U077 |
| J098 | 2026-11-16 | Review + Code + Release | Roast of playbook v2/v3 as a junior PM: ten gaps found and fixed | U078 |
| J099 | 2026-11-16 | Research | Summary of the three 2025 backend sources (Deep Dive, Technical Architecture Documentation, Wiki Aurelia): what each says, how they disagree, and what carries into 2026 | — |
| J100 | 2026-11-16 | Proposal | Does the admin need redefining? Yes: seven changes proposed against the 2025 backend, the research and the founder test | — |
| J101 | 2026-11-16 | Analysis | Entity coherence check: does the admin proposal fit today's UI flow? It fits only after one shared entity model; seven breaks found in the code | — |
| J102 | 2026-11-16 | Code + Release | Admin guideline versions like the playbook: v2 Task guide, v3 Quick start (much shorter), staging and production | U079 |
| J103 | 2026-11-16 | Question | Updated recap of everything the owner asked for, with status and the next steps | — |
| J104 | 2026-11-16 | Research + Code + Release | Insight Timer screenshots and competitor research in Research; a new /designsystem page for review; staging and production | U080 |
| J105 | 2026-11-16 | Question | "/designsystem is not found" on production: the browser ran a cached build (eb5d63f) from before the route existed; production serves 1f1e9a5 | — |
| J106 | 2026-11-16 | Code + Release | /designsystem components made complete: 71 components in 10 patterns, with detail, demos and props from source | U081 |
| J107 | 2026-11-16 | Code + Release | /guide typography made easier to read: weights, size, leading, measure, spacing, links, lists, tables | U082 |
| J108 | 2026-11-17 | Code + Release | Docs renamed Wiki (/guide → /wiki, redirects kept); design system merged in as a wiki tab | U083 |
| U084 | `e8ca69d` | 2026-11-17 | HANDOFF.md becomes the full record: a test fails the check when a request (J) or change (U) is missing from its ledger; CLAUDE.md states the rule. Staging. | [patch](update-log/patches/U084-e8ca69d.patch) |
| U085 | `a718484` | 2026-11-17 | Wiki: two new tabs from the three 2025 backend documents, Backend (old) (what we can reuse) and Artefact (eleven lessons); the open tab scrolls into view on phones. Staging and production. | [patch](update-log/patches/U085-a718484.patch) |
| U086 | `2913b15` | 2026-11-17 | API contract reads as a team document: an info table and a plain overview replace the long opening; internal review references removed; v4/v5 instead of prod v1/v2. Staging and production. | [patch](update-log/patches/U086-2913b15.patch) |
| U087 | `d14298b` | 2026-11-17 | Knowledge-base export: `scripts/knowledge/export.py` writes the eight wiki documents as Markdown (plus OpenAPI, images, README) for `danielaurelia26/aureliabase_knowledge`; run and pushed only on request. Staging. | [patch](update-log/patches/U087-d14298b.patch) |
| U088 | `92fae15` | 2026-11-18 | Admin: new module Product → User journey (`/admin/user-journey`), the journey map from the owner's blueprint: 4 stages, 10 moments, 3 screens, editable, export/import. Staging and production. | [patch](update-log/patches/U088-92fae15.patch) |
| U089 | `f029a4f` | 2026-11-18 | Admin: new module Product → Journey tags (`/admin/journey-tags`): eight tag groups for every user-journey moment, a proposed first tagging, review status and notes, coverage gaps, an editable taxonomy. Staging only (`RELEASES.journeyTags`). | [patch](update-log/patches/U089-f029a4f.patch) |
| U090 | `8440ca1` | 2026-11-18 | Admin sidebar: groups fold (current one open, choices remembered), tighter, sticky; the phone menu button, hidden by the v4/v5 rule, is back. Staging; production on request. | [patch](update-log/patches/U090-8440ca1.patch) |
| U091 | `cb7c21b` | 2026-11-18 | Desktop sidebar folds to an 88px icon rail and expands again, remembered per browser; fixed bars follow `--app-sidebar`. Staging only (`RELEASES.sidebarRail`). | [patch](update-log/patches/U091-cb7c21b.patch) |
| U092 | `01e0e78` | 2026-11-18 | User journey reworked after user feedback: Journey tags merged in as tabs, a map that fits, one side panel per moment (details + tags + review), Add moment + More, one export file. Staging. | [patch](update-log/patches/U092-01e0e78.patch) |
| U093 | `db0b3a0` | 2026-11-18 | Desktop sidebar folded to the rail by default; the expanded sidebar tighter (232px, 44px rows). Phone drawer unchanged. Staging only (`RELEASES.sidebarRail`). | [patch](update-log/patches/U093-db0b3a0.patch) |
| U094 | `1c2e0f4` | 2026-11-18 | Desktop sidebar consistent: every icon 20px, rail tiles 56px with 11px labels, rail 72px; the phone drawer unchanged. Staging only. | [patch](update-log/patches/U094-1c2e0f4.patch) |
| U095 | `09868db` | 2026-11-18 | User journey: a screen links to the moments it serves and to where it lives (route or Figma); a moment lists its screens or says "No screen yet". Built by a separate agent, reviewed here. Staging. | [patch](update-log/patches/U095-09868db.patch) |
| U096 | `f655605` | 2026-11-18 | Admin: the Product group becomes Product lab; new Personas module with 300 synthetic, seeded personas, role-play prompts and balanced research panels for AI-run research. Personas staging only. | [patch](update-log/patches/U096-f655605.patch) |
| U097 | `9ee49e0` | 2026-11-18 | `docs/AI-KNOWLEDGE.md`, the agent's working knowledge for other AIs, kept current on every request; a test fails when it falls behind the journal; included in the knowledge-base export. | [patch](update-log/patches/U097-9ee49e0.patch) |
| U098 | `f834b1e` | 2026-11-18 | Wiki Research: round 2 on Insight Timer (behaviour, 11 journey flow charts, adopt/avoid after a roast) as the default version; Mermaid charts render lazily, kept out of the precache. Staging; production on request (J076). | [patch](update-log/patches/U098-f834b1e.patch) |
| U099 | `61b4abf` | 2026-11-18 | Personas become full profiles (bio, weekday, sleep, stressors, coping, personality, tech, decision style, deal breakers, success, quotes), shown as a profile and carried into the role-play prompt; admin dropdowns follow the dark theme. Staging. | [patch](update-log/patches/U099-61b4abf.patch) |
| U100 | `a6e6f83` | 2026-11-18 | One select style across the admin (no crowded native arrows); persona rows open the drawer; each persona gains test data (jobs, pain, first sentence, spend, alternatives, buy triggers, objections, access, connectivity, three when/does/expect scenarios). Staging. | [patch](update-log/patches/U100-a6e6f83.patch) |
| U101 | `2494223` | 2026-11-19 | Admin → Product lab → Buyer agent results: the first demo run (ten personas, seed 2026, Aurelia Plus at $9.99), with tallies, a price band, objections, every answer in a drawer with its three test cases, and persona problems found. Staging only (`RELEASES.buyerAgent`). | [patch](update-log/patches/U101-2494223.patch) |
| U102 | `32cdc84` | 2026-11-19 | Buyer agent results by version (v1, v2 tabs, `?v=`). Each run states its criteria, the answer definitions and the agent's instructions; persona names open the full profile. v2: 36 personas (6 regions × 6 age bands, seed 2027, v1's incoherent three left out), local prices, language, connection, wellness (struggling / strained / coping), week-one use and day 30, calibration rules, segment tables. Staging only. | [patch](update-log/patches/U102-32cdc84.patch) |
| U103 | `8a99797` | 2026-11-19 | Persona generator 2 (coherent: an `incoherence()` check finds 0 of 300; generator 1 kept byte-identical for runs v1–v2, 144 of 300 broken). Buyer agent v3: an A/B run on 36 generator-2 personas, today's offer against a proposal built from Eugene's documents and the research. Adds references, a control, changes traced to their source, and Try A/B by segment. Staging only. | [patch](update-log/patches/U103-8a99797.patch) |
| U104 | `d229d88` | 2026-11-19 | Buyer agent results → By production version: the three agent rule sets × production v1–v3 (staging v3–v5). That is nine reports, each with a written summary, the ten market-fit metrics (predicted or estimate), a step-by-step funnel, the leave reasons and every persona's walk, plus an overall summary. The rules are written as code and checked against the hand-played runs (21/36 and 20/36 the same, 0 opposite). Staging only. | [patch](update-log/patches/U104-d229d88.patch) |
| U105 | `6f24a04` | 2026-11-19 | User journey: with tags on, screens are tied to the Product surface tag (a moment shows its surfaces' screens), with a Product surfaces strip. Adds three real screenshots (Journal, Progress, Share sheet), persona demand per moment (of 300), saved maps upgraded in place, and a guided overlay tour (9 steps, opens on the first visit, Guide button to replay). | [patch](update-log/patches/U105-6f24a04.patch) |
| U106 | `a9feb6a` | 2026-11-19 | A screen from an older build whose code is gone after a deploy now reloads once into the new build (`vite:preloadError`, and the error boundary on a failed dynamic import), with a 30 s guard against loops. Off production, the error screen shows the route and the error message. Not flagged: it is a fix. | [patch](update-log/patches/U106-a9feb6a.patch) |
| U107 | `a23faa8` | 2026-11-20 | Buyer agent results reworked as a dashboard. Numbers and charts come first: yes/maybe/no bars, with A against B, objections and changes as ranked bars, a who-says-yes heat table by wellness, age and region, and the price band. Findings read as a numbered bold lead with its detail. The method is folded into "About this run". In the re-run view: a shaded matrix, metric tiles, findings the same way, and the method folded away. Staging only. | [patch](update-log/patches/U107-a23faa8.patch) |
| U108 | `3639fcf` | 2026-11-23 | Admin → Product lab → **Business funnel** (`/admin/business-funnel`): Eugene's four stages plus staying, each with targets the team can edit, the buyer agents' prediction for a chosen production version beside the feedback group's measurement (a ceiling), the biggest gap ringed, moments linked to the user journey, a decision log (proposed → measured) and a guide. The buyer re-run now walks the free limit and the Upgrade screen (metric 8). Every staging-only flag released: journey tags, the folding sidebar rail, personas, buyer agent results and the funnel are on production. | [patch](update-log/patches/U108-3639fcf.patch) |
| U109 | `cdb7225` | 2026-11-23 | Business funnel after a roast as Eugene: a **Fix next** panel under the stage cards (the biggest gap in one sentence, why agents leave across the funnel, and the change proposed for that stage), a real proposed decision for staying (d7: the next chapter's time set in the check-in, no streaks; new defaults merge into a saved log), the shortlist metrics each stage still needs a backend for, and the feedback group labelled sample data. Staging and production. | [patch](update-log/patches/U109-cdb7225.patch) |
| U110 | `37f0d7b` | 2026-11-24 | Wiki tab **B2B2C** (`/wiki/b2b2c`): a summary with a coverage table linking nine detail pages at `/wiki/b2b2c/:page` (Ideation, Creators and cohorts, Employers and insurers, Partners, Unit economics, Claims and regulation, Plan, Roast, Full report and sources), from a five-track deep research (notes and report in `docs/research/`). A pages strip on every page; a test checks every page file exists and every link resolves. Staging and production (wiki rule J076). | [patch](update-log/patches/U110-37f0d7b.patch) |
| U111 | `bde496b` | 2026-11-24 | Home's headline on desktop is Eugene's Headline in Motion: "Create the ___ you imagine." with the gold italic word cycling peace → mind → energy → state, a 500ms ease-in-out cross-fade, the line sliding to fit, still under reduced motion. Every version on desktop, v5 included; below lg each version keeps its static headline (mobile frozen). New `ui/RotatingWord`. Staging and production. | [patch](update-log/patches/U111-bde496b.patch) |
| U112 | `8865802` | 2026-11-24 | Headline in Motion on phones too, on request: Home's headline is "Create the peace / mind / energy / state you imagine." at every width, in every version. This replaces the static mobile headlines (v1–v4 "space", v5 "Sessions made for how you feel today."). An explicit mobile change. Staging and production. | [patch](update-log/patches/U112-8865802.patch) |
| U113 | `d719cef` | 2026-11-24 | Business funnel → **Creator retreat (B2B2C)** view (`/admin/business-funnel?view=retreat`): Retreat-in-a-Box as a funnel under three offers (the spec, the approved redesign at €19.99, at €39) and three outcomes (low, middle, spec). It shows one cohort step by step, the pilot's five gates, money per cohort and across creators (with what a creator keeps on a course platform), a per-ticket comparison, and editable assumptions. Numbers match the wiki's Unit economics (tested). Decision d8 (the redesign, decided) in the log. Staging and production. | [patch](update-log/patches/U113-d719cef.patch) |
| U114 | `4c89df1` | 2026-11-24 | No personal names on shared surfaces (the J078 rule): the B2B2C wiki pages, the funnel and buyer-agent admin texts, the wiki card and the /__demo description now say "the business owner" or "the brief"; the plan page drops internal ids. | [patch](update-log/patches/U114-4c89df1.patch) |
| U115 | `3bcb6cf` | 2026-11-24 | Wiki on desktop (1024px and up): one sticky left sidebar replaces the top tab bar. It holds the brand, the document list, then the open document's search and contents, and Admin. Phones are unchanged. | [patch](update-log/patches/U115-3bcb6cf.patch) |
| U116 | `fa3c7f6` | 2026-11-24 | Admin → Reports (staging only, `RELEASES.reports`). **Buyer agent report:** every iteration (v1, v2, v3, the re-run) with its question, what changed, results, change from the one before, and the decision it fed. **Combination report:** each funnel stage read across agents, the funnel, the retreat model, personas, v5 features, interviews, the PRD and the backend wiki, with agreements, conflicts, a verdict and a next move, plus an offer × version × rules matrix. Both start with a clickable source graph and end with Sources (16 in one registry, each labelled), Built on and Limits. | [patch](update-log/patches/U116-fa3c7f6.patch) |
| U117 | `bd2daaf` | 2026-11-24 | Buyer agent report: every iteration shows the **price tested** (v1 the admin's mock $9.99, v2 mock regional prices, v3 offers A and B, the re-run the app's $10 or $100), with a table and a warning where it differs from the app. New **Cost report** (`/admin/reports/cost`, staging): a supplier catalogue per media with price, source, label and pros and cons; Lean, Balanced and Premium presets plus the 2025 measured baseline; a bad-to-good model with the user's starting condition, adherence, chapter length, personalisation, models and the Causal AI stage; a connected, interactive graph; a cost-against-uplift chart and profit per flip. | [patch](update-log/patches/U117-bd2daaf.patch) |
| U118 | `e77935a` | 2026-11-24 | `RELEASES.reports` is now on for both sites, so the buyer agent, combination and cost reports show on production. Production fast-forwarded with everything since U112. | [patch](update-log/patches/U118-e77935a.patch) |
| U119 | `76a2890` | 2026-11-24 | Wiki → API contract **v2, the Pilot slice** (draft for the feature lock), now the default; v1 stays at `?v=1`. 76 endpoints and 35 PostgreSQL tables: accounts and consent, the core loop, safety, the creator retreat (ticket, 70/30, Connect payouts, cohort aggregates), Plus, a compute ledger, therapeutic outcomes, minimum admin. Includes `openapi-v2.yaml`. Staging and production. | [patch](update-log/patches/U119-76a2890.patch) |
| U120 | `dfe36fb` | 2026-11-24 | Wiki API contract split into pages: **General** (the default: what v2 is, conventions, data model, decisions), **Apps**, **Admin**, and **v1** (the earlier full contract). | [patch](update-log/patches/U120-dfe36fb.patch) |
| U121 | `7bfc4e4` | 2026-11-24 | Combination report graph in four levels: Sources (16) → Building blocks (10) → Stage readings (5) → Verdict (6). Click a node to highlight its path and see "Made of" and "Feeds"; a text version sits below the graph. | [patch](update-log/patches/U121-7bfc4e4.patch) |
| U122 | `5ffceb2` | 2026-11-25 | Buyer agent report rebuilt around five inputs (personas, product version, PRD, the business owner's documents, price) → Report v1, v2, v3, v4 (the re-run). Includes an input graph (click a report or an input), a what-changed table, and a card per report. The PRD is "not recorded" for every report. | [patch](update-log/patches/U122-5ffceb2.patch) |
| U123 | `b99372f` | 2026-11-25 | Admin sidebar: a menu search box (the `/` key, arrow keys, Enter); icons on the top-level groups only, with nested items indented; Experimentation's two feedback groups moved into Product lab; Buyer agent results hidden from the menu (the route still works). | [patch](update-log/patches/U123-b99372f.patch) |
| U124 | `ba6eff3` | 2026-11-25 | Buyer agent runs v5 (36 personas, the app as it is at $10/$100, PRD read), v6 (60, the creator retreat at €19.99 or €39 against freemium), v7 (100, Insight-Timer-style quick wins), each adding persona variables. Played by written rules (`buyerPlay.ts`), not typed by hand. Report v5–v7 record all five inputs. | [patch](update-log/patches/U124-ba6eff3.patch) |
| U125 | `933b07e` | 2026-11-25 | Wiki Research v3 (now the default), Insight Timer round 3: 21 features mapped to the funnel and journey; 14 ranked quick wins; what not to copy; Map of Healing against our Healing Map; their Retreats (a 10% listing fee) against Retreat-in-a-Box; a roast; 23 sources. | [patch](update-log/patches/U125-933b07e.patch) |
| U126 | `fedab33` | 2026-11-25 | The three reports lead with a summary: the question, a one-sentence answer, four labelled KPI tiles, status, next steps and confidence, with details folded. Buyer agent: a success trend from v1 to v7 and "what moves success". Combination: a five-stage strip. Cost: a cost-function panel (sources → formula → result). | [patch](update-log/patches/U126-fedab33.patch) |
| U127 | `68ac248` | 2026-11-25 | Business funnel lighter to read. The summary card has a five-stage strip and "Fix next"; rows are compact; explanations sit in ⓘ tooltips and folded Details. Words in the first screen at 1440px: 366 → 210 (app) and 365 → 147 (retreat). | [patch](update-log/patches/U127-68ac248.patch) |
| U128 | `02af7e6` | 2026-11-25 | Reports in plain language. Each report says what it is; headlines give bases and units ("16 of 36 simulated people…"); a 15-term glossary appears as tooltips; ids are removed from the summaries; charts carry takeaway titles; badges read Simulated, Estimate, Assumption or Measured. Tests keep jargon out of the summaries. | [patch](update-log/patches/U128-02af7e6.patch) |
| U129 | `fc167de` | 2026-11-25 | Reports overview (`/admin/reports`) with an iteration map: sources (6) → reports and tests (10) → decisions and versions (11). Every report opens with a Goal line. Details open in a shared drawer instead of a new page. The latest feedback group becomes Reports → UX feedback report (the old URL redirects). "What this report says" is removed. The buyer summary is split by test (5, 6, 7) with bases. | [patch](update-log/patches/U129-fc167de.patch) |
| U130 | `9a6c520` | 2026-11-25 | Buyer agent report made visual. It has funnels per test (5, 6, 7), a people grid (one mark per simulated person, which opens a drawer), a who-says-yes heat map, a price ladder against $10, ranked reasons for no with quotes, a slope chart of what moved people, and a cleaner trend across tests. | [patch](update-log/patches/U130-9a6c520.patch) |
| U131 | `1634d0c` | 2026-11-25 | Product lab, staging only (`RELEASES.therapeuticMaps`). The **Therapeutic map** shows the Product, Business and Wellness triangle with targets, the 7-step sleep process and five worlds. The **Healing Map** has three rings (9 bad states, 14 building blocks, 9 good states) and 45 links: 36 design samples, 9 research-cited, 0 learned. It has filters, zoom and a drawer. | [patch](update-log/patches/U131-1634d0c.patch) |
| U132 | `542ade2` | 2026-11-25 | B2B2C round 2. It adds 28 new web sources and the buyer tests, and re-ranks the channels: creator journey with a free first week, then a self-serve team plan, then codes and gifting. It lists 22 features (10 Now), on wiki pages round-2 and features and in Reports → B2B2C report (a feature board with a drawer). | [patch](update-log/patches/U132-542ade2.patch) |
| U178 | `6e2f4bc` | 2026-12-03 | Design v6, staging only (`RELEASES.uiV6`, not in PRODUCTION_VERSIONS): Progress → Data sources as one compact list (brand-neutral mark, name, sync status, check or +) with a portal sheet "Connect more accounts" (search, pick, Next) → "<Source> synced" (example readings, labelled) and a reusable PermissionCard (Deny / Allow once / Always allow); Progress → Your goals analytics read from the AI brain (`lib/progressModel.ts` over `sleepChapterPlan`: Chapter N of 42, score 25 → 85, mood-face chart solid/dashed, This stretch with bar strips, steps X/Y/Z, layers, What helped +N others), labelled "Example until your first check-ins"; Admin → Reports → v6 before / after (`/admin/versions/v6`). v1–v5 unchanged (screenshot diff). | [patch](update-log/patches/U178-6e2f4bc.patch) |
| U180 | `2e5dba1` | 2026-12-03 | Admin AKP proposal 2.0 (/admin/akp-proposal-2) switched on for production (`RELEASES.akpProposal2` = true), on request, so the business owner can review it. | [patch](update-log/patches/U180-2e5dba1.patch) |
| U181 | `ac9edf2` | 2026-12-03 | Universal AKP naming on every AKP (approved in principle by the business owner, goes to production): new fields `uId` (FUNCTION-LAYER-NNN, e.g. WL-MET-012), `uFunction` (Wellness/Product/Business/Brand + Analysis as signals), `uDimension` (knowledge-tree branch), `uLayer` (Outcome/Mechanism/Method/Technique/Skill/Person context/Signal), `media` and `legacyId`, old fields kept (`akpUniversal.ts`, the mapping proposal 2.0 used, now its single source). /admin/akps defaults to the universal names: 4 functions + Analysis tiles, Function/Dimension/Layer/Media/Source/Set/Status filters, old family/layer/modality under "Old names", uId with "was <old id>", search on both ids; CSV/xlsx lead with u_id, u_function, u_dimension, u_layer, media, legacy_id. Graph, sleep chapter, Chapters, AI brain overview and the Dictionary (4 new words) follow. No names rewritten; `nameOk` reports 994 names over four words. | [patch](update-log/patches/U181-ac9edf2.patch) |
| U182 | `8294ceb` | 2026-12-03 | Chapter time model (AI-made minutes, listens per chapter, listening minutes, days to flip; sleep in full, all 125 as model estimates) on Admin → Chapters (Time) and the StateFlips list; design v7 = v6 + the Coach Planner (Progress → Plan: up to 3 StateFlips in parallel, game plans from the model, two-week calendar, daily check-in, re-plan from predicted vs actual); Admin → v7 before / after. Staging only. | [patch](update-log/patches/U182-8294ceb.patch) |
| U185 | `6097be6` | 2026-12-04 | Media production frameworks (staging only, `RELEASES.mediaFrameworks`): after Script's 16 steps, /admin/session-builder adds Voice (6 steps) → Music (6) → Image (5) → Video (5) → Assembly, each step with inputs, AKP layers read (counted from the catalogue: Wellness 533 across 17 partly steps, 5 missing, 0 exist; Brand 120, 9 partly, 13 missing), output, quality check, status and a generic supplier (TTS, music, image, video generation; no vendor lock-in). One Production Brief JSON per chapter (sleep ch7: real AKP uIds, cost $0.22765 = chapters.ts), supplier fan-out, assembly timeline, pipeline AKPs → brief → suppliers → files → assembly → app → check-in → learn; Wellness / Brand toggle and differences. `src/admin/data/mediaFrameworks.ts` exports the types; FOR-BACKEND §1.11 contract draft. | [patch](update-log/patches/U185-6097be6.patch) |
| U186 | `a332049` | 2026-12-04 | Media production frameworks released to production on request (`RELEASES.mediaFrameworks` = true): /admin/session-builder shows Voice, Music, Image, Video and Assembly on both sites. Revert: `git revert a332049`. |
| U187 | `53d6736` | 2026-12-04 | Admin header shows "Updated <date>" (the deployment's build time, `BUILD.builtAt`) beside "Data is mock", on staging and production; the header is visible on phones, unlike the sidebar badge. Revert: `git revert 53d6736`. |
| U188 | `40bfe53` | 2026-12-04 | "Ready for your approval" (proposal 2.0) and "Your decisions" (proposal 1.0, 2.0, /admin/versions/v6, v7) hidden behind `RELEASES.approvalSections` = false; the business owner answers in chat instead. Content kept in code. Revert: `git revert 40bfe53` or set the flag true. |
| U189 | `0bbb37a` | 2026-12-04 | Admin Help drawer, staging only (`RELEASES.adminHelp`): a "?" Help button in the admin header opens a drawer for the current page (what it is for, how to use it, words on the page, what is sample) plus the admin's general terms; 24 pages written in `src/admin/data/pageHelp.ts`, others fall back to their sidebar hint. Checked at 402px. Revert: `git revert 0bbb37a`. |
| U190 | `4c36783` | 2026-12-04 | /admin/akps bug fixes (no flag): (1) the graph's StateFlip picker is two linked selects, StateFlip group (dimension, e.g. Emotional (EMO)) then its StateFlips, instead of one list of all 125; changing the group picks its first StateFlip; default unchanged (SF-PHY-01); sleep chapter 1 is its own group. (2) Panning the graph crashed the page into the route error boundary: the pan's state updater read the gesture ref (`g.pan!.vx`) when React ran it, after a pointerup had cleared it (TypeError reading 'vx'); the pan start is now captured at the event (`akpGraphView.ts`, +test). (3) The admin rail matches the query string (`navMatch.ts`, +test): /admin/akps?family=brand lights only Brand AKPs (drafted), /admin/akps only AKPs. Checked at 1280px and 402px. Revert: `git revert 4c36783`. |
| U194 | `7ed80f1` | 2026-12-04 | Admin → Personas → Audience CNN (staging, `RELEASES.audienceCnn`): the business owner's workbook (docs/briefs/2026-12-04-audience-cnn.xlsx, all 11 tabs) via `scripts/audience/extract.py` → `generated/audienceSource.ts`; `audienceCnn.ts` merges 215 PersonaClusters rows into 195 clusters, attaches the 139 behavioural states (21 clusters) and adds our draft mapping, marked "ours, to review" (dimension MEN/EMO/REL/SPI/PHY, Wellness Identity traits, B2C/B2B/B2B2C, v4 life situations, StateFlips). Section at the top of /admin/personas: node tree Segment → Type → Cluster, cluster list + drawer, onboarding and scripts, other tabs; existing personas untouched. Plus `VersionTag` (staging, `RELEASES.elementVersions`): "v4 · 4 Dec · was v3" in every PageHeader listed in `elementVersions.ts` (12 entries from the update log), tap → history drawer with links to the previous/next version. Checked at 1280px and 402px. | [patch](update-log/patches/U194-7ed80f1.patch) |
| U198 | `a142193` | 2026-12-04 | Admin → AI brain → Command Center (staging, `RELEASES.commandCenter`; A49): MVP targets with gap and status, the minimum viable feature set (exact search over the 13 AI-brain features within an effort budget, weighted share of targets), cumulative curve, AKPs behind each feature (product AKPs per screen and their sheet AKPs, chapter or goal AKPs per StateFlip), AKP readiness, budget and weight sliders, launch blockers; states 10,087 (his figure) vs 4,058 (catalogue). All simulated. | `src/admin/data/commandCenter.ts` (+test), `src/admin/pages/CommandCenterPage.tsx` | `git revert --no-commit a142193 && git checkout HEAD -- docs/` |
| U199 | `20c0ba8` | 2026-12-04 | AKP proposal 2.1 (staging, `RELEASES.akpProposal21`; A81–A83): /admin/akp-proposal-2-1 answers the business owner's four questions on 2.0: "Your questions, answered" (5 answers with links), before 2.0 (2.0's AFTER via the shared `Proposal2Structure`) → after 2.1, Wellness third level (7 dimensions → layer → 67 sub-branches, 2,338 AKPs, 3 real names each, from `universalOf()`), 18 drafted Business dimensions (all 304 Business AKPs mapped by a rule; segments; sources; draft, to review), how a session is built (Meta → Path → Script → Production Brief → media → Assembly, sleep chapter 7 filled, prompt slots, video path), 10 defaults, WhatsApp message with copy. 2.0 and 1.0 unchanged; no AKP data changed. | `src/admin/data/akpProposal21.ts` (+test), `src/admin/pages/lab/AkpProposal21Page.tsx`, `akpProposalParts.tsx` | `git revert --no-commit 20c0ba8 && git checkout HEAD -- docs/` |
| U200 | `7fb4435` | 2026-12-04 | Released to production on request (J276): 12 staging-only admin flags set true: adminHelp, bigPicture, akpUpdate (Tree/Pipeline), akpProposal21, chapters (+Coach Planner admin), buyerTestList, buyerAgentV2, audienceCnn, elementVersions, competitorsReport, apiHub, commandCenter. Mobile app versions v6/v7 stay staging. akpImport test updated for the new decision. Checked on a production build at 402px: 11 pages, no errors, no sideways scroll. Revert: `git revert 7fb4435`. |
| U201 | `bd233aa` | 2026-12-04 | AKP proposal 2.1 reads on a phone (J278). The AFTER · 2.1 card shows each answer inline with "See all": Wellness 7 dimensions as tappable chips with a mini bar (tap = its layers and top 3 sub-branches; Script open), Business 18 as chips with counts (2 empty dashed, draft badge), the build as a vertical flow with sleep chapter 7's data, the 10 defaults one line each (new `short` in DEFAULTS). BEFORE folds to a one-line "show" below lg, sticky beside AFTER on desktop (2.1's own compare; shared Compare for 1.0/2.0 untouched). New example script for sleep chapter 7 (`src/admin/data/exampleScript.ts` + test: phases match the brief, 224 vs 225 words, AKP ids exist), shown in Build, as the Script step preview (2 lines, expands inline) and on /admin/session-builder under the worked example. 13px body, slots stacked below sm, prompt collapsible, Business cards 7–18 behind "Show all" on a phone, Wellness tree opens Script only. elementVersions v2.2. Assumption: the example is ours, labelled as such. Revert: `git revert --no-commit bd233aa` then `git checkout HEAD -- docs/`. |
| U202 | `a561025` | 2026-12-04 | Admin header chip now shows the build time next to the date ("Updated 4 Dec 2026, 15:31", viewer's local time); fits at 402px. Revert: `git revert a561025`. |
| U203 | `ee00e9b` | 2026-12-04 | API Hub: the "In use (model default)" badge read as if a supplier were connected; renamed "Planned default · not connected", the summary stat and status note reworded. Revert: `git revert ee00e9b`. |
| U205 | `eb77c3e` | 2026-12-04 | AKP proposal 2.1 is the proposal itself (J284, the product owner's feedback): the "Your questions, answered" block (5 Q&A cards) removed; description now "Proposal 2.1: what changes on top of 2.0". Before → after rebuilt like-for-like from new `structure21()` (akpProposal21.ts): same headline (4 levels + sub-branches, 39 dimensions in 4 knowledge trees, computed: 26 − Business's 5 + 18), same level chain with + Sub-branch, the same four tree cards + Analysis in 2.0's order; trees marked deeper (Wellness, each branch with layers · sub-branches), changed + draft (Business, 18 dimensions, 2 empty), unchanged (Product, Brand, Analysis). Desktop: one grid so BEFORE and AFTER rows align; phone: BEFORE one line, AFTER in full. Build and Defaults previews removed from the comparison; their sections stay below as "How a session is built (unchanged in 2.1, shown for reference)" and "Defaults we follow unless you say otherwise". Also removed: the prototype's 1,680 / 18 Business figure (contradicted the line before it) and the per-card "draft, to review" repeats. Help text, WhatsApp message and elementVersions v2.3 updated; test for the frame. 1.0 and 2.0 unchanged. Revert: `git revert --no-commit eb77c3e` then `git checkout HEAD -- docs/`. |
| U204 | `5061156` | 2026-12-04 | Admin audit for the business owner (J283): every rail page, Reports sub-page, Help drawer and version tag checked at 1280px and 402px; 31 issues, 22 fixed: Your asks strips internal ids and file paths on screen (`withoutIds`), counts "partly done" as Partial, 8 stale asks updated in EUGENE-CONTEXT §0 and 18 linked; Competitors report added to the Reports rail; Reports overview says "one-offer test" instead of "latest"; source versions as dates, not U/J ids; Foundation review count no longer counts a superseded draft (1 → 0); Big picture / AI brain Wellness 2,180 → 2,338 (identity included, as AKPs); StateFlips status line sums to the total; "Balanced preset" explained; file names out of reader text; stale "staging only" lines; sample-data note in the Help of the 19 operations pages; version history lines for API Hub (U203, U204) and the changed pages. Report: `docs/research/admin-audit-2026-12-04.md`. Revert: `git revert 5061156` then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U204-5061156.patch) |
| U206 | `5e89442` | 2026-12-04 | Persona set v5 (staging, `RELEASES.personasV5`; J289, A80): 1,000 people generated FROM the business owner's 195 Audience CNN clusters, seeded (20289). Assumption (AUD-1 unanswered): clusters are the targeting layer above; people are made from them, each borrowing a v4 person as its body (age band and gender matched). Allocation: segment share of his 215 rows × (0.5 + 0.5 × his Entropy Gain and Utility Index, min–max scaled), floor 1, cap 12 → 4–7 per cluster, all 195 covered; the 20 repeated names are one cluster with both ids, people alternate ids. Each person: cluster/segment/type (his), targeting attributes from his Segments options, answers to his 15 OnUsers questions that place them back in their own type (our three-answer profile per type + priority list; round trip 1,000/1,000 in a test), his states (21 clusters) or three drafted from BS 2 by a fixed template (174, ours), the v4 identity model and mindspace conditioned on the cluster, primary and secondary StateFlip (improved match: 128 clusters by words, 67 on the area's most common StateFlip, marked fallback), buyer side (B2C/B2B/B2B2C, income, price sensitivity, AI attitude, English) ready for buyer agent v2 (its results unchanged), his/ours/computed per field. /admin/personas: Set v5 tab (default on staging), "What changed from v4" with the same six measures for both (v4 1,000 / 15 of 15 situations / 49 StateFlips / no segment or buyer split / 0% his; v5 1,000 / 195 of 195 clusters / 52 / D 267 · B 194 · I 54 · L 311 · P 174 / B2C 709 · B2B 138 · B2B2C 153 / 11% his · 18% ours · 71% computed), list filterable by segment, cluster and area, a drawer with provenance badges, clusters → people coverage; Help, version tag (Personas v5, Persona set v5 v1). Assumptions in `docs/briefs/2026-12-04-persona-v5-assumptions.md`; AUD-1 to AUD-4 note the defaults in use. Set v4 untouched. Revert: `git revert --no-commit 5e89442` then `git checkout HEAD -- docs/`. |
| U207 | `60dd8bc` | 2026-12-04 | AKP proposal 2.1 visual pass (J290, the product owner: "use colour so it isn't dizzying, too text-heavy, use icons"; "use the titles to answer the business owner's 5 questions"). No Q&A cards: the section titles are the answers, numbers read from the data: "26 → 39 dimensions: Wellness one level deeper, Business 5 → 18" · "Business now has 18 dimensions: drafted from your ReadMe, Brand workbook and funnel" · "Wellness, opened up: Script holds 1,147 AKPs in 4 layers" · "Inside Music, Image, Video and Voice: 533 AKPs, layer by layer" · "How the dynamic prompt is built: 9 slots, refilled per person and chapter" · "How a script and a video are built: sleep chapter 7, start to finish" · "10 defaults we follow unless you say otherwise". Each section a tinted band with a left accent and a Lucide icon; one colour per concept (2.0 function colours, one per universal layer, diff pills deeper green / changed orange / draft amber / unchanged grey / empty dashed, one per script phase); icons per function, media type and build step; a 5-tile jump row under the header; Business as 3 stat tiles + cards with source chips; Wellness split into Script (open) + Goals/Person context, and the four media as cards with a layer-mix bar; prompt slots as cards coloured by source (person / plan), filled prompt behind More; build steps with icons, chapter detail behind a disclosure; example script with phase bands, hourglass pauses, microphone cues, AKP chips without ids. Before → after unchanged in structure (like-for-like). Checked at 402px and 1280px in dark and light, no horizontal scroll. Element version v2.5. Revert: `git revert 60dd8bc`. |
| U208 | `15211a4` | 2026-12-04 | Proposal 2.1: the "Message to send" block (a WhatsApp draft with a copy button, meant for us) removed from the page, with its data function and test line. Revert: `git revert 15211a4`. |
| U209 | `cda0647` | 2026-12-05 | Design v6 (staging, `RELEASES.uiV6`) Data sources: Apple Watch and Google Calendar tiles now carry their real logos (Simple Icons v16.39.0, CC0, path data in `src/lib/brandLogos.ts`, no runtime dependency), white on the brand colour (black, #4285F4). Oura Ring and Whoop are not in Simple Icons, so they keep their Lucide glyph, now white on black. Conversation History, Weather and Location keep their tinted Lucide tiles. One component (`SourceTile`) serves the list, the connect sheet and the synced step; v1–v5 untouched. Test: `brandLogos.test.ts`. | `src/lib/brandLogos.ts`, `src/lib/brandLogos.test.ts`, `src/lib/sourceSync.ts`, `src/components/wellness/SourceTile.tsx` | `git revert --no-commit cda0647 && git checkout HEAD -- docs/` |
| U211 | `cc8b3e8` | 2026-12-05 | Prepared for approval (J295): hidden hub `/admin/next` (`RELEASES.nextPrep`, on both sites, URL only: no NAV2/menu entry, no /__demo module), registry `src/admin/next/registry.ts` for other agents to add packages, every package page carries a "Prepared · not live" chip. Package 1, `/admin/next/naming`: universal naming v2, a shadow of the live catalogue under proposal 2.1 (`src/admin/next/naming/`): v2 ids FUNCTION-LAYER-<added level>-NNN (Business: one of the 18 dimensions, e.g. BZ-TEC-ACQ-001; Wellness: the sub-branch, e.g. WL-MET-PME-001; Product/Brand/Analysis unchanged) → 2,642 of 4,058 ids change (Wellness 2,338 + Business 304); fixed names for every name breaking his rules (over 4 words 1,022, symbols 628, Title Case 1,644, abbreviations 47, duplicates in a dimension 23) → 2,601 names fixed, old kept as legacyName; deterministic shortener (head phrase before the first preposition, stop-words dropped, structural rules for StateFlips/steps/check-in markers/channel plays/product screens/objections, collisions take a word from the bracket or layer). Tests: live baseAkps() byte-identical before/after, every AKP mapped once, 4,058 = live, Business 304, no v2 id collision, every fixed name passes nameOk and every rule, unique per dimension. Page: summary by function and dimension, rules, id format, searchable before → after with 402px cards, CSV export (no xlsx writer in the repo). Package 2, `/admin/next/chapters`: one chapter anatomised (sleep chapter 7: length, five AKP slots, Phase, check-in), Mood → Habit → Skill as "Phase" (proposed word, VOC-1), today vs the repetitions proposal like for like (same 42 chapters, 591 listening min; days 65 → 79), a week-by-week sleep timeline for both, and a per-StateFlip table (34 → 58/71, 20 → 42/55, 14 → 34/43); the proposal (R1–R6) is computed in `src/admin/next/chapters/chapterModel.ts` only, not applied live. Live pages untouched except three routes in App.tsx. Revert: `git revert --no-commit cc8b3e8 && git checkout HEAD -- docs/`. |
| U210 | `d3d16f1` | 2026-12-05 | /simulator (both sites, `RELEASES.simulator`; J294): an unlinked pitch page for clients and investors on how Aurelia works end to end. Four cases from the one model (sleep from 25: 42 chapters, 65 days, $13.16, chapter 7 $0.23 with Relaxation Routines; persistent stress SF-EMO-11 median person; employer-invited burnout SF-MEN-03 with the team-plan journey; sleep with four hard mornings re-planned by `livePlan`: 52 chapters, 78 days, $16.10), each a Play/Next/Back step-through with a phone mock and the system diagram (active nodes, edges, data chips), an end state and a four-layer overview; Present mode with arrow keys; reduced motion respected; noindex; behind the site lock, outside sign-in, linked from nowhere. Data in `src/simulator/cases.ts` + `system.ts` with tests. Revert: `git revert --no-commit d3d16f1 && git checkout HEAD -- docs/`. | [patch](update-log/patches/U210-d3d16f1.patch) |
| U212 | `ea20292` | 2026-12-05 | Prepared for approval (J296), two packages on the hidden hub `/admin/next` (registry entries, routes `admin/next/features` and `admin/next/buyers`, `PreparedHeader`; no menu link). **Feature analysis on AKP 2.1** (`src/admin/next/features/featuresV21.ts`, page `FeaturesV21Page`): each feature's needed AKPs mapped to their naming v2 ids, plus one Business slot per 2.1 Business dimension the feature acts on (`FEATURE_BUSINESS_DIMS`, ours, to review); buyer agent v2 evidence added as labelled lifts on “chooses Plus” (language objection 330 of 975 → Bahasa +2 pts, rises 12th → 10th; trust objection 109 → creator voice +0.3 pts); MVP re-selected with the live `selectMvp`, budget 10. Live vs prepared: same 7 features, 48% share of targets reached, 6 of 12 targets; AKP slots 234 → 244, AKPs that exist 339 → 458, Foundation 104 → 113, reviewed 0 → 0, 119 ids change. **Buyer agent v3 prepared** (`src/admin/next/buyers/buyerAgentV3.ts`, page `BuyersV3Page`, version field v3 · prepared): v2's own `simulateBuyer`/`v2Tallies` on the 1,000 persona-set-v5 people with their own StateFlip, offers and objections filed under the 18 Business dimensions; v2 294/975 (30%) → v3 289/1,000 (29%), best price $70 both, best offer B2B2C partner both ($22.07 → $20.94), expected margin per buyer $18.75 → $18.01, top objection “Not in my language” 330 → 338. Hub status text “Ready · waiting on approval”. Tests prove the live Command Center set, the feature ranking and lifts, and buyer v2 (294/975, $70, versions 1–2) unchanged after import; determinism; consistency; registry → routes. Live Command Center, aiBrain, buyer agent v1/v2 and AKP data untouched. | `src/admin/next/**`, `src/App.tsx` | hub with 2 packages → 4 | `git revert --no-commit ea20292 && git checkout HEAD -- docs/` |
| U213 | `8cb9a7e` | 2026-12-05 | AKP Insights (J298; A84–A86), staging only (`RELEASES.akpInsights`): Admin → AI brain → **AKP Insights** at `/admin/akp-insights` (NAV and NAV2, Waypoints icon; pageHelp entry; elementVersions v1; Your asks A84–A86 link to it on staging). Pure module `src/admin/data/akpInsights.ts`, tested: **outcome** read from the one model (sleep, start 25: 591 listening min = 273 min of new audio × listens, 85 listens, 65 days at 15 min/day, 42 chapters (middle person 34), cost per StateFlip $17.65 ≈ €15.18 at an assumed 0.86 EUR/USD (one journey $13.16), chance 49%), shown beside the business owner's example (150 min · 24 days · 33 chapters · €25) and not tuned to it; **uplift attribution** (assumption, labelled Modelled): each chapter's model uplift shared by role and phase (`ROLE_SHARE`: lead 36/42/46%, support 22/24/22%, voice 16/13/12, music 16/12/12, image 10/9/8 for mood/habit/skill; video 0), summed per AKP over the 60.7-point lift (25 → 85.7). Top 5: Relaxation Routines (WL-MET-126) 7.15, Sleep Quality (WL-MET-112) 4.89, Breathing Techniques (WL-MET-183) 4.53, Three good things (WL-TEC-434) 4.53, Tempo slowing (WL-MEC-024) 3.29; by media script 38.8 (64%), voice 8.3, music 8.1, image 5.5, video 0. **AKPs per chapter**: 5 in every chapter (2 script, 1 voice, 1 music, 1 image, 0 video), 20 distinct (11/3/3/3/0), phase × media matrix. **AKP journey**: one row per AKP, 42 chapter cells coloured by phase (Mood/Habit/Skill, "Phase" with the proposed-word note). **Causal network**: 20 AKP nodes sized by credited points and coloured by media, 58 co-use links (48 cross-media), computed column layout (phase of the mean chapter, stacked by media), chapter scrubber with play, media and layer filters, stats (AKPs, cross-media links, underused = under 5 chapters: 3), a per-chapter list of who adds what. **AI Judge**: candidates per slot from the catalogue (Wellness script 1,147, voice 114, music 173, image 138, video 108), score (fit to phase, past uplift, novelty, cost), pick, check-in → learn; status future backend component, today the plan picks; **synergy discovery**: 3 modelled pairs from co-use where the plan keeps one AKP into the next phase and drops the other (Relaxation Routines + Breathing Techniques 1.33 pts/chapter → habit ch 10–12; + Tempo slowing 1.19 → ch 10–12; Sleep Quality + Relaxation Routines 0.99 → skill ch 23–25). Checked at 402px and 1280px in light and dark (page contrast check 0 failures). Live pages and the model unchanged. | `src/admin/data/akpInsights.ts`, `akpInsights.test.ts`, `src/admin/pages/brain/AkpInsightsPage.tsx`, `src/admin/AdminLayout.tsx`, `src/App.tsx`, `src/versions/releases.ts`, `src/admin/data/pageHelp.ts`, `elementVersions.ts`, `ownerAsks.ts` | no AKP Insights page → `/admin/akp-insights` on staging | `git revert --no-commit 8cb9a7e && git checkout HEAD -- docs/` |
| U214 | `e370612` | 2026-12-05 | AKP 2.1 report generator (J299), docs only, nothing in the app changes: `scripts/report/build-akp-2-1-report.mjs` + `charts.mjs` (inline-SVG helpers: bars, stacked bars, before/after pairs, donut, lines, grouped bars) build an A4 HTML report with embedded Mulish and the Aurelia logo from `scripts/report/akp-2-1-data.json` and print it to PDF with Playwright's chromium (`--png DIR` also writes one PNG per page for checking; a built-in check flags anything past the footer or the right edge). The JSON was computed by temporary vitest extractors (deleted) from `akpProposal21`, `akpProposal2`, `namingV2`, `chapterModel`, `featuresV21`, `buyerAgentV3`/`buyerAgentV2`, `akpInsights`, `simulator/cases`, `personasV5`, `audienceCnn`, `mediaFrameworks`, `exampleScript`; the generator types no figure in. Output `docs/reports/2026-12-05-akp-2-1-report.pdf` (20 pages) + `.html`. Palette: brand gold/espresso, function colours (Wellness red, Product blue, Business amber, Brand green, Analysis gold), media and Phase colours as on the admin pages (categorical set checked with the dataviz validator). | `scripts/report/build-akp-2-1-report.mjs`, `scripts/report/charts.mjs`, `scripts/report/akp-2-1-data.json`, `docs/reports/2026-12-05-akp-2-1-report.pdf`, `.html` | no report → a 20-page PDF for the business owner | `git revert --no-commit e370612 && git checkout HEAD -- docs/` (or delete `scripts/report/` and `docs/reports/2026-12-05-akp-2-1-report.*`) |
| U215 | `7b9bf98` | 2026-12-05 | API Hub "what each function uses": Brand × Analysis filled (brand awareness across organic channels: mentions, share of voice, search interest; marketing CAC, LTV, LTV:CAC per channel), Brand × Embeddings (group organic mentions by theme), Business analysis adds CAC/LTV by segment. Revert: `git revert 7b9bf98`. |
| U216 | `7e5d51e` | 2026-12-05 | Next steps research + report rebuilt (J301), docs and report generator only, nothing in the app changes: new `docs/research/next-steps-ai-brain-admin.md`; `scripts/report/akp-2-1-data.json` re-extracted by a temporary vitest extractor (deleted) with every numeric leaf checked against the modules (no figure changed since U214) plus new sections `hub` (API Hub tasks, defaults, uses per function), `brain` (Command Center targets), `personas.lifeSituations` (15) and `nextSteps` (the research's assessment, plan, targets, decisions); generator adds the page "AI suppliers per function", draws the re-plan case's planned path for chapters 1–11, adds the closing section (maturity bars, 12-week phase timeline, AI Judge roadmap, admin tools vs reference, PMF bullet chart with go/iterate/pivot bands, decisions), an AI-suppliers row in What got better, a seventh executive-summary point. PDF 20 → 24 pages, same filename. Also: OPEN-QUESTIONS HUB-1/HUB-3 music default = generated music with a commercial licence (as MED-3); "16" → "15" life situations (OPEN-QUESTIONS, a comment in `audienceCnn.ts`). | `docs/research/next-steps-ai-brain-admin.md`, `docs/briefs/2026-12-05-next-steps-ai-brain-admin.md`, `scripts/report/*`, `docs/reports/2026-12-05-akp-2-1-report.*`, `docs/OPEN-QUESTIONS.md`, `src/admin/data/audienceCnn.ts` | 20-page report, no next-steps research → research + 24-page report | `git revert --no-commit 7e5d51e && git checkout HEAD -- docs/` |
| U217 | `2309b88` | 2026-12-05 | StateFlip depth (J304; A3, A52, A31; staging, `RELEASES.stateFlipDepth`): new `src/admin/data/stateFlipDepth.ts` (views only: `trajectoryView`, `chapterEconomics`, `versionCompare`, `metricLinesOverTime`, `chapterDays`/`weekOfDay`, `tierCostAt`) and `src/admin/pages/lab/FlipDepth.tsx` (FlipTrajectory, ChapterEconomicsView, MetricLinesOverTime, AnyStateFlip; charts drawn at the container's width). StateFlips page tabs are URL-driven (`?view=any&flip=`), new tab Any StateFlip; the StateFlip drawer shows the trajectory; Cost report `#metric-lines-time` panel and Reports overview metric lines get the over-time view; ask links A3/A52 point at the new views on staging. Tests: `stateFlipDepth.live.test.ts` (snapshot of live outputs written before the module existed), `stateFlipDepth.test.ts` (every StateFlip reaches 85 or states why; per-chapter costs sum to the journey; uplifts sum to the 60.7 lift; weeks consistent with days; both axes end on the existing metric-line values at stages 1–3). | [patch](update-log/patches/U217-2309b88.patch) |
| U218 | `fd6af77` | 2026-12-05 | AKP Explorer (J305; A37), staging only (`RELEASES.akpExplorer`): Admin → AI brain → **AKP Explorer** at `/admin/akp-explorer` (NAV and NAV2, Share2 icon, pageHelp, elementVersions v1, tracker link for A37). Data in new `src/admin/data/akpExplorer.ts` (reads only): `explorerGraph`, `applyFilter` / `facetCounts` (media incl. identity/analysis/none, universal layer, function, source, usage bands of StateFlips served, link types), `graphSlice` (≤ 60 AKPs, connected, fan-out 6 per AKP, deterministic), snapshots in `lib/storage` (`aurelia.admin.akpExplorer.snapshots`, max 20), `healthChecks` (orphan, unused media, naming via `nameOk`, duplicates per function+dimension excluding superseded, description, evidence = `signal`, source, review; good at 0, warning ≤ 5%, critical above; review critical while 0 reviewed), `foundationCoverage`, `catalogueHistory` (1,046 from the log, then computed 3,106 / +737 / +215 / 34 superseded, admin edits by day, naming v2 prepared), `catalogueDiff` (coreAkps / baseAkps / akps). Page `src/admin/pages/brain/AkpExplorerPage.tsx`. `AkpGraph` gains optional `followPath` (default on), `caption`, `minimap`, `listLimit` (defaults keep /admin/akps unchanged); `LINK_STYLES` moved to `akpStyle.ts`, `AkpDetail` exported. Tests `akpExplorer.test.ts` (16): filter counts, facets sum, health sums and determinism, history reconciles to 4,058, diff rows add up, live data digest unchanged. | `src/admin/data/akpExplorer.ts`, `akpExplorer.test.ts`, `src/admin/pages/brain/AkpExplorerPage.tsx`, `src/admin/pages/lab/AkpGraph.tsx`, `StateFlipsCatalogue.tsx`, `akpStyle.ts`, `src/App.tsx`, `src/admin/AdminLayout.tsx`, `pageHelp.ts`, `elementVersions.ts`, `ownerAsks.ts`, `src/versions/releases.ts` | Graph on /admin/akps only (per StateFlip), no catalogue filters, health or history → AKP Explorer page with all three (staging) | `git revert --no-commit fd6af77 && git checkout HEAD -- docs/` (the ownerAsks link is in the logs commit) |
| U222 | `bf05361` | 2026-12-08 | Design **v8** = v7 + a card-based, simple consumer experience (J311; A93, A95), staging only (`RELEASES.uiV8`, not in `PRODUCTION_VERSIONS`). Progress opens on **Journey**: a cover that opens **“Your journey”** (`JourneyStoryV8`, a portal over the staging bar): six full-screen Wrapped-style cards in the brand palette with grain — 3 chapters in · sleep score 25 → 32 with a five-face line · 11% of the way · what helped most (flip card: Respiratory Awareness, 11 min, 3 chapters, 3 days, ~35% of the gain from `ROLE_SHARE`) · Next up Chapter 4 · 4 min with a big Play · Share (Web Share, else copy) — progress bar, tap/swipe/arrow keys, swipe down or X to close, auto-advance 6.5 s that pauses on hold and is off under reduced motion; an “Example” chip before the first check-in. **For you** (`RecommendDeckV8`): swipe cards with Unsplash covers — Chapter 4, Breathing Techniques, Mental stillness, Calm; right plays (chat) or adds the StateFlip to the Coach Planner, left skips. Figures from new pure `src/lib/journeyStory.ts` (progressModel + sleepChapterPlan + akpInsights, whole numbers, shares to 5%). v6 detail and “In your words” behind **More**. Plan (`CoachPlannerV7 simple`): “Your plan”, one card per plan with chapters to go and ~weeks big, one Start button, paragraph/chart/re-plan rule behind More; calendar under the plans. Data sources (`DataSourcesV6 simple`): “Your apps” + one sentence. Metric wiring: `src/versions/v8Features.ts` (feature → Product metric → assumed uplift → brain target; dialog lines), `src/admin/data/v8Metrics.ts` (v7 = `brainMetrics()` current → v8 = + assumed uplift), Admin → **v8 before / after** at `/admin/versions/v8` with shots in `public/admin/versions/v8/`. CSS under `:root[data-ui-version='8']` only (+ the tab-bar rule widened to 8), reduced-motion block; tests `src/versions/v8.test.ts`, `src/lib/journeyStory.test.ts`; catalogue entries. v1–v7 unchanged. | `src/lib/journeyStory.ts`, `src/components/wellness/{JourneyV8,JourneyStoryV8,RecommendDeckV8,CoachPlannerV7,DataSourcesV6}.tsx`, `src/pages/WellnessPage.tsx`, `src/versions/{versions,releases,v8Features}.ts`, `src/styles/versions.css`, `src/admin/data/v8Metrics.ts`, `src/admin/pages/V8BeforeAfterPage.tsx`, `src/App.tsx`, `src/admin/AdminLayout.tsx`, `src/designsystem/catalogue.ts`, tests, `public/admin/versions/v8/` | v7 Progress: dense copy, opens on the planner → v8: story, swipe deck, short copy, features wired to MVP targets | `git revert --no-commit bf05361 && git checkout HEAD -- docs/` (or set `RELEASES.uiV8` false) |
| U223 | `a61c780` | 2026-12-08 | AKP 3.0 (J312), staging only (`RELEASES.akp3`): red-team roast of AKP 2.1 in `docs/research/akp-red-team.md` (14 findings, six angles, each with severity, evidence and fix; also data in `src/admin/data/akp3/redTeam.ts`) and AKP 3.0 as a computed view in `src/admin/data/akp3/` (`akp3.ts`, `display.ts`): naming v2 adopted (2,642 ids changed once and frozen by a fingerprint test, 2,601 names fixed, 0 break a rule), tiers core 1,549 / extended 1,415 / dormant 1,094 (nothing deleted), evidence (0 evidence-backed / 1,589 practice-based / 2,469 draft), review (0 reviewed, 34 retired), Business 16 dimensions (BD05, BD18 folded into Brand), Marketing a group inside Brand (30 MK-), Phase for chapter stages. New page Admin → AI brain → **AKP 3.0** `/admin/akp-3`; with the flag on, proposals 1.0/2.0/2.1 leave the menu and their routes redirect there; AKPs shows 3.0 ids and names with tier and evidence filters and legacy ids in the drawer; Explorer, Insights (and one decimal for modelled points), Big picture show 3.0 ids/names; /admin/next naming marked "Adopted in AKP 3.0"; pageHelp + elementVersions (v1 · final). Live `akps.ts` unchanged (test). Revert: `git revert --no-commit a61c780` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U223-a61c780.patch`. |
| U224 | `1479523` | 2026-12-08 | Admin reading pass (J313), head of design: "admin pages too text-heavy, text too close together". New reading primitives in `src/admin/components/read/`: `READ` type scale (H1 24 / H2 20 / H3 16 / body `text-15` at 1.6 line-height, max 68ch / caption / 0.08em eyebrow; class compositions, no token value changed), `ReadPage` (max 1120px), `ReadHeader`, `Section` (eyebrow + title + one-line summary), `KeyFacts`/`KeyFact`, `ScanList` (lead, title, line, chips, chevron → drawer), `DetailDrawer` + `DetailList` (reuses Drawer), `Disclosure` (`<details>`, content stays in the page), `Chip`, `Lead`. API Hub: key facts first, status/label notes behind a disclosure, suppliers as rows per task (2 columns on desktop) with the full card (vendor, price + label, date, source, pipeline step, checklist, all for/against) in a drawer, function table → matrix of marks whose rows open the words, tournament with more room and scoring/limits behind a disclosure. Dictionary: key facts, sticky search with match count, By topic / A–Z, one row per word (first sentence + example), full meaning, example and where-used link in a drawer. Personas: "Who they are" first (4 key facts, the first person of each of the 4 commonest life situations, opening the shared v4 drawer; `PersonaV4Card` exported), old description behind a disclosure; Audience CNN card and tree spaced (13px pills, 10px between branches); v5 intro behind a disclosure; "What changed from v4" as a labelled table. pageHelp and elementVersions (API Hub v4, Personas v6) updated. Test `readPass.test.tsx` opens every supplier, matrix task and word and checks every old field is reachable. Roast and next pages: `docs/research/admin-reading-roast.md`. Words above the fold at 402: API Hub 225 → 160, Dictionary 144 → 95, Personas 190 → 91. | `src/admin/components/read/*`, `src/admin/pages/ApiHubPage.tsx`, `DictionaryPage.tsx`, `PersonasPage.tsx`, `personas/AudienceCnn.tsx`, `PersonasV4View.tsx`, `PersonasV5View.tsx`, `elementVersions.ts`(+test), `pageHelp.ts`, `docs/research/admin-reading-roast.md` | Dense card grids and paragraphs → summary first, rows, drawers and disclosures, nothing removed | `git revert --no-commit 1479523 && git checkout HEAD -- docs/` (pageHelp is in the logs commit) |
| U225 | `f81902d` | 2026-12-08 | API Hub v5 (J314), "make it breathe". First screen: 32px title, the version chip, an "i" button and one line ("Who can do each AI job, and at what price. None connected yet."); seven task tiles (Script, Voice, Music, Image, Video, Analysis, Embeddings), each with a 48px Lucide icon on its own accent (s1, s5, s6, s4, s2, s3, ink-2; the same colour wherever the task appears), the name at 20px, the supplier count at 40px with an uppercase SUPPLIERS label, and the planned default in 13px ("No default" when the cost model has none); 2 columns on a phone, 4 on desktop, 24px padding, 40/48px between sections. "Who uses what" collapsed to one column of function-coloured dots per task with a legend; "Matrix" opens the full matrix (rows open each use in words, Back returns). Tournament collapsed to one card with the champion per task as chips; "Open simulation" opens the slider, cost per chapter/StateFlip, the ranked arms, the explanation and the scoring/limits disclosure. Tapping a tile opens one drawer with that task's suppliers as rows (status dot, name, vendor, price big with the unit small, `~` for "about"); a row opens the full U224 card (price at 40px, status, vendor, price label, source and date, pipeline step, checklist, every for/against) nested in the same drawer with Back. The status note, figure labels, Cost report link and the summary counts (22 suppliers, 7 vendors, 4 planned defaults, 18 candidates or not integrated) sit in the "i" pop-over. `readPass.test.tsx` rewritten: notes only behind the "i", one tile per task with its count, every supplier opened from its task drawer with every field and every for/against, every matrix row opened, every tournament value (spec rule, limits, quality signals, every arm and its quality) behind Open simulation. elementVersions API Hub v5, pageHelp rewritten. Words above the fold (`main`, light): 402px 160 → 58, 1280px 189 → 76; whole page 881 → 95 words, 7,381 → 1,697px tall at 402. | `src/admin/pages/ApiHubPage.tsx`, `src/admin/components/read/readPass.test.tsx`, `src/admin/data/elementVersions.ts`, `src/admin/data/pageHelp.ts` | Header + key facts + seven supplier lists + matrix + full tournament on the page → title, one line, seven tiles, two compact cards; all detail in drawers and a pop-over | `git revert --no-commit f81902d && git checkout HEAD -- docs/` |
| U226 | `a696752` | 2026-12-08 | AI brain Dashboard (J315). New menu item first in AI brain, "Dashboard" at `/admin/brain-dashboard`, staging only (`RELEASES.brainDashboard`). Its lead is "How ready is the Aurelia AI brain for the real market?": a readiness model in `src/admin/data/brainReadiness.ts` (facts read from AKP 3.0, the health monitor, StateFlips, media frameworks, API Hub, personas v5, buyer agent v2, owner asks, design versions, OPEN-QUESTIONS, plus `REAL_WORLD` zeros; one editable `READINESS_CONFIG` v1 with weights, judgements with rationale, stage thresholds and blockers; `READINESS_HISTORY`). Interpretation: two scores, design maturity (built/simulated) and real-market readiness (works with real people or data); dimension = mean of its indicators (a judgement counts as one); overall = weighted sum; blocker impact = model rerun with that work done. Today: real 4 / 100, design 49 / 100, stage Prototype. Page: hero ring, ten tiles with a drawer each, blockers by impact, eight overview tiles linking to their pages, trend, method "i". pageHelp and elementVersions v1. Files: brainReadiness.ts (+test), BrainDashboardPage.tsx, releases.ts, App.tsx, AdminLayout.tsx, pageHelp.ts, elementVersions.ts. Before: no overview, no readiness score. After: one. Revert: `git revert --no-commit a696752` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U226-a696752.patch`. |
| U227 | `1d7a8f1` | 2026-12-08 | API Hub v6 (J316), "the middle ground" between v4 (too dense) and v5 (too sparse). Interpretation: smaller tiles carrying more words, plus a structured table for density. Tiles: auto-fill min 200px (4 per row at 1280, ~241 × 166; 1 per row as compact full-width rows on a phone, ~370 × 144), 32px icon, 16px title, 24px count with a small "suppliers" label, 16px padding, 12px gap; each tile says what the task does in our pipeline, the default with its cost per chapter (computed, `mediaCostWith`) and the status counts. New "All suppliers" table below the tiles (task, supplier, vendor, price, status; grouped by task, zebra rows; a phone shows stacked rows); a row opens the existing supplier drawer. "Who uses what" and the tournament card each gained one explanatory sentence; the tournament card lists each task's champion with its cost per chapter. Sections 32px apart. Version chip v6 (was v5); help text updated. Files: `src/admin/pages/ApiHubPage.tsx`, `src/admin/components/read/readPass.test.tsx` (new test: every supplier is in the table and each row opens its card), `src/admin/data/elementVersions.ts`, `src/admin/data/pageHelp.ts`. Before → after: tiles ~245 × 210 with 3 short lines → ~241 × 166 with 4 informative lines; no supplier list on the page → all 22 in a table. Revert: `git revert --no-commit 1d7a8f1 && git checkout HEAD -- docs/`. |
| U228 | `5888876` | 2026-12-08 | v8 "For you" and "Your journey" redesigned to the business owner's Wrapped reference (J317), staging only (v8, `RELEASES.uiV8`). New `CollectibleCardV8`: near-black sparkle card, vertical iridescent band "AURELIA · FOR YOU · #1" with the power at its foot (gold → mint → sky → violet → olive, no Spotify mark or colours), Unsplash cover in a 148px circle with a rim, title in Mulish 900 (asked of the variable axis: faces stop at 600) at -0.045em, two small-caps stats; tap flips to why, three facts, POWER N/100 and the top track/technique with the cover as thumbnail; reduced motion swaps faces. **For you** (`RecommendDeckV8`): dark grain panel with blurred violet/gold radial glows, "#1" rank, the next recommendation as a real card behind plus one iridescent edge, "Tap to flip / Swipe right for next", white Play/Add pill and quiet Skip (swipe right plays or adds, left skips; Example chip before the first check-in). **Your journey** (`JourneyStoryV8`): six grain backgrounds (bands, ember, sea, violet, dusk, gold) as CSS radial gradients, one ink colour per card, huge Mulish 900 number with a short playful line, back arrow + "Your journey · Example" pill + sound toggle (visual, no music yet), "Next ↓" and "Share this story" on every card; "What helped most" uses the collectible card. `recommendations()` gains `stats` and `back` (power: modelled fit 40–95 rounded to 5 from chapter uplift; StateFlips 55/70 by layer); test added. CSS only under `:root[data-ui-version='8']`. Roast with three rounds and the final gap list: `docs/research/v8-wrapped-roast.md`. v1–v7 unchanged. | `src/components/wellness/{CollectibleCardV8,RecommendDeckV8,JourneyStoryV8,JourneyV8}.tsx`, `src/lib/journeyStory.ts`(+test), `src/styles/versions.css`, `docs/research/v8-wrapped-roast.md` | Plain photo swipe card with X/Play circles, flat-gradient story → collectible flip-card deck on a grain panel, Wrapped-style story with Next and Share | `git revert --no-commit 5888876 && git checkout HEAD -- docs/` |
| U229 | `5270d1d` | 2026-12-09 | v8 "For you" and "Your journey" redrawn in Aurelia's own story language (J318), staging only (v8, `RELEASES.uiV8`): the product owner found the U228 cards "OK now, but they replicate Spotify too much". Interaction kept (story cards, big numbers, collectible flip cards, swipe/tap, share, Example chip, all data); visual language replaced. **Style:** `.v8-aur` + a time-of-day sky (`.v8-sky-dawn` warm sand, `-amber` noon, `-rose` rose-gold afternoon, `-dusk`, `-night` espresso night for sleep, `-gold` the closing sunrise), one soft light leak per sky, and the network/constellation motif (thin gold lines and nodes, tiled SVG, masked to fade behind the type) in place of grain; Mulish with calm contrast (`.v8-num` 850 at -0.01em for numbers, `.v8-soft` 300 for sublines, `.v8-caps` gold small caps at 0.16em). **Collectible card:** one rounded espresso card with a fine gold hairline, a gold-foil top ribbon (`.v8-foil`, the app's #FFE682 → #FF881B gradient with a sheen) carrying the Aurelia mark, the label, the StateFlip phase chip with its token dot (Mood red-300, Habit amber-400, Skill green-300) and the power; cover in a gold ring with a glow and a warm soft-light wash; back with a gold power meter and the top item in a hairline tile. **For you:** night panel, "No. 1" in the brand gradient, cards stacked straight with foil edges, brand-gradient Play/Add pill (`.v8-cta`). **Your journey:** dawn → amber → rose → dusk → night → sunrise skies, ink from the tokens, glow behind big numbers on dark skies, Aurelia mark in the title pill, gold Play pill, cream Share pill with a gold hairline (`.v8-pill-quiet`); the entry card on Progress uses the dusk sky. Removed: iridescent side band and its vertical text, rainbow rings, violet/mint/sky neon, condensed -0.045em poster type, grain. Reduced motion unchanged (no entrances, no auto-advance, flip swaps faces). Roast (before vs after, two rounds) and the do/don't style note in `docs/research/v8-wrapped-roast.md`. v1–v7 unchanged. | `src/components/wellness/{CollectibleCardV8,RecommendDeckV8,JourneyStoryV8,JourneyV8}.tsx`, `src/styles/versions.css`, `docs/research/v8-wrapped-roast.md` | Wrapped look (iridescent band, rainbow bands, violet, grain, poster type) → Aurelia story look (gold-foil ribbon, dawn-to-night skies, constellation, Mulish calm contrast) | `git revert --no-commit 5270d1d && git checkout HEAD -- docs/` |
| U230 | `cb3e821` | 2026-12-09 | v8 "For you" deck reads as a real stack of collectible cards (J319), staging only (v8, `RELEASES.uiV8`). Request: the product owner said the stacking of the "For you" cards is barely visible; make it read as 3-4 cards as in the flip-card reference (brief images 357-359), in the Aurelia style. Interpretation: real `CollectibleCardV8` cards behind the top one (up to three), not a bare edge; offsets down-right so their gold-foil ribbons show at the top-right corner. Before: one dimmed card 16px straight down at scale 0.95 plus one blank `CardStackBack` edge, so the stack read as a single card. After: `RecommendDeckV8` renders the top card and up to three real cards in one keyed list; each layer is offset 13px down and right per depth, tilted 3.5/-3/4deg, scaled 0.96/0.92/0.88 and dimmed (brightness -0.2 per depth); each back layer casts a soft espresso shadow with a faint gold top line (`.v8-stack-layer`), the top card its own shadow; keyed by item, so when the top card is swiped the next one transitions forward (320ms); reduced motion keeps the static offset and tilt with no transition. The stack is nudged 16px left so the fan fits at 402px; the hint gap grew 28 to 48px for the fan, the controls stay on screen (Play bottom 757 of 874; no horizontal scroll). Screenshots: scratchpad `shots/v8stack-front.png`, `v8stack-midswipe.png`, `v8stack-flipped.png`, `v8stack-advancing.png`, `-rm` variants. Files: `src/components/wellness/RecommendDeckV8.tsx`, `src/styles/versions.css`. Revert: `git revert --no-commit cb3e821 && git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U230-cb3e821.patch`. |
| U231 | `6963337` | 2026-12-09 | Admin typography, API Hub v7, Dictionary v3, Dashboard v2 (J320), head of design: "the font is too small in the admin, and the typography still looks very bad", API Hub "make it 4 per row" and "the drawer is not aligned because there's no icon", "the Dictionary is not clear enough", "add AKP readiness to the dashboard", and make the real-readiness number unmistakable. **Font decision:** Source Sans 3 stays the admin face (narrower than Mulish so dense tables fit, true tabular figures, holds its x-height at 14px); Mulish stays the consumer brand face. **Type scale** (`READ` in `src/admin/components/read/type.ts`, applied through the read primitives and `admin.css`): H1 32/40 semibold -0.02em (28/36 on a phone), H2 22–24, H3 18, body 16/1.6, secondary 14, small-caps labels 12px 600 at 0.08em (the only 12px text), weights 400/500/600, tabular figures on tables, `dd`, key facts and `.tabular-nums`. Inside `.adm-root` `text-11` and `text-12` now render 13px and `text-10`/`text-11` are floored at 13px everywhere (was 12px, nav2 only), so no readable admin text is under 13px. **Shared:** the `Drawer` header takes an `icon` and `meta` (40px icon, kicker, 20px title, close on one line; `DetailDrawer` passes them); `KeyFact`, `Chip`, `ScanList`, `DetailList`, `Disclosure`, `Lead` on the new sizes; sidebar rows 15px/14px at 40/34px with muted ink raised to AA (white/60–70), header 48px with a 14px breadcrumb and the Updated chip hidden below `sm`. **API Hub v7:** tiles exactly 4 a row on lg (2 on sm, 1 on a phone), titles wrap (no "Embeddi…"), 18px title with the supplier count under it; a vendor initial in a tinted circle leads every supplier row (table and drawer); every drawer has its icon (task icon, vendor initial, matrix or trophy glyph). **Dictionary v3:** key facts removed; a sticky bar with a 48px search, By topic / A–Z and topic chips with icons and counts; group headers with icon, title, intro and count; each word a card (18px term, one 16px sentence, the example as a quote); the drawer has the full meaning, the example, "where it is used" as a link button and related words; a new topic "How AKP 3.0 is organised" (function, dimension, layer, sub-branch, phase, universal id, tier, evidence level, review status) with five new glossary entries (`phase`, `sub-branch`, `tier`, `evidence-level`, `review-status`); 37 words. **Dashboard v2:** under the gauge "Counts only what works with real people, suppliers and backend today." with an "i" opening how 4 is reached (weight × real per dimension, 3.7 → 4; method unchanged); "AKP readiness" right after the hero (`akpReadiness()` in `brainReadiness.ts`): tiers 1,549 / 1,415 / 1,094 of 4,058, evidence 0 / 1,589 / 2,469, core reviewed 0%, naming 100% (2,601 names fixed), 383 orphans, 125/125 StateFlips the core can fill, 1/125 with a chapter plan, real 13 / design 65, the Knowledge base dimension's own score so it is counted once; raised by reviewing the core (+33) or naming evidence (+33), the review blocker +46 knowledge-base points; drawer with the detail and links to AKP 3.0 and the Explorer. Overall scores unchanged (real 4, design 49), history untouched. Version chips: API Hub v7, Dictionary v3 (new registry entry), Dashboard v2. Verified at 402 and 1280, light and dark (`type-*` screenshots). | `src/index.css`, `src/admin/admin.css`, `src/admin/components/{Drawer.tsx,read/index.tsx,read/type.ts,read/readPass.test.tsx}`, `src/admin/AdminLayout.tsx`, `src/admin/pages/{ApiHubPage,DictionaryPage,BrainDashboardPage}.tsx`, `src/admin/data/{brainReadiness.ts,brainReadiness.test.ts,glossary.ts,elementVersions.ts}` | 12px floor, 24px H1 in READ, auto-fill tiles that truncated, drawers without an icon, Dictionary of rows under key facts, no AKP readiness → 13px floor and a 32/24/18/16/14 scale, 4-up tiles, aligned icon headers, Dictionary cards with topic chips, AKP readiness after the hero and the real number explained | `git revert --no-commit 6963337 && git checkout HEAD -- docs/` |
| U232 | `338218d` | 2026-12-09 | Roadmap proposal (J321), product owner's ask as head of product: Admin → AI brain → **Roadmap** at `/admin/roadmap`, staging only (`RELEASES.roadmap`). Data in `src/admin/data/roadmap.ts` (phases with week ranges, headcount, deliverables per lane, exit criteria, gates; swimlane bars; 7 worst-case branches with trigger, path, cost; marketing per phase; personas from v5 segments; risks, assumptions, decisions, next two weeks). `FUNNEL_TARGETS` equal the Business funnel's (tested); where-we-are reads `readiness()` live. Page uses the read primitives; the timeline is an SVG (20 px a week, 78 weeks, natural width, scrolls sideways) with gates as diamonds and range whiskers and dashed forks to branch boxes; phases and branches open drawers. Markdown at `docs/research/aurelia-roadmap-proposal.md`. Help text and element version added. Test `src/admin/data/roadmap.test.tsx`. | `src/admin/data/roadmap.ts`, `src/admin/pages/RoadmapPage.tsx`, `src/admin/data/roadmap.test.tsx`, `src/versions/releases.ts`, `src/App.tsx`, `src/admin/AdminLayout.tsx`, `src/admin/data/{pageHelp,elementVersions}.ts`, `docs/research/aurelia-roadmap-proposal.md` | No roadmap → a phased roadmap with gates, worst-case branches and marketing, staging only | `git revert --no-commit 338218d && git checkout HEAD -- docs/` (or set `RELEASES.roadmap` false) |
| U233 | `c11a277` | 2026-12-09 | AKP readiness redefined as readiness for the backend team to consume the AKP knowledge base (J322), product owner: the business owner will not do reviews, so human validation, expert review and evidence level must not count. **New score** (`akpBackendReadiness()` in `src/admin/data/akp3/backendReadiness.ts`, from the AKP 3.0 records): the mean of ten checks: schema completeness 100 (4,058 of 4,058 with every required field), unique stable ids 100, naming rules 100, no orphans 91 (383 orphans), taxonomy integrity 100 (function, layer, tier, reason valid; Wellness and Business with a sub-branch), no duplicates 100, core covers every StateFlip 100 (125 of 125), exportable JSON contract 0 (no export, no schema; `AKP_CONTRACT` flags), version fingerprint 100 (`akp3Fingerprint`, pinned by a test), chapter and time-model data 51 (125 time models, 1 chapter plan). **AKP readiness 84**, which is the Knowledge base dimension's real score (its real side now has one indicator, "Ready for the backend to consume"; reviewed/evidence/practice indicators removed; design side unchanged at 65). **Levers** (engineering steps, knowledge-base points): add a JSON export and its schema +10, write chapter plans for 124 StateFlips +5, map 383 orphans +1. **Blocker** "Review the core AKPs" replaced by "Make the AKP base backend-ready" (`akpBackendScore: 100`). **Validation checklist** (collapsed, information only, not counted): expert review of core AKPs (0 of 1,549), evidence sources (0 / 1,589 / 2,469), contraindications and safety list (not started), chapter content input (1 of 125). **What AKP covers** (information): 4,058 AKPs by function, 66 Wellness sub-branches, tiers 1,549 / 1,415 / 1,094, 125 StateFlips, 1 chapter plan, the fields of one record. Readiness model v2 (reviewed 9 Dec): real 4 → 14, design 49 unchanged; appended to `READINESS_HISTORY`. Dashboard chip v3. Verified at 1280 and 402, light and dark (`akpready-*` screenshots). | `src/admin/data/akp3/backendReadiness.ts` (new), `src/admin/data/{brainReadiness.ts,brainReadiness.test.ts,elementVersions.ts}`, `src/admin/pages/BrainDashboardPage.tsx` | AKP readiness real 13 from review and evidence, review blocker → AKP readiness 84 from ten backend checks, review and evidence in a validation checklist that does not count | `git revert --no-commit c11a277 && git checkout HEAD -- docs/` |
| U234 | `19838a3` | 2026-12-09 | Roadmap v2 at /admin/roadmap (staging, RELEASES.roadmap): six views behind a sticky, horizontally scrolling switcher remembered in ?view= (Timeline, Phases, Marketing, Risks and branches, Milestones, Metrics). Timeline = desktop Gantt with the critical path outlined and arrowed, a vertical timeline below lg (phases stacked, gates as markers, branches as indented forks). Added budget ranges and hiring by role and week per phase, gate KPIs with the branch-below line, what we will not do, RACI-lite per workstream, 20 dependencies and the critical path, a go-to-market plan per phase (positioning, channel plan with budgets, pricing experiments, content themes, launch moments, partnerships, brand/PR), a worst-case decision tree (trigger, early warning, contingency, time and cost impact, owner role, next fork), a month-by-month table with blocked-by, and targets per phase. Says the Backend API Plan v2 PDF has not been read. Tables stack as cards on a phone; nothing under 13px; no page overflow at 402 (measured). Version chip v2. (J323). Files: src/admin/pages/RoadmapPage.tsx, src/admin/data/roadmap.ts, roadmap.test.tsx, elementVersions.ts, pageHelp.ts, docs/research/aurelia-roadmap-proposal.md. Before: one long page, 1,740px sideways timeline on a phone. After: six views, phone-first. Revert: `git revert --no-commit 19838a3` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U234-19838a3.patch`. |
| U235 | `3ac51f3` | 2026-12-09 | Admin density, two readiness headlines, two-level menu (J324), product owner. **Density:** shared read primitives tightened (READ.sections 48→32 desktop / 40→24 phone, card padding 20→16, ScanList rows py-14→py-10, KeyFacts gap 12→8, Lead 40→32, Disclosure and DetailList tighter), Section headings sit over a hairline with the small-caps eyebrow, admin `<main>` padding 24→20; admin.css caps page-level gap-40/48 at 24/32 and lg:p-28/32 at 20 inside the admin only; API Hub and Dictionary tiles tightened. Type floors kept (16/14/13). **Dashboard v4:** dense ops layout, two headline numbers side by side, each with its own line and breakdown drawer: model thinking readiness **65** (weights: AKP base backend readiness 84 ×25%, StateFlip and chapter models 50 ×15%, persona set 75 ×10%, causal network and AI Judge 30 ×10%, recommendation logic 65 ×15%, simulator 54 ×10%, brain design judgement 70 ×15%) and production readiness **2** (real side of the nine non-knowledge dimensions, weights re-scaled to 100%; the Knowledge base real score counts only in thinking, so nothing is counted twice). Dimension tiles 5-up compact; AKP card beside a side column of blockers, trend and overview. The akp-backend blocker removed (it does not move production; it is the AKP card's levers). READINESS_CONFIG v3, READINESS_HISTORY v3 (real 2, built 49, thinking 65); tests for the split and no double counting. Roadmap reads production readiness (`whereWeAre().real` is now 2). **Menu:** AI brain split into Overview (Dashboard, Roadmap, Command Center, AI brain model, Big picture), Knowledge (AKP 3.0, AKP Explorer, AKP Insights, AKPs, Brand AKPs, Dictionary), Wellness model (StateFlips, Chapters, How a session is built, Therapeutic funnel, Wellness map), People and market (Personas, User journey, Business funnel), Integrations (API Hub); the Operations divider (third level) removed; every second-level item has an icon. Routes unchanged; hidden items still hidden. Files: `src/admin/components/read/*`, `src/admin/admin.css`, `src/admin/AdminLayout.tsx`, `src/admin/data/brainReadiness(.test).ts`, `src/admin/pages/BrainDashboardPage.tsx`, `ApiHubPage.tsx`, `DictionaryPage.tsx`, `elementVersions.ts`. Revert: `git revert --no-commit 3ac51f3` then `git checkout HEAD -- docs/`. |
| U236 | `87b3c37` | 2026-12-09 | Cold-start handoff snapshot (J325), product owner. New `docs/HANDOFF-AI-2026-12-09.md`; HANDOFF §4 rewritten (state, flags incl. brainDashboard / roadmap / stateFlipDepth / nextPrep / simulator, inventory, open work, production status: `web_prod` `1a2d424`, 75 behind, `aureliaprod` deploy of it rate limited and never retried); AI-KNOWLEDGE gets a pointer, a one-place rule list and the current release model. Docs only. Revert: `git revert --no-commit 87b3c37` then `git checkout HEAD -- docs/`. |
| U237 | `6b8d011` | 2026-12-09 | Feature review page and v8 menu item hidden (J326), product owner. `/admin/feature-review` under Overview, staging only (`RELEASES.featureReview`): process diagram (inputs → persona walkthroughs → rubric → synthesis → iterations), rounds 1 and 2 with what changed, limits (simulated); 15 features × 6 personas from set v5 as a heatmap (table on desktop, cards below lg), scores computed from a weighted 1–5 rubric; 14 recommendations with priority, problem, personas, model signals, funnel target (FUNNEL_TARGETS) with assumed uplift range, effort range, backend dependency; grouped improve / build / remove. Data `src/admin/data/featureReview.ts` + test; help entry; `docs/research/feature-review-2026-12.md`. v8 before / after: `hidden: true` in the menu, route unchanged. Revert: `git revert --no-commit 6b8d011` then `git checkout HEAD -- docs/`. |
| U238 | `a8934a5` | 2026-12-09 | Wellness simulator (J327), product owner. `/admin/wellness-simulator` under Wellness model, staging only (`RELEASES.wellnessSim`). Pure model `src/admin/data/wellnessSim.ts` (+ test): criteria (persona set v5 preset or custom: age band, life context, goal, severity, minutes a day, modality, wearable, safety flags) → StateFlip(s) (goal map, second only with 20+ min or severe at 15+) → AKP 3.0 picks (serve the StateFlip, dormant never, safety rules exclude, too-long excluded, ranked core first, modality, time fit, sleep template) → chapter plan (trajectory from severity start, chapter minutes capped to the budget, listens, scheduleListens; sleep uses its template, others marked draft) → journey, phone preview of the first session card in v8 style, outcome range (0.6×–1.5× pace, simulated), safety and escalation. Kept separate from the hidden /simulator. | Interpretation: severity sets the start score (mild 55, moderate 40, severe 25); AKP durations by layer (technique 3, method 5, skill 8); modality read from name/description; safety rules are ours, to review. | `src/admin/data/wellnessSim.ts`, `wellnessSim.test.ts`, `src/admin/pages/WellnessSimPage.tsx`, `App.tsx`, `AdminLayout.tsx`, `pageHelp.ts`, `releases.ts` | No page → page | `git revert --no-commit a8934a5` then `git checkout HEAD -- docs/` |
| U239 | `dacf27e` | 2026-12-09 | Simulation quality on the Dashboard and "What is better than before" on AKP 3.0 (J328), product owner. **Dashboard v5:** a third headline number, simulation quality **66**, from `src/admin/data/simulationQuality.ts`: the repo has no satisfaction signal (buyer agents score buying, design walks score screens), so a deterministic scorer runs each of the 1,000 persona v5 agents through its cluster's recommended StateFlip, the chapter model (10-minute sittings, chapters to good, the model's chance) and the v4 condition of its body, on five criteria (fit to the need 25%, effort and burden 20%, safety 15%, perceived progress 25%, would continue 15%; rules ours and printed); satisfaction = weighted sum, headline = mean (39% at 70+, 4% under 50). Its "i" drawer: criteria with means (fit 66, effort 74, safety 89, progress 54, continue 51), the three weakest persona types (Platform Usage Time 55, Device Usage 57, Wellness Outlook 57, all held back by fit), four levers as reruns (match every cluster by meaning +4, flexible pacing +1, contraindication list +1, short-sitting track +1), every persona type's scores. Labelled simulated, not real users; reads no readiness score and neither readiness number reads it (tested). READINESS_CONFIG v4, READINESS_HISTORY v4 (real 2, built 49, thinking 65, quality 66); chip v5. **AKP 3.0 v2:** "What is better than before" leads the page, from `src/admin/data/akp3/better.ts`: 2.1 vs 3.0 like for like (names 2,601 → 0; ids frozen, 2,642 changed once; tiers none → 1,549 / 1,415 / 1,094; offered 4,024 → 2,964 core first, script slot 1,147 → 302; orphans 383 both, dormant in 3.0; duplicate names 54 → 0; 125 of 125 StateFlips from the core alone; Business 18 (2 empty) → 16 (0); evidence stated, 0 cite a study), the backend score 84 with its ten checks (2.1 not scorable on them, said so), the business owner's eight earlier concerns (simplify, naming, tree, Business 18, Marketing, drivers, depth of insights, red team) each with what 3.0 changes and what is still open, and an open list (review, evidence, safety list, export, orphans) as information only. Tests for both. Revert: `git revert --no-commit dacf27e` then `git checkout HEAD -- docs/`. |
| U240 | `96ccf90` | 2026-12-09 | AKP 3.0 export contract, orphans mapped by meaning, persona clusters matched by meaning (J329), product owner (three AKP improvements approved). **Export:** `src/admin/data/akp3/exportContract.ts` holds a Zod schema for one AKP 3.0 record and for the catalogue envelope (version 3.0.0, fingerprint, generated date, counts by tier, reason and function), the JSON Schema generated from it, and the export; `npm run build:akp-export` (`scripts/akp/export-akp3.mjs`, loads the TS through Vite's SSR loader) writes `public/data/akp3.json` (1.26 MB, compact) and `public/data/akp3.schema.json`. Static files served at /data/, not imported by any page and not precached (the service worker's glob has no json), so the app bundle does not grow; `exportContract.test.ts` validates every record, checks two builds give the same bytes, and fails when the committed files differ from a fresh build. `AKP_CONTRACT` flipped to export + schema. "Download JSON" and "Schema" links (`AkpExportLinks`) on the AKP 3.0 backend card and the Dashboard's AKP readiness card. **Orphans:** `src/admin/data/similarity.ts` is a deterministic TF-IDF cosine over stemmed words (no network). Each of the 383 orphans (name, PathAtlas category, description) is compared with the 125 StateFlips and the sub-branches of its own function (described by their linked members, its own sub-branch excluded); 119 score 0.2 or more and become extended with reason "mapped" and a `mapping` (kind, target, score, method, `mappedBy: 'similarity'`); 264 are retired (dormant, reason "retired-orphan"). Reversible: `ORPHAN_MAPPING = false` restores them. Tiers 1,549 / 1,415 / 1,094 → 1,549 / 1,534 / 975; fingerprint `3b4c9367` → `c75bfc19` (tiers moved, no id or name changed), test updated deliberately. **Simulation quality:** clusters whose StateFlip was a fallback are matched by meaning at 0.17 or more (`CLUSTER_MATCH_THRESHOLD`; 0.15 also took three poor matches such as Multi-App Integrators → spiritual practice): 31 agents (2 clusters) now matched, 307 still fallback; score stays **66** (66.29), not the +4 the old lever estimated, because most fallback clusters (device, income, education) have no StateFlip meaning to match; the remaining lever is still +4. **Readiness:** AKP backend 84 → **95** (contract 0 → 100, orphans 91 → 100; chapter plans 51 is the one lever left), model thinking 65 → **67**, production 2 (does not read the knowledge base), READINESS_CONFIG and HISTORY v5. "What is better", the still-open list (export published, mapping by machine not a person, chapter plans), red-team fix text and Dictionary example updated. Patch excludes the generated 1.26 MB `public/data/akp3.json` (rebuild with `npm run build:akp-export`). Revert: `git revert --no-commit 96ccf90` then `git checkout HEAD -- docs/`. |
| U241 | `f7535d2` | 2026-12-09 | Design system catalogue lists CollectibleCardV8 (J330); fixes `catalogue.test.ts`. Revert: `git revert --no-commit f7535d2` then `git checkout HEAD -- docs/`. |
| U242 | `1d98d29` | 2026-12-09 | AKP 3.0 visual redesign (J331), staging only. **Ask:** the page felt rigid, colourless, text-heavy with weak headings. **Interpretation:** keep every figure and sentence; add a hero (thesis + 4,058 AKPs, backend-ready 95, 125/125 StateFlips, 0 naming errors, tier bar), one colour + Lucide icon per function (API Hub colours), tier (gold, gold tint, axis), severity and concern status; donut and stacked bars for tiers (also per function), evidence and severity; before/after cards with deltas (`Compare.nums` in `better.ts`); concern cards with a fixed/partly pill (`Concern.status`); long text in one Drawer and disclosures. Text stays on adm ink tokens. **Files:** `src/admin/pages/brain/Akp3Page.tsx`, `src/admin/data/akp3/better.ts`, `elementVersions.ts` (v4), `pageHelp.ts`. Verified 1280/402 light/dark, no horizontal scroll. Revert: `git revert --no-commit 1d98d29` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U242-1d98d29.patch`. |
| U243 | `1f64755` | 2026-12-09 | Proactive chat mock (J332; A94, business owner, product owner asked, mobile included), staging only: `RELEASES.proactiveChat`, design v8+ (`useUiVersion() >= 8`); v1–v7 unchanged. **Ask:** when the chat opens Aurelia speaks first: a short summary of the latest Data-source insights with chips/sparklines and source marks, one sentence of meaning, 2–3 media cards from real AKP / StateFlip data with why and duration, quick replies; states no sources, one, several, dismissed. **Interpretation:** readings are examples (marked "Example readings"), like the v6 synced rows; media are four catalogue sessions (Ocean Breath, Dream Drift, Slow Piano Drift, Body Scan, Slowly) each tied to sleep StateFlip chapter 1–2 AKPs (WS-LU-01, WS-LU-02, WS-F11, WS-BL-02, WN-PC03, WM-MM4, WM-MO101), checked by test against the catalogue and `sleepChapterPlan`; on an empty thread it replaces the greeting, on a filled thread it is the latest item; "Not now" hides it for the day; "Connect a source" opens Progress → Data sources. **Files:** `src/chat/proactive.ts` (+ test: pickInsights, rankMedia, buildProactive, dismissal), `src/components/chat/ProactiveMessage.tsx` (+ catalogue entry), `src/pages/ChatPage.tsx`, `src/pages/WellnessPage.tsx` (route state tab), `src/versions/releases.ts`, `src/versions/versions.ts` (a Chat group in v8's dialog), `docs/api/v2/apps.md` (`GET /me/proactive` shape). **Before → after:** v8 chat opened on the greeting → opens on Aurelia's summary. Patch: [U243-1f64755](update-log/patches/U243-1f64755.patch). Revert: `git revert --no-commit 1f64755` then `git checkout HEAD -- docs/`. |
| U244 | `3e07025` | 2026-12-09 | Design v9: the app made simple (J333; A93, business owner, product owner asked, mobile included), staging only: `RELEASES.uiV9`, `useUiVersion() >= 9`; v1–v8 unchanged. **Ask:** the v7/v8 copy is overwhelming, "too complicated"; reach Apple / Insight Timer / ChatGPT Health simplicity as a new version v9 = v8 + simplicity, with the Feature review's simplify items. **Interpretation:** one headline, one short line, one primary action per screen; onboarding = goal, feeling, wearable (style step dropped, defaults kept); `CoinPill` renders nothing in v9; Progress is one view (no tab row; Plan and Data sources behind More; the deck moves off Progress); share only from the journey story (Player and Me share buttons hidden); Create = headline + field + feelings + Recent (community shelf to Discover); Discover = hero, Stories, For you. Removals use `[data-v9-hide]` (CSS, v9 only) or `!v9` in code. **Files:** `src/versions/{versions,releases}.ts`, `src/versions/v9.test.ts` (new), `src/versions/v8.test.ts` (widened selector), `src/styles/versions.css` (v8 rules and the tab-bar selector widened to `:is('8','9')`; v9 block), `src/pages/{HomePage,ExplorePage,WellnessPage,ProfilePage,PlayerPage,ChatPage,OnboardingPage}.tsx`, `src/components/{ui/CoinPill,wellness/JourneyV8,chat/EmptyThread}.tsx`, `src/admin/pages/V9BeforeAfterPage.tsx` + `src/admin/data/v9Simplicity.ts` + route + hidden menu entry, `public/admin/versions/v9/*.webp`, `docs/research/v9-simplicity.md`. **Before → after:** visible words at 402px, v8 → v9: onboarding 63 → 9, Create 140 → 26, Discover 344 → 130, Progress 63 → 13, Me 33 → 17, chat 27 → 21, player 8 → 8; all 678 → 224 (−67%). No horizontal scroll at 402. Patch: [U244-3e07025](update-log/patches/U244-3e07025.patch). Revert: `git revert --no-commit 3e07025` then `git checkout HEAD -- docs/`. |
| U245 | `23688f9` | 2026-12-09 | Daily check-in after the first message, v9 Create community back, v9 Progress analytics (J334; product owner, mobile included; A72 again). **Ask:** (1) bug, every version: the Daily check-in sheet opened right after sign-in; it must open only after at least one message in the chat, once a day; (2) v9 Create: bring back v8's Recent and "For you, from the community" exactly as v8; (3) v9 Progress: analytics like the business owner's reference, but more modern and informative, from existing data, short copy, great at 402 and desktop. **Cause:** `DailyCheckInGate` (mounted in `App.tsx` for every version) set `pending` the moment `signedIn` turned true and opened on the first ordinary screen. **Interpretation:** "has sent a message" = a message sent in the chat today (`aurelia.chat.sentOn`, written by `ChatPage`'s `pushUserMessage`, so typed, voice, prompt and Home's ask all count); "once a day" = at most one automatic opening per day (`aurelia.daily.promptedOn`), which replaces the demo's "every sign-in" (J079); still only after a sign-in in this page. Recent was already in v9 for members; the community shelf was the removed part. Progress analytics: Coach Planner needs and check-ins first, then the journey's check-ins on sleep, else a fixed example labelled Example; sleep from the journey is read by `progressModel` so it agrees with the journey cover; the other StateFlips by `livePlan`; forecast = the model's `trajectory` from now at the person's pace, likely range at × 0.75 and × 1.35 (assumption). **Files:** `src/lib/chatActivity.ts` (new), `src/components/daily/DailyCheckInGate.tsx` + `.test.tsx` (new), `src/pages/ChatPage.tsx`, `src/pages/HomePage.tsx`, `src/lib/progressV9.ts` + `.test.ts` (new), `src/components/wellness/ProgressInsightsV9.tsx` (new, catalogued), `src/components/wellness/JourneyV8.tsx` (`insights` slot), `src/pages/WellnessPage.tsx`, `src/designsystem/catalogue.ts`, `src/versions/versions.ts` (v9 dialog), `src/admin/data/v9Simplicity.ts`, `public/admin/versions/v9/after-{home,progress}.webp`, `docs/research/v9-simplicity.md`. **Before → after:** sheet on sign-in → sheet after the first message of the day, once; v9 Create without → with Recent and the community shelf (identical to v8); v9 Progress journey card only → journey card + headline, weekly pill, four shifts, chart, What helped. Visible words at 402: Create 26 → 122, Progress 13 → 126 (all screens 224 → 433, v8 678). No horizontal scroll at 402 or 1280. Patch: [U245-23688f9](update-log/patches/U245-23688f9.patch). Revert: `git revert --no-commit 23688f9` then `git checkout HEAD -- docs/`. |
| U195 | `b5608b1` | 2026-12-04 | Admin → Reports → Competitors (staging, `RELEASES.competitorsReport`; A13): Calm, Headspace and Waking Up against Aurelia — summary and key findings, side-by-side table, a card per competitor with sources, what it means for Aurelia (different / behind / borrow), a Google Analytics note (A14). Docs: `docs/research/competitors-calm-headspace-wakingup.md`, `docs/research/google-analytics-vs-admin.md`. No GA loader. Part of the code landed inside `7ed80f1` (a concurrent agent's commit swept it up). | `src/admin/pages/reports/CompetitorsReportPage.tsx`, `src/admin/data/competitorsReport.ts` | `git revert --no-commit b5608b1 && git checkout HEAD -- docs/`, then remove the competitors lines from the files listed in the patch (they are in `7ed80f1`) |
| U197 | `b5933fb` | 2026-12-04 | Buyer agent v2 (staging, `RELEASES.buyerAgentV2`): /admin/reports/buyer-agent gets a v1 ↔ v2 switch (`?v=1` = v1, unchanged). v2 = 195 Audience CNN clusters × 5 v4 personas (975, seeded 20270), each with a problem StateFlip (chance, chapters, cost from the one model), minutes a day → days (chapter time model), a Buyer StateFlip state Doubtful → Trusting (his Audience Emotions AE22/29/21/23/26), willingness to pay anchored on Calm/Headspace $70 or Waking Up $140; outputs buy/price ($49/70/100/140 a year), offer (B2C / B2B seat $57.5 / B2B2C partner), objection, margin per buyer and a ranking by margin × likelihood. “What changed from v1” panel (new variables, changed assumptions, result deltas), every assumption labelled ours/source, `BUYER_AGENT_VERSIONS` registry for v3. VersionTag + Help entries. | `src/admin/data/buyerAgentV2.ts` (+ test), `src/admin/pages/reports/BuyerAgentV2.tsx`, `BuyerAgentReportPage.tsx`, `elementVersions.ts`, `pageHelp.ts`, `releases.ts` | `git revert --no-commit b5933fb && git checkout HEAD -- docs/` |
| U196 | `bd692b0` | 2026-12-04 | Admin → AI brain → API Hub (staging, `RELEASES.apiHub`; A48 + A47): every AI model supplier per task (script, voice, music, image, video from the Cost report catalogue; analysis and embeddings added), with list price + source + date, pipeline step (media frameworks), status (in use = cost-model default / candidate / not integrated), integration checklist and per-function usage; then the AI-model tournament as a labelled simulation (assumed quality, list prices, computed cost per chapter and per StateFlip, quality vs cost slider). | `src/admin/data/apiHub.ts` (+ test), `src/admin/pages/ApiHubPage.tsx` | `git revert --no-commit bd692b0 && git checkout HEAD -- docs/` |
| U193 | `7f2e441` | 2026-12-04 | Admin → Big picture (staging, `RELEASES.bigPicture`): level labels on every tree (column heads on desktop, small caps per level on mobile), tinted sibling groups ("Wellness dimensions (what a session is made of)", "Business segments (who buys)"), type tags; new sections One chapter as a tree, DOJO (sheets and SF-PHY-01's DOJO rows → lead AKPs per step) and Other words you will meet (12 linked terms). | `src/admin/pages/BigPicturePage.tsx` | `git revert --no-commit 7f2e441 && git checkout HEAD -- docs/` |
| U192 | `7c3762b` | 2026-12-04 | Admin → Big picture (staging, `RELEASES.bigPicture`): node-and-branch trees. The whole system (Aurelia AI brain → Wellness/Product/Business/Brand/Analysis with real AKP counts; Wellness → Goals/Script/Voice/Music/Image/Video; Music → Outcome → Method → Technique with real names; Business → B2C/B2B/B2B2C); a new section One StateFlip as a tree (SF-PHY-01 → Mood X / Habit Y / Skill Z → first, gap, last chapter from `sleepChapterPlan()` → chapter 1's five driver AKPs); a Dimension tree. Left → right from `lg:`, indented top → down below it; tap a node to fold its branches. |
| U191 | `724727e` | 2026-12-04 | Admin → AI brain → Big picture (/admin/big-picture, `RELEASES.bigPicture`, staging only): the business owner's vocabulary as diagrams, one colour per concept. Hero chain AKP → Chapter → StateFlip → Tournament with a restaurant analogy; word cards (Definition, AKP, Chapter, StateFlip, Tournament) with example, link and status from `akpSummary()`; the 0–100 sleep score bar from `stateFlipSleep.ts` and `sleepChapterPlan()`; Layer (AKP tree vs chapter stage); Dimension (area, branch, identity trait, product dimension) with a lookup table; the whole system on one canvas. |
| U184 | `0fa5a76` | 2026-12-04 | AKP fix + release split: proposal 2.0's BEFORE · 1.0 is exactly 1.0's AFTER (shared `akpProposalParts.tsx`, 1.0 snapshot `coreAkps()` 3,106: Wellness 1,443, Product 754, Business 304, Brand 400, Analysis 205), like-with-like blocks. The 2.0 tree he liked is canonical: `uDimension` = its branch everywhere (PathAtlas → Wellness Script, workbook rows → Brand branches), new `uSub` second level (Business segment B2C 99 / B2B 47 / B2B2C 83 / Shared 75 inside each branch; Path category; workbook dimension), in the tree view and export (`u_sub`); every branch counted. "Ready for your approval" audit on /admin/akp-proposal-2. `RELEASES.akpImportData` (true, both sites) = the 952 imported AKPs, superseded marks, Path steps 5–7; `akpUpdate` = Tree / Media pipeline views, staging only. Production /admin/akps: 4,058. | [patch](update-log/patches/U184-0fa5a76.patch) |
| U183 | `95d7dac` | 2026-12-03 | AKP update, staging only (`RELEASES.akpUpdate`): `scripts/akp/extract.py` reads the PathAtlas CNN workbook (all 7 tabs) + PATH differentiation sheet and the Brand & Marketing workbook; `akpImport.ts` adds 952 AKPs: PathAtlas 737 under Wellness (378 methods → Method, 117 techniques → Technique part-of their method, 223 frameworks → Method, 19 script guides → Technique; dimension "Path · <category>"; 5 names already in the catalogue linked, not duplicated) and the 215 Brand workbook rows (his ids as legacyId; MK-MEC for Marketing mechanics; Audience Emotions as Buyer StateFlip states); 34 drafted Brand AKPs marked "superseded draft" (kept). /admin/akps gets List / Tree / Media pipeline views (knowledge tree Function → Dimension → Layer → AKP with counts; Wellness and Brand Script → Voice → Music → Image → Video with their feeding AKPs; script_to_marketing pipeline as data). How a session is built: step 5 Partly → Exists, 6 Missing → Partly, 7 Missing → Exists. Production unchanged (3,106). | [patch](update-log/patches/U183-95d7dac.patch) |
| U179 | `78a51c0` | 2026-12-03 | AKP proposal 2.0 (`/admin/akp-proposal-2`, AI brain rail after AKP proposal, staging only behind `RELEASES.akpProposal2`): before = proposal 1.0, after = 2.0 with the business owner's 2–3 Dec feedback: four universal levels Function → Dimension → Layer → AKP, glossary of 140 old layer names → 5 layers + person context + signal (counted from akps.ts), each function as a knowledge tree (Script's 6 sub-dimensions), Brand media pipeline for marketing, before/after rule; decisions D1–D11. Proposal 1.0 unchanged. | [patch](update-log/patches/U179-78a51c0.patch) |
| U177 | `cce64a7` | 2026-12-02 | AKP proposal page made much simpler: header + Before → After blocks (structure, build steps, one AKP), what stays, D1–D7 checklist; the rest in one collapsed Details. Staging only (web_prod at b23b48a). | [patch](update-log/patches/U177-cce64a7.patch) |
| U176 | `b46ff8b` | 2026-12-02 | Admin AKP proposal (/admin/akp-proposal) switched on for production (`RELEASES.akpProposal` = true), on request, so the business owner can review it. | [patch](update-log/patches/U176-b46ff8b.patch) |
| U175 | `f8bf2c7` | 2026-12-02 | Landing v4 (/landing4) switched on for production (`RELEASES.retreatLandingV4` = true), on request. | [patch](update-log/patches/U175-f8bf2c7.patch) |
| U174 | `b382007` | 2026-12-02 | AKP proposal for the business owner: Admin → AI brain → AKP proposal (`/admin/akp-proposal`, rail item after AKPs, Lightbulb), staging only behind `RELEASES.akpProposal`. 4 functions (Wellness, Product, Business, Brand) + Analysis as shared maths; one 8-field AKP shape (id, function, layer, name, role, transition, signal, example; optional media, legacy_id); media as a tag; Identity as person context; 16 build steps → 8 (every old step mapped); knowledge base per function with real AKPs re-expressed; gain/risk/what stays; decisions D1–D7; plan ≈10–12 Claude hours. Counts read live (`data/akpProposal.ts`, tested). Changes nothing in the AKP system. | [patch](update-log/patches/U174-b382007.patch) |
| U173 | `3a45e1d` | 2026-12-02 | Retreat landing v4 `/landing4`, "Night to Dawn, Aurelia brand": v1's concept and effects (night → dawn backdrop, word-by-word manifesto, pinned 8-week timeline with sleep score 25→85, 30 dots, morning Apply) in the Aurelia brand: the sky runs espresso → brand orange → gold-50, the mark and wordmark (`AureliaLogo`) top and footer, a "Generative Wellness Care" tag, the app's gold-to-orange CTA, the score line in the brand gradient, an HTML phone showing a chapter card ("Day 7 of 10 · Chapter 19 · 5 min") and the five check-in faces, a footer "Create the mind you imagine." Justine's real photo (`public/landing/justine.webp`, supplied by the product owner) in a large Meet Justine section cropped onto her and the singing bowl (bar shelf out of frame), plus a "Your guide, Justine" chip in the hero and at Apply. No "illustrative" label on her photo. Staging only behind `RELEASES.retreatLandingV4`; /landing1 unchanged (pixel diff 0% below the bar). | [patch](update-log/patches/U173-3a45e1d.patch) |
| U172 | `6580162` | 2026-12-01 | Retreat landings get 17 new meditation-led AI photographs and their own sets: v1 weeks rain-window, evening-listen, journal, morning-tea, hands-breath, beach-dusk, hands-mat, meditate-window (no repeat of first-light), cushion at Apply with a sky-coloured wash so the apply text reads; v2 plates renumbered 01–07 with bw-profile (a path) and bw-group (only thirty, wide), bw-chair moved to stories; v3 hero terrace-dawn, cards balcony-listen / mudra / beach-group, day thumbnails first-light, forest-walk, courtyard-journal, stretch, notebook-tea, sleep-listen. The three Justine placeholders hold labelled stand-ins (`GuidePhoto`: guide-dawn, bw-guide, guide-cliff) captioned "Illustrative · not Justine · real portrait to come". bw-cushion unused. Staging only. | [patch](update-log/patches/U172-6580162.patch) |
| U171 | `3da23af` | 2026-12-01 | Retreat landings /landing1–3 get 20 AI-generated photographs (`public/landing/*.webp`, Higgsfield, illustrative): v1 a fixed night → blue hour → sunrise → first light backdrop crossfaded by the scroll sky, Ken Burns on the hero, a photo per week card opened as the track moves, thirty-mats under the 30 dots, morning tea at Apply; v2 five black-and-white plates ("Plate 01 — Stillness") with slow fade and scale-in; v3 photo bands with parallax (VIDEO notes kept), photos on the stacking cards, journal thumbnails, circle at the scarcity section, coast behind the waitlist. Film grain, desktop hover zoom, lazy/async images with intrinsic sizes, `fetchpriority=high` heroes; photos kept out of the service-worker precache (runtime cache `landing-photos`). Justine stays a labelled PHOTO placeholder. Top bar: "Wireframe vN · images AI-generated, illustrative". | [patch](update-log/patches/U171-3da23af.patch) |
| U170 | `7634c4b` | 2026-12-01 | Admin → AI brain → **Chapters** (`/admin/chapters`, staging only, `RELEASES.chapters`): the chapter as the one unit for progress, learning, cost and habit. `chapters.ts` is the shared contract (id, StateFlip, step, layer, 3–8 minutes, score before/after, five layers script/voice/music/image/video with AKPs and cost, draft prompt, check-in, status) read from the one model, plus `gamePlan`/`replan` for the Coach Planner. The page: journey strip 1–42 with the score line and X/Y/Z, a chapter taken apart (layers, cost bars, progress ring, check-in, pipeline, copyable draft prompt), cost per chapter with the running total and the bridge to cost per StateFlip ($17.65 at these lengths; $26.46 in the model at 10 minutes), and the game plan simulator with worse/same/better re-plans. Linked from StateFlips, Dictionary and AI brain Overview; backend contract in FOR-BACKEND §1.10. | [patch](update-log/patches/U170-7634c4b.patch) |
| U169 | `7116117` | 2026-12-01 | Session details: the Recreate bar no longer hides behind the v4/v5 tab bar on phones (portalled bar now offset by 64px + safe area, page padded). Challenges removed from the MVP: `RELEASES.challenges` = false hides Explore's Monthly Challenge card and challenge notifications in every version. Staging only. | [patch](update-log/patches/U169-7116117.patch) |
| U168 | `eaeaf1f` | 2026-12-01 | Retreat landing wireframes /landing1–3 switched on for production (`RELEASES.retreatLanding` = true), on request. | [patch](update-log/patches/U168-eaeaf1f.patch) |
| U167 | `098f533` | 2026-12-01 | Retreat landing wireframes, ideation round 1: three lo-fi directions for the free 8-week digital retreat at `/landing1` (Night to Dawn: the background moves night → morning with the scroll, manifesto lit word by word, the 8 weeks as a pinned horizontal track with an illustrative sleep score 25 → 85, 30 dots that fill), `/landing2` (Quiet Editorial: serif display, numbered 01–08, live Ibiza clock, text links, line-draw rules, running section index) and `/landing3` (Immersive Invitation: full-bleed placeholder bands with parallax, sticky stacking cards, week-theme marquee, a day's journal rows, "8 of 30 places left — illustrative", waitlist). Placeholders only, no network on submit, reduced motion shows the resting state. Outside every layout, inside the site lock. Staging only (`RELEASES.retreatLanding`). Code in `src/landing/`. | [patch](update-log/patches/U167-098f533.patch) |
| U166 | `e98d81f` | 2026-12-01 | Desktop alignment fixes (lg only, mobile unchanged): Explore title, section headings, live map card and See All share the 960px content column (title moved from x 96 to 300 at 1440; map card 440px centred → full column 912×440); the chat's suggestion chips row starts at the composer's left edge (x 92 → 356 at 1440); the play glyph on the session card thumbnail is centred exactly (was 0.83px right). Not behind a flag: bug fixes, on staging and production. | [patch](update-log/patches/U166-e98d81f.patch) |
| U165 | `10d6f51` | 2026-11-29 | StateFlips → Sleep: "Every chapter and its AKPs": chapters 1–42 for a start of 25, score before → after, uplift (mood ~2.3, habit ~1.5, skill ~1.0), share of the way to 85, steps X/Y/Z marked, and the five AKPs each chapter is built from (lead script, support, voice, music, image). Uplift from the one model; the AKP assignment is our draft. Data in `sleepChapterPlan.ts` with tests. | [patch](update-log/patches/U165-10d6f51.patch) |
| U164 | `510de2c` | 2026-11-29 | Buyer agent report: every buyer test listed newest first on the Summary (try, pay, fair price, change vs the previous test); a row opens a drawer with what was tested, who was asked, results, objections, "What this test is made of" (persona set, variables, rules, offer, AKPs, price, sources) and "What changed from the previous test", then View full detail. Staging only (`RELEASES.buyerTestList`). | [patch](update-log/patches/U164-510de2c.patch) |
| U163 | `62cc1c4` | 2026-11-29 | Dictionary (/admin/dictionary), first under AI brain before Overview: 28 words in six groups (big idea, building blocks, measuring progress, people we test with, money and goals, how sure a number is), each with an icon, the shared glossary meaning, an everyday example and a link to where it appears; searchable. | [patch](update-log/patches/U163-62cc1c4.patch) |
| U162 | `afaff45` | 2026-11-29 | Foundation audit P0: one model for chance, chapters and cost per StateFlip everywhere (`flipModel.ts`, `harmony.test.ts`): sleep 49%, 34 chapters, $26.46 (plan's 42 / 54% / $4.98 beside it); 125-average $16.33; Cost card reads the model; AI brain "share of target reached"; delivery sheet rewritten with live numbers; Foundation 1,000 (flag, filter, xlsx sheet); stale copy, links and ask statuses fixed, asks A47–A58 added; Buyer headline from test 9; one page name each; persona identity on the Personas page; one glossary definition per term. | [patch](update-log/patches/U162-afaff45.patch) |
| U161 | `f119365` | 2026-11-28 | Readability in light and dark: contrast sweep (`npm run qa:contrast`) 2,254 / 2,216 failing text nodes → 0 / 0 (admin base ink, status ink tokens, wiki ink tokens); AI brain pages say "What this page shows / What it tells us / Where the numbers come from" (reports keep report wording); every AI brain page opens on a headline and a visual (five-function diagram with gauges, family tiles, bad→X→Y→Z→good steps, Meta→Path→Script columns, funnel chart, persona area tiles, journey stage cards, business step cards, wellness map flow). | [patch](update-log/patches/U161-f119365.patch) |
| U160 | `176c072` | 2026-11-28 | Rail: Back office entry replaced by its four groups as folded rail sections (People and safety, Content, Money, AI and platform) under an "Operations · sample data" divider, each page with an icon; "How numbers are made" shortened to "Number checks"; heading tooltips removed (they covered the rail). | [patch](update-log/patches/U160-176c072.patch) |
| U159 | `70d7d7c` | 2026-11-28 | AKPs on their own page (/admin/akps) and rail entry (AI brain → AKPs, second after Overview): the same catalogue as StateFlips' tab — what an AKP is, edit, graph, xlsx/csv download. | [patch](update-log/patches/U159-70d7d7c.patch) |
| U158 | `9e1b507` | 2026-11-28 | Rail restructured: the Operations section (18 sample-data modules) replaced by one "Back office" entry opening /admin/back-office, which groups them by job (People and safety, Content, Money, AI and platform) with icons and one-line descriptions; modules stay reachable by search and links. Rail now: Start here, AI brain, Reports, Research, Back office. | [patch](update-log/patches/U158-9e1b507.patch) |
| U157 | `d926282` | 2026-11-28 | Admin rail: an icon on every page item (Lucide, per route), headings keep their gold icon; the Operations heading no longer truncates. Checked in dark and light. | [patch](update-log/patches/U157-d926282.patch) |
| U155 | `ab73651` | 2026-11-28 | Admin rail hierarchy: section headings 14px white with a gold icon, pages indented under a faint guide line at 13px; the duplicate "AI brain" and "All reports" items renamed Overview. | [patch](update-log/patches/U155-ab73651.patch) |
| U154 | `5870a4b` | 2026-11-28 | Renamed "Healing Map" → "Wellness Map" and the wiki page "How Aurelia heals" → "How Aurelia works" (wellness wording, claims policy); routes /admin/healing-map and /wiki/heals unchanged. Released U150–U154 to production on request. | [patch](update-log/patches/U154-5870a4b.patch) |
| U153 | `56ce5d7` | 2026-11-28 | Remaining UX fixes: "per StateFlip" / "per person helped" labels, StateFlips Detail table of contents, drag-to-link confirmation with undo, searchable StateFlip picker grouped by dimension, zoom buttons no longer move the page, one tab stop per glossary word, AKP search by word starts with ranking. | [patch](update-log/patches/U153-56ce5d7.patch) |
| U152 | `0479ed9` | 2026-11-28 | UX recheck as head of product and design (docs/briefs/2026-11-28-ux-recheck.md): confirmations on every AKP action, plain edit-bar wording, sidebar search finds pages by their hints, Start here reading order and shared words list, Cost per StateFlip wording, Your asks counts and empty states, clearer download labels, graph labels that stay readable when zoomed. 8 remaining issues listed with effort. | [patch](update-log/patches/U152-0479ed9.patch) |
| U151 | `2512244` | 2026-11-28 | One readable standard on 15 report and analysis pages: Summary opens on a card with What this report is for, Conclusion (≤3 numbers with Measured/Simulated/Assumed, what it means, next steps) and Where it comes from (sources with type, link to full list); copy from live data (`reportBriefs.ts`); tests keep each card complete and ≤180 words; old summaries moved to the top of Detail. | [patch](update-log/patches/U151-2512244.patch) |
| U150 | `a82d5b2` | 2026-11-28 | AKP v2: roast v1 → iterate → roast v2 (docs/akp/AKP-ROAST.md); catalogue 1,046 → 3,106 (wellness 1,443 incl. a new voice family, product 596, business 304, brand 400 drafted from his ReadMe types, analysis 205, identity 158), 3,266 links, every StateFlip can assemble a chapter; export as xlsx/csv/json (docs/akp/, download on the catalogue tab); buyer test 9: first chapter preview built from AKPs per person (would pay 170 → 245). Patch excludes generated data. | [patch](update-log/patches/U150-a82d5b2.patch) |
| U149 | `feb5c4e` | 2026-11-28 | Editable AKPs: add, edit, delete/restore, link, revert and reset as an edit overlay on the generated catalogue (history per change, export/import JSON), synced via /api/akp-edits (KV, per deployment; local fallback); "What is an AKP?" explainer and "Used for · helps" lines; distinct colour+shape per family; graph map with zoom, pan, fit, follow-the-path, drag-to-link and New AKP here. | [patch](update-log/patches/U149-feb5c4e.patch) |
| U147 | `fb6e490` | 2026-11-28 | Buyer test 8 (975 v4 personas: StateFlip-specific journey with a free week vs v7's best; would try 33% vs 15%, would pay 170 vs 16, split into naming the StateFlip, showing their chance, and an ending free week); AI brain page (/admin/ai-brain: 5 functions, chance to reach MVP targets, feature ranking, interconnections, weekly report, his prototype map); Your asks tracker on Start here (A1–A46). | [patch](update-log/patches/U147-fb6e490.patch) |
| U148 | `620e234` | 2026-11-28 | How a session is built (/admin/session-builder: Meta → Path → Script, 16 steps mapped to today and API v2, sleep chapter 1 worked example); Therapeutic funnel per StateFlip (/admin/therapeutic-funnel); Monday delivery sheet (docs/briefs/2026-11-30-delivery-sheet.md); assumptions ledger and claims policy (/wiki/b2b2c/assumptions, 22 numbers) with a risky-word scan. | [patch](update-log/patches/U148-620e234.patch) |
| U145 | `88996c9` | 2026-11-28 | B1 125 StateFlips each with own X/Y/Z and check-ins, weak links dropped, own cohorts for 11–25; B3 one 5-dimension list (`dimensions.ts`) with Healing/Therapeutic map mapping; B2 sleep chapter 1 as 20 AKPs / 30 links driving the mood stretch; AKP catalogue redesigned with summary cards and an interactive relationship graph (custom force layout, focus on chapter 1 or any StateFlip); B5 cost per StateFlip in the Cost report ($16.33 avg per flip, $15.13 per person). | [patch](update-log/patches/U145-88996c9.patch) |
| U146 | `0d0683d` | 2026-11-27 | Data sources on every report (shared DataSources block + registry, test that every report route has a source); Buyer agent summary ≤150 words; API contract v2 §4.9 healing model (StateFlip, AKP, chapter, check-in, cohort, tournament, persona identity; 12 endpoints, OpenAPI); metric lines over Causal AI stages with top drivers on the Reports overview; wiki page of the business owner's thesis, labelled not measured. | [patch](update-log/patches/U146-0d0683d.patch) |
| U144 | `ba6c091` | 2026-11-27 | Released to production on request ("push ke prod"): flags therapeuticMaps, reportMetrics, stateFlips and adminNav2 set to true; web_prod fast-forwarded. Production build smoke-tested (Start here, StateFlips, Report metrics, Healing Map, Cost: no errors). | [patch](update-log/patches/U144-ba6c091.patch) |
| U143 | `38a9a5e` | 2026-11-27 | Admin rail redesigned (nav v2, staging only): Start here pinned; AI brain, Reports, Research, Operations (sample data, collapsed); only the current section opens; 36px single-line rows, no group descriptions (tooltips), no sub-labels or guide lines, white/10 active fill with a 2px gold indicator, gold focus ring; older pages off the rail but in search; one build badge. Production nav unchanged. | [patch](update-log/patches/U143-38a9a5e.patch) |
| U142 | `286d996` | 2026-11-27 | Admin nav v2 (flag adminNav2, staging only): menu review of 34 items (13 renamed, 6 groups: Start here, AI brain, Reports & decisions, Research, Operations — sample data, Wiki; 3 duplicates labelled), Summary | Detail tabs on 13 pages (URL ?tab=detail), Start here page, design picker hidden on /admin, compact header, 12px minimum, tours on a button, labelled Details icon. Production unchanged. | [patch](update-log/patches/U142-286d996.patch) |
| U141 | `7e6156e` | 2026-11-27 | Point B (staging only): 125 StateFlips (25 per dimension; 98 tied to a Deeksha universal need), a draft AKP catalogue of 1,046 (547 goal, 499 strategy/tactic; 637 from the workbooks, 409 drafted; 653 links; brand empty pending the marketing sheet), personas with 12 Wellness Identity dimensions and a 4-function mindspace. StateFlips page gains All StateFlips and AKP catalogue tabs. Sleep numbers unchanged. | [patch](update-log/patches/U141-7e6156e.patch) |
| U140 | `cef90fc` | 2026-11-27 | StateFlips page (Product lab, staging only) and wiki "How Aurelia heals": key terms; the sleep StateFlip (bad 25 / good 85 from four check-in markers, X ≥45 / Y ≥65 / Z ≥85, 90 personas, DOJO links); transparent chapters-to-flip (layer speeds mood/habit/skill calibrated to the spec's 42) and chance it works (spec 54% × adherence × readiness × severity × fit); cohort view per chapter; 7 Report metrics. costModel unchanged. | [patch](update-log/patches/U140-cef90fc.patch) |
| U139 | `4522f7c` | 2026-11-27 | Wiki and admin switch to Source Sans 3 (self-hosted, scoped with :root:has(.adm-root, .gd) so portalled drawers follow; the consumer app keeps Mulish). Darker muted and secondary text (admin #6b6962, wiki #6e5f51), admin text sizes +1px, wiki body 17.5px. | [patch](update-log/patches/U139-4522f7c.patch) |
| U138 | `cdc5ef7` | 2026-11-26 | Persona v4 current condition: five dimensions (mental, emotional, relational, spiritual, physical) 0–100 with a 5×10 issue list from DOJO duals and prevalence, main need, acuity, readiness, confidence, support, coping, time, goal and targets; `conditionForBuyer` and `conditionForCost` with written formulas; population cost about $15.13 per person (stage 1, risk-flagged excluded). Personas drawer, section and filters; 10 Report metrics. Existing persona data unchanged. | [patch](update-log/patches/U138-cdc5ef7.patch) |
| U137 | `d117a31` | 2026-11-26 | Buyer agent "What changed and why": every run declares what changed (offer, panel, rules); each headline gets a delta line and a bridge chart split into offer, panel and rules/price effects (counterfactual replay for v5–v7, documented for v1–v3), flipped personas in the drawer, "not like for like" warnings; reasons also in the Buyer agent report and Report metrics. A run without a change record fails the check. | [patch](update-log/patches/U137-d117a31.patch) |
| U136 | `45b42be` | 2026-11-26 | Retreat spec AI cost per buyer $3.12 (24 × $0.13), not 3.02: retreat model, wiki Unit economics (middle tier €3.33, margins €269/285/301 per 100), tests. Report metrics now shows no mismatch. | [patch](update-log/patches/U136-45b42be.patch) |
| U135 | `689207d` | 2026-11-25 | Report metrics (staging only): 70 headline numbers from every report re-derived from raw data (personas, agent answers, cost parts), with trend vs previous iteration, quality (65 consistent, 1 mismatch, 4 assumptions, 18 warnings), drawer with formula, inputs, worked calculation and per-persona breakdown. | [patch](update-log/patches/U135-689207d.patch) |
| U134 | `41455ab` | 2026-11-25 | Persona set v4: 1,000 seeded people with cited age/sex/country, sleep, stress, low-mood and anxiety screening bands, 15 life situations, starting wellness score, 25 risk-flagged routed to Need help now. Personas page switch (v4 default), charts, filters, drawer cards. Gen 1/2 unchanged. | [patch](update-log/patches/U134-41455ab.patch) |
| U133 | `3b5d530` | 2026-11-25 | B2B2C "How it works": the big picture (who, people flow, money and trust), a journey per channel (creator with a free week, team plan, codes and gifts) with labelled drop-offs, before against after (ticket up front against a free week), and phases with gates. 44 boxes open the drawer. Matching mermaid diagrams in wiki summary and round 2. | [patch](update-log/patches/U133-3b5d530.patch) |
| J109 | 2026-11-17 | Analysis + Docs | "Docs" still on screen (an old cached build); gaps between the three 2025 backend sources and today, and what can be reused (they hold no code); every request and change now kept in HANDOFF.md §17 | U084 |
| J110 | 2026-11-17 | Question | What Eugene means by "Aurelia Pro – corporate wellness, B2B2C" and the forwarded retention-simulation PDF: a scoped exploration of feature propositions for companies | — |
| J111 | 2026-11-17 | Question | What a Pydantic model is, and confirmation that the Notion wiki holds no runnable code (only prompts with data shapes written into them) | — |
| J112 | 2026-11-17 | Code + Release | Summary of the three 2025 backend documents as two wiki tabs: Backend (old), what we can reuse; Artefact, the lessons | U085 |
| J113 | 2026-11-17 | Code + Release | API contract: the opening paragraph replaced by a simple info table; the document cleaned to read like an internal team document | U086 |
| J114 | 2026-11-17 | Code | Push the wiki to `danielaurelia26/aureliabase_knowledge` as a knowledge base, only when asked: export built; push blocked (no access from this session) | U087 |
| J115 | 2026-11-18 | Code + Release | Admin "User journey" menu built from the owner's journey-blueprint zip, on staging and production | U088 |
| J116 | 2026-11-18 | Proposal + Code | Tagging and classification for the user journey, as a new admin menu for review (Journey tags), staging only | U089 |
| J117 | 2026-11-18 | Question | "I can't see what changed": Journey tags is on staging only (O34); where to find it and how to check the build | — |
| J118 | 2026-11-18 | Code | Admin sidebar too long: folding groups and a sticky sidebar; the missing phone menu button fixed. Staging; production waits for a request | U090 |
| J119 | 2026-11-18 | Code | User journey flow simplified as head of product (one page, one panel), and the desktop sidebar that folds to an icon rail (Eugene) | U091, U092 |
| J120 | 2026-11-18 | Code | Desktop sidebar still too big, and should start minimised: rail by default, tighter when expanded | U093 |
| J121 | 2026-11-18 | Code | Desktop sidebar still too big, icons and text inconsistent: one icon size, one row height, a narrower rail | U094 |
| J122 | 2026-11-18 | Question | Head-of-product view: what the user journey is for (a shared opportunity map from moment to feature to evidence), its limits today, and what would make it useful | — |
| J123 | 2026-11-18 | Question | How the user journey is actually used: who, when, and three concrete walkthroughs (planning a sprint, after interviews, briefing content) | — |
| J124 | 2026-11-18 | Docs | A one-to-two-sentence question for the lead to confirm what the user journey is for | — |
| J125 | 2026-11-18 | Question | What "Add screen" in the user journey is for, and its weak spot (screens belong to a stage, not to a moment) | — |
| J126 | 2026-11-18 | Code + Research | Screens linked to moments (done with another agent); a second, deeper Insight Timer research started (behaviour, journeys, what to adopt, then a roast) | U095 |
| J127 | 2026-11-18 | Analysis + Proposal | Eugene on the user journey: product-team driven, every scenario across the 4 stages, an evolving platform like Trello/Asana, readable by Claude to reason about journeys and product logic; the 'AI that builds the AI' plan. Read and turned into a three-phase proposal | — |
| J128 | 2026-11-18 | Code + Opinion | Product lab menu; Personas with 300 varied synthetic personas as candidates for AI-run research, and a view on using them | U096 |
| J129 | 2026-11-18 | Code + Docs | Always add what was learned to a file other AIs can read: `docs/AI-KNOWLEDGE.md`, enforced by a test | U097 |
| J130 | 2026-11-18 | Research + Code | Insight Timer round 2 delivered: behaviour from communities and reviews, its journey as 11 flow charts, retention evidence, what to adopt now/next/later after a roast; in the wiki Research tab | U098 |
| J131 | 2026-11-18 | Code | Personas too thin: rebuilt as real profiles; a dropdown that looked broken (dark mode) fixed | U099 |
| J132 | 2026-11-18 | Code + Opinion | Dropdown issues; persona drawer and deeper test data; a buyer test agent that reads the personas (view and proposal) | U100 |
| J133 | 2026-11-19 | Code | Buyer agent results in Product lab; run the buyer agent on ten personas as a demo | U101 |
| J134 | 2026-11-19 | Code | Criteria for buyer agent v1, clickable personas; v2 with region, wellness, age range and more personas, played more carefully; every version on the page | U102 |
| J135 | 2026-11-19 | Code | Buyer agent v3 using Eugene's documents as reference; fix what v1–v2 found (the persona generator) | U103 |
| J136 | 2026-11-19 | Opinion | Eugene: retention metrics, funnel and bounce, what holds back more AI plays, designs close to the feedback group, top 10 MVP market-fit metrics in buyer agent testing (view and plan) | — |
| J137 | 2026-11-19 | Question | Which production design version the buyer agent runs used | — |
| J138 | 2026-11-19 | Opinion | The two design versions to test (buyer agent v4 and the feedback group) | — |
| J139 | 2026-11-19 | Code | Re-run the three buyer agents on production v1, v2 and v3, with a summary for every report | U104 |
| J140 | 2026-11-19 | Opinion | What Eugene wants: a business funnel map (the lighthouse's four stages over the user journey, with market-fit metrics), buyer agents that follow it and return fixes, a dual track with humans, and the feedback playbook updated (explained) | — |
| J141 | 2026-11-19 | Opinion | Is the business funnel a CMS like the user journey, and what is it for | — |
| J142 | 2026-11-19 | Opinion | How the user journey, the business funnel and the buyer agent connect; what one iteration produces | — |
| J143 | 2026-11-19 | Opinion | What the current user journey map is, and why screens should be tied to the tags (the Product surface tag) | — |
| J144 | 2026-11-19 | Code | Roast the user journey as head of product, make it work, add a guided overlay with a guideline | U105 |
| J145 | 2026-11-19 | Code | "Something went wrong" on staging (build ecbd3f6) | U106 |
| J146 | 2026-11-20 | Code | Buyer agent results: a dashboard with charts, easier and more comfortable to read | U107 |
| J147 | 2026-11-23 | Question | Eugene's "retreat in a box": not in any record or this session's history; asked for the brief | — |
| J148 | 2026-11-23 | Record | Eugene's freemium and state-transition brief kept as context (docs/briefs), not acted on until the rest arrives | — |
| J149 | 2026-11-23 | Opinion | Retreat-in-a-Box: what Eugene actually wants (a paid creator-led 8-week retreat feeding Aurelia Plus, with an admin cockpit), what not to take at face value, and the order to build it | — |
| J150 | 2026-11-23 | Opinion | Eugene's latest messages read; the 2025 measurement system reviewed against the admin: 10 critical metrics in 5 groups that the admin does not cover | — |
| J151 | 2026-11-23 | Opinion | What Eugene is asking for, in plain words: one goal (market fit), one loop (dual track), three tools in the admin | — |
| J152 | 2026-11-23 | Opinion + fix | What the machine still lacks: the business funnel as the hub (with measured human numbers and a decision log); correction: an upgrade screen does exist | — |
| J153 | 2026-11-23 | Code + release | Does the buyer agent need redoing? Build the Business funnel; put every decision on staging and production; roast again and improve so Eugene has nothing to complain about | U108, U109 |
| J154 | 2026-11-24 | Research + code | Eugene's "B2B2C ideation, plan, research": deep research and analysis into the wiki, a summary linking detail pages so readers see the coverage, then a roast | U110 |
| J155 | 2026-11-24 | Question + doc fix | What "desain ulang" (redesign) in the B2B2C research means | — |
| J156 | 2026-11-24 | Question | Where is the animated text from yesterday? Not on production or staging | — |
| J157 | 2026-11-24 | Code | Eugene's animated headline ("Headline in Motion"), the animated text asked about in J156 | U111 |
| J158 | 2026-11-24 | Code (mobile, on request) | Headline in Motion on phones as well, and on production | U112 |
| J159 | 2026-11-24 | Decision + code + record | Redesign approved; build the B2B2C business funnel in the admin; keep every piece of Eugene's context in one file | U113, U114 |
| J160 | 2026-11-24 | Summary | The owner felt lost: a plain summary of what Eugene wants and where we are | — |
| J161 | 2026-11-24 | Opinion | A Reports menu: buyer agent report (every iteration) and combination report; use the buyer agents to simulate and iterate | — |
| J162 | 2026-11-24 | Review | The backend Change Plan (18 Nov) reviewed as head of engineering: approve it as an inventory, not yet as an implementation plan | — |
| J163 | 2026-11-24 | Doc | Feedback on the backend Change Plan as a PDF to send to the backend team | — |
| J164 | 2026-11-24 | Doc | Feedback PDF rewritten: the Change Plan maps last year's (2025) backend, so build new and reuse parts; features must be locked before the final API; how frontend, API and backend fit | — |
| J165 | 2026-11-24 | Code | Wiki: a sidebar instead of the top bar, done in the background | U115 |
| J166 | 2026-11-24 | Analysis | What the Business funnel still lacks against Eugene's asks, how to align, and sources on every report | — |
| J167 | 2026-11-24 | Code | Reports: buyer agent and combination reports, each with sources and a graph of how they connect | U116 |
| J168 | 2026-11-24 | Record | The business owner's cost and Causal AI chat, part 1 (zip: 15 screenshots plus 2 PDFs) read in full and kept; more parts to combine | — |
| J169 | 2026-11-24 | Record | The business owner's chat, part 0 (12 screenshots, 18.08–18.51): retreat purpose, icon, Google Analytics against the admin, Insight Timer quick wins, the Healing Map; kept, waiting for the last part | — |
| J170 | 2026-11-24 | Record + plan | The chat's last part read; all three parts combined into one task list (A–K) for the owner to confirm | — |
| J171 | 2026-11-24 | Record | The Gemini chat is the MVP, Causal AI & Admin Spec PDF (already read); the Vimeo videos are skipped | — |
| J172 | 2026-11-24 | Code | Mark the price each buyer-agent iteration tested; Cost report with supplier pros and cons, variations, the user's condition and a connected graph | U117 |
| J173 | 2026-11-24 | Release | Update production, with the reports on production too | U118 |
| J174 | 2026-11-24 | Doc | An API contract for the wiki, on production and staging | U119 |
| J175 | 2026-11-24 | Code | The API contract in three pages: General (the default), Apps, Admin | U120 |
| J176 | 2026-11-24 | Code + answer | Where the Cost report is (Reports → Cost report; not yet deployed because of the Vercel quota); a clearer, levelled Combination report graph | U121 |
| J177 | 2026-11-25 | Code | Redo the buyer report: its sources are personas, current product, PRD, the business owner's documents and his pricing at the time, producing report v1, v2…; the graph shows what each report used | U122 |
| J178 | 2026-11-25 | Code + research | Sidebar search and icons on groups; hide buyer agent results; Experimentation into Product lab; 2–3 more buyer-agent iterations; Insight Timer research again, deeper | U123, U124, U125 |
| J179 | 2026-11-25 | Code | As head of design, AI and product: reports clear at a glance; buyer agent shows the success likelihood; combination clear for a new admin; cost shows the sources → cost function → result; aligned with what the business owner wants | U126 |
| J180 | 2026-11-25 | Code | Business funnel UI less text-heavy, for reading experience | U127 |
| J181 | 2026-11-25 | Review + code | Review whether the reports are understandable even to a layperson, and fix them | U128 |
| J182 | 2026-11-25 | Code | UX feedback report from the latest feedback group; drop "what this report says"; a goal on every report; make "many sources → iterations → product" visible; drawers instead of page changes | U129 |
| J183 | 2026-11-25 | Code + research | Better buyer agent visualisation; therapeutic map and interactive Healing Map; B2B2C research using everything known, with the features to build, in a report | U130, U131, U132 |
| J237 | 2026-12-03 | Code | Business owner asked to redesign Data sources like ChatGPT Health with logos and a connect flow, and Progress analytics like the reference, run against the AI brain; product owner asked for mobile, staging first (new design version v6) | U178 |
| J239 | 2026-12-03 | Ops + code | Put AKP proposal 2.0 on production on request; web_prod fast-forwarded (carries U178 v6 still flagged off, U179, U180) | U180 |
| J241 | 2026-12-03 | Ops | Push the universal AKP naming (U181) to production on request; web_prod fast-forwarded. Everything else stays behind its staging flags | — |
| J246 | 2026-12-04 | Code | Product owner asked to set up the AI brain framework for voice, music, image and video before the backend generates them, per the business owner's 1 Dec ask ("similar process to build voice, music, image and videos", "becomes a big prompt", backend assembles files into an audiobook session) | U185 |
| J247 | 2026-12-04 | Ops + code | Product owner: "kerangka media bisa dinaikan ke prod". Flag flipped (U186), web_prod fast-forwarded. Chapters, AKP Tree/Pipeline UI, buyer test list, v6 and v7 stay staging only. |
| J248 | 2026-12-04 | Code + ops | Product owner: show the latest update date on prod and staging, visible on mobile because the business owner opens it on a phone. Done as U187 (admin header chip, checked at 402px); all three branches pushed. |
| J249 | 2026-12-04 | Code | Product owner: hide the decision and ready-for-approval sections, the business owner rarely ticks them and prefers chat. Done as U188 on staging; production waits for an explicit request. Decisions D1–D11 are now asked in chat. |
| J250 | 2026-12-04 | Ops | Product owner: "naikan ke prod". web_prod fast-forwarded to `a4c8325`: U188 (approval and decision sections hidden) is on production. |
| J251 | 2026-12-04 | Question | Product owner asked what the Brand AKPs are for. Answered: they are the AI brain's knowledge for marketing Aurelia itself (ads, posts, landing copy, emails, sales material) to buyers, through the script_to_marketing pipeline and the Brand toggle of the media frameworks; Wellness AKPs make the session, Brand AKPs sell it. No code. |
| J252 | 2026-12-04 | Code | Product owner: minor improvements so a new user is not confused by admin elements, using a drawer for detail. Done as U189 on staging (Help drawer per page). Production waits for a request. |
| J253 | 2026-12-04 | Code | Product owner: three bugs on /admin/akps (production 7830a01): long StateFlip list, crash when panning the graph, AKPs and Brand AKPs both active in the rail. Done as U190 (bug fixes, no flag; on staging, production waits for a request). Crash cause: the pan updater read a gesture ref that pointerup had already cleared. |
| J254 | 2026-12-04 | Question | Product owner asked what a chapter is, what "layer" means on the AKP graph, and what the StateFlip score is based on. Answered: chapter = one short audio session, many per flip; two different "layers" (AKP depth Outcome→Skill vs chapter stage Mood/Habit/Skill), proposed renaming the chapter one to "Stage" (open); sleep score 0–100 = four 25-point check-in markers from ISI/PSQI/NSF, start 25, target 85, X/Y/Z 45/65/85, not measured on users. No code. |
| J255 | 2026-12-04 | Question | Product owner asked how the new AKPs (per the business owner's direction) differ from the old ones. Answered: 3,106 → 4,058 (+737 PathAtlas, +215 Brand workbook, nothing deleted, 34 drafts superseded); universal ID FUNCTION-LAYER-NNN with the old ID kept; one tree Function → Dimension (B2C/B2B inside Business) → Layer; Brand split from Business as its own function with media for marketing; media pipeline; data on production, Tree/Pipeline UI staging. No code. |
| J256 | 2026-12-04 | Analysis | Product owner asked which of the business owner's asks are still open, with explanations, and whether each ask makes sense. Answered from EUGENE-CONTEXT §0 (A1–A79): open/partial/waiting grouped, sense check per group (sound / sound but premature / needs reframing). Stale statuses A30, A66, A67, A69, A70, A73, A79 corrected. No code. |
| J257 | 2026-12-04 | Question | Product owner confused by "definition" (define/predefined base values), "chapter" and "tournament". Explained in plain terms with examples. No code. |
| J258 | 2026-12-04 | Question | Product owner asked what the business owner means by "dimension". Explained the four uses: 5 wellness dimensions of StateFlips (MEN/EMO/REL/SPI/PHY), AKP dimension = branch of a function in the tree, 12 Wellness Identity dimensions of a persona, and the 13/18 product dimensions of his UI/UX sheet. No code. |
| J260 | 2026-12-04 | Code | Product owner: "add a visualisation in the form of node branches so it's clearer" on /admin/big-picture. Done as U192, staging only; production waits for a request. |
| J261 | 2026-12-04 | Question | Product owner wants to share the full business-owner chat (~240 MB). Advised: WhatsApp export "Without media" (.txt, a few MB) and upload that; send only key images/files separately; do not commit media to the repo. No code. |
| J262 | 2026-12-04 | Code | Product owner on the Big picture AI brain tree: "I want grouping, or some label saying what this is" and "also visualise chapter and DOJO, or add other terms". Done as U193, staging only; production waits for a request. DOJO = the business owner's knowledge workbook (docs/briefs/2026-11-26-dojo-objective-learning.xlsx). |
| J263 | 2026-12-04 | Question | Product owner did not understand the Game plan simulator (Coach Planner) on /admin/chapters. Explained the inputs, the game-plan summary, the check-in re-plan (worse = repeats added, green ↻), and the calendar legend (stripe colour = stage mood/habit/skill, ✓ played, ↻ repeat, busy day lighter, weekend rest). Suggested a legend on the page. No code. |
| J264 | 2026-12-04 | Code | The business owner sent "Audience CNN" (WhatsApp: "Damn forgot to include this one to a high level view of Our Personas.. check tab PersonalCluster here"); the product owner asked to bring it into /admin/personas as the high-level view, mapped to our personas, StateFlips and business segments (ours, to review), and for a version label on every admin element. Done as U194, staging only; brief `docs/briefs/2026-12-04-audience-cnn.md` (8 open questions for the business owner). | U194 |
| J265 | 2026-12-04 | Code | Product owner: "do A13 and A14". A13: competitor research on Calm, Headspace and Waking Up (`docs/research/competitors-calm-headspace-wakingup.md`) and Admin → Reports → Competitors (staging). A14: Google Analytics against our admin (`docs/research/google-analytics-vs-admin.md`): no GA today; GA4 for landing-page acquisition only, our own events in the app; no loader added (CSP, consent, property ID are the business owner's decisions) | [U195](UPDATE-LOG.md) |
| J266 | 2026-12-04 | Context + question | Product owner: their lead is, not always hands-on, so the product owner runs the vibe coding and wellness logic (A62 answered). Also asked what the AI-model tournament (A47) needs: explained as a recurring supplier league per task (script/voice/music/image/video) scored on quality vs cost; a framework + simulation can be built now, a real one needs the backend. No code. |
| J267 | 2026-12-04 | Standing rule + plan | Product owner: keep staging work as is (no prod). Standing rule: if something already done is asked again, defer it (do not redo). Asked: re-check the business owner's data for gaps + one open-questions .md with context and why (J268), API Hub of suppliers A48 (U196/J269), buyer agent iteration with today's variables and versioning (U197/J270), MVP Command Center A49 (U198/J271). |
| J268 | 2026-12-04 | Analysis + doc | Product owner: check again whether anything in the business owner's data is missing, and put every open question for him in one file. Read all 11 workbooks tab by tab (zipfile + XML) against `scripts/akp/extract.py`, `scripts/audience/extract.py` and `src/admin/data`; coverage table and 58 questions (top 5 + WhatsApp block) in `docs/OPEN-QUESTIONS.md`. Gaps: script atlas sheet, persona screenshots, OnScripts simulation sheet, Gemini chats, 2025 repo never received; DOJO nuances/meridian duals/causal-layer tabs, UI/UX Transition Logic + DP checklist, most BAR/ELEMENTS architecture tabs unused; GoldenChip and DUAL tabs empty. Found a conflict: his 1 Dec answers put Marketing in its own function and reserve "Stage" for compute stages, so the chapter-layer rename is proposed as "Phase". No code. |
| J271 | 2026-12-04 | Code | A49, the business owner's "use 10,087 AKPs to identify the minimum viable feature set": built /admin/command-center on staging (U198). At budget 10 (simulated): 7 features, share of targets 35% → 48% (ceiling 50%); 339 AKPs behind it, 104 in the Foundation 1,000, 0 reviewed. Open: who reviews AKPs; real lifts; whether his 10,087 includes AKPs we do not have. | done → [U198](UPDATE-LOG.md) |
| J272 | 2026-12-04 | Ops + docs | Wrap-up of the four parallel agents (J268, U196 API Hub, U197 buyer agent v2, U198 Command Center): main checkout reset to origin, worktrees removed, personal name removed from the J266 notes, 7 questions (HUB/CC/BUY) added to docs/OPEN-QUESTIONS.md. |
| J273 | 2026-12-04 | Question | Product owner asked where the Command Center's 13 features come from. Answered: the AI brain feature ranking (`src/admin/data/aiBrain.ts`, U147/U162), each row citing its origin (buyer agent tests 8/9, B2B2C features report, business funnel decision, product opportunities, Insight Timer quick wins, StateFlips, user journey). Noted the language feature is not in the default MVP set although buyer agent v2's top objection is language. No code. |
| J274 | 2026-12-04 | Question (business owner reply) | The business owner asked why Business lacks the prototype's 18 dimensions, said Wellness looks too simple, and asked what is inside Script/Music/Image and how dynamic prompts, scripts and video are built. Facts pulled from the data; WhatsApp-ready reply drafted; brief docs/briefs/2026-12-04-business-18-wellness-depth.md; A81–A83. No code. |
| J275 | 2026-12-04 | Code | Product owner: answer the business owner's four questions on the 2.0 tree (Business 18 dimensions, Wellness too simple, what is inside Script/Music/Image, dynamic prompts, script/video) by updating the proposal: built AKP proposal 2.1 at /admin/akp-proposal-2-1 (staging). | [U199](UPDATE-LOG.md) |
| J276 | 2026-12-04 | Release | Product owner: "before touching CNN, push everything we updated to prod so the business owner sees it too". U200 flips the admin flags (not v6/v7 mobile); web_prod fast-forwarded. Also received PathAtlas_CNN_1.xlsx (saved as 2026-12-04-pathatlas-cnn-1.xlsx): same 7 tabs and row counts as the 3 Dec PathAtlas already imported in U183, small cell edits only; it is not the script atlas FILE-1 asks for. Re-import deferred per the J267 rule until the product owner confirms. |
| J277 | 2026-12-04 | Question | Product owner asked whether the business owner's "how do we build the script, for example" is covered. Checked proposal 2.1: it shows the 9 prompt slots, the filled prompt and the brief (words, phases, tone) for sleep chapter 7, but no example of the script text itself. Offered to add a sample script (per phase, labelled example) to 2.1 and How a session is built. No code yet. |
| J278 | 2026-12-04 | Code | Product owner (head of design/UX ask): the business owner reads the admin on his phone; make proposal 2.1 readable there, show the AFTER card's content inline instead of links, and add the missing example script ("how do we build the script… for example?"). Done as U201 (staging and production share the page flag; web_prod not moved, on request). | [U201](UPDATE-LOG.md) |
| J279 | 2026-12-04 | Code | Product owner: add the build time next to the date so it is clear which build is live. Done as U202 (staging; production on request). |
| J280 | 2026-12-04 | Release | Product owner: "naikan ke prod". web_prod fast-forwarded: U201 (proposal 2.1 phone pass + example script) and U202 (build time in the admin header) are on production. |
| J281 | 2026-12-04 | Question | Product owner asked whether the business owner's AI-model comparison (A47, "AI models compete (optimal quality and cost)", 27 Nov) is done. Answered: partly: /admin/api-hub (on production since U200) has supplier comparison per task and the tournament simulation with a quality/cost slider; quality scores are assumptions, no real runs until the backend. A47/A48 statuses updated. No code. |
| J282 | 2026-12-04 | Question + code | Product owner asked why API Hub says "In use". It meant only the cost model's Balanced-preset default; nothing is connected. Renamed (U203), staging; production on request. |
| J284 | 2026-12-04 | Code + standing rule | Product owner's feedback on /admin/akp-proposal-2-1: drop the Q&A block, make before → after compare like with like, move Build and Defaults out of it, remove anything decorative; standing rule: reconsider every element as head of product, design, wellness, marketing, analysis and AI engineering (in AI-KNOWLEDGE). Done as U205, staging and production share the page flag; web_prod not moved. | [U205](UPDATE-LOG.md) |
| J285 | 2026-12-04 | Release | Product owner: "naikan ke prod". web_prod fast-forwarded: U203 (API Hub wording), U204 (admin audit fixes) and U205 (proposal 2.1 like-for-like compare, Q&A removed) are on production. Audit decisions 1–4 (O57) still open. |
| J286 | 2026-12-04 | Question | Product owner asked whether personas were improved based on Audience CNN. Answered: partly: U194 added his 195 clusters above the 1,000 v4 personas with a mapping (ours, to review; on production since U200) and buyer agent v2 uses cluster × persona; the personas themselves were not regenerated. Persona v5 from the clusters proposed, blocked on AUD-1 (replace or sit above). No code. |
| J287 | 2026-12-04 | Ops / incident | Product owner still saw build 4a26cab on production. Cause: Vercel "Deployment rate limited — retry in 24 hours" on 03dba40 for both projects (64 commits in 24 h, each pushed to web_app + admin_cms + often web_prod). Staging deployed f1b915a (includes U204/U205) before the limit; production stays on 4a26cab until the limit resets or a manual redeploy. Proposed: batch pushes, and a Vercel ignore step so docs-only commits do not build. |
| J288 | 2026-12-04 | Release | Product owner: "naikan ke prod semua". web_prod fast-forwarded to web_app (only log commits J286–J288 were behind). Production still waits on the Vercel deploy limit; redeploy aureliaprod once it resets. |
| J290 | 2026-12-04 | Code | Product owner on /admin/akp-proposal-2-1: too text-heavy, use colour and icons, and let the section titles answer the business owner's five questions on 2.0 (Business 18 from Figma Make, what's inside Script, inside music/image, the dynamic prompt, how a script or video is built). Done as U207 (staging; not pushed, Vercel deploy limit): titles are the answers, one colour per concept, icons per section/function/media/step, long text behind More. Interpretation: Q&A cards stay removed (J284); Goals and Person context sit with Script so the media title's count covers only the four media. |
| J291 | 2026-12-04 | Code + standing rule | Product owner: never put internal memos or notes on pages the business owner sees; the site must read at production level. Removed "Message to send" from proposal 2.1 (U208); rule recorded in AI-KNOWLEDGE. Also asked earlier (J290 window) where the web/mobile-web UI updates are: answered (design v6/v7 on staging, /admin/versions/v6 and v7). |
| J292 | 2026-12-04 | Docs (standing rule) | Product owner: "record everything in the handoff, all the knowledge; always do this, so another agent is never confused or resets knowledge." HANDOFF: new "Start here for a new agent" checklist; §4 rewritten (branches and SHAs, production serving 4a26cab until the Vercel limit resets, every RELEASES flag, admin page inventory with versions, open work cross-referenced to O57/OPEN-QUESTIONS, waiting on whom); People table by role. AI-KNOWLEDGE rewritten: standing rules deduplicated at the top, people, vocabulary, key numbers with their source, traps; rule restated that HANDOFF §4 and AI-KNOWLEDGE change with every request. Consistency fixes: CHANGE-LOG branches (U188–U205 reached web_prod via J276/J280/J285/J288; U206 pushed), EUGENE-CONTEXT A80–A83, OPEN-QUESTIONS REL-1. Docs only. | — |
| J293 | 2026-12-05 | Code | Product owner (explicit v6 mobile change): find the Data sources brands' logos and put them in. Apple and Google Calendar from Simple Icons (CC0); Oura and Whoop are not in Simple Icons and no press-kit SVG was used, so they keep a glyph on black. Admin /admin/versions/v6 shows screenshots, not live tiles, so it still shows the old marks. | U209 |
| J295 | 2026-12-05 | Code (prepared, not live) | Product owner: prepare AKP proposal 2.1 work now so it can be switched on when the business owner says yes; hidden behind a new URL, no menu, never mixing with live data. Built /admin/next (hub + registry), universal naming v2 (2,642 ids change, 2,601 names fixed) and the chapter model explainer with the repetitions proposal side by side. Waiting on: the business owner's yes to 2.1, the word "Phase" (VOC-1) and the repetitions rules (A76). | [U211](UPDATE-LOG.md) |
| J294 | 2026-12-05 | Code | Product owner: a secret page reachable only by URL, /simulator, explaining to clients and investors end to end how Aurelia works (cases, the person's steps, what the system processes), on production and staging behind its own flag, not linked anywhere. Built (U210): behind the site lock like the rest of the app (recommended and done), noindex, four cases from real model data. | U210 |
| J296 | 2026-12-05 | Code (prepared, not live) | Product owner: do the downstream work of AKP proposal 2.1 in advance and hidden, ready for the business owner's yes: the feature analysis (MVP set, AKP readiness) under 2.1 with buyer agent v2 evidence, and a buyer agent v3 on persona set v5 and the 2.1 Business dimensions, each like for like with live. Built as U212 under /admin/next/features and /admin/next/buyers. Finding: the MVP set does not change at budget 10 (Bahasa gains evidence but costs L); readiness grows to 458 AKPs, none reviewed; v3 converts 29% against v2's 30%, same $70 and offer. Waiting on: the business owner's yes to proposal 2.1; the feature → Business dimension map and the objection → dimension map are ours, to review. |
| J297 | 2026-12-05 | Saved chat | Product owner forwarded the business owner's 5 Dec chat (AI Judge; AKP Insights with contributed uplifts per AKP, AKPs per chapter, AKP journey; causal network like his Vimeo) and said "keep dulu, nanti saya kirim lagi". Saved as docs/briefs/2026-12-05-akp-insights.md + screenshots; A84–A86. No work started. |
| J298 | 2026-12-05 | Code | Product owner: build the business owner's AKP Insights (A84–A86) on staging for review, properly and with the earlier context: the outcome that drives good sleep (minutes, days, chapters, euros), which AKPs drive the uplift and by how much, AKPs per chapter across the 5 media, the AKP journey, the causal network as chapters move (his Vimeo, his AKP Graph Explorer), and how the AI Judge selects and finds synergies. Built as U213 at /admin/akp-insights (staging only). Our figures come from the one model and differ from his example (591 listening min, 65 days, 42 chapters, $17.65 ≈ €15.18 vs 150 min, 24 days, 33 chapters, €25); the split of each chapter's uplift among its AKPs is our labelled assumption until check-ins exist. Top drivers: Relaxation Routines 7.15, Sleep Quality 4.89, Breathing Techniques 4.53, Three good things 4.53, Tempo slowing 3.29 points of 60.7. Waiting on: his review on staging; production only on request. |
| J299 | 2026-12-05 | Code (docs + report generator) | Product owner, for the business owner: a PDF on the newest AKP and everything he asked before. Built `docs/reports/2026-12-05-akp-2-1-report.pdf` (20 pages, A4, colour charts) with its HTML source, from a generator in `scripts/report/` (U214) that reads a JSON computed from the data modules (proposal 2.1, naming v2, chapter model, features and buyers on 2.1, AKP Insights, simulator, persona sets v4/v5, media frameworks, example script). Sections: cover; executive summary with a question-to-page index; 2.0 → 2.1 like-for-like (26 → 39 dimensions) and the knowledge tree; Wellness depth (Script 1,147 by layer, 16 sub-branches); Business 18 (draft, 304 AKPs by B2C/B2B/B2B2C/Shared); naming v2 (2,642 ids, 2,601 names, by rule and function, 10 examples, id format); chapter 7 anatomised, Phases with score ranges and uplift per chapter; repetitions 65 vs 79 days and six StateFlips; session build (6 steps, 9 slots, chapter 7 brief $0.2276) and the example script; AKP Insights (outcome vs his example, top drivers, points by media, journey heat strip, network 20/58, AI Judge loop, 3 synergy pairs); personas v4 vs v5; buyer agent v2 vs v3 as shares; features on 2.1 (same 7, readiness 339 → 458, Bahasa evidence); the four simulator cases with score-over-chapter charts; what got better; modelled vs measured; 13 decisions with our defaults. No U/J ids, file paths or the site-lock password in the PDF; every page checked as PNG. Waiting on: the product owner to send it; his answers to the decisions page. |
| J300 | 2026-12-05 | Business owner feedback + code | "Brand needs analysis too.. brand awareness across organic channels.. marketing, CACs + LTV" (22.01). Done as U215 on staging; production on request. A88 added. |
| J301 | 2026-12-05 | Research + code (docs + report) | Business owner (5 Dec, 02.01–02.02, relayed): "make a deep research and explain what next step for our AI brain and Admin. That makes sense for MVP market fit validation"; the product owner: regenerate the PDF from the latest state. Delivered `docs/research/next-steps-ai-brain-admin.md` (maturity per area, gap to PMF validation, 3 phases over 12 weeks with purpose/deliverable/owner/effort/metric/dependency per step, stop list, AI-brain roadmap modelled → learned AI Judge, admin roadmap with auth P0, PMF metrics with go/iterate/pivot rules and sample size, risks, 10 decisions, cited sources) and rebuilt `docs/reports/2026-12-05-akp-2-1-report.pdf` (24 pages, was 20) as U216: numbers re-extracted (all unchanged), AI suppliers per function page, re-plan chart planned path, 3-page closing section. Brief saved `docs/briefs/2026-12-05-next-steps-ai-brain-admin.md`; A89 added. Waiting on the business owner's 8 pilot decisions (O58). |
| J302 | 2026-12-05 | Business owner feedback | On the PDF: "looks interesting… if Aurelia works this would be an output" but "careful with these insights.. seems a bit off towards the depth we want to uncover" (the Bahasa evidence page). Saved to the 12-05 brief; proposed reframing (simulated commercial signals demoted and rounded; therapeutic drivers lead). Waiting on the product owner. |
| J303 | 2026-12-05 | Question | Product owner asked which admin features the business owner wants that are not done. Answered from EUGENE-CONTEXT: open admin items A58, A59, A50, A52, A3, A31, A37 (graph explorer parts), A38, A40 (MicroBite/TheraGPS), A51, A61, A47/A5 real runs; plus process rules A55/A56/A36 to write down. No code. |
| J304 | 2026-12-05 | Code | Product owner, carefully, without changing any live model output: A3 (bad-to-good slider dynamics for every StateFlip, not only sleep), A52 (cost for each chapter/version and the predicted incremental move) and A31 (the three metric lines on a calendar-weeks axis), staging only. Built as U217 behind `RELEASES.stateFlipDepth`: StateFlips → Any StateFlip (picker over all 125) and each StateFlip drawer get a trajectory chart with sliders (start score, minutes a day, days a week, price tier) and a cost-and-days readout; Any StateFlip adds each chapter's cost and predicted uplift, the cumulative curve, marginal cost per point by phase and today vs the repetitions proposal; the Cost report's metric lines gain a chapters/weeks view. Live outputs pinned by a snapshot written before the new module existed. Sleep: 42 chapters, 65 days, $13.16 journey, $17.65 per StateFlip, 49% (unchanged); cost per point mood $0.096, habit $0.188, skill $0.365; proposal 79 days vs 65, same cost. Flipped within 8 weeks: 23% at 15 min a day, 7 days a week vs 31% at each person's own pace (the existing line). EUGENE-CONTEXT A3, A52, A31 → on staging. | U217 |
| J305 | 2026-12-05 | Code | Product owner: finish A37, the admin version of the business owner's "AKP Graph Explorer" (his prototype: filters, stats, AKP Version History, AKP Health Monitor). Built U218, staging only (`RELEASES.akpExplorer`): new page Admin → AI brain → **AKP Explorer** (`/admin/akp-explorer`), tabs Graph explorer / Health monitor / Version history. Graph: filters for media (script, voice, music, image, video, identity, analysis, no media), universal layer, function, source (his sheets 1,589 vs drafted 2,469), StateFlips served (bands) and connection type, with counts per choice; tiles: AKPs in the graph 4,058 (3,938 links), cross-modality links 116, underused 1,763 (media AKPs serving ≤ 1 StateFlip, in no chapter), saved snapshots; the shared AkpGraph (drag-to-link with undo, edit drawer, pan fix kept) draws up to 60 connected AKPs, colour = media, shape = layer, with a minimap; phone = list with the same filters. Health: 8 checks, 2 good / 1 warning / 5 critical: orphans 383, media AKPs in no StateFlip or chapter 1,042 of 1,985 (737 = all of PathAtlas), names over four words 1,022 (prepared naming v2 would fix 2,601, not live), duplicates in a dimension 4 (Brand), no description 0, no evidence or measure 1,779, no source 0, reviewed 0 of 4,024 (34 superseded); Foundation 1,000 by function × layer, every function ≥ 20, 0 reviewed. History: 1,046 + 2,060 + 737 + 215 = 4,058 with dates, admin edits by day, naming v2 marked prepared · not live; diff 28 Nov 3,106 → 4,058 by function and layer; per-AKP first id → universal id → v2 id/name. Existing /admin/akps graph unchanged (two optional props on AkpGraph default off). A37 → draft on staging. Production on request. |
| J309 | 2026-12-08 | Saved chat | Business owner's 7 Dec chat (roadmap with time estimates, backend ~200 h, version-update model, app simplicity "too complicated", proactive chat, Wrapped story) saved as docs/briefs/2026-12-07-roadmap-app-simplicity.md; A91–A95. "Keep dulu": not started. Also answered v6/v7 vs production (J308 window). |
| J310 | 2026-12-08 | Saved chat | Business owner's 7 Dec 21.31–22.26 chat saved (version model wired to metric targets; v7 feels like admin; swipe cards with the lead's Figma patterns; proactive chat is backend; agreed 6-task weekly scope 26 h). A96–A97. Summarised understanding to the product owner. |
| J311 | 2026-12-08 | Code | Product owner: update the UI to what the business owner wants (v7 “very overwhelming on copy side”, “too complicated”, “feels like admin”; Spotify Wrapped story cards) and play with the card concept; wire every feature to metric targets. Built design v8 on staging (U222): the “Your journey” story, the For you swipe deck, simpler Plan and Data sources, and Admin → v8 before / after with feature → assumed uplift → MVP metric. Interpretation: the uplifts are assumptions in percentage points; check-in rate is read against “Back after a week” and share rate has no target yet (shown as a proposal). Deferred: the lead’s Figma design patterns for the swipe cards (remind the product owner). | U222 |
| J312 | 2026-12-08 | Code | Product owner, as the business owner asked ("stress test it a bit with red team"): roast AKP 2.1 with a red team and fix it into AKP 3.0, final; show only 3.0. Red team (14 findings) → AKP 3.0 view layer and page on staging; old proposals hidden behind `akp3`. Open for the business owner: AKP-1 (Marketing own function? default kept inside Brand), AKP-2 (Dimension level kept), who reviews the 1,549 core and the citation bar, whether Business AKPs are wanted before a feature reads them. Production unchanged until asked. U223. |
| J313 | 2026-12-08 | Code + review | Product owner, as head of design: admin pages too text-heavy ("reading so much data, hard to understand", "text too close together"); simplify with no detail removed, start with API Hub, Dictionary, Personas, then roast. Built the reading primitives and applied them to the three pages (U224); every old field checked reachable by test; roast with 19 issues (10 fixed, the rest next) and the next eight pages ordered by words on the page (AKPs 3,726 first) in `docs/research/admin-reading-roast.md`. | Done (U224) |
| J314 | 2026-12-08 | Code | Product owner: the API Hub is still too text-heavy ("no breathing room for content; it must be simplified; colour, typography and size have to do the work; hide data in drawers or pop-ups"); be radical as head of design, the first screen should read in 5 seconds. Rebuilt as API Hub v5 (U225): title + one line, seven task tiles, "Who uses what" and the tournament as compact cards, everything else in one drawer or the "i" pop-over; nothing removed (tested). Words above the fold: 402px 160 → 58, 1280px 189 → 76. | Done (U225) |
| J315 | 2026-12-08 | Code | Product owner: add an AI brain "Dashboard", first in the group, staging-only flag, the overview of everything, led by "How ready is the Aurelia AI brain for the real market?" as a maintainable model he will ask us to update whenever the AI changes. Done in U226: real-market readiness 4 / 100, design maturity 49 / 100, stage Prototype; top blockers: 100-person sleep pilot (+26), backend MVP (+12), safety floor (+12), suppliers connected (+12), core AKP review (+6). Verified at 402 and 1280 px, light and dark. Open: none new. |
| J316 | 2026-12-08 | Code | Product owner on API Hub v5: "Now it feels too simple. Take the middle ground. Adding text is OK. The problem is the boxes are too big, especially on web." Done as U227 (API Hub v6): compact tiles with what each task does, the default with its price per chapter and status counts; an "All suppliers" table grouped by task whose rows open the supplier drawer; the matrix and tournament cards with a sentence and key values. Screenshots `apihub3-*` (402/1280, light/dark). Tiles at 1280 ~241 × 166 (slightly above the 120–140 asked, because of the two-line default with price; see the report). → U227 |
| J317 | 2026-12-08 | Code + review | Product owner, as head of design: the v8 "For you" section "is still far from the reference I gave, not similar at all, and very ugly"; match the Wrapped reference (collectible flip cards, stacked deck, grain gradients, huge type, Tap to flip / Swipe right, Next ↓, Share this story) with Aurelia branding, then roast against the references and iterate. Built U228; three roast rounds (weight not rendering, power 100, truncation, empty card behind) fixed; seven gaps remain (condensed face, softer bands, card notch, stack depth, no music, back density, rank is order) in `docs/research/v8-wrapped-roast.md`. Production unchanged. | Done (U228) |
| J318 | 2026-12-09 | Code + review | Product owner, as head of design: "the cards are OK now, but they replicate Spotify too much. Use a somewhat different style that fits Aurelia's own theme." Keep the interaction model (story cards, big numbers, collectible flip cards, swipe/tap, share); define an "Aurelia story" style (gold/espresso, dawn-to-dusk gradients, light leak, constellation motif, gold hairline, foil ribbon with the mark and phase colour, Mulish weight contrast) and apply it to the card, the deck, the six story cards and the controls; remove anything that reads as Spotify; roast before/after, iterate at least twice. Built U229; two rounds (round 1: tiled motif too regular, rose sky muddy, score and share both amber, "Chapter 4" and "25 → 32" wrapping, stack invisible; round 2: fixed, cover photos warmed). Style note and findings in `docs/research/v8-wrapped-roast.md`. Production unchanged. | Done (U229) |
| J319 | 2026-12-09 | Code | Product owner: "the stacking of the For you cards is barely visible"; make the deck clearly read as a stack of 3-4 collectible cards as in the reference, in the Aurelia style (2-3 real cards behind, offset, tilted, scaled, dimmer, ribbons visible, shadow between layers, next card animates forward, reduced motion respected, fits at 402px). Done in U230 (staging only, v8): up to three real cards behind the top one, 13px down-right per depth, 3-4deg tilts, 0.96/0.92/0.88, dimmer, layered shadows; next card moves forward on swipe; reduced motion static. Verified at 402x874 with screenshots (front, mid-swipe, flipped, advancing). No open item. |
| J320 | 2026-12-09 | Code + review | Product owner, as head of design: (6) "the font is too small in the admin, and the typography still looks very bad": fix the admin type system first (choose Source Sans 3 or Mulish; body 16/1.6, secondary 14, nothing under 13 except small caps, H1 32/40, H2 22–24, H3 18, tabular numbers, 400/500/600, AA in both themes; fix text-11/12 on touched pages and the header, sidebar, drawers, chips); (4) API Hub "make it 4 per row", no truncation, drawers and rows aligned with a leading icon; (5) "the Dictionary is also not clear enough": cards, chips with icons, sticky search, grouping, drawer with meaning, example, where used and related, drop key facts, follow AKP 3.0 words; (3) "add AKP readiness to the dashboard" without double counting; (2) make the real-readiness number unmistakable with a line and an "i" breakdown. Decided: keep Source Sans 3 (density, tabular figures, small-size legibility). Built U231; AKP readiness shares the Knowledge base score (real 13, design 65), overall unchanged (4 / 49). Production unchanged. | Done (U231) |
| J321 | 2026-12-09 | Code + proposal | Product owner asked, as head of product, for a roadmap proposal for Aurelia to show the business owner: where we are (real 4 / design 49), phases 0–3 with goal, deliverables per lane, team, duration range, exit criteria tied to the funnel targets and readiness, gates; marketing per phase (positioning, ICP and v5 personas, channels, pricing, hypotheses, CAC/activation/D7/D30/NPS); a swimlane timeline with worst-case branches at each gate; risks, decisions, next two weeks. New admin page /admin/roadmap (AI brain, second after Dashboard), staging only (`RELEASES.roadmap`), plus `docs/research/aurelia-roadmap-proposal.md`. Phases: Foundation 8–12 wk, closed pilot 8–12 wk (20–50 then 60–100), soft launch 12–20 wk, scale 26–52 wk; gates at wk 8–12, 16–24, 28–44, 54+. Seven decisions D1–D7 for the business owner (D2 start backend now, D3 freeze simulation, D4 two engineers). | Done (U232) |
| J322 | 2026-12-09 | Code | Product owner: redefine AKP readiness as readiness for the backend team to consume the AKP knowledge base; remove human validation, expert review and evidence level from the score, blockers and levers (the business owner will not do reviews); score on backend-consumable criteria from the real AKP 3.0 data with engineering levers; move review and evidence into a collapsed "Validation checklist" that does not count; add a "What AKP covers" block; update brainReadiness, history and tests; Dashboard v3. Built U233: AKP readiness 84 (ten checks; JSON contract 0, chapter data 51, orphans 91, the rest 100); overall real 4 → 14, design 49. Note: the Knowledge base real side now measures backend consumability, not real-world validation. Production unchanged. | Done (U233) |
| J323 | 2026-12-09 | Code + proposal | Product owner: the roadmap is "kurang oke"; make it more mature and detailed, mobile-friendly, with view modes, thinking as head of product. Done as U234: Roadmap v2 at /admin/roadmap (staging, RELEASES.roadmap): six views behind a sticky, horizontally scrolling switcher remembered in ?view= (Timeline, Phases, Marketing, Risks and branches, Milestones, Metrics). Timeline = desktop Gantt with the critical path outlined and arrowed, a vertical timeline below lg (phases stacked, gates as markers, branches as indented forks). Added budget ranges and hiring by role and week per phase, gate KPIs with the branch-below line, what we will not do, RACI-lite per workstream, 20 dependencies and the critical path, a go-to-market plan per phase (positioning, channel plan with budgets, pricing experiments, content themes, launch moments, partnerships, brand/PR), a worst-case decision tree (trigger, early warning, contingency, time and cost impact, owner role, next fork), a month-by-month table with blocked-by, and targets per phase. Says the Backend API Plan v2 PDF has not been read. Tables stack as cards on a phone; nothing under 13px; no page overflow at 402 (measured). Version chip v2. |
| J324 | 2026-12-09 | Code | Product owner: tighten admin spacing everywhere, make the Dashboard dense, split readiness into model thinking readiness and production readiness, flatten the admin menu to two levels. Done as U235: thinking 65, production 2, no shared parts; menu groups Overview, Knowledge, Wellness model, People and market, Integrations, Reports, Research, the four operations groups. | U235 |
| J325 | 2026-12-09 | Docs | Product owner: a complete, detailed handoff another AI can read cold and continue from. Done as U236: `docs/HANDOFF-AI-2026-12-09.md` (orientation, branches and deploy check, standing rules, workflow, RELEASES flags, design versions v1–v8 and the production mapping, the admin today, consumer v8, the A-row ledger, open work including the three paused local WIP branches, traps, verification, file paths); HANDOFF §4 rewritten current through U235; AI-KNOWLEDGE current. No app code changed. | U236 |
| J326 | 2026-12-09 | Code | Product owner: hide the v8 before / after page from the admin menu, and a new admin page "Feature review": an iterative, simulated research review of the consumer app's features with persona set v5 and all our models (behind the scenes process, feature × persona heatmap, features needed and why, improve / build / remove). Done as U237 (staging only, `RELEASES.featureReview`); top needs: safety screen and crisis route, accounts that keep history, a real first chapter with an honest wait, onboarding in three questions. | U237 |
| J327 | 2026-12-09 | Code | Product owner: a new admin page "Wellness simulator" (Wellness model group, staging-only flag): if a user with these criteria comes, what do they get from Aurelia: StateFlips and why, AKPs (AKP 3.0, core first, safety exclusions), chapter plan, journey with a v8 phone preview, simulated outcome range, safety and escalation. Deterministic, pure tested module, 402px friendly. | Done: U238. |
| J328 | 2026-12-09 | Code | Product owner: a third Dashboard number, "Simulation quality", scored from how satisfied the simulated persona agents are with Aurelia, with an "i" breakdown, no double counting, in the readiness history; and on AKP 3.0 a clear "What is better than before" comparing 2.1 with 3.0 like for like that answers the business owner's earlier concerns and says what is still open. Done as U239 (staging only): simulation quality 66 (deterministic scorer, no satisfaction signal existed), AKP comparison with the backend score 84 and eight concerns. | U239 |
| J329 | 2026-12-09 | Code | Product owner approved three AKP improvements: a JSON export contract for AKP 3.0 (schema, deterministic export, test, contract flags, download links on AKP 3.0 and the Dashboard); map the 383 orphans by meaning or retire them; match persona clusters to StateFlips by meaning in the simulation quality scorer; then recompute readiness. Done as U240 (staging only): AKP backend readiness 84 → 95, model thinking 65 → 67, production 2, simulation quality 66 (unchanged: only 31 agents gained a meaning match); 119 orphans mapped, 264 retired. | U240 |
| J330 | 2026-12-09 | Code | Test fix: `src/designsystem/catalogue.test.ts` failed on `web_app` because `wellness/CollectibleCardV8.tsx` (added U228, restyled U229) had no entry in `CATALOGUE`, while its siblings JourneyStoryV8, JourneyV8 and RecommendDeckV8 did. Done as U241 (staging only, no behaviour change): one catalogue entry added. See U241. |
| J331 | 2026-12-09 | Code | AKP 3.0 page redesigned visually (product owner: boring, rigid, no colour, text-heavy). Hero with four headline figures, colour and icon system, donut/stacked bars, before/after cards, concern status cards, severity list, coloured tree; detail in a drawer. Staging only. → U242. |
| J332 | 2026-12-09 | Code | Business owner request A94 (product owner asked, mobile included): a mock proactive chat. When the chat opens Aurelia speaks first from the connected Data sources (example readings), says what it means, recommends 2–3 sessions from the sleep StateFlip's AKPs, with quick replies; states no sources / one / several / dismissed; behind `RELEASES.proactiveChat`, design v8+. Endpoint note in API contract v2 Apps. Done as U243, staging only. → U243. |
| J333 | 2026-12-09 | Code | Business owner request A93 (product owner asked, mobile included): the v7/v8 app copy is overwhelming and "too complicated"; reach Apple / Insight Timer / ChatGPT Health simplicity in UI and copy size. Built as design v9 = v8 + simplicity, staging only (`RELEASES.uiV9`): onboarding in three questions, no coins, one Progress view, fewer share buttons, about two thirds fewer words on the main screens (678 → 224 at 402px), before/after at Admin → v9 before / after, copy log in `docs/research/v9-simplicity.md`. Done as U244. → U244. |
| J334 | 2026-12-09 | Code | Product owner (mobile included): (1) bug in every version, the Daily check-in popped up right after sign-in; now it waits for the first chat message of the day and opens once a day; (2) v9 Create gets v8's Recent and community shelf back, exactly as v8; (3) v9 Progress gains analytics in the spirit of the business owner's reference (A72): headline, weekly pill, state shifts with bars, a chart with past, forecast and likely range, What helped linking the session and techniques; read from the AI brain's model, example labelled. Done as U245. → U245. |
| J283 | 2026-12-04 | Audit + code | Product owner: "check every menu again, in case there is something we put there that has no meaning or that actually confuses" (after the API Hub "In use" fix). Audited every admin page, header chips, Help and version tags at 1280px and 402px: 31 issues, 22 fixed (U204), 9 left: 4 decisions in O57. Report: `docs/research/admin-audit-2026-12-04.md`. | U204 |
| J289 | 2026-12-04 | Code | Product owner: build persona v5 from the business owner's Audience CNN (clusters → personas, allocation by his weights, onboarding round trip, states, identity, StateFlips, buyer side, provenance), v4 kept, a v4 ↔ v5 switch with a like-for-like "What changed". Assumed clusters sit above and people are made from them (AUD-1 still open). Done as U206, staging only; committed locally, not pushed (Vercel deploy limit). | [U206](UPDATE-LOG.md) |
| J269 | 2026-12-04 | Code | Product owner: build the API Hub (A48) from the business owner's prototype and add the AI-model tournament framework (A47) to it, since the product owner asked what it is. Done as U196, /admin/api-hub, staging only. | [U196](UPDATE-LOG.md) |
| J270 | 2026-12-04 | Code | Product owner: "we built the buyer agent before; with the data variables we have now it should get better. Iterate on it again, and there must be versioning." Built Buyer agent v2 beside v1 (kept intact, switch on the page): cluster × persona buyers on Audience CNN, the 125 StateFlips model, chapter time, Buyer StateFlip states, competitor anchors, v4 personas and identity. Simulated result: 30% buy (v1 test 9: 25% would pay), best tested price $70/yr (v1: $10/month only), B2B2C partner best offer by margin × likelihood, Lifestyle top segment, top objection "not in my language". | [U197](UPDATE-LOG.md) |
| J259 | 2026-12-04 | Code | Product owner confused by the business owner's vocabulary: build one visual admin page. Done as U191, /admin/big-picture, staging only (`RELEASES.bigPicture`); production waits for a request. |
| J245 | 2026-12-04 | Ops + check | Re-check before the AKP approval (old 3,106 AKPs identical to production: 0 missing, 0 changed; proposal 1.0 intact; 2.0 BEFORE = 1.0 AFTER, tree as liked, approval block) and push AKP work to production on request; web_prod fast-forwarded (UI behind staging flags stays off) | — |
| J244 | 2026-12-04 | Code | Product owner: proposal 2.0's BEFORE must equal 1.0's AFTER (bug); business owner: "Business is business. Inside its.. b2c..b2b etc" and "I like this structure" (2.0 tree canonical); AKP data to production, UI stays staging; final AKP approval audit; chapter repetitions research deferred to next | U184 |
| J243 | 2026-12-03 | Code | Business owner: chapter model with time (minutes, listens, days per StateFlip) and the Coach Planner in the app (3 StateFlips in parallel, dynamic game plans from predictions vs check-ins); built as U182, design v7 staging only | U182 |
| J242 | 2026-12-03 | Code | Product owner asked to update the AKPs per the business owner: import PathAtlas (Path steps 4–10), import the Brand & Marketing workbook, Brand media pipeline for marketing, knowledge tree on /admin/akps; staging only | U183 |
| J240 | 2026-12-03 | Code | Product owner asked to implement the universal AKP naming (proposal 2.0, approved in principle by the business owner) on staging and push it to production; the rest stays on staging | U181 |
| J238 | 2026-12-03 | Code | Product owner asked for "proposal 2.0": the previous version (1.0) against today's update, from the business owner's newest AKP feedback (universal naming, knowledge tree, Brand media for marketing, before/after rule); staging only | U179 |
| J236 | 2026-12-02 | Ops | Push to production on request: web_prod fast-forwarded, carrying U177 (simpler AKP proposal page) | — |
| J235 | 2026-12-02 | Code | Make the AKP proposal page much simpler: Before → After at a glance for the business owner; staging only | U177 |
| J234 | 2026-12-02 | Ops + code | Put the AKP proposal page on production on request; web_prod fast-forwarded | U176 |
| J233 | 2026-12-02 | Ops + code | Put landing v4 on production on request; web_prod fast-forwarded (carries U173–U175; /admin/akp-proposal and /admin/chapters stay off there) | U175 |
| J232 | 2026-12-02 | Code + proposal | Business owner: simplify the year-old AKP system from an AI-engineering view (universal structure, fewer dimensions, 16 steps → 8, 4 functions + Analysis). Product owner: proposal page first, existing system unchanged | U174 |
| J231 | 2026-12-02 | Code | Landing v4 at /landing4: v1 (the business owner's favourite) + a strong Aurelia brand + Justine's real photo supplied by the product owner; staging only | U173 |
| J230 | 2026-12-01 | Ops | Push to production on request: web_prod fast-forwarded, carrying U172 (17 meditation photos, guide stand-ins, Apply contrast) | — |
| J229 | 2026-12-01 | Code | Place 17 new high-quality meditation-led photos (35 more Higgsfield credits) on /landing1–3, each page its own set, guide slots filled with labelled stand-ins | U172 |
| J228 | 2026-12-01 | Ops | Push to production on request ("naikan ke prod klo sudah"): web_prod fast-forwarded to the U171 logs commit, carrying U169 (Recreate above the tab bar, challenges hidden), U170 (Chapters, still flagged off on production) and U171 (landing photos) | — |
| J227 | 2026-12-01 | Code | Use a 20-image Higgsfield quota (from the product owner) to make the retreat landings /landing1–3 feel alive and premium without AI slop; Justine stays a placeholder. | U171 |
| J226 | 2026-12-01 | Code | Implement the chapter system the business owner wants (one unit for progress, learning, cost and habit; layers script → voice → music → image → video; Coach Planner game plan), with strong visuals in the admin | U170 |
| J225 | 2026-12-01 | Code | Fix the Regenerate (Recreate) button hidden behind the tab bar on session details (mobile, v5); remove the Challenge section from the MVP | U169 |
| J224 | 2026-12-01 | Ops + code | Put the retreat landing wireframes on production; the business owner's bug (Regenerate button hidden behind the tab bar on session details, v5 mobile) and request (remove Monthly Challenge from the MVP); should the AKP count grow | U168 |
| J223 | 2026-12-01 | Code | As head of design, brand and product: three low-fidelity landing pages for the business owner's free 8-week digital retreat (Justine, founding cohort of 30), each with its own scroll effects, compared via a Wireframe v1/v2/v3 bar | U167 |
| J222 | 2026-12-01 | Code + release | Business owner's desktop feedback (three screenshots): Explore widths, play glyph centring, chat chips alignment; fix staging and production | U166 |
| J221 | 2026-11-29 | Code + drafts | Business owner chat (23.04–23.39) saved as A60–A62: WhatsApp replies drafted (summary and takeaway, how we see the system vs. other AI projects and Insight Timer, AKP explained, workbook effects); uplift per chapter with its AKPs built | U165 |
| J220 | 2026-11-29 | Code | Buyer report UX: list of tests, drawer with summary, building blocks and changes; are AKPs already used in research, cost and StateFlips (yes); what the business owner said about personas | U164 |
| J219 | 2026-11-29 | Ops | Push to production: web_prod fast-forwarded to e7b916d (U155–U163) | — |
| J218 | 2026-11-29 | Received | Business owner: look at all key operations per 1,000 (CPM-style); what does "1000s" mean. Saved as A59 | — |
| J217 | 2026-11-29 | Code | A dictionary page before Overview with icons; what is the business owner's goal, still confused by his chats | U163 |
| J216 | 2026-11-28 | Code | As heads of design, product, wellness, engineering, UX and copy: "report" wording everywhere is wrong; re-read every business-owner ask; ensure the Monday list is complete and AI brain and reports work in harmony; content too heavy for the business owner (icons, diagrams); Back office groups as rail menus | U160–U162 |
| J215 | 2026-11-28 | Code | Where can I access the AKPs? | U159 |
| J214 | 2026-11-28 | Docs | Cross-check every conversation for anything missed; where AKPs will have impact; HANDOFF must always be done and never fall behind | — |
| J213 | 2026-11-28 | Code | Sidebar structure still chaotic: too many menus under Operations; fix it | U158 |
| J212 | 2026-11-28 | Code | Icons in the sidebar; AI brain descriptions must be very clear; status against the business owner's asks | U157 |
| J211 | 2026-11-28 | Code | Sidebar parents and children look alike, AI brain duplicated; text unreadable (dark mode); "report" wording on pages that are not reports | U155 |
| J210 | 2026-11-28 | Code | Yes: rename Healing Map / How Aurelia heals, and update production | U154 |
| J209 | 2026-11-28 | Code | Make sure the UX is clear: recheck as head of product and design | U152, U153 |
| J208 | 2026-11-28 | Code | Business owner away: give the AKP file, iterate and roast again, more AKPs, buyer report again; check cost after the wellness condition; AKP export; make every report readable (purpose, sources, conclusion) | U150, U151 |
| J207 | 2026-11-28 | Code | After that, evaluate again against the business owner's needs; AKPs easy to understand and modifiable, with an interactive graph map | U149 |
| J206 | 2026-11-27 | Code | Point C, AKP list and graph visualisation, clear data sources on every report, B1–B8, push to prod; review every business-owner ask for what else to do, then close the gaps | U145–U148 |
| J205 | 2026-11-27 | Code | Push to production; are the old menus and reports still there; what else AKPs affect; the detailed remaining tasks; admin design phase 2 dropped | U144 |
| J204 | 2026-11-27 | Code | As head of design: the sidebar is messy, tidy it so it is easy to understand | U143 |
| J203 | 2026-11-27 | Code | Point B, then a head-of-design check of every menu with Summary / Detail tabs so users are not confused | U141, U142 |
| J202 | 2026-11-27 | Code | Point A: key terms, the sleep StateFlip, how it is calculated, cohort graph over time; then B and an admin workflow/UI/UX evaluation | U140 |
| J201 | 2026-11-27 | Received | Business owner's last messages (Figma versions, extract its code; parked) and the UI/UX Product AKPs workbook. Saved | — |
| J200 | 2026-11-27 | Received | Business owner: product AKPs sheet, 4-function persona mindspace; product owner committed 1k AKPs + 5 items by Monday. Saved | — |
| J199 | 2026-11-27 | Received | Business owner: AI brain prototype with 5 functions (Wellness, Brand, Product, Business, Analysis), move into our admin; predefined AKP values first. Figma parked. Saved | — |
| J198 | 2026-11-27 | Analysis | Re-read every brief and file and checked the system against them: gap check with closeness per pillar, 9 missed asks (now A31–A39), top gaps and backlog B10–B14 | — |
| J197 | 2026-11-27 | Discussion | Product owner's 5-point summary cross-checked against A22–A30; backlog B1–B9 added to the plan brief | — |
| J196 | 2026-11-27 | Received | Business owner: marketing AKPs sheet (ReadMe tab) to understand AKPs better; saved, file export requested | — |
| J195 | 2026-11-27 | Discussion | Last part of the 26 Nov chat (cascading logic tab, 125 states, purpose: sessions and chapters on real humans); summary of what the business owner wants and a 5-step plan | — |
| J194 | 2026-11-27 | Received | Business owner chat: the Objective Learning structure (universal needs, StateFlips, goal vs strategy AKPs), BAR / ELEMENTS operating model, Notion backend LLM overview. Saved; more coming | — |
| J193 | 2026-11-27 | Received | Business owner chat: personas into Wellness Identity dimensions, five worlds deepened from Deeksha pillars; three workbooks saved. More coming | — |
| J192 | 2026-11-27 | Received | Business owner chat: cohort graph per chapter to the sleep StateFlip, how chance it works is calculated, AKPs and tournaments, AKP master sheet. Saved; more coming | — |
| J191 | 2026-11-27 | Code | Wiki and admin font hard to read and tiring; use a more comfortable font | U139 |
| J190 | 2026-11-26 | Code | Add a current-condition variable to personas (mental health now and what else is needed, as head of design and wellness expert), for the next buyer iteration and for cost | U138 |
| J189 | 2026-11-26 | Code | Head-of-design note: numbers fall between buyer runs with no reason given; every change must carry its reasoning. Also confirmed the Cost report is independent of buyers and personas | U137 |
| J188 | 2026-11-26 | Code | Use $3.12; keep every business-owner ask and file so nothing is lost; say briefly what the AI brain update changes and what can be promised | U136 |
| J187 | 2026-11-26 | Discussion | Owner's AI brain (Product, Wellness, Business): 5 dimensions bad-to-good cost first, therapeutic funnel, feature ranking to MVP targets; AI retreat is an event, so app cost vs retreat cost clarified; DOJO workbook saved in docs/briefs | — |
| J186 | 2026-11-25 | Code | Report metrics menu: results and quality table, improving or not, every number traceable to a formula | U135 |
| J185 | 2026-11-25 | Code | User persona v4: more people, mental-state scenarios, wellness condition, age, as real as possible | U134 |
| J184 | 2026-11-25 | Code | B2B2C needs visuals: a diagram of the idea so nothing is missed | U133 |
| J335 | 2026-12-09 | Code | Product owner: extend the Wellness simulator with the media and the sound script a simulated person would get (media mix per chapter, timestamped draft script personalised by the criteria and safety flags, lane timeline, reference sound where the repo has audio, copy and .txt export). Done as U246 (staging, admin). |
| J336 | 2026-12-09 | Code | Product owner: show before/after screenshots in the "What changes in Version N" dialog so switching versions is not confusing (swipeable, lazy, 402px-safe with a sticky footer, accessible; v8 and v9 filled). Done as U247 (staging). |
| J337 | 2026-12-09 | Code + research | Product owner: as head of product and research, an internal analysis of our data plus competitors, and what's next: features with detailed specs and script ideas generated from the AI brain. Done as U248 (staging): `docs/research/whats-next-2026-12.md` and Admin → Overview → What's next (`RELEASES.whatsNext`). |
| J338 | 2026-12-09 | Code + research | Product owner: every feature must add value; when it meets its goal we iterate again; make the feature improvement report clear; do we have metric goals, and if not create them. Answer: yes, but in four places (funnel, roadmap, AI brain, prose). Done as U249 (staging): one canonical model `src/admin/data/productGoals.ts` (North Star: weekly better-feeling listeners per 1,000 sign-ups, target 90; 19 goals in six groups with targets per phase, guardrails, owner roles, sources), old sources read from it (tested), a value loop on every What's next feature, Admin → Overview → Product goals, a Feature improvement report on What's next and a Goals strip on the Dashboard (`RELEASES.productGoals`). Report `docs/research/product-metric-goals.md`. A20 partial, A55 done as a process rule, A96 partial. |
| J339 | 2026-12-10 | Code | Product owner (explicit mobile change, v9 only): v8 → v9 dialog with each screen's changes beside its screenshot; "Your shifts" redesigned; the line chart replaced by one block per chapter with a detail on tap. Done as U250 (staging): per-preview `changes` and a side-by-side slide for v9 only (grouped list dropped, intro and sticky footer kept); shifts as a 2-column grid of ring tiles; a chapter block chart (done solid, now ringed, forecast hatched to the goal line) whose blocks open a portalled bottom sheet at 402 and a popover at 1280 (score and change, check-in, session and AKPs, minutes, forecast range and what to do), data from `progressV9.ts` `chapterDetails`, tested. v1–v8 unchanged. |
| J340 | 2026-12-10 | Code + research | Business owner's asks A51, A1, A5 and A59, finished from the paused WIP branch p1-predict (rebuilt on current code rather than cherry-picked: its base was 73 commits old). Done as U251 (staging, `RELEASES.brainPredict`): Admin → Overview → Predictions, after Product goals. Product, Wellness and Business core metrics forecast over the four roadmap phases as ranges with drivers and the chance of each target (targets read from `productGoals.ts` only); every What's next and feature-review feature ranked against the targets with chances from the persona agents and a pick-features selector; the per-1,000 lens (cost, StateFlips won and value per 1,000 sessions, per 1,000 won StateFlips and per 1,000 sign-ups; our model and the plan $4.98 → $0.58) on the page and as a strip on the Dashboard. Headline: average chance per target 13% → 25%; output per dollar ×10.5 from stage 1 to 3. Report `docs/research/predictions-per-1000.md`. Local branch p1-predict deleted after the push. |
| J341 | 2026-12-10 | Code | Business owner ask A76 (relayed by the product owner): apply chapter repetition mechanics from fitness, martial arts and sport to the chapter model, the dose of practice for an effect. Done as U252 (staging, `RELEASES.chapterRepetition`): a pure tested model `src/admin/data/chapterRepetition.ts` (dose in minutes and reps, practice days a week, progressive overload, spaced revisits at 1/3/7/14/30 days with gaps that never shrink, a deload after 6 build chapters, belts learn → practise → automate with time in grade, minimum effective dose, plateau detection, streak tolerance without reset), compared like for like with the linear chapter time model on the same scheduler: sleep at 15 min × 6 days 71 days vs 75, chance 56% vs 54%; Admin → Chapters → Repetition (practices × chapters heatmap, stage ladder, training calendar, sliders, comparison table, goals, mechanics with research / assumption labels); repeat markers in the Wellness simulator's chapter plan; the Coach Planner's `PlanView.repetition` forecast and a line in the admin game plan simulator; `CHAPTER_REPETITION_GOAL` (StateFlip reached, D30) in productGoals.ts; research doc renamed to `docs/research/chapter-repetition-model.md` and rewritten; EUGENE-CONTEXT A76 and OPEN-QUESTIONS CH-2 updated. Not the live plan until asked. |
| J342 | 2026-12-10 | Code | Business owner asks A32 (AI speed and quality appendix, 30–60 s at streaming-level quality, O25) and A50 (champions, the prototype's "127 champions, 94% effectiveness"). Done as U253 (staging, `RELEASES.aiSpeedQuality`, `RELEASES.champions`). A32: Admin → Integrations → AI speed and quality, model `src/admin/data/aiSpeedQuality.ts` (pipeline brief → script → voice / music / image → mix → deliver, critical path with parallel steps, P50 and P95, first audio streamed, fallback share, cost per session from the API Hub); recommended Fast config P50 23.0 s, P95 33.7 s, first audio 3.7 s, $0.21 a session; Balanced 33.0 / 50.5 s, $0.41; Premium without cache 57.0 / 86.1 s, 43% would take the fallback, $1.37. Quality bars (−16 LUFS ±1, ≤ −2 dBTP, 48 kHz master, AAC 256 kbps), voice rubric, QA checklist, fallback; research `docs/research/ai-speed-quality.md` (vendor claims cited, the rest assumptions). A50: `src/admin/data/champions.ts`, the AKP tournament per StateFlip × slot (evidence-weighted simulated uplift, 400 seeded simulated sessions): 500 champions (125 StateFlips × 4 slots), 445 distinct AKPs, 206 contested, average effectiveness 57% (beats its closest challenger), 42% against the whole field, 294 uncontested; shown on Admin → AI brain → Champions, as badges with a why-it-won drawer in the Wellness simulator (AKPs, chapter plan, media), and as a Dashboard tile. Goals: `AI_SPEED_QUALITY_GOAL` (first-session completion, cost per StateFlip) and `CHAMPIONS_GOAL` (feels better, simulation quality) in productGoals.ts. EUGENE-CONTEXT A32 and A50 updated. |
| J343 | 2026-12-10 | Code | Product owner: Feature review v2 for the consumer app, with statistical impact, a PDF export and mockup plans. Done as U254 (staging). Top by mean uplift (simulated): real first chapter +2.3 pts activation, onboarding +2.1, reminder +2.1 on back after a week (5.8% → 8.1%), Plus offer +1.7, player resume +1.7, check-in +1.6, safety +1.6; all effects very small; back after a week stays short of 15% even with its four features. PDF in `docs/reports/2026-12-10-feature-review.pdf`. |
| J344 | 2026-12-10 | Code | Product owner (the business owner's A35 / O32): add Aurelia Pro, corporate wellness, to the Roadmap as a planned track in every view, researched, with B2B goals and an HR dashboard mock plan. Done as U255 (staging). Pro per phase: design partners (1–3, free) → free 8-week pilots (30–150 seats) → paid pilots ($5k–15k) and annual contracts ($2–4 per eligible employee a month or $6–10 per activated seat) → 10–30 contracts and platforms. Gates: partners ready, employees use it (activation 30%, monthly active seats 20%), employers pay (pilot to paid 50%, renewal intent 70%), Pro pays for itself (renewal 70% actual). Open: the business owner's decision to pursue Pro and his pricing view (A35 partial). |
| J345 | 2026-12-10 | Code | Product owner: an export of the Roadmap so it can be handed to the business owner. Done as U256 (staging, `RELEASES.roadmap`), copying the Feature review's approach. An Export PDF button on /admin/roadmap opens /admin/roadmap/print, an A4 report with no admin chrome that calls `window.print()`: cover, executive summary (where we are today, the four phases at a glance, the critical path), the timeline on a landscape page (Gantt with the Aurelia Pro lane, gates and worst-case branches), two pages per phase (goal, deliverables by workstream, team, budget, hiring, gate, gate KPIs, exit criteria, what we will not do), Aurelia Pro (overview, competitors and one page per phase), marketing per phase and for Pro, risks and branches, milestones, targets, decisions, next two weeks, assumptions and owners. Download CSV on Milestones (month, workstream, item, blocked by, phase) and on Metrics (consumer and Pro targets per phase), Excel-friendly. Static PDF `docs/reports/2026-12-10-roadmap.pdf`, 30 pages, from `scripts/report/roadmap-pdf.mjs`. The page carries no internal ids and no site-lock password. Nothing sent to the business owner yet: the product owner decides. |
| J346 | 2026-12-10 | Report | Product owner: a weekly delivery report PDF for the business owner, in English, on the 7 items promised this week (27h, all Done). Done as U257: `docs/reports/2026-12-10-weekly-delivery.pdf` (11 pages, 3.2 MB) from `scripts/report/build-weekly-delivery.mjs`; cover, one-page summary (AKP readiness 95; thinking 67 / production 2 / simulation quality 66; North Star 35 vs target 90; v9 −36% words; a session in 23–34s at $0.21), one page per item with promised / delivered / staging path / fresh screenshots, bonus delivered with the honest note, and five decisions (funnel targets and the 10 metrics, Aurelia Pro go/no-go and pricing, repetition as the live plan, send the Backend API Plan v2 PDF, backend and pilot start). Figures from `weekly-delivery-data.json`, computed from the data modules by a temporary extractor. 28 screenshots in `docs/reports/weekly-2026-12-10/` (admin 1280, app 402 via the design picker v8/v9). No code change. |
| J347 | 2026-12-10 | Docs + code | Product owner: the business owner may hand this project to another AI; make all memory and context complete, very detailed and current in markdown, and push it. The same day the business owner approved the recommended features. Done as U258: `docs/HANDOFF-AI-2026-12-10.md` (about 100 KB, supersedes the 9 Dec file, which now points to it): orientation (branches, the deploy check, production probably still on `4a26cab`, `web_prod` 125 commits behind), every standing rule with its intent, workflow and traps (parallel worktrees, union-resolving logs, `--maxWorkers=2`, usage limits, throwaway site password, the classifier on `git reset --hard`, the transient git config error, print and PDF traps, Tailwind v4, `vercel.json`, `tsc -b`), the full admin inventory per page (route, flag, purpose, current numbers, data files), design versions v1 to v9 and the production mapping, the RELEASES flags, the key models and values, every report and how to rebuild it, all 99 A-rows, the decisions (approved and pending), prioritised next steps, the three local WIP branches described from their diffs, verification and paths. **Approval recorded:** A99 in EUGENE-CONTEXT (§0, timeline row 63, decision row) and O59 in Open items; status Approved in the data (`LoopStatus` gains `'approved'`, "Approved, next to build", on the seven What's next features; `AppFeature.approved` on the Feature review v2 top seven; tag shown on both pages; tests). HANDOFF §4 rewritten, AI-KNOWLEDGE and CLAUDE.md updated. | U258 |
| J348 | 2026-12-10 | Docs + code | Product owner (standing rule, 2026-12-10): every request or change must have its own `.md` file so other people and agents can read it. Done as U259: `docs/requests/` with a README (convention: one file per request, `J###-<short-slug>.md`, the U### in its header when code changed; fixed template of title, date, requested by, original request, interpretation and assumptions, what was done, files and pages, staging location, goal / baseline / done when, results and numbers, verification, commits, open questions, related research, reports and patches), `INDEX.md` (every request newest first) and 345 request files: J300 to J347 (44 entries, J306 to J308 do not exist) detailed from the journal row, the update-log row, the CHANGE-LOG entry, the research documents and the commits found in git; J001 to J299 as generated stubs from their journal row (and update-log row where linked), marked as backfilled; this request is J348. Names in old rows were replaced by role names. Enforced by `src/guides/records.test.ts` (a file per journal id from J300 on, one file per id, every id in INDEX.md). The rule is in CLAUDE.md (Work journal), AI-KNOWLEDGE (standing rules and logging duties), HANDOFF §2 (rule 15), HANDOFF-AI-2026-12-10 §2 (rule 19) and HANDOFF §4. | U259 |
| J349 | 2026-12-10 | Code | Product owner: build the seven approved features (A99), part 1 of 2: the AI brain / model side as pure, tested modules the v10 UI can import later; no consumer screens; the scores must actually go up when the features ship, and anything that does not reach its bar is reported Not met. Done as U260: chapter plans for stress, anxiety and low mood like the sleep template (plans 1 → 4 of 125; anxiety opens on Physical grounding ritual, “Sensual bliss” marked unfit), brief → StateFlip by meaning with a clarifying question (fallbacks 307 → 0), a safety screen with helpline routes and an AI-labelled contraindication list wired into the simulator and planner, the three-question first chapter with a ready-made fallback per StateFlip on the Fast preset against 40 s, a cited single-item check-in with steering rules, pacing modes and one reminder a day, proactive chat recommending plan chapters with champions, and the monthly recap. `SHIPPED` in `productGoals.ts` drives the models: simulation quality 66 → 74, agents satisfied 41% → 80%, thinking 67 → 69, design maturity 49 → 52, production 2 → 2 (nothing real), North Star 35 → 35 (needs v10 screens), mean chance per core target 13% → 14%. Verdicts: StateFlip for every brief Met; the other six Not met with the reason (their own metrics need screens, a backend or the pilot). Admin: shipped report on Dashboard and What's next, plans on Chapters, safety screen demo in the Wellness simulator. Request file `docs/requests/J349-approved-features-build-part1.md`. | U260 |
| J350 | 2026-12-10 | Code | Product owner: build the seven approved features (A99), part 2 of 2: the consumer screens as design v10 = v9 + approved features, staging only (`RELEASES.uiV10`), mobile included, v1–v9 unchanged, the AI brain lazy. Done as U261: onboarding is the first chapter in three minutes (three questions, crisis → route to care with no session, clarify question, honest wait on the Fast preset's timing, ready-made after 40 s, play); Get help now (`/help-now`) in Me and chat, safety notes on Session details from health notes; a plan in plain words for every brief on Create and chat; the steering 0–10 check-in over your own chapter, filling the daily check-in (once a day kept); pace and one .ics reminder and health notes in Settings; the proactive opener recommends the plan chapter; Progress's story is the monthly recap (five cards, one shareable, Example month until three check-ins); Next for you on Create. Dialog with seven 402px previews, Admin → v10 before / after, `SHIPPED[].ui`. Words (402): Settings 18 → 104, player 8 → 33, chat 93 → 80, Me 23 → 19, others ±. Scores re-run: nothing moves (buyer agents read production v3; North Star 35, quality 74, production 2). Request file `docs/requests/J350-approved-features-v10-screens.md`. | U261 |
| J351 | 2026-12-11 | Code | Product owner (admin, staging): the scores must be computed from v10, the newest design with the approved features; the simulated buyers behind the North Star and the funnel read production v3 (staging v5), so v10 moved nothing. Done as U262: buyer agents and funnel models take a scoring design, v10 the default “current design”, production v5 kept beside it; each v10 screen described from the code with its credit (mock at half weight); every number recomputed on v10: North Star 35 → 61, completion 53.1% → 62.5%, D7 6.5% → 10.4%, D30 2.6% → 4.4%, feels better 54.5% → 58.4%, very disappointed 43.3% → 51.2%, Plus 9.0% → 12.8%, free limit 15.2% → 21.9%, activation unchanged 88.9%, simulation quality 74 → 77, thinking 69 → 70, production stays 2; verdicts unchanged with reasons read on v10; READINESS_HISTORY v7 and an iteration entry. Side by side on the Dashboard, Product goals, Predictions (with a design selector) and the shipped report (v5 → v10). Request file `docs/requests/J351-scores-on-v10.md`. | U262 |
| J352 | 2026-12-11 | Code | Product owner (admin, staging; the business owner wants market validation via AI simulation, A100): add four sections to the Dashboard (/admin/brain-dashboard): simulated market validation, UX readiness, persona satisfaction, feature readiness, each by deterministic simulation from the existing models, design v10 by default with production v5 beside it, an i drawer each, calibration against published benchmarks, an Export PDF. Done as U263: a seeded 37-day journey for the 1,000 agents (20 seeds) → 4 of 6 criteria pass on v10 (pays 13.0% and 2 safety misses fail) and 4 of 6 on v5 (11.6%, 12 misses); calibration factor 0.48, mean absolute error 0.47 pts vs Adjust and RevenueCat medians; UX readiness 81 (worst: the check-in sheet's dialog semantics, focus and radios); persona satisfaction +3 per persona; no feature has a backend or a review. Request file `docs/requests/{J}-dashboard-validation.md`; research `docs/research/simulated-market-validation.md`. |
| J353 | 2026-12-11 | Question | Product owner: Is design v11 planned yet? No. v10 holds the 7 approved features and nothing is planned beyond it. The v11 candidates are: accounts that keep history; a clear Plus offer; player resume; A58 nudges; A45 product-AKP features; A92 version-update model; more StateFlip plans; safety auto-adjust. Proposal: pick v11 by the goals furthest from target, then a What's next v2 for the business owner's approval. Request file `docs/requests/J353-v11-planning.md`. No code changed. | — |
| J354 | 2026-12-11 | Question | Business owner: How to reach simulation quality 100% and readiness 100%, and how the business owner reaches market validation. 100% is neither realistic nor the goal. A healthy simulation quality is 80-85 (77 on v10 today, simulated). Production readiness only rises with a real backend, suppliers, clinical review and users; about 20-30 is enough for validation (2 today). Market validation is defined as: very disappointed >= 40%, D7 >= 15%, feels better >= 60%, pays >= 15%, 0 safety misses. Proposed fastest path: a 6-8 week concierge pilot (pre-made content for one StateFlip, a minimal backend, 30-50 users, 4 weeks, about $15-40k, an estimate). Needed from the business owner: approval, 1 backend developer for about 3 weeks, a content supplier and a clinical reviewer, a recruiting channel, and confirmed targets. This is pending. Request file `docs/requests/J354-validation-path-and-targets.md`. No code changed. | — |
| J355 | 2026-12-11 | Question | Business owner: Clarification: the business owner wants market validation via AI simulation. It can be built honestly as "Simulated market validation" (pre-validation, not market proof). The method: the same criteria as J354, calibration to industry data, day-by-day journeys, sensitivity, and a separate "Real validation: not tested" status. It was later built in J352 / U263 (A100): see [J352](J352-dashboard-validation.md). Request file `docs/requests/J355-simulated-validation-clarified.md`. No code changed. | — |
| J356 | 2026-12-11 | Question | Product owner: Did we handle a landing page? Yes. The retreat landings: /landing1-3 (J223 / U167), on production at J224 / U168; real Higgsfield images (J227, J229); landing v4 at /landing4 with the Aurelia brand and the guide (J231 / U173), on production at J233. Still open: A34 Digital Retreats in the wiki. Request file `docs/requests/J356-landing-page-status.md`. No code changed. | — |
| J357 | 2026-12-11 | Question | Product owner: Is the latest work recorded in the handoff? Yes, through J352 / U263. This logging (J353 to J357) closes the gap for the chat-only answers; the J352 results also added Open items O62 to O65 (D7/D30 definition, two missed indirect crisis phrases, check-in sheet accessibility, the Plus offer to pass "pays"). Request file `docs/requests/J357-handoff-up-to-date.md`. No code changed. | — |
| J358 | 2026-12-12 | Code | Product owner (consumer + admin, staging only): Design v11 (`RELEASES.uiV11`) market-validation UX + Dashboard & scoring on v11 (`CURRENT_DESIGN = 11`: 6/6 simulated market validation, North Star 68/90, simulation quality 79, UX readiness 80, 7/125 StateFlip plans, real recap & `.ics` reminder) + Design v12.1–12.4 (`RELEASES.uiV12`, Paper / Night / Cover / Constellation) app-wide quiet luxury minimalist redesign across pre-login Home, Sign In, Auth/Onboarding, Today, Discover, Chat, Progress, Player, Me, Library, Session Detail, Upgrade, Daily Check-in, and frosted TabBar with 10 bespoke zero-people `.webp` photos and full obsidian dark mode on 12.2/12.4. Request file `docs/requests/J358-design-v11-and-v12-luxury-explorations.md`. | U264 |
| J359 | 2026-12-14 | Code | Product owner (consumer + admin, staging only), 13–14 Dec, many requests in one push: build Design v13 (`RELEASES.uiV13`, branched off v8 so v9–v12 never leak in) across Create/Home (Identity AKP hints, "Start from a feeling" shelf, feeling chips → sticky Start Session Chat with shareable `/chat` params, signed-out sticky bar and 20 s ambient audio, no bottom nav when signed out), Discover (trusted creators, live sessions, inline audio preview, intent search), Library, Session Detail, and Progress (in-page v1–v4 switcher; Overview / Journey / Plan with spline graphs, rough and first-time states, data-source toggles with disconnect protection, 6-week plan, `StoryV13`); raise AI Brain to v9 (thinking 70 → 96, built 53 → 73, AKP backend 95 → 100, 125/125 StateFlip chapter plans, 7 curated + 118 model-composed awaiting review, production stays 2) with AKP strategic sections on the Dashboard and What's next; add the Competitor Research report with A4 PDF; add `/admin/versions/v13` before / after with 30 real screenshots and its print route; one Admin Changelog page (`/admin/changelog`) for v6–v13; editorial report typography; and SVG charts on all 9 Admin Reports. Done as U265. Logged late on 15 Dec (the change was pushed 14 Dec without its records). Request file `docs/requests/J359-design-v13-ai-brain-v9-reports.md`; research `docs/research/v13-design-notes.md`, `docs/research/admin-akp-dashboard-v9.md`, `docs/research/whats-next-2026-12.md`. | U265 |
| J360 | 2026-12-15 | Code | Product owner (admin, staging only): where is the v13 versioning menu in the Admin sidebar? It sat under the Reports group and was pushed off screen. Moved **Changelog** to second place, directly under Start here, with a gold `v13` badge (U266). Same thread, 15 Dec: status check (removed a stray local `src/admin/data/zzAudit.test.ts` audit dump, never committed), commit and push, and back-filling the missing records for U265 and U266 (this entry). Request file `docs/requests/J360-changelog-sidebar-and-records.md`. | U266 |
| J361 | 2026-12-15 | Code | Business owner (relayed by the product owner; mobile change explicitly requested), staging only: use the v12 Night "Me" cover layout for the profile in design **v13**, in Aurelia's tone: white surfaces and the gold/yellow gradient. Built `MeCoverV13` (cover photo from `src/assets/v12`, no person; avatar on a gold ring; This month and Working on cards; gold edit button) for `useV13()` on your own Me only; v1–v12 unchanged (U267, A101). Request file `docs/requests/J361-v13-me-cover-light.md`. | U267 |
| J362 | 2026-12-15 | Code | Business owner (relayed by the product owner; mobile change explicitly requested), staging only: add the v12.4 "Your numbers" section to the design **v13** Home (Create) for signed-in people, in Aurelia's light tone (white card, hairline rows, espresso figures, the gold gradient, Mulish), never the dark obsidian look. Built `HomeNumbersV13` below the next-chapter card and above the composer: How you left, Change per chapter, Time for you, Chapters, read from `aurelia.journey` check-ins with the same totals as Me (`v13MonthTotals`), honest empty rows for a first-time person, then Need someone now? (`/help-now`) and Explore other sessions (`/explore`). Signed-out Home and v1–v12 unchanged (U268, A102). Request file `docs/requests/J362-v13-home-your-numbers.md`. | U268 |
| J363 | 2026-12-15 | Code | Business owner (relayed by the product owner; mobile change explicitly requested), staging only, design **v13** only: the Progress → Overview felt like a widget dashboard; simplify it and make the copy calm, warm and human. Overview is now one story: a greeting in plain words, one soft curve with no numbers (4 weeks ago → now, where you're heading), two facts and one next step, for First time, Active and Rough. Range toggle, Synthesised line, points pill, axis scale, How-to-read guide and stat cards removed; patterns and the full trajectory moved to Journey; the data-source line is a tiny untruncated note; the state switcher sits under the title so the review pen cannot cover it. Visible words on Overview 112/284/303 → 77/69/90. A103. U269 (`372751b`). File: `docs/requests/J363-v13-progress-overview-calm.md` | done |
| J364 | 2026-12-15 | Code | Business owner (relayed by the product owner; mobile change explicitly requested), staging only: on the design **v13** Discover page, replace the hero card's poppies photo with the business owner's video, with their image as the poster. Built `DiscoverHeroVideoV13`: same 362:244 card, 20px radius and white play disc; the tap plays the film inline with sound and shows native controls; `preload="none"`, no autoplay (reduced motion respected). Video re-encoded to 720px h264 CRF 26 faststart + AAC 128k (13.8 MB → 5.9 MB), poster webp 1344px (103 KB), both in `public/media/v13/`, kept out of the service worker precache (`globIgnores` `media/**`). CSP already allows `media-src 'self'`. v1–v12 and the other v13 cards unchanged (U270, A104). Request file `docs/requests/J364-v13-discover-hero-video.md`. | U270 |
| J365 | 2026-12-15 | Question | Product owner: status check of the work other agents did and pushed (J358 to J360), read on 12 and 15 Dec. Found: `admin_cms` lagging at `d419e8f`, U265 / J359 pushed without its records, and a stray uncommitted local audit test. Fixed afterwards: the records were back-filled and the test file deleted in J360 / U266, and `admin_cms` was fast-forwarded with the J361 push, so `web_app` and `admin_cms` are equal (`9d30f79` at the 15 Dec check); `web_prod` untouched. Request file `docs/requests/J365-status-check-other-agent-work.md`. No code changed. | — |
| J366 | 2026-12-15 | Decision | Business owner (WhatsApp, relayed by the product owner): "No for is the way to go no?". Read as "No, four is the way to go": keep **four** bottom tabs (Create, Discover, Progress, Me), not five. Saved as `docs/briefs/2026-12-15-four-tabs.md`; recorded as **A105** in EUGENE-CONTEXT (§0, timeline row 65, decisions table). `TabBar.tsx` already has exactly those four tabs from design v4 up to v13, so no code changed; our reading of the typo is stated in the brief. Request file `docs/requests/J366-four-tabs-decision.md`. | — |
| J367 | 2026-12-15 | Docs | Product owner: "Is everything recorded?" The business owner may hand the work to another AI, so make the snapshot fully current. Wrote `docs/HANDOFF-AI-2026-12-15.md` (about 127 KB, supersedes the 10 Dec file, which now points to it): branches (`web_app` = `admin_cms` = `9d30f79`, `web_prod` `1a2d424`, 156 behind), every standing rule including the per-request `.md` rule and "every update names its goal", traps (parallel renumbering, the 150 KB preview limit, media never precached, v13 branching with `isV9Branch`, the review pen), the admin inventory (Changelog, Reports, the competitor research PDF, the Dashboard validation sections, the print routes), design versions v1 to v13 (v11 scored, v12.1 to 12.4 explorations, v13 the active surface for A101 to A104), the current numbers verified in code (market validation 6 of 6, North Star 68 of 90, simulation quality 79, thinking 96, built 73, production 2, AKP backend 100, plans 125 of 125 with 118 awaiting wellness review, UX readiness 81 computed against 80 in J358), the ledger A1 to A105, open items, 15 pending decisions and next steps. Logged the chat-only answers J365 and J366 and this entry, each with a request file and an INDEX row. **Open items:** O63, O64 and O65 marked addressed by v11 (J358); O66 to O68 added (v12 / v13 direction and scoring, the wellness and clinical reviews, v13 placeholders). Request file `docs/requests/J367-everything-recorded-15-dec.md`. | U271 |
| J368 | 2026-12-15 | Code | Product owner (mobile change explicitly requested; origin beyond the product owner not recorded), staging only, design **v13** only: (1) "Your numbers" moved from under the next-chapter card to the bottom of signed-in Home, as on v12.4, with Need someone now? / Explore other sessions still directly under it; (2) Home / Create "Recent" lists the person's own recent chats (first brief, relative time, what it made, chevron; max 3; tap reopens the thread; empty state one quiet line; signed out hidden; no See all because no chat list exists) instead of catalogue sessions; (3) Progress → Journey: journeys, "When you tend to dip" and "Full trajectory & check-ins" open a portal pop-up (bottom sheet below `lg`, centred dialog from `lg`; role="dialog", aria-modal, focus trap, Escape and backdrop close, focus returns) with "Talk about this in chat" (opens `/chat` pre-filled via `chatParams`) and Close, instead of accordions. U272 (`49567d2`). File: `docs/requests/J368-v13-recent-chats-journey-popups.md` | done |
| J369 | 2026-12-15 | Code | Product owner (mobile change explicitly requested; origin beyond the product owner not recorded), staging only, design **v13** only: (1) remove the "Start from a feeling" photo shelf from Home / Create, keep the feeling chips; (2) a fixed-height hero: the personal line clamped to one line with an ellipsis and the headline exactly two lines, signed in and out, long names included; (3) "Your numbers" shows a labelled Example set until the first check-in; (4) Progress → Overview's "About this" disclosure replaced by the sentence as a quiet caption, Watch your month kept. Done in U273. Decision: the Example set is shown to every signed-in person with zero check-ins (Home's numbers are signed-in only), because four dashes told a new person nothing; the caption says their own figures replace it after the first check-in, which keeps the honest empty message. Request file `docs/requests/J369-v13-hero-height-sample-numbers.md`. | U273 |
| J370 | 2026-12-16 | Code | The business owner on WhatsApp (relayed by the product owner, mobile change explicitly requested): “Journey and Plan is having the same content with slight different data and CTAs … this is really not good UX.” and “When I enter Progress.. I feel overwhelmed.. this is my first impression.” Staging only, design **v13** only: Progress becomes two tabs, Overview (Aurelia's voice: What I noticed with sources, Did I get that right?, What I'll adjust next from steer(), one next step, a quiet Data sources row) and Journeys (one check-in row, one card per journey: plain name, Chapter N of M, soft bar, status word, Continue; details in the V13Dialog); the First time / Active / Rough switch moves to a Preview state menu; every chat gets a Summary (header and Recent rows). A106. U274 (`3ab8bab`). File: `docs/requests/J370-v13-progress-ia-chat-summary.md` | done |

### 17.2 Code changes (U)

| ID | Commit | Pushed (UTC) | What | Patch |
| --- | --- | --- | --- | --- |
| U001 | `d456e53` | 2026-10-09 04:53 | Add a design-version switcher on staging and create Version 2 (more motion). | [patch](update-log/patches/U001-d456e53.patch) |
| U002 | `2d7e96d` | 2026-10-09 04:55 | v2: micro-animations on Home feature-card icons. | [patch](update-log/patches/U002-2d7e96d.patch) |
| U003 | `f4710e2` | 2026-10-09 05:00 | Move the switcher into a 28px StagingBar fixed at the top of every page. | [patch](update-log/patches/U003-f4710e2.patch) |
| U004 | `a8470a3` | 2026-10-09 07:08 | v2 round 2: remove icon micro-animation; Pause/Play voice icon; floating player; directional page transitions; draggable sheets; pull to refresh; coin counter; tablet layout. | [patch](update-log/patches/U004-a8470a3.patch) |
| U005 | `9ba8ab5` | 2026-10-09 07:17 | Rewrite the v2 "What changes" dialog as grouped sections. | [patch](update-log/patches/U005-9ba8ab5.patch) |
| U006 | `19043b2` | 2026-10-09 07:24 | v2: Total Credits counts up on /credits. | [patch](update-log/patches/U006-19043b2.patch) |
| U007 | `9dd0d7d` | 2026-10-09 07:27 | v2: drifting soft background behind the new-chat orb. | [patch](update-log/patches/U007-9dd0d7d.patch) |
| U008 | `f71c219` | 2026-10-09 07:40 | v2: typing example prompts in Home Ask field; pulsing live-map dots. | [patch](update-log/patches/U008-f71c219.patch) |
| U009 | `c72297e` | 2026-10-09 07:58 | v2: stronger promo glow; coin-flip profile picture. | [patch](update-log/patches/U009-c72297e.patch) |
| U010 | `d6052a0` | 2026-10-09 08:10 | v2: promo banner light follows the cursor. | [patch](update-log/patches/U010-d6052a0.patch) |
| U011 | `37db91f` | 2026-10-09 14:59 | Annotations: pins scoped to the design version. | [patch](update-log/patches/U011-37db91f.patch) |
| U012 | `9b63ad8` | 2026-10-09 15:25 | v2: centre sign-in heading; Home order (Quick Start up, Live Sessions above Community); working Share on player. | [patch](update-log/patches/U012-9b63ad8.patch) |
| U013 | `b929beb` | 2026-10-11 15:19 | Staging password AURELIA3.0 (production stays AURELIA2.0). | [patch](update-log/patches/U013-b929beb.patch) |
| U014 | `051d1a2` | 2026-10-11 16:41 | v2: taller player sheet rest (description visible); filter chips on opened recommendations. | [patch](update-log/patches/U014-051d1a2.patch) |
| U015 | `6e5ae91` | 2026-10-12 15:16 | v2: player sheet rests at the title; description only when fully open (corrects U014). | [patch](update-log/patches/U015-6e5ae91.patch) |
| U016 | `c39e1e6` | 2026-10-12 15:29 | v2: player Share opens a share sheet (social targets, copy link, More). | [patch](update-log/patches/U016-c39e1e6.patch) |
| U017 | `d12528f` | 2026-10-12 15:32 | v2: richer recommendation filter (icon chips, sliding highlight, selected summary). | [patch](update-log/patches/U017-d12528f.patch) |
| U018 | `f3cf7cd` | 2026-10-12 15:37 | v2 dialog: recap of every v2 change, grouped by screen. | [patch](update-log/patches/U018-f3cf7cd.patch) |
| U019 | (this log commit) | 2026-10-12 15:37 | Production: `web_prod` fast-forwarded from `f738209` to `web_app`. | — |
| U020 | `0381705` | 2026-10-12 16:03 | Production uses v2 only (pinned; no v1, no picker). `web_prod` fast-forwarded. | [patch](update-log/patches/U020-0381705.patch) |
| U021 | `4def866` | 2026-10-12 17:17 | Favicon redrawn from the real mark; PNG sizes, apple-touch-icon, manifest. | [patch](update-log/patches/U021-4def866.patch) |
| U022 | `83fd46d` | 2026-10-13 00:29 | PNG icons replaced with supplied Aurelia SVGs (chat menu, header Play, Unpublish, Progress tabs). | [patch](update-log/patches/U022-83fd46d.patch) |
| U023 | `ea37c00` | 2026-10-13 00:52 | Drawer/sidebar nav icons → Aurelia SVGs (user, note, playlist-02, chart-medium). | [patch](update-log/patches/U023-ea37c00.patch) |
| U024 | `2758524` | 2026-10-13 01:01 | Drawer/sidebar: supplied sidebar logo; bell SVGs (plain/active) with local unread state. | [patch](update-log/patches/U024-2758524.patch) |
| U025 | `553c77f` | 2026-10-14 11:42 | v2: Google-Maps-style player sheet (drag anywhere, 3 rests, flick, tap; player visible at half). | [patch](update-log/patches/U025-553c77f.patch) |
| U026 | `cc85aab` | 2026-10-14 16:17 | Chat: animated generating card is the default (flag `chat.generatingV2` removed). | [patch](update-log/patches/U026-cc85aab.patch) |
| U027 | `955d004` | 2026-10-14 16:22 | Home logo: supplied vector replaces the blurry upscaled PNG. | [patch](update-log/patches/U027-955d004.patch) |
| U028 | `75f3664` | 2026-10-14 16:23 | Drawer/sidebar Invite a Friend + Help → SVG icons (user-add, message-question). | [patch](update-log/patches/U028-75f3664.patch) |
| U029 | (this log commit) | 2026-10-14 | Production: `web_prod` fast-forwarded from `803d15f` to `web_app` (U021–U028 and everything since U020). | — |
| U030 | `9b61806` | 2026-10-15 10:46 | Fix: Home Quick Start cards squashed to 56px on desktop in v2. | [patch](update-log/patches/U030-9b61806.patch) |
| U031 | `cb37df5` | 2026-10-15 10:48 | Desktop v2: Ongoing Live Sessions becomes a full-width map banner. | [patch](update-log/patches/U031-cb37df5.patch) |
| U032 | `6c2d911` | 2026-10-15 10:54 | New tool: click insights — records screens + taps, review at `/__demo/insights` with per-screen heatmap. | [patch](update-log/patches/U032-6c2d911.patch) + [b](update-log/patches/U032b-15a4254.patch) |
| U033 | `1df0c28` | 2026-10-15 10:54 | Explore: Monthly Challenge card 320px tall on desktop (was ~600px). | [patch](update-log/patches/U033-1df0c28.patch) |
| U034 | `bc433a4` | 2026-10-15 11:18 | Click insights: element-level detail (kind, section, position on element, state, timing, result, rage/dead), Elements table, Problem taps, element heatmap. | [patch](update-log/patches/U034-bc433a4.patch) |
| U035 | `b540605` | 2026-10-15 16:41 | Home closing network artwork rebuilt in Three.js (measured from the PNG); hidden by default, switched on from `/__demo` → 3D network (+ Motion). | [patch](update-log/patches/U035-b540605.patch) + [b](update-log/patches/U035b-d208547.patch) |
| U036 | `4bc9c2e` | 2026-10-15 16:51 | Home feeling chips; chat reply-to-message; header Play only after something exists; limit copy (new session free); sign-in fills <640px. | [patch](update-log/patches/U036-4bc9c2e.patch) |
| U037 | `7328ab6` | 2026-10-18 16:39 | Equal-height recommendation cards; mini player Close; lineage See All + versions; Details publishing + creator version history; logic review PDF. | [patch](update-log/patches/U037-7328ab6.patch) |
| U038 | `a7dbf32` | 2026-10-20 00:40 | Connect request + sent dialog per Figma; all sheets full-width <640; design v3 (change sheet summary, every build kept in thread). | [patch](update-log/patches/U038-a7dbf32.patch) |
| U039 | `98691ba` | 2026-10-21 08:55 | Wellness Analytics v2+: per-session analysis cards + Analysis page (Figma 16885:1622), derived logic; chat styleChanges race fix. | [patch](update-log/patches/U039-98691ba.patch) |
| U040 | `b5ea379` | 2026-10-21 09:51 | Analysis: metric list + chart type balanced (chart drawn at real width, 12px labels; one weight per row). | [patch](update-log/patches/U040-b5ea379.patch) |
| U041 | `8d6c79d` | 2026-10-21 10:03 | Player analysis drawer + Feedback (Figma 16886:1623); Settings/Script title card + rename (16883:13096); chat ask race fix. v2+. | [patch](update-log/patches/U041-8d6c79d.patch) |
| U042 | `a4c9092` | 2026-10-21 10:55 | Session settings: Current style cards read-only in v2+ (no Remove). | [patch](update-log/patches/U042-a4c9092.patch) |
| U043 | `c7a9243` | 2026-10-21 10:58 | Session settings stretches to full width below lg (was capped at 402); Add buttons aligned. All versions. | [patch](update-log/patches/U043-c7a9243.patch) |
| U044 | (this log commit) | 2026-10-21 | Production: `web_prod` fast-forwarded from `4140e59` to `web_app` (U030–U043). | — |
| U045 | `8286ffb` | 2026-10-21 17:48 | Change filter moved from the thread's opened deck into the "+" sheet (v2 + v3); summary shows the largest gain, not a sum. | [patch](update-log/patches/U045-8286ffb.patch) |
| U046 | (this log commit) | 2026-10-21 | Production: `web_prod` fast-forwarded from `2a2a376` to `web_app` (U045). | — |
| U047 | `720e50a` | 2026-10-22 06:14 | Design v4 = v3 + first-run onboarding (`/welcome`): goal, feeling, style, editable summary → first session; Skip keeps answers; Replay in Settings. | [patch](update-log/patches/U047-720e50a.patch) |
| U048 | `8bb282f` | 2026-10-23 15:35 | Production-grade foundation: TanStack Query, typed/validated HTTP, safe storage, error reporting, shared KV, 0 lint warnings, 55 Vitest tests, CI. No visual change. | [patch](update-log/patches/U048-8bb282f.patch) |
| U049 | `8a6f011` | 2026-10-25 09:42 | Offline support (service worker, offline banner, update prompt) + 404 for signed-out forced access to protected pages. | [patch](update-log/patches/U049-8a6f011.patch) |
| U050 | `ae75233` | 2026-10-26 00:05 | v4 first-time fixes from the J039 retention simulation: words kept into onboarding, own thread + goal deck, limit after first build, chapter check-in + calendar reminder, next-chapter Home, Quick Start plays, Connect off. | [patch](update-log/patches/U050-ae75233.patch) |
| U051 | `e826b7b` | 2026-10-26 01:40 | v4: J038 simplification D1–D7 — four tabs, Create/Discover/Progress/Me, Library, coins only in Me, Insights retired, simpler player sheet for others' sessions, one list of changes in the chat, Phase 0 fixes. | [patch](update-log/patches/U051-e826b7b.patch) |
| U052 | `399d87a` | 2026-10-27 | Production moves to design v4 (`PRODUCTION_VERSION` 2 → 4) and `web_prod` is fast-forwarded to `web_app`; build badge on Me in v4. | [patch](update-log/patches/U052-399d87a.patch) |
| U053 | `b030823` | 2026-10-27 | Design v5 (staging only) = v4 reworked after three real user interviews: progress in words, Why on suggestions, next-chapter plan, wearable in onboarding, journal, community without ranks, plain landing. | [patch](update-log/patches/U053-b030823.patch) |
| U054 | `e661073` | 2026-10-28 | Production gets the design-version bar and picker (default still v4); `web_prod` fast-forwarded, bringing v5 (U053) to production as an option. | [patch](update-log/patches/U054-e661073.patch) |
| U055 | `e4c8e8e` | 2026-10-29 | Production offers two versions with its own numbers: prod v1 = staging v4 (default), prod v2 = staging v5; `web_prod` fast-forwarded. | [patch](update-log/patches/U055-e4c8e8e.patch) |
| U056 | `b469f86` | 2026-10-30 | Chat box 16px taller; Explore/Discover header follows the scroll; admin Well-being outcomes (WHO-5, check-ins, heart rate) page + per-user panel. Staging only. | [patch](update-log/patches/U056-b469f86.patch) |
| U057 | `f390b95` | 2026-10-30 | v5 Why? text fix (goal-only basis read "your goal and “Sleep better”"); user-facing What's New PDF for v5 / prod v2. Staging only. | [patch](update-log/patches/U057-f390b95.patch) |
| U058 | `57e192d` | 2026-11-10 | Admin Experimentation section: the feedback-group study (30 people, 8 weeks, six cohorts): criteria, participants, measures, data quality and safety, per-participant page. Sample data. Staging only. | [patch](update-log/patches/U058-57e192d.patch) |
| U059 | `5bb9580` | 2026-11-10 | Experimentation section hidden (flag `adminExperimentation` unreleased) while the client's pricing is awaited. Staging only. | [patch](update-log/patches/U059-5bb9580.patch) |
| U060 | `ac6f07d` | 2026-11-11 | Experimentation reopened, plus a second version for review (Feedback group · v1 and · v2: Wins, This week, Engagement). Staging only. | [patch](update-log/patches/U060-ac6f07d.patch) |
| U061 | `66207a7` | 2026-11-11 | Team documents in the app at `/guide`: admin guideline, PRD overview (new), API contract; admin sidebar link. **Promoted to production with everything since U055.** | [patch](update-log/patches/U061-66207a7.patch) |
| U062 | `1ff0d04` | 2026-11-11 | Feedback group for the project manager: PM playbook (PDF + `/guide/playbook`), Version 2 → Milestones tab with computed gates, coaching log on every participant page, "not reached for 2 days" in This week. On production since U064. | [patch](update-log/patches/U062-1ff0d04.patch) |
| U063 | `ed5e2b7` | 2026-11-11 | PM playbook carries the whole study protocol as its appendix (P1–P11, six screenshots), in the HTML, the PDF and `/guide/playbook`. On production since U064. | [patch](update-log/patches/U063-ed5e2b7.patch) |
| U064 | `a876ab5` | 2026-11-11 | `/guide` lists the feedback group playbook first, titled for Eugene's request; **production promoted with U062–U064** (on request). | [patch](update-log/patches/U064-a876ab5.patch) |
| U065 | `8002466` | 2026-11-11 | Aurelia branding on every document (logo, gradient, Home's glow, network artwork), strongest on the playbook; `/guide` front page rewritten plainly, without naming a person. On production. | [patch](update-log/patches/U065-8002466.patch) |
| U066 | `0c52d70` | 2026-11-12 | Chat: one Chapter card + Review sheet instead of the fanned deck, every version. Staging only (`RELEASES.chapterCard`). | [patch](update-log/patches/U066-0c52d70.patch) |
| U067 | `6085b63` | 2026-11-12 | Explore: Personal journeys shelf, See All and a story page, every version. Staging only (`RELEASES.personalJourneys`). | [patch](update-log/patches/U067-6085b63.patch) |
| U068 | `ae2c156` | 2026-11-13 | Daily check-in sheet after every sign-in + Journal tab (v1–v3 session page, v4+ Progress), every version. **Staging and production** (on request). | [patch](update-log/patches/U068-ae2c156.patch) |
| U069 | `c535dd5` | 2026-11-13 | Player simplified (back, share, play, cue, scrubber; no coin, skips or details sheet), every version. **Staging and production** (on request). | [patch](update-log/patches/U069-c535dd5.patch) |
| U070 | `eee28bc` | 2026-11-13 | Daily check-in findable: "Saved to your Journal · Open Journal", Journal tab on Progress in every version, v5's journal lists check-ins. On production with U071. | [patch](update-log/patches/U070-eee28bc.patch) |
| U071 | `6303583` | 2026-11-13 | My Wellness → Analytics → analysis page to Figma 16906:5168 (mood-face chart, What helped me list, no Next chapter), v1–v4. Staging and production (on request). | [patch](update-log/patches/U071-6303583.patch) |
| U072 | `811a444` | 2026-11-13 | Journal moved to the session's About page (back in every version, titled About); out of Progress. Chapter card and Personal journeys switched on for production. Staging and production. | [patch](update-log/patches/U072-811a444.patch) |
| U073 | `5e73eaf` | 2026-11-13 | Journal cards wrap a long unbroken note instead of running past the card. On production with U075. | [patch](update-log/patches/U073-5e73eaf.patch) |
| U074 | `168c32d` | 2026-11-13 | Journal note wrapping: `word-break: break-word` fallback beside `overflow-wrap: anywhere` (older Safari). On production with U075. | [patch](update-log/patches/U074-168c32d.patch) |
| U075 | `593dc17` | 2026-11-13 | Production offers three versions — v1 = staging v3, v2 = staging v4, v3 = staging v5 — and opens on v3. Shipped with U073–U074. | [patch](update-log/patches/U075-593dc17.patch) |
| U076 | `eeb7a8f` | 2026-11-15 | /guide gets a fifth document, **Research**: the Insight Timer deep research rewritten for reading. Staging and production (J076). | [patch](update-log/patches/U076-eeb7a8f.patch) |
| U077 | `a6619b4` | 2026-11-15 | Feedback-group playbook in /guide gets versions: v1 Original, v2 Mission guide (plain and upbeat), v3 Quick start (one page). Staging and production (J076). | [patch](update-log/patches/U077-a6619b4.patch) |
| U078 | `07a59e1` | 2026-11-16 | Playbook v2 and v3 rewritten after a junior-PM read-through: what Aurelia is, who's who, questionnaires in plain words, a worked example, what to say when, a glossary, the first week. Staging and production. | [patch](update-log/patches/U078-07a59e1.patch) |
| U079 | `ccb84a3` | 2026-11-16 | Admin guideline in /guide gets versions: v1 Original, v2 Task guide, v3 Quick start (one page). Staging and production. | [patch](update-log/patches/U079-ccb84a3.patch) |
| U080 | `0453426` | 2026-11-16 | New page `/designsystem` (the design system read live from the Figma export and the app's components). Research gains Insight Timer screenshots and a competition section. Staging and production. | [patch](update-log/patches/U080-0453426.patch) |
| U081 | `d891491` | 2026-11-16 | /designsystem lists every component (71) in 10 patterns, with guidance, states, live demos (28) and props read from the source. Staging and production. | [patch](update-log/patches/U081-d891491.patch) |
| U083 | `de65993` | 2026-11-17 | Docs become the Wiki: /guide → /wiki (old links redirect), "Wiki" everywhere, and the design system joins it as a sixth tab (/designsystem redirects). Staging and production. | [patch](update-log/patches/U083-de65993.patch) |
| U082 | `68d7b21` | 2026-11-16 | /guide typography for comfortable reading: no faked bold, larger body text and leading, a reading measure, one spacing rhythm, calmer headings, clearer links, lists and tables. Staging and production. | [patch](update-log/patches/U082-68d7b21.patch) |
| U246 | `0c42303` | 2026-12-09 | Wellness simulator v2: media and sound script (J335), product owner, staging only (`RELEASES.wellnessSim`). **Ask:** also simulate the media and the sound script a user would get, per chapter. **Interpretation:** a pure module `src/admin/data/wellnessSimMedia.ts` (+ test) over `simulate()`: per chapter of the first StateFlip, the voice AKP (type, tone, pace, warmth), music AKP (BPM range, key, mood, instrumentation; BPM read from the AKP name when it has one, else our per-goal table), ambience (the loudest non-voice layer of the first catalogue session in the goal's category, `src/lib/sessions`), image AKP (direction; still with epilepsy), segments arrival 15% / core / integration 15% / close 10% rounded to 5 s with the core taking the rest so they sum to the minutes, four timeline lanes, and a timestamped draft script from templates (practice AKP name + cleaned description, spoken lines, [pause] markers, breath, music/ambience fade cues, voice direction) filtered by the safety flags (no breath holds with asthma, pregnancy or heart; grounding and eyes-open language, no body scan, with trauma; compassion line with recent loss) and shaped by goal, severity, minutes and modality. Page section 5 · Media and sound script: chapters 1–3 open, the rest folded; lane timeline that fits 402px; reference sound = the bundled `/audio/session-bed.wav` when a catalogue session matches, else an "audio is generated by the backend" note; Copy script and Download .txt; labelled draft template script throughout. No TTS or AI call. Version chip v2, help text updated. Files: `wellnessSimMedia.ts`, `wellnessSimMedia.test.ts`, `WellnessSimPage.tsx`, `pageHelp.ts`. **Before → after:** six sections, no media → seven, with media, timeline and script. **Revert:** `git revert --no-commit 0c42303 && git checkout HEAD -- docs/`. |
| U247 | `054f549` | 2026-12-09 | Version dialog previews (J336), product owner, staging only. **Ask:** screenshots in the "What changes in Version N" dialog so people switching design versions see what changes. **Interpretation:** an optional `previews` list per version (`key`, screen, before, after, caption) in `src/versions/versions.ts`; `resolvePreviews` swaps in the screen of the version you switch from when it was captured (`CAPTURED`: v7, v8, v9 at 402px), otherwise the previous version. New `src/versions/VersionPreviews.tsx`: a swipeable scroll-snap carousel with a Before / After toggle (side by side from `lg:`), arrows, Left/Right keys, dots, carousel/slide roles, lazy images (only the slide in view and its neighbours). With previews the dialog is a column whose middle scrolls and whose Cancel / Switch footer stays in view (checked at 402 and 1280); without previews it is unchanged. Previews: v9 (Onboarding, Create, Progress, Me new; Discover, Chat reused from `public/admin/versions/v9/`), v8 (Progress new; Your journey, Plan reused). 12 new WebP shots in `public/versions/v7–v9/` (6–19 KB each), kept out of the service-worker precache (`globIgnores`). Test `src/versions/previews.test.ts` (files exist, at most 150 KB, before resolution). **Revert:** `git revert --no-commit 054f549 && git checkout HEAD -- docs/`. | [patch](patches/U247-054f549.patch) |
| U248 | `ec767f3` | 2026-12-09 | What's next (J337), product owner, staging only. **Ask:** internal research analysis from existing data plus competitors; define what's next with detailed features and script ideas from the AI brain. **Interpretation:** findings read live from readiness (thinking 67 / production 2), simulation quality (66; weakest types fail on fit), the feature review, StateFlips (1 of 125 with a chapter plan) and v9; 12 competitors with sources; an 8-capability parity heatmap and four whitespace gaps; seven Now/Next/Later features with full specs; nine draft scripts built from `simulate()` / `simulateMedia()` and hand-edited. **Files:** `src/admin/data/whatsNext.ts` (+test), `src/admin/pages/WhatsNextPage.tsx`, `src/versions/releases.ts`, `src/admin/AdminLayout.tsx`, `src/App.tsx`, `docs/research/whats-next-2026-12.md`. **Before → after:** no next-features synthesis → one page and report. **Revert:** `git revert --no-commit ec767f3 && git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U248-ec767f3.patch`. |
| U249 | `d98b3aa` | 2026-12-09 | Product goals (J338), product owner, staging only. **Ask:** make the feature improvement report clear; create the product's metric goals if none exist. **Interpretation:** audit first (targets existed in the Business funnel, roadmap FUNNEL_TARGETS copied by hand, the AI brain's 12 MVP targets, prose in What's next and the roadmap gates; conflicts: two definitions of "pays 15%" with readings 9% and 25%, the Sean Ellis question at day 14 vs week 8, labels defined three times, no target for simulation quality or AKP readiness); keep every existing number, add a North Star built from two of them (1,000 × D7 15% × feels better 60% = 90), AKP readiness 90 is the one new target. **Files:** `src/admin/data/productGoals.ts`, `productGoalsLive.ts`, `productGoals.test.ts`, `businessFunnel.ts`, `roadmap.ts`, `aiBrain.ts`, `whatsNext.ts`, `featureReview.ts`, `src/admin/pages/ProductGoalsPage.tsx`, `WhatsNextPage.tsx`, `BrainDashboardPage.tsx`, `src/admin/components/GoalsStrip.tsx`, `FeatureLoopReport.tsx`, `AdminLayout.tsx`, `App.tsx`, `releases.ts`, `docs/research/product-metric-goals.md`, EUGENE-CONTEXT A20/A55/A96. **Before → after:** targets in four places, no North Star → one model the others read, a tree with phase targets and owners, every feature with a loop. **Revert:** `git revert --no-commit d98b3aa` then `git checkout HEAD -- docs/`. |
| U250 | `15932a7` | 2026-12-10 | v9 dialog, shifts and chapter chart (J339), product owner, staging only, v9 only (explicit mobile change). **Ask:** (1) in the v8 → v9 dialog put each screen's changes next to its screenshot instead of below; (2) redesign Progress "Your shifts" into something more modern; (3) replace the line chart with one block per chapter, every block tappable for its detail (bottom sheet on a phone, popover on desktop). **Interpretation:** per-preview `changes: string[]` (2–4 short bullets) in `versions.ts`; when every slide of a version has them (`hasPerScreenChanges`, only v9) the slide is a 140px screenshot with the screen name and bullets beside it, the Before / After toggle stays at every width and the grouped list under the carousel is dropped (intro sentence and sticky Cancel / Switch kept); v8 and earlier unchanged. Shifts: a 2-column grid of tiles (ring in the StateFlip colour with the % inside, full label on two lines, weekly delta pill, selected tile tinted and outlined). Chart: one rounded block per chapter, height = score; done solid, now ringed with "Now", forecast hatched and dashed-outlined up to the goal chapter, dashed goal line. Detail: chapter, day, score and change, check-in face, session and AKPs played (sleep only: the sleep chapter plan; other StateFlips say there is no plan per chapter), minutes (`chapterMinutes`); forecast adds the likely range (model at pace × BAND) and what to do. Portalled, focus trapped, Escape closes and returns focus, "Example" kept. Forecast days assume one chapter a day (labelled). **Files:** `src/versions/versions.ts`, `VersionPreviews.tsx`, `VersionSwitcher.tsx`, `previews.test.ts`, `src/lib/progressV9.ts` (`ChapterV9`, `chapterDetails`), `progressV9.test.ts`, `src/components/wellness/ProgressInsightsV9.tsx`, `src/designsystem/catalogue.ts`, `public/versions/v9/progress.webp`. **Before → after:** dialog: screenshot pair + caption + grouped bullets → screenshot with its own bullets beside it; shifts: rows with a thin bar → ring tiles; chart: line with faces → tappable chapter blocks with a detail sheet / popover. **Revert:** `git revert --no-commit 15932a7` then `git checkout HEAD -- docs/`. |
| U251 | `74212cf` | 2026-12-10 | Predictions (J340), business owner's asks A51, A1, A5, A59, staging only (`RELEASES.brainPredict`). **Ask:** prediction models for Product and Business in the same manner as wellness; every feature ranked against the targets ("x% chance if x, y, z ship"); a per-1,000 lens like CPM. **Interpretation:** one Monte Carlo (2,000 seeded draws, common random numbers) over ten core metrics (Product 4, Wellness 2, Business 4) starting from `productGoalsLive` values, a simulated → real gap factor (ours), feature uplifts from What's next and the feature review with delivery chances from the persona agents, features shipping by horizon/priority, Causal AI stage 2 in phase 3; targets only from `productGoals.ts`. Per 1,000 from the StateFlips model (sleep, stages 1–3) and the plan's $4.98/$2.04/$0.58, value $19.99 per StateFlip won. The WIP on p1-predict was rebuilt, not cherry-picked (it read the old AI brain metrics). **Files:** `src/admin/data/predictions.ts`, `perThousand.ts`, `predictions.test.ts`, `src/admin/pages/brain/PredictionsPage.tsx`, `src/admin/components/Per1000Strip.tsx`, `BrainDashboardPage.tsx`, `App.tsx`, `AdminLayout.tsx`, `releases.ts`, `elementVersions.ts`, `pageHelp.ts`, `ownerAsks.ts`, `docs/research/predictions-per-1000.md`. **Before → after:** no prediction for Product and Business, a share-of-target ranking → ranges, drivers and chances per phase for three functions, a chance-based feature ranking with a selector, per-1,000 tables and a Dashboard strip. **Revert:** `git revert --no-commit 74212cf` then `git checkout HEAD -- docs/`. |
| U252 | `1b0c692` | 2026-12-10 | Chapter repetition model (J341, A76), staging only (`RELEASES.chapterRepetition`). **Ask:** borrow training's repetition mechanics (dose, frequency, overload, spacing, deload, skill stages, minimum dose, plateau, streak tolerance) into the chapter model; apply to sleep and as the default for other StateFlips; compare with the linear model; UI on /admin/chapters; Wellness simulator markers; Coach Planner forecast; goals in productGoals. **Interpretation:** a second scheduler over the same one-model uplift (`upliftAt`) and the StateFlip's own chance, not a second model; linear = today's chapter time model run through the same scheduler, so the comparison is like for like (same minutes a day, practice days a week). Chance differs only by a labelled retention assumption (deloads 8%, tolerance 7% of would-be drop-outs). Other StateFlips use practice slots per stage (no per-chapter AKP plan). Consumer screens unchanged (forecast is data on `PlanView`). **Files:** `src/admin/data/chapterRepetition.ts`, `chapterRepetition.test.ts`, `productGoals.ts`, `wellnessSim.ts`, `src/admin/pages/lab/ChapterRepetition.tsx`, `ChaptersPage.tsx`, `src/admin/pages/WellnessSimPage.tsx`, `src/lib/coachPlanner.ts`, `src/versions/releases.ts`, `src/admin/next/chapters/chapterModel.ts` (doc path), `docs/research/chapter-repetition-model.md` (was chapter-repetitions.md), `docs/OPEN-QUESTIONS.md`, `docs/briefs/EUGENE-CONTEXT.md`. **Before → after:** research draft, not applied → modelled on staging: sleep 75 → 71 days and 54% → 56% at 15 min × 6 days (10 min: 93 → 85; 3 days a week: 150 → 134; 20 min and up: equal). **Revert:** `git revert --no-commit 1b0c692` then `git checkout HEAD -- docs/`. |
| U253 | `c348a7d` | 2026-12-10 | AI speed and quality (A32) and Champions (A50), staging only (`RELEASES.aiSpeedQuality`, `RELEASES.champions`) (J342). **Ask:** an admin appendix proving 30–60 s generation at streaming-level quality with suppliers, caching, quality bars and fallback, modelled in a tested module with cited research; champions computed per StateFlip slot from the tournament / simulation data, shown in the Wellness simulator, a Champions view and a Dashboard tile. **Interpretation:** no AKP tournament existed, so it is defined over the existing data only: the simulator's candidate rule, AKP 3.0 tier and evidence, and the sleep chapter uplift split by `ROLE_SHARE`; fit factors, evidence weights and trial noise are ours and labelled. Effectiveness = head-to-head win rate against the runner-up (the prototype's 94% is shown beside ours, never tuned to). Latencies are vendor claims where found, otherwise assumptions; costs reuse `mediaCostWith`. **Files:** `src/admin/data/aiSpeedQuality.ts` (+test), `champions.ts` (+test), `productGoals.ts`, `pageHelp.ts`, `src/admin/pages/AiSpeedQualityPage.tsx`, `ChampionsPage.tsx`, `WellnessSimPage.tsx`, `BrainDashboardPage.tsx`, `src/admin/components/ChampionBadge.tsx`, `ChampionsTile.tsx`, `src/admin/AdminLayout.tsx`, `src/App.tsx`, `src/versions/releases.ts`, `docs/research/ai-speed-quality.md`, `docs/briefs/EUGENE-CONTEXT.md`. **Before → after:** no speed/quality appendix, champions undefined (0) → Fast config P95 33.7 s (within 60), first audio 3.7 s, $0.21 a session; 500 simulated champions, 57% effectiveness. **Revert:** `git revert --no-commit c348a7d` then `git checkout HEAD -- docs/`. |
| U254 | `7da3181` | 2026-12-10 | Feature review v2, staging only (`RELEASES.featureReview`) (J343). **Ask:** the product owner wants the Feature review much more detailed, about the consumer app's features, with statistical impact, a PDF export for the business owner and mockup plans. **Interpretation:** 21 features (15 existing + 6 recommended new; the gentle reminder merged into the existing reminder), each with screens, versions v5–v9, state, problem and evidence, per-persona score and reason, recommendation, spec, effort, dependencies; impact from a 2,000-draw Monte Carlo on the predictions footing (buyer-agent start × AGENT_GAP, candidate uplift and chance where one exists, else persona review score), Cohen's h, target chance, agents served (1,000 agents grouped into the six personas, ours), confidence Medium/Low, sensitivity; impact-vs-effort map, forest bars, per-goal waterfalls; phone wireframes for the top 7 (v9 screenshot for onboarding); print route `/admin/feature-review/print` (portal, A4, `window.print()`) and `docs/reports/2026-12-10-feature-review.pdf` via `scripts/report/feature-review-pdf.mjs`. **Files:** `src/admin/data/featureReviewV2.ts`, `featureMockups.ts`, `src/admin/components/featureReview/*`, `FeatureReviewPage.tsx`, `FeatureReviewPrintPage.tsx`, `App.tsx`, `admin.css`, `pageHelp.ts`, tests, `docs/research/feature-review-2026-12.md`. **Before → after:** 15 features scored, no impact → 21 features in depth with simulated impact, mockups and a PDF. **Revert:** `git revert --no-commit 7da3181 && git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U254-7da3181.patch`. |
| U255 | `bd0ad4d` | 2026-12-10 | Roadmap v3: Aurelia Pro (corporate wellness) as a planned track, staging only (`RELEASES.roadmap`) (J344), the business owner's A35 / O32. **Ask:** add Aurelia Pro / Corporate Wellness (B2B) to the Roadmap as its own track (not only the worst-case "pivot to employers"), researched against competitor B2B offers, in every view; Pro goals in productGoals; an optional HR dashboard mock plan; the proposal markdown, A35 status, version chip and help text. **Interpretation:** a fifth lane `pro` in `LANES` with deliverables in every phase, 8 bars and 10 dependencies (none on the critical path), a RACI row; `PRO_TRACK` per phase (offer, ICP with HR or People lead as buyer, price ranges, sales motion design partners → paid pilots → contracts, gate with KPIs, dependencies, team, budget inside the phase budget: $3k–10k, $5k–15k, $40k–110k, $120k–350k); `PRO_COMPETITORS` (Headspace for Work, Calm Business, Modern Health, Spring Health, Unmind; public estimates with links, no vendor list prices); `PRO_BRANCHES` (long sales cycles, privacy, low seat activation; trigger, warning, contingency, owner, impact); `PRO_GTM` (HR communities, LinkedIn, design partners, brokers and platforms); Pro gates drawn on the Pro lane's third row (Gantt) and as cards per phase (phone); the Gate 2 branch now reads "Lead with Aurelia Pro". Pricing hypotheses $2–4 per eligible employee a month or $6–10 per activated seat, paid pilot $5k–15k. Four goals in a new `b2b` group: seat activation 30/35/40% (guardrail 15%), monthly active seats 20/20/25%, pilot to paid 50% (guardrail 25%), renewal intent 70% (guardrail 50%); the 30% and 70% were already the roadmap's employer numbers and those strings now read from the goals. **Files:** `src/admin/data/roadmap.ts`, `productGoals.ts`, `productGoalsLive.ts`, `roadmapPro.test.tsx` (new), `productGoals.test.ts`, `elementVersions.ts`, `pageHelp.ts`, `src/admin/pages/RoadmapPage.tsx`, `ProductGoalsPage.tsx`, `src/admin/components/ProDashboardWireframe.tsx` (new), `docs/research/aurelia-roadmap-proposal.md` §7, `docs/briefs/EUGENE-CONTEXT.md` (A35). **Before → after:** employers only as a worst-case branch and one pilot cohort → a planned Pro track in all six views with gates, KPIs, pricing, risks, B2B goals and an HR dashboard mock plan; Roadmap chip v2 → v3. **Revert:** `git revert --no-commit bd0ad4d` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U255-bd0ad4d.patch`. |
| U256 | `c06d035` | 2026-12-10 | Roadmap export: Export PDF report, CSV downloads and a static PDF, staging only (`RELEASES.roadmap`) (J345). **Ask:** an Export PDF on the Roadmap (A4 print view, no admin chrome, `window.print()`) with cover, summary, timeline on a landscape page, a page per phase, Aurelia Pro, marketing, risks and branches, milestones, metrics and decisions in about 20–30 pages; Download CSV for milestones and metrics; a static PDF from Playwright; tests. **Interpretation:** copy the Feature review's approach (portal outside AdminLayout, `body:has(.frp) #root` hidden, `.frp-page` break rules) and add a `rmp` layer in `admin.css`: a named landscape page for the timeline (Chromium lays every page out at the first page's width, so the landscape page sets its own 285mm width) and a 12mm portrait page. The Gantt moves out of `RoadmapPage.tsx` into `components/roadmap/Gantt.tsx` (clicks optional) with the shared formatters in `format.ts`, so the page and the report draw one timeline; the Gantt's last gate label now flips left when it would run off the chart. CSV in `data/roadmapExport.ts`: quoted fields, CRLF, a UTF-8 byte-order mark; milestones = every item plus a row per gate (BARS + PHASES rows), the phase is the one the item ends in; metrics = 6 consumer + 4 Pro rows. Everything is read from `data/roadmap.ts`. **Files:** `src/admin/pages/RoadmapPrintPage.tsx` (+ test), `src/admin/components/roadmap/Gantt.tsx`, `format.ts`, `src/admin/data/roadmapExport.ts`, `RoadmapPage.tsx` (Export PDF in the header, Download CSV in Milestones and Metrics), `App.tsx` (route behind `RELEASES.roadmap`), `admin.css`, `elementVersions.ts` (Roadmap v4), `pageHelp.ts`, `scripts/report/roadmap-pdf.mjs`, `docs/reports/2026-12-10-roadmap.pdf`. **Tests:** the print route renders every section, the Gantt with 4 gates, 7 branches, 4 Pro gates and all bars, and no internal ids; the milestones CSV has the five-column header and BARS + PHASES rows; the metrics CSV has 10 rows. **Verified:** typecheck, lint and all 944 tests; the PDF read page by page as PNG; the button at 1280 and 402px with no horizontal overflow. **Revert:** `git revert --no-commit c06d035` then `git checkout HEAD -- docs/`. Patch: `update-log/patches/U256-c06d035.patch`. |
| U257 | `6b8f94e` | 2026-12-10 | Weekly delivery report PDF (J346). **Ask:** a PDF for the business owner on the week's 7 items with fresh screenshots. **Files:** `scripts/report/build-weekly-delivery.mjs`, `scripts/report/weekly-delivery-data.json`, `docs/reports/2026-12-10-weekly-delivery.pdf`, `docs/reports/weekly-2026-12-10/*.webp`. **Before → after:** no weekly report → 11-page A4 PDF. **Revert:** `git revert --no-commit 6b8f94e` then `git checkout HEAD -- docs/` (patch excludes the binaries). |
| U258 | `d8e91f3` | 2026-12-10 | Handoff snapshot of 10 Dec and the approval of the recommended features (J347; A99, O59). **Ask:** make all memory and context complete, very detailed and current for a possible hand-over to another AI, then push; record the business owner's approval of the recommended features and set their status to Approved. **Interpretation:** the 9 Dec snapshot is the template; the new file is built from the code and the logs (page inventory from `AdminLayout.tsx` and `App.tsx`, numbers from a throwaway extractor, A-rows generated from EUGENE-CONTEXT §0, WIP branches from `git show`). No existing status value fitted "approved" on the What's next loop (proposed, in-build, shipped-sim, met, not-met), so one was added; the Feature review's `status` is existing / new, so it gets an `approved` field set on the top seven (not derived from the ranking, which can drift). The Must "accounts that keep history" is not in the top seven and is flagged as a question. **Files:** `docs/HANDOFF-AI-2026-12-10.md` (new), `docs/HANDOFF-AI-2026-12-09.md` (pointer), `CLAUDE.md`, `docs/AI-KNOWLEDGE.md`, `docs/HANDOFF.md` (§4, §9 numbering, §17), `docs/briefs/EUGENE-CONTEXT.md` (A99, row 63, decision row), `docs/WORK-JOURNAL.md` (O59), `src/admin/data/productGoals.ts`, `whatsNext.ts` (+test), `featureReviewV2.ts` (+test), `src/admin/components/FeatureLoopReport.tsx`, `featureReview/FeatureTable.tsx`, `src/admin/pages/FeatureReviewPage.tsx`. **Before → after:** nine memory files, a 9 Dec snapshot, features Proposed → one 100 KB snapshot, the seven features and the top seven Approved, next to build. **Revert:** `git revert --no-commit d8e91f3` then `git checkout HEAD -- docs/`. | [patch](patches/U258-d8e91f3.patch) |
| U259 | `ecc6e53` | 2026-12-10 | One `.md` file per request, `docs/requests/` (J348), docs plus one test. **Ask:** every request or change must have its own `.md` file so other people and agents can read it; backfill J300 onward; enforce it; record the rule. **Interpretation:** the file is named after the journal id (`J###-<slug>.md`) so the three ledgers share one key; older entries (J001 to J299) get generated stubs because that was cheap and a half-empty folder would invite the rule to be skipped; the test is enforced from J300 on, as asked, because the stubs carry no detail. The files were generated by a throwaway script from the journal, update log, CHANGE-LOG and `git log` (not committed), titles for J300 onward written by hand; a sanitising pass replaced personal names and an AI model name in old rows with role names. **Files:** `docs/requests/README.md`, `INDEX.md`, 344 `J###-*.md`, `src/guides/records.test.ts` (3 tests), `CLAUDE.md`, `docs/AI-KNOWLEDGE.md`, `docs/HANDOFF.md`, `docs/HANDOFF-AI-2026-12-10.md`. **Before → after:** per-request detail only in four ledgers and a chat → one readable file per request, an index, and a test that fails without it. **Verified:** typecheck, lint, `npx vitest run src/guides --maxWorkers=2`. **Revert:** `git revert --no-commit ecc6e53` then `git checkout HEAD -- docs/`. | [patch](patches/U259-ecc6e53.patch) |
| U260 | `e2ddf98` | 2026-12-10 | Approved features, model side (J349; A99). **Ask:** build the seven approved What's next features as pure tested modules (part 1 of 2, no consumer screens) and make the models read a shipped state so the scores move only as far as the built work earns. **Interpretation:** “shipped (sim)” = the module exists and the simulation reads it; a feature is Met only when its own “done when” is reached in what can be computed today; scores move only through rules the scorer already named (the missing contraindication list, the fixed slot, the fallback), never by a new assumed bump; production readiness reads no design-side change. **Files:** new `src/admin/data/flipPlans.ts`, `briefMatch.ts`, `safetyScreen.ts`, `firstChapter.ts`, `checkInSteer.ts`, `pacing.ts`, `wrapped.ts`, `approvedFeatures.test.ts`, `src/brain/index.ts`, `src/admin/components/ShippedReport.tsx`, `FlipPlansPanel.tsx`, `SafetyScreenDemo.tsx`; changed `productGoals.ts` (`SHIPPED`), `productGoalsLive.ts` (`shippedResults`, `shippedBeforeAfter`), `simulationQuality.ts` (shipped options, brief matching), `brainReadiness.ts` (`READINESS_BEFORE`, `SHIPPED_JUDGEMENTS`, v6), `predictions.ts` (`shippedForecast`), `wellnessSim.ts`, `champions.ts`, `chapters.ts`, `stateFlipDepth.ts`, `whatsNext.ts`, `src/chat/proactive.ts`, four admin pages and tests. **Before → after:** quality 66 → 74, fit 67 → 85, safety 89 → 97, effort 74 → 84, satisfied 41% → 80%, thinking 67 → 69, design maturity 49 → 52, plans 1 → 4, production 2 → 2, North Star 35 → 35. **Revert:** `git revert --no-commit e2ddf98` then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U260-e2ddf98.patch) |
| U261 | `8a5b50a` | 2026-12-10 | Design v10: the approved features on screen (J350; A99), staging only, `RELEASES.uiV10`, `useV10()` (= `useUiVersion() >= 10 && RELEASES.uiV10`); v1–v9 unchanged. **Ask:** part 2 of 2, consumer screens for the seven approved features. **Interpretation:** render time on the wait is drawn from the Fast preset's P50/P95 (nothing generated yet; a catalogue recording stands in); the simplified player has no sheet, so the check-in brings a portalled one; health notes live in Settings; the recap uses own check-ins from three a month, else a labelled example month. **Files:** new `src/v10/*` (lazy-only screens + `store.ts`, `useV10.ts`), `src/brain/appHelpers.ts`, `src/admin/pages/V10BeforeAfterPage.tsx`, `src/admin/data/v10Features.ts`, `src/versions/v10.test.ts`, `src/v10/v10.test.ts`, `public/versions/v10/*.webp`, `docs/research/v10-approved-features.md`; changed eight pages, `ProactiveMessage`, `JourneyV8` (`recap` prop), `versions.ts`, `releases.ts`, `versions.css` (every v9 selector widened to 10), `App.tsx` (`/help-now`, `/admin/versions/v10`), `AdminLayout.tsx`, `productGoals.ts` (`SHIPPED[].ui`), `productGoalsLive.ts`, `ShippedReport.tsx`, catalogue, v8/v9/previews tests, CLAUDE.md. **Before → after:** words at 402 Settings 18 → 104, player 8 → 33, chat 93 → 80, Me 23 → 19, Create 1,007 → 1,053; scores unchanged (North Star 35, quality 74, production 2); main entry 383,991 → 386,614 bytes. **Revert:** `git revert --no-commit 8a5b50a` then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U261-8a5b50a.patch) |
| U262 | `cb37de6` | 2026-12-11 | Scores computed on design v10 (J351; A99). **Ask:** the product owner: the scores must be computed from v10, the newest design with the approved features; the buyer agents read production v3 (staging v5), so v10 moved nothing. **Interpretation:** v10 becomes the default “current design” for every score, production v3 (staging v5) stays beside it as “Live on production (v5)”; each v10 screen is described from `src/v10/` and the previews (`V10_OFFERS`) and credited only for what it does; mock screens (no real generation, example readings, example month, unreviewed AI-labelled rules) count at half weight (`MOCK_WEIGHT`) and never improve a step; production readiness reads only real things. **Files:** `buyerSim.ts` (`ScoreDesign`, `CURRENT_DESIGN`, `LIVE_DESIGN`, `V10_OFFERS`, `MOCK_WEIGHT`, v10 walk), `businessFunnel.ts`, `productGoalsLive.ts` (`currentValues(design)`, `northStarNow(design)`, `designComparison`, `shippedResults` on v10, `shippedBeforeAfter` v5 → v10, `modulesBeforeAfter`, iteration entry), `simulationQuality.ts` (`design`, `SCREEN_CREDITS`), `predictions.ts` (design-aware starts, no double count of shipped uplift on v10), `brainReadiness.ts` (`V10_JUDGEMENTS`, `READINESS_CONFIG` v7, `READINESS_CONFIG_V5`, `readinessOn`, history v7), `productGoals.ts` (comment), new `DesignCompare.tsx`, `GoalsStrip.tsx`, `ShippedReport.tsx`, `ProductGoalsPage.tsx`, `PredictionsPage.tsx` (design selector), tests (new `scoringDesign.test.ts`; `approvedFeatures`, `simulationQuality`), `docs/research/scoring-by-design-version.md`. **Before → after (v5 → v10, simulated):** North Star 35 → 61, activation 88.9% → 88.9%, completion 53.1% → 62.5%, D7 6.5% → 10.4%, D30 2.6% → 4.4%, feels better 54.5% → 58.4%, very disappointed 43.3% → 51.2%, Plus at the limit 9.0% → 12.8%, says yes to paying 2.8% → 8.3%, free limit 15.2% → 21.9%, simulation quality 74 → 77, thinking 69 → 70, design maturity 52 → 53, production 2 → 2; predictions mean chance 13% → 21% (today), 25% → 34% (end); verdicts unchanged (1 Met, 6 Not met). **Revert:** `git revert --no-commit cb37de6` then `git checkout HEAD -- docs/`. | [patch](patches/U262-cb37de6.patch) |
| U263 | `27d89ab` | 2026-12-11 | Dashboard: four validation sections (J352; A100), staging only (`RELEASES.dashValidation`). **Ask:** the product owner: add simulated market validation, UX readiness, persona satisfaction and feature readiness to /admin/brain-dashboard, each computed by real deterministic simulation from the existing models, design v10 by default with production v5 beside it, an i drawer per section, an Export PDF for market validation, calibration against published benchmarks. **Done:** `marketValidation.ts` (a seeded 37-day journey for the 1,000 persona v5 agents: open, play or skip, check in, feel better, pay at the free limit, churn; 20 seeds, P10–P90; targets from productGoals; 12 safety probe briefs; calibration of a generic meditation app to Adjust D1/D7/D30 and RevenueCat download-to-paid, factor 0.48, mean absolute error 0.47 pts, all within tolerance; sensitivity ±25%), `uxReadiness.ts` (402px words against v9 and a static scan of `src/v10/`), `personaSatisfaction.ts`, `featureReadiness.ts`; `components/dashboard/ValidationSections.tsx`; print route `/admin/brain-dashboard/market-validation/print`. **Results (simulated):** 4 of 6 pass on v10 and on v5 (v10 very disappointed 68.0%, D7 36.8%, D30 16.0%, feels better 71.3% pass; pays 13.0% and safety misses 2 fail; v5 49.3%, 26.4%, 8.2%, 63.6% pass, 11.6% and 12 misses fail); UX readiness 81; persona satisfaction +3 per persona v5 → v10; no feature has a backend or a review. | [patch](update-log/patches/U263-27d89ab.patch) |
| U264 | `6372222` | 2026-12-12 | Design v11, v11 Dashboard scoring, and Design v12.1–12.4 app-wide luxury minimalist explorations (J358), staging only (`RELEASES.uiV11`, `RELEASES.uiV12`). v11 becomes `CURRENT_DESIGN = 11` (6/6 simulated market validation, North Star 68/90, simulation quality 79, UX readiness 80, 7/125 StateFlip plans, real recap & `.ics` reminder, production readiness 2). v12.1–12.4 redesigns pre-login Home, Sign In, Auth/Onboarding tokens, Today, Discover, Chat, Progress, Player, Me, Library, Session Detail, Upgrade, Daily Check-in, and frosted TabBar in light travertine (`12.1`/`12.3`) and full obsidian dark (`12.2`/`12.4`) with 10 bespoke editorial `.webp` photos (no people on personal surfaces) and procedural golden WebGL constellation in `12.4`. | [patch](update-log/patches/U264-6372222.patch) |
| U265 | `e17da36` | 2026-12-14 | Design v13, AI Brain v9 (96%), Competitor Research PDF, unified Changelog and Report Charts (J359), staging only (`RELEASES.uiV13`; v1–v12 and production unchanged). **Ask:** v13 off v8 across Create/Home, Discover, Library, Session Detail and Progress; AI Brain to at least 95% without touching the consumer app; Competitor Research report and PDF; v13 before / after with real screenshots; one Changelog page; charts on every report. **Results:** thinking 70 → 96, built 53 → 73, AKP backend 95 → 100, StateFlip chapter plans 7 → 125 of 125 (118 model-composed, awaiting wellness review), simulation quality 79 and production 2 unchanged; 132 files. **Revert:** `git revert --no-commit e17da36` then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U265-e17da36.patch) |
| U266 | `a760bbe` | 2026-12-15 | Admin sidebar: Changelog with `v13` badge directly under Start here (J360), staging only. **Ask:** the v13 versioning menu was not visible. **Before → after:** Changelog sat inside the Reports group, off screen when Overview or Reports was open → second item under Start here with a gold `v13` badge. **Files:** `src/admin/AdminLayout.tsx`. **Revert:** `git revert --no-commit a760bbe` then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U266-a760bbe.patch) |
| U267 | `2392e0b` | 2026-12-15 | Design v13 Me cover in Aurelia's light tone (J361; A101), staging only (`useV13()`). **Ask:** the v12 Me cover layout, but white with the gold → orange gradient. **Before → after:** v8 avatar + stats + Share and coin pill → cover photo (sanctuary colonnade, soft scrim, gold wash), avatar on a gold ring, This month (chapters · minutes from `aurelia.journey` check-ins) and Working on (the plan's StateFlip, default Good sleep) cards, a gold edit button to Settings; the account list kept. **Files:** `src/v13/MeCoverV13.tsx`, `src/v13/meCover.ts` (+ test), `src/pages/ProfilePage.tsx`, `src/versions/versions.ts`, `public/versions/v13/me.webp`, `before-me.webp`. **Revert:** `git revert --no-commit 2392e0b` then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U267-2392e0b.patch) |
| U268 | `73b048d` | 2026-12-15 | Design v13 Home: "Your numbers" for signed-in people (J362; A102), staging only (`useV13()` and signed in). **Ask:** the v12.4 Today "Your numbers" on v13 Home, light and gold, not dark. **Before → after:** next-chapter card then the composer → next-chapter card, then one white card of four rows (How you left `n of 5` with its mood word, the latest tinted by the gold gradient; Change per chapter in mood steps with a gentle word: lifting, steady or a softer stretch; Time for you and Chapters this month, the same as Me) with gold glyphs and a gold See all to Progress, then Need someone now? and Explore other sessions, then the composer. **Files:** `src/v13/HomeNumbersV13.tsx` (lazy), `src/v13/homeNumbers.ts` (+ test), `src/pages/HomePage.tsx`, `src/versions/versions.ts`, `public/versions/v13/home-numbers.webp`, `before-home-numbers.webp`. **Revert:** `git revert --no-commit 73b048d` then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U268-73b048d.patch) |
| U269 | `372751b` | 2026-12-15 | Design v13 Progress → Overview as one calm story (J363; A103), staging only (`useV13()`). **Ask:** less widget dashboard, wellness-app copy. **Before → after:** horizon toggle + Story pill + headline + Synthesised line + Now 59/100 + points pill + 0–100 chart + guide + journey/quick-chat card + pillars + patterns + toolkit + nudge + full trajectory → greeting, soft number-free curve, two facts, one Continue, a tiny source note. **Files:** `src/v13/CalmOverviewV13.tsx`, `src/v13/calmOverview.ts` (+ test), `src/v13/ProgressV13.tsx`, `src/pages/WellnessPage.tsx`, `src/v13/v13.test.tsx`, `src/admin/data/v13Brief.ts`, `src/versions/versions.ts`, `public/versions/v13/*progress-overview*.webp`. **Revert:** `git revert --no-commit 372751b` then `git checkout HEAD -- docs/`. |
| U270 | `3208a42` | 2026-12-15 | Design v13 Discover: the business owner's film in the hero card (J364; A104), staging only (`useV13()`). **Ask:** replace the hero card's poppies photo with the business owner's video, their image as the poster. **Before → after:** photo of yellow poppies linking to `/chat` → the business owner's poster (eyes above gold-and-orange embroidery) with the same play disc; tap plays the 63.5 s film inline with sound and native controls. **Media:** `public/media/v13/discover-hero.mp4` (720×406 h264 CRF 26, faststart, AAC 128k, 5.9 MB, from 13.8 MB), `discover-hero-poster.webp` (1344px, 103 KB); `preload="none"`; never precached (`globIgnores` `media/**`). **Files:** `src/v13/DiscoverHeroVideoV13.tsx`, `src/v13/discoverHeroVideo.test.tsx`, `src/pages/ExplorePage.tsx`, `vite.config.ts` (`globIgnores` + `media/**`), `src/versions/versions.ts`, `public/media/v13/discover-hero.mp4`, `discover-hero-poster.webp`, `public/versions/v13/discover-hero.webp`, `before-discover-hero.webp`. **Revert:** `git revert --no-commit 3208a42` then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U270-3208a42.patch) |
| U271 | `6cae667` | 2026-12-15 | Handoff snapshot of 15 Dec (J367), docs only. **Ask:** make the snapshot fully current for a possible hand-over to another AI. **Before → after:** `docs/HANDOFF-AI-2026-12-10.md` was the newest cold-start file (through J352 / U263) → `docs/HANDOFF-AI-2026-12-15.md` (about 127 KB, through J364 / U270, self-contained, current numbers verified against the code, ledger A1 to A105, open items, pending decisions, next steps) and the 10 Dec file carries a pointer to it; CLAUDE.md's cold-start line points to the new file. **Files:** `docs/HANDOFF-AI-2026-12-15.md`, `docs/HANDOFF-AI-2026-12-10.md`, `CLAUDE.md`; the records (J365 to J367, A105, HANDOFF §4 and §17, AI-KNOWLEDGE, CHANGE-LOG, INDEX) are in the logging commit that follows. **Revert:** `git revert --no-commit 6cae667` then `git checkout HEAD -- docs/`. | [patch](patches/U271-6cae667.patch) |
| U272 | `49567d2` | 2026-12-15 | Design v13 Home Recent chats, Your numbers at the end, Journey pop-ups (J368), staging only (`useV13()`). **Ask:** move Your numbers to the bottom as on v12.4; Recent = recent chats; Journey details in a pop-up with Go to chat. **Before → after:** Your numbers above the hero → after the suggestions, last on the page; Recent = 3 catalogue sessions with creator avatars → your last 3 chats from `aurelia.v13.recentChats` (or one quiet line); Journey accordions (card, dip pattern, full trajectory) → rows that open `V13Dialog` with Talk about this in chat. **Files:** `src/v13/recentChats.ts` (+ test), `src/v13/RecentChatsV13.tsx`, `src/v13/V13Dialog.tsx`, `src/v13/journeyDetail.ts`, `src/v13/journeyDialog.test.tsx`, `src/v13/ProgressV13.tsx`, `src/pages/HomePage.tsx`, `src/pages/ChatPage.tsx`, `src/v13/v13.test.tsx`, `src/versions/versions.ts`, `src/admin/data/v13Brief.ts` (+ test count), `public/versions/v13/{home-numbers,home-recent,before-home-recent,journey-popup,before-journey}.webp`. **Revert:** `git revert --no-commit 49567d2` then `git checkout HEAD -- docs/`. |
| U273 | `a6c9856` | 2026-12-15 | Design v13 Home and Progress: fixed-height hero, no feeling shelf, Example numbers, About as a caption (J369), staging only (`useV13()`). **Ask:** remove the Start from a feeling shelf; fixed hero height; sample numbers before real data; About this as plain caption. **Before → after:** chips then six photo cards (Sleep · Let the day go, Breathe · Three slow minutes, ...) → chips then Recent / Quick Start; the personal line only when signed in and free to wrap, the headline one or two lines by width → the line always there (no name when signed out), `h-18` with `truncate`, the headline `line-clamp-2 min-h-[2lh]` with a break after the cycling word (measured 18px + 64px at 402 and 1280, signed out, signed in, long line, every word); Your numbers with dashes → "Example" chip and 4 of 5 pleasant · +0.5 lifting · 42 min · 6 chapters from `v13SampleNumberRows()` until a check-in exists; "About this" button → the sentence as 12px caption under Watch your month. **Files:** `src/pages/HomePage.tsx`, `src/v13/homeNumbers.ts` (+ test), `src/v13/HomeNumbersV13.tsx`, `src/v13/CalmOverviewV13.tsx`, `src/v13/v13.test.tsx`, `src/v13/StartFromFeelingV13.tsx` (deleted), `src/versions/versions.ts`, `src/admin/data/v13Brief.ts`, `public/versions/v13/{create,home-numbers,progress-overview-calm}.webp`. **Revert:** `git revert --no-commit a6c9856` then `git checkout HEAD -- docs/`. | [patch](patches/U273-a6c9856.patch) |
| U274 | `3ab8bab` | 2026-12-16 | Design v13 Progress as Overview + Journeys with Aurelia's voice, and a Summary for every chat (J370; A106), staging only (`useV13()`). **Ask:** the business owner found Journey and Plan duplicated and Progress overwhelming. **Before → after:** four tabs, journeys twice with /100 scores, ×, Open in Chat, a switcher under the title → Overview (What I noticed, Did I get that right?, What I'll adjust next, one next step, a quiet Data sources row) and Journeys (one check-in row, one card per journey with Continue, details in a pop-up); Preview state menu at the foot; a Summary pop-up from the chat header and each Recent row. **Revert:** `git revert --no-commit 3ab8bab` then `git checkout HEAD -- docs/`. |

---

# Appendix A · The rulebook: every rule of the game, with its source

§2 is the short version. This is the complete set: every rule that governs how
work is done here, where it came from, and why. When two rules seem to
conflict, the **session owner's explicit words in the current request win**,
then this list, then `CLAUDE.md`'s conventions, then your own judgement.
Record any such conflict in the journal.

### A.1 Working with the session owner

| # | Rule | Source |
| --- | --- | --- |
| A1.1 | Reply in **Indonesian**. Write deliverables meant for others (reports, PDFs, user updates, WhatsApp texts) in **English**, in plain language. | Session practice; J048 ("buatkan dalam bahasa inggris") |
| A1.2 | Think and answer as a **senior PM / product designer**. Flag what is missing, not only what was asked. | J011 (standing instruction) |
| A1.3 | When a request is abstract or incomplete, **do not block on questions**. Choose the most reasonable interpretation, act, and state the assumption, in the reply and in the U-entry's **Interpretation**. Ask only when the answer would change what you build and no sensible default exists. | Practice since J023; e.g. U055's prod v1/v2 mapping |
| A1.4 | Read forwarded screenshots closely. The red markings are the request, and Eugene's WhatsApp lines are the brief. | J030, J054 |
| A1.5 | Give a short status in chat and put the detail in the logs. Offer the decisions that remain as a short numbered list. | Practice |
| A1.6 | Send files with the send-file tool (`display: render` for PDFs). Also give the GitHub link to the file on `web_app`. | J040 (the PDF would not open), the owner report |
| A1.7 | "Try again" with no context after a session restart means: re-check the state and restate the result, then ask what was meant. | J033 |

### A.2 Recording everything

| # | Rule | Source |
| --- | --- | --- |
| A2.1 | **Every request gets a J-entry**, questions included. "Setiap hal kamu harus catat dalam sebuah md, tidak boleh terlewatkan." | J021, 2026-10-20 |
| A2.2 | Every code change gets a **U-entry**, a **patch file** and a **CHANGE-LOG** entry, in the same push as the code. | `CLAUDE.md` · Update log |
| A2.3 | Write down what was **answered or proposed**, not only what was done. The reasoning is what gets lost. | Journal rule 3 |
| A2.4 | Anything waiting on a decision goes into **Open items** and stays until decided. Record the decision in the entry that made it. | Journal rule 4 |
| A2.5 | **No secrets** anywhere in the repo: passwords, Figma pairing codes (they expire in 5 minutes), tokens. Log that a code was issued, never the code itself. | Journal rule 5; J016/J017/J022/J024/J045 |
| A2.6 | Log ambiguous asks with the verbatim request and the interpretation, so a single update can be reverted on its own (`git revert --no-commit <sha> && git checkout HEAD -- docs/`). | `CLAUDE.md` · Update log |
| A2.7 | A design-token change is also logged in `docs/DESIGN-SYSTEM-HISTORY.md`. | `CLAUDE.md` · tokens |
| A2.9 | **Every request and change is also in `HANDOFF.md` §17**, in the same push; §4 is updated when the state moves. A test fails the build otherwise. | Owner, 17 Nov 2026 (J109) |
| A2.8 | Update `PRD.md` / `FOR-*.md` in the same commit when behaviour they describe changes. Update `HANDOFF.md` §4 whenever production moves or the state changes materially. | `CLAUDE.md` · other documents; this file |

### A.3 Branches and releases

| # | Rule | Source |
| --- | --- | --- |
| A3.1 | Work happens on `web_app`. **`admin_cms` is fast-forwarded to it after every push.** A divergence is a mistake. | `CLAUDE.md` |
| A3.2 | **Production (`web_prod`) moves only when the session owner asks**, by `--ff-only`. Never because work looks finished. Never commit on it. If ff fails, stop and report. | `CLAUDE.md` (standing instruction from the product owner) |
| A3.3 | Production's design version and offered versions (`PRODUCTION_VERSION`, `PRODUCTION_VERSIONS`) change only on request. | U020, U052, U054, U055 |
| A3.4 | Never promote a red CI run. Check CI for the pushed SHA after every push. | `CLAUDE.md` · Running it |
| A3.5 | `package.json` `version` is bumped only when someone names a release. The SHA is the truth. | `CLAUDE.md` |
| A3.6 | No pull requests unless asked; push directly. Commit messages end with the session's attribution trailer, and **no model identifier** goes in commits, code or docs. | Session environment rules |
| A3.7 | A new or changed shared component should get a story on `storybook` soon after it lands. That branch is currently behind (§4). | `CLAUDE.md` |
| A3.8 | The web app is the reference; Flutter follows. A change to a shared shape (type scale, 20px gutter, brand vectors) must be carried to `mobile_app`, and logged as a gap if it is not. | `CLAUDE.md`; O7 |

### A.4 Design and layout

| # | Rule | Source |
| --- | --- | --- |
| A4.1 | **The mobile layout (below `lg:`, 402px) is frozen** unless the user explicitly asks for a mobile change. Desktop work goes in `lg:` utilities and is checked at 402px. | `CLAUDE.md` (standing rule) |
| A4.2 | **New ideas go into a new design version first. Never dirty an earlier version** ("jangan sampai mengotori v2"). Change several or all versions only when the request says so (e.g. U043, U056 "untuk semua versi"). | J042; `CLAUDE.md` · Design versions |
| A4.3 | "No visible change" is proved with **pixel-identical screenshots**, before vs after, for every affected version and width. | J035, J042, J049, U056 |
| A4.4 | Figma variables are the source of truth. `tokens.css` is generated and never edited by hand. `radius/20` and `radius/48` stay raw values, with no invented tokens. | `CLAUDE.md` · tokens |
| A4.5 | Read specs from the Figma file itself (Figma bridge), not from screenshots. Where Figma contradicts itself, build the consistent version and **flag the Figma problem** to the owner. | J019, J023, J026 |
| A4.6 | Use Lucide icons, Mulish, the gold/espresso palette, Unsplash covers and light only. The `design-taste-frontend` skill's Aurelia overrides win over its upstream rules. | `CLAUDE.md` · conventions |
| A4.7 | Never run Prettier. | `CLAUDE.md` |

### A.5 Product principles that came out of the research (treat as rules)

| # | Principle | Source |
| --- | --- | --- |
| A5.1 | **Never show a person numbers that are not theirs, or that nobody measured.** No invented progress, no "+3% since yesterday" before a first listen, no numeric health claims on cards. | Logic review H2 / decision 13; J039 F4; v5 interviews |
| A5.2 | **The first session must be theirs:** it uses their words, follows their goal, opens in their own conversation, and starts with no paywall. | J039 R1–R3, U050 |
| A5.3 | **The return loop:** it heard me → a promise (Chapter 2) → a cue (reminder) → proof from their own check-ins → a next goal. | J039 §1 |
| A5.4 | **Explain, don't score.** Progress is told in words; the detail and its basis are available on demand; every suggestion can say why. | J049 / v5 |
| A5.5 | **Ask before using data.** Data sources are off for a new account; a wearable is asked for once, with what it would read. | J039 F8/R9, U050, v5 |
| A5.6 | **Community without competition:** stories and shared journeys, no rankings; say what is shared and what stays private. | J049 / v5 |
| A5.7 | **Simplify what people see, not what the product can do:** show when needed, one main path, smart defaults, features behind flags, merge similar screens. | J013, J038 |
| A5.8 | Simplification alone barely moves retention. Relevance and continuity come first. | J039 (simplification alone: D7 3.8 → 4.0%) |
| A5.9 | **Real users outrank the simulation.** Read the model's ranking, not its decimals. | J040, J049 |
| A5.10 | Mental-health adjacency: a well-being concern is **flagged for a human**, never acted on automatically by Aurelia. Outcome figures are observational, not causal or clinical. | Logic review H1; U056 |
| A5.11 | Click insights store labels and positions, **never field values**. Production tracking needs a consent decision. | `CLAUDE.md`; logic review G4; O1 #15 |

### A.6 Engineering

| # | Rule | Source |
| --- | --- | --- |
| A6.1 | Use the U048 foundation: TanStack Query for server state, `requestJson` for HTTP, `lib/storage` for storage, `reportError` for errors, pure data outside component files. | `CLAUDE.md` · foundation |
| A6.2 | `npm run check` must pass (typecheck with `tsc -b`, oxlint with `--deny-warnings`, vitest). Add tests for new pure logic. | `CLAUDE.md` |
| A6.3 | Never put a non-route file directly in `api/` (Vercel makes it an endpoint). `vercel.json` takes no comments. | `CLAUDE.md` |
| A6.4 | Sheets and modals go through `createPortal`. | `CLAUDE.md` |
| A6.5 | `/__demo` stays outside the password and **must never be linked from the app**. The site lock defaults on, and is a courtesy, not security. | `CLAUDE.md` |
| A6.6 | Sign-in deliberately does not persist (until decision D2). Don't "fix" it without the decision. | `CLAUDE.md`; J039 D2 |
| A6.7 | Behaviour that looks arbitrary usually has a reason in `docs/PRD.md`. Read it before changing it. For example, the sign-in ask lands on send, and the password-reset confirmation never reveals whether an address exists. | `CLAUDE.md` |

### A.7 Reports and deliverables

| # | Rule | Source |
| --- | --- | --- |
| A7.1 | Reports for the owner follow **before → suggestion → now → impact**, with screenshots in pairs. | J047 |
| A7.2 | Every figure is tagged **Measured** (happened on the real app) or **Predicted** (model). Ranges are stated. | J047 |
| A7.3 | AI-produced analysis carries the label **"AI analysis · Based on Claude self-analysis and deep research"** and says how Claude did it (self-analysis, simulated research, deep research, build and verify). | J048 (Eugene wanted an AI analysis) |
| A7.4 | Each research document states what it **is not** (e.g. "a simulation ranks fixes and gives an order of magnitude; a real test replaces it"). | J039, J040 |
| A7.5 | User-facing material is warm, short and English, with the changes **marked in orange on real screenshots** (boxes drawn from measured element positions). Sample data is labelled as examples. | J058 |
| A7.6 | WhatsApp texts use single-asterisk bold and plain bullets, delivered in a copyable block. | J057 |
| A7.7 | Every report has an HTML source in the repo next to its PDF, plus its images. Owner reports are also a private claude.ai artifact. | J038–J058 |

---

# Appendix B · Research compendium: every result

Everything that was researched, measured or modelled, in order. The full
documents are in `docs/reviews/` and `docs/user-updates/` (§13). This appendix
holds enough detail to act on without opening them.

## B.1 Product logic review (18 Oct, J012): 43 findings, 15 decisions

Build reviewed: `7328ab6`, design v2.
- **Method:** code reading; the app driven at 402/540/1280px; cross-checked against the PRD and FOR-PRODUCT.
- **Severity:** 6 critical, 16 high, 14 medium, 4 low, 4 fixed in U037.
- **Kinds of finding:** *Broken* (the build contradicts itself), *Missing rule* (the UI implies an undecided rule), *Contradiction* (two decisions disagree).

**The five to decide first:**
1. What the free plan limits (A1, A2): the pause never lifts, and "new sessions are free" makes it unlimited.
2. One version model (B1–B3).
3. Recreate must fork the session on screen (C1).
4. What a lineage is made of (C3, C6).
5. What wins a challenge (F2).

**All findings** (ID · title · severity/kind):

| Area | Findings |
| --- | --- |
| A · Free plan and limits | A1 "paused until" never honoured (Critical, Broken) · A2 "new session is always free" makes the limit unlimited (Critical, Contradiction) · A3 what counts as a "send" is accidental (High, Missing rule) · A4 Upgrade has no defined benefit (High, Missing rule) |
| B · Versions and publishing | B1 two version systems (High, Broken) · B2 no numbering scheme (High, Missing) · B3 Publish while building (High, Broken) · B4 live vs current undefined (Medium) · B5 any cut playable by URL (Medium) · B6 what "published on" means (Medium) · B7 unpublish consequences (Medium) |
| C · Recreate and lineage | C1 player Recreate forks the wrong session (Critical, Broken) · C2 lineage steps are names, not sessions (High) · C3 "Recreated 9.8k" has no data (High) · C4 which version a fork uses (Medium) · C5 self-recreation and credit loops (Medium) · C6 coin sharing through lineage (High) |
| D · Cockpit | D1 only one conversation exists (High, Broken) · D2 hand-offs land in whatever thread is open (High, Broken) · D3 a build only progresses while watched (Medium, Broken) · D4 recommendations ignore the request; scores add up (Medium) · D5 "arrive applied" vs free choice (Medium, Contradiction) · D6 no failure states in the core loop (High) · D7 New Session stops what is playing (Low, Contradiction) |
| E · Playback | E1 what a "play" is (Medium) · E2 floating player lifecycle (Medium) · E3 every session is the same 10-second loop (Low, known) |
| F · Coins and challenges | F1 three currencies, no rules (High) · F2 what wins a challenge (High, Contradiction) · F3 how a session enters a challenge (Medium) |
| G · Accounts, data, trust | G1 open admin and open write endpoints (Critical, known) · G2 "is this mine?" decided by display name (High, Broken) · G3 session lifetime and sign-in (High) · G4 click insights need consent (Medium) |
| H · Claims and safety | H1 no safety path in a mental-health-adjacent chat (Critical) · H2 health outcomes shown as facts (Critical) · H3 publishing has no review (High) · H4 a switched-off signal (Medium) |
| I · Process | I1 staging opens on a different app than production (Low) · I2 web and mobile drift (Low) |
| Fixed in U037 | equal-height recommendation cards · lineage See All works and counts agree · the mini player can be closed · Details show publishing state and the creator's version history |

**The 15 decisions with recommended defaults** (open item O1; none formally
accepted yet):

| # | Question | Recommended default |
| --- | --- | --- |
| 1 | What the free plan limits | Builds per account per day (e.g. 5); conversation unlimited; resets at local midnight |
| 2 | What Premium adds | More builds per day, longer sessions, all voices, analytics |
| 3 | Version numbering | v1.0 first build, +0.1 per build, per session; a fork is a new session at v1.0 |
| 4 | Live vs current | Live changes only on (Re)publish; no publishing while building; non-live cuts are creator-only |
| 5 | Unpublish consequences | Recreations stay and keep credit; links say "no longer available"; earned coins stay |
| 6 | Fork source | Always the live version; record parent and version; no automatic updates |
| 7 | Lineage membership | Every step is a real session; private or deleted steps show "Private session" with credit kept |
| 8 | Lineage payouts | 70 / 20 / 10, at most 3 generations; no payout to yourself from your own chain |
| 9 | Conversation model | One conversation per session, listed under "Latest"; hand-offs open the right one |
| 10 | What a play is | ≥ 60 s or 25% of the session; once per listener per day for rankings |
| 11 | Challenge winners | Participants: personal streak and points. Creators: a board of challenge sessions ranked by qualified plays |
| 12 | One currency | Coins only, with a written earn/spend table; rename "pts" |
| 13 | Safety and claims | Crisis policy; no numeric health claims on cards until measured; clinical and legal review |
| 14 | Identity and lifetime | User ids; a 30-day rolling session; delete account keeps lineage credit as "Former member" |
| 15 | Analytics consent | A consent notice before click insights runs on production |

**Proposed session lifecycle:** Draft → Building vX (publish disabled) →
Ready vX → Published (live = vX) ⇄ Unpublished (forks keep credit). Editing a
live session builds vX+0.1 while live stays vX; Republish moves live; revert
moves current to an older cut.

## B.2 Beta simplification thinking (J013–J015)

- **Why Eugene raised the backend (J014):** today features cost nothing
  because everything is mock. With a backend, every visible feature needs
  backend work, a decided rule and user support, and too many features blur
  beta feedback. Simplification is about **backend scope and feedback
  quality**.
- **Proposed beta (J015, O2):**
  - **Keep:** Home Ask + feeling chips, the cockpit, the player + mini player, own Sessions, auth/settings/sign-out; Upgrade only once pricing exists.
  - **Merge:**
    - the deck into "applied by default + Change";
    - Quick Start into Ask + chips;
    - Progress + Details;
    - version history into a one-step undo.
  - **Hide behind flags:**
    - Publish, Recreate + lineage;
    - coins, credits and the invite reward;
    - challenges and the leaderboard;
    - Explore shelves, other people's profiles, Live Sessions;
    - Wellness scores and claims;
    - Notifications, Session settings, the promo banner, the 3D network.
  - **Effect:** the backend shrinks to accounts, conversations, builds, audio, simple history and limits, and the open decisions go from 15 to about 6.

## B.3 Simplification plan (25 Oct, J038) → built as D1–D7 in v4 (U051)

- **Method:** 23 v4 screens at 402px. Every element was counted and marked
  keep / merge / remove. The drafts are the live app edited in the browser.
- **Findings:**
  - 7 ways to start creating on Home.
  - 9 sections on signed-in Home, including the sign-up pitch.
  - Progress appears on 6 screens under 4 names.
  - The navigation is hidden in a drawer; coins sit in about 10 headers.
  - The chat has 3 ways to pick changes from 2 lists.
  - "Settings" titles 2 different screens; there are 3 session lists.
  - Edit/delete icons appear on others' sessions (a bug).
  - Notification filters duplicate the date headings.
- **Proposal:** four tabs matching Eugene's four core features. He named them as:
  - community AI generations incl. profiles → Discover;
  - the chat that builds chapters → Create;
  - analytics → Progress;
  - the ecosystem of third-party data sources → under Progress.
  - Me holds the account.
- **Decisions and what happened:**
  - **D1** four bottom tabs;
  - **D2** hide marketing on signed-in Home;
  - **D3** Data sources under Progress;
  - **D4** coins only in Me;
  - **D5** retire Insights (redirects to Session details / Analysis);
  - **D6** one list of changes in the chat (settles O12);
  - **D7** a Figma pass.
  - D1–D6 were approved and built in v4 (U051), with v2/v3 pixel-identical (88 pairs). **D7 is still open (O16).**
- **Not to be confused** with J039's D1–D5 (B.4) or day-1/7/30 retention.

## B.4 First-time-user retention simulation (25 Oct, J039)

**The brief (Eugene):**
- Give Claude the first-time-user retention metric.
- Simulate personas with different wellness needs on the current version, with a questionnaire sequenced like a real test.
- Answer two questions: "can a user have a simple flow to solve their wellness goal?" and "why will they return to build more and reach other goals?"
- Give the probability of return for each suggestion.

**Setup:**
- Build: staging v4 at `17053fa`, 402px, driven by Playwright.
- Each persona started from a fresh, signed-out browser and came in through a **different door**: typed on Home, a feeling chip, Quick Start Play, Sign in first, Create an account, or skipping onboarding.
- Retention = came back **and played or built**, as a share of all new users.
- Benchmarks (Health & Fitness apps, vendor roundups): D1 20–27%, D7 8–13%, D30 3–8%. No meditation-specific source was found. Aurelia, as a web app without push, starts below that band.

**The questionnaire (asked in order, in role, from what was on screen):**
- **A · Screener:** need, what they tried and why they stopped, time of day, motivation 1–5.
- **B · First look:** a 5-second test on Home (what it does, first tap, clarity 1–5).
- **C · The task:** "Get help with your need." Taps and waiting time were measured; Single Ease Question 1–7; was anything asked twice?
- **D · Onboarding:** relevance; understood you 1–5.
- **E · First result:** made for you 1–5; trust in the progress screen 1–5.
- **F · Value:** the Sean Ellis question (very / somewhat / not disappointed).
- **G · Return intent:** open tomorrow 0–100; what would bring you back; use it for another goal 0–100.
- **H · Diary:** simulated day 1 / 7 / 30, current build vs fixed build.

**Personas** (panel share; profile; door; key moments; scores):

| Persona | Share | Who | Door → taps to player | What happened | Ease · Made for me · Trust · Back tomorrow |
| --- | --- | --- | --- | --- | --- |
| **Maya**, 29 · sleep, racing mind | 25% | Designer in Jakarta; quit Calm after 2 weeks | Typed on Home → 14 taps | Asked her goal again; her sentence dropped; "Increase yellow" for sleep; "+3% since yesterday" before playing | 5/7 · 3/5 · 2/5 · 45 |
| **Raka**, 35 · work stress, skeptic | 20% | Founder, Apple Watch, distrusts "frequencies" | Sign in first → 14 | Signals on without consent; demo thread with a message he never wrote; "no spiritual stuff" → 432 Hz; invented 35% chart | 3/7 · 1/5 · 1/5 · 10 |
| **Sari**, 42 · anxiety, 5 minutes | 20% | Part-time working mother | Anxious chip → 13 | Off-topic reply; "Sleep meditation v1.3"; edit limit after 1 message | 4/7 · 2/5 · 2/5 · 30 |
| **Leo**, 22 · exam focus | 15% | Student, ~30 s patience | Quick Start Play → 12, **never heard audio** | Play → sign-in wall → onboarding → sleep chat | 2/7 · 1/5 · 2/5 · 15 |
| **Dewi**, 51 · experienced meditator | 10% | 3 years on Headspace, likely to pay | Skip onboarding → 6 | Others' sessions listed as hers; body-scan request → sleep meditation; edit limit | 5/7 · 2/5 · 2/5 · 35 |
| **Tom**, 38 · burnout, therapist referral | 10% | Cautious with data, follows instructions | Create account → 15 | Answered as if he asked about focus; "mostly silence" ignored; Conversation History on | 3/7 · 2/5 · 1/5 · 20 |

Means across the six:
- clarity 3.5/5, ease 3.7/7, understood 2.0/5, made for me 1.8/5, trust 1.7/5;
- "very disappointed" 0 of 6 (the product–market-fit bar is 40%);
- back tomorrow 26/100; second goal 18/100.

**Findings:**

| # | Finding | Hit | Fix |
| --- | --- | --- | --- |
| F1 | 5 of 6 doors land in the demo conversation (fake sleep score, a user line they never wrote) | 5/6 | R2 |
| F2 | Replies and builds ignore the goal; every build is "Sleep meditation v1.3" with yellow + less movement + 432 Hz | 6/6 | R3 |
| F3 | "Edits paused" after the first message | 3/6 | R2 |
| F4 | "Great Progress! +3% since yesterday" before the first listen | all who reached the player | R5 |
| F5 | Their words are asked for twice, then dropped | 3/6 | R1 |
| F6 | Quick Start Play plays nothing | Leo | R4 |
| F7 | Nothing asks them back; Home after session one = marketing page; notifications are invented | 6/6 | R6, R7 |
| F8 | Others' things shown as theirs; Connect sources on for a new account | 3/6 | R9 |
| F9 | Sign-in and sessions do not persist, so the build cannot measure retention | all, on day 1 | P0 / D2 |

**The answers:**
- **A simple flow?** A short one, yes: 6–15 taps, under a minute of waiting.
  One that solves the goal, no: relevance and continuity fail, not the step
  count.
- **Why return?** Today nothing asks them back. The loop needed is heard me →
  promise → cue → proof → next goal (A5.3).

**Recommendations R1–R10** (effort; contribution in percentage points of all
new users as Shapley values, D1 / D7 / D30):

| R | Change | Fixes | Effort | D1 | D7 | D30 |
| --- | --- | --- | --- | --- | --- | --- |
| R1 | One first message, in their words (onboarding pre-filled from what they typed; one Build button) | F5 | S | +1.0 | +0.4 | +0.2 |
| R2 | A fresh first thread; free limit only after the first session | F1, F3 | S | +1.8 | +0.7 | +0.4 |
| R3 | Build from the goal (reply, changes and title follow goal, length, voice, sound; respect "no …") | F2 | M | +1.9 | +0.9 | +0.4 |
| R4 | A Play that plays (preview before sign-in) | F6 | S | +0.9 | +0.3 | +0.1 |
| R5 | Honest day 0 + one-tap check-in ("How do you feel now?") | F4 | S | +1.3 | +0.8 | +0.5 |
| R6 | Chapter 2 reminder ("ready tomorrow — remind me at 22:30?") | F7 | M | +2.0 | +1.4 | +0.8 |
| R7 | Personal Home on return (tonight's chapter, what changed and why, a 5-night track) | F7 | M | +1.1 | +0.7 | +0.4 |
| R8 | Real progress from their own check-ins (and a wearable if connected) | F4 | M | +0.3 | +0.6 | +0.6 |
| R9 | Only their own things (empty states; Connect off) | F8 | S | +0.7 | +0.3 | +0.2 |
| R10 | Invite a second goal after three good chapters | — | S | +0.0 | +0.1 | +0.3 |
| | **All ten** | | | **+11.0** | **+6.2** | **+3.8** |

R6 is the strongest single fix but pays off only on top of R2, R3 and R5.
R1+R2+R3+R5+R6 alone gives D1 19%, D7 7.0%, D30 3.0%. Simplification adds
≈0.8 pt of D7 on top of the fixes and 0.2 pt without them.

**Predicted retention per persona (D1 · D7 · D30):**

| Persona | Current v4 | + 10 fixes | + fixes + simplification |
| --- | --- | --- | --- |
| Maya 25% | 18 · 6 · 2.3 | 30 · 13 · 7.1 | 32 · 14 · 7.9 |
| Raka 20% | 7 · 2 · 0.6 | 16 · 6 · 2.8 | 17 · 6 · 3.1 |
| Sari 20% | 12 · 4 · 1.3 | 22 · 9 · 4.6 | 23 · 10 · 5.2 |
| Leo 15% | 7 · 2 · 0.4 | 17 · 5 · 1.7 | 18 · 6 · 2.0 |
| Dewi 10% | 16 · 6 · 3.1 | 29 · 15 · 10.5 | 30 · 16 · 11.6 |
| Tom 10% | 12 · 4 · 1.9 | 25 · 13 · 7.9 | 26 · 14 · 8.8 |
| **Weighted** | **12 · 3.8 · 1.5** (finish 45%) | **23 · 9.9 · 5.4** (finish 56%) | **24 · 10.7 · 6.0** (finish 57%) |

**Model:**
- Per-persona stage probabilities (finish first session; D1 | finished; D7 | D1; D30 | D7):
  - Maya 60/30/32/40;
  - Raka 38/18/25/35;
  - Sari 45/26/30/38;
  - Leo 25/28/22/25;
  - Dewi 52/30/40/50;
  - Tom 45/26/36/46.
- Each fix multiplies the stages it affects.
- Combined lift = 1 + 0.45 × (product of multipliers − 1); the range uses 0.25–0.65.
- Stages are capped at 90%.
- Shapley values over all 210 orderings of the fixes.
- All scenarios assume persistence (D2).
- The scripts are archived in the repo:
  `docs/reviews/retention-sim-2026-10-25/simulation-scripts.txt`.

**Decisions proposed by J039, and their outcome:**
- **D1:** R1, R2, R3, R5, R6 first. *Done in v4, U050.*
- **D2:** persist sign-in and sessions for a test build. ***Still open.***
- **D3:** a calendar `.ics` reminder now, web push later. *Done.*
- **D4:** Quick Start plays before sign-in. *Done.*
- **D5:** the free limit counts after the first session. *Done.*

**The real test that replaces the simulation (not yet run):**
- 8–12 first-time people, two per need, who have never seen Aurelia.
- A 30-minute moderated session 1 with stages A–G, on their own phone, recorded with think-aloud.
- Then days 1–30 unmoderated, with three new events: `session_played`, `checkin_answered`, `returned`, plus an anonymous per-browser id.
- A one-question diary on days 1, 7 and 30.
- **Pass line:** D1 ≥ 25%, D7 ≥ 10%, D30 ≥ 5%, and ≥ 40% "very disappointed".

## B.5 Validity of the simulation (J040)

- **Valid:** findings F1–F9 and the tap counts. They were observed on the real
  build. How many people hit each one depends on the doors chosen.
- **Low validity:** the persona answers and the retention numbers. They were
  authored by Claude, anchored to vendor benchmarks, with ranges that are not
  confidence intervals, in a circular setup. **Use the ranking, not the
  decimals; run the real test.**

## B.6 Measured after U050 (re-run of the personas on the fixed v4)

| Persona | Before | After U050 |
| --- | --- | --- |
| Maya | 14 taps; her words lost; invented progress | **5 taps**; "Sleep better" built from her words; check-in and reminder |
| Sari | 13 taps; off-topic reply; paywall on message one | **6 taps**; "Feel calmer"; no paywall |
| Tom | 15 taps; answered as if about focus | **6 taps**; "Regulate my body" |
| Raka | Demo thread; watch and calendar "connected" | His own thread; nothing connected until he chooses |
| Dewi | Body-scan request → "Sleep meditation v1.3" | A body-scan session for her goal |
| Leo | Play → sign-in wall; never heard sound | Play plays straight away |

Headline (**Measured**):
- taps from typing to hearing 14 → 5;
- landed in someone else's conversation 5/6 → 0/6;
- first session built for the user's goal 0/6 → 5/5 (the sixth hears a preview).

## B.7 Second simplification audit (J043) → S1–S7 (open, O18)

- **Counts on v4 (21 screens):**
  - Create had 92 controls (26 cards × 3 actions + 6 chips); "Recent" showed others' sessions.
  - Discover had 149 controls, 2,613px and 7 sections (three shelves from the same catalogue, a hero next to the map).
  - Session details had 5 Recreate controls, 4 of them forking *other* sessions.
  - Progress showed a mock "Ocean Meditation · Great Progress 60%", contradicting the honest journey on Create.
  - Credits and Invite duplicate the referral block; Upgrade is a third page; Settings has "Credit Redemption".
  - Edit session's Add/Remove is a second way to change a session.
- **Proposals:**
  - **S1** Progress leads with the person's own journey (a truth issue).
  - **S2** card actions 3 → 2.
  - **S3** Discover shelves 3 → 1 with chips; drop the hero.
  - **S4** Create without category chips; Recent = own conversations.
  - **S5** Credits & plan absorbs Invite, Upgrade and Credit Redemption.
  - **S6** one Recreate on Session details; versions only on your own.
  - **S7** Edit session keeps rename + script; changes go through the chat.
- **Estimated effect:** Create 92 → ~25 controls; Discover 149 → ~70.
- **Status:** sent to users for feedback (J044). S1's intent was later
  delivered differently in v5 (progress in words).

## B.8 Production v4 re-scored against J039 (J046)

- **Status of each recommendation in v4:**
  - Done: R1, R2, R5, R7.
  - Partly done:
    - R3: the first build follows the goal; later replies are keyword rules.
    - R4: visitors only.
    - R6: a calendar file, not push.
    - R8: Progress is still demo data.
    - R9: notifications are still invented.
    - R10: a prompt after five chapters only.
- **Re-scored (weighted by how much is built), Predicted:**
  - v4 production: finish 54.3%, D1 20.8%, D7 8.3%, D30 4.1%.
  - Adding S1 alone: D7 8.8%.
- U051 came from the simplification plan, not the retention report.

## B.9 Three real user interviews (J049) → v5

- **Ishmeet:**
  - numbers about feelings would cause anxiety;
  - wants minimal input and Aurelia to decide;
  - the "#" on tags looks odd.
- **Olivia:**
  - the sample figures looked "unserious";
  - prefers a report every few weeks;
  - wants to know why a change is suggested;
  - cares about voice quality;
  - read the landing "space" and the map as co-working;
  - prefers stories to competitions;
  - shares only if it is clear what others see, and wants a reason (incentive) to share.
- **Bryan:**
  - "how is this calculated?";
  - detail on demand;
  - liked one list with toggles;
  - would keep a journal;
  - wants friends and local groups, not strangers on a leaderboard.
- **All three** wear a watch or ring and expect Aurelia to use it, with
  consent. They probably tested a v2 build (they mention the "7% REM sleep"
  sample).

**Calibration of the simulation:**
- **Confirmed:** invented numbers erode trust; little input; one list.
- **Corrected:**
  - progress scores do *not* reliably motivate, so R8's weight was halved;
  - wearables are *wanted with consent*, so the wearable lever is positive.
- **Missed:**
  - the why behind suggestions;
  - no competition (stories, friends, groups);
  - the landing page;
  - a journal;
  - voice;
  - the "#";
  - share privacy and incentive.

**v5 levers (V1–V7) and the predicted effect of each on its own** (D1 / D7 / D30 pt):

| Lever | D1 | D7 | D30 |
| --- | --- | --- | --- |
| V4 wearable asked for up front | +0.8 | +0.6 | +0.5 |
| V1 progress in words, report every two weeks | +0.3 | +0.6 | +0.6 |
| V2 a "Why?" on every suggestion | +0.9 | +0.5 | +0.2 |
| V3 Aurelia plans the next chapter | +0.4 | +0.4 | +0.3 |
| V5 journal | +0.2 | +0.3 | +0.3 |
| V7 clear landing for visitors | +0.4 | +0.2 | +0.1 |
| V6 community of stories, no contest | 0 | +0.1 | +0.1 |

**Totals, Predicted:**
- v4 recalibrated: 54.3 / 20.7 / 8.1 / 3.9%.
- **v5: 57.1 / 24.0 / 11.4 / 6.9%**. D7 range 9.6–13.6%; D30 range 5.2–9.3%.
- Same method as B.4: J039 base rates, recalibrated multipliers, damping 0.45, Shapley contributions.
- The v5 calibration script lived in a session scratch area that no longer
  exists. Re-derive it from `simulation-scripts.txt` with the changes above if
  needed.

**Measured in v5:** invented numbers a new user sees went from 5 screens
(Progress, player, analysis, cards, challenge) to 0. Suggestions that explain
themselves went from 0 to all.

**Proposed but not built** (need a backend or assets): real wearable data,
voice choice with previews, friends and local groups, a share reward, the
two-week report sent as push or email, persistence.

## B.10 Well-being outcomes proposal (U056, for Eugene)

The question: "how well has each user improved their well-being
therapeutically?"

- **Measure:** WHO-5, a five-item well-being index, 0–100, widely used in
  research and primary care. Asked at the start and every two weeks (the v5
  report rhythm).
- **Thresholds:**
  - a change of **≥10 points** is meaningful (improved / declined);
  - fewer than two scores = too early;
  - **≤28** = a cue for a human follow-up.
- Shown alongside the after-session check-ins (1–5) and the resting heart
  rate from a wearable.
- **Framed as** self-reported and observational: how people changed while
  using Aurelia, not proof Aurelia caused it, and not a diagnosis. Claims need
  Compliance wording.
- **Sample run:** 25 of 37 members measured; 13 improved (52%), 11 steady,
  1 declined; average +10.7; 2 flagged. These are sample data only.

## B.11 User-facing summary of v5 (J055–J058)

The eight messages that were sent to users:
1. Progress in words, not scores.
2. No more made-up numbers.
3. A "Why?" on every suggestion.
4. Aurelia plans the next chapter.
5. Wearable asked up front.
6. Optional journal.
7. Community without competition.
8. A clearer home page.

They are in `docs/user-updates/Aurelia-Whats-New-v5.pdf`, with the WhatsApp
text in J057.

## B.12 The three 2025 backend sources against today (J099, J109)

Sources, read in full (kept outside the repository, as the owner sent them):
- **Technical Architecture Deep Dive** (Google Doc, 10 slides): the vision.
- **Technical Architecture Documentation** (PDF, 6 pages): infrastructure principles.
- **Wiki Aurelia** (Notion export, 20 pages): the prompts the 2025 backend actually used.

**There is no code in any of them.** No repository, no endpoint list, no
database schema, no deployable service. What they hold is prompts (verbatim),
data shapes (Pydantic models written into the prompts), a rubric, and
principles. They show the 2025 backend was Python (Pydantic models), MongoDB
("MongoBase", job state), Redis caching, and Azure OpenAI / AWS Bedrock behind
an `LLMModel` abstraction, with Luma AI (video, thumbnails), Beatoven.ai
(music) and a TTS service. The wiki's last page lists three things as
"MISSING (but implemented)" (Talk with analytics, Agents marketplace, Insight
cards), so **a 2025 codebase exists somewhere**. Asking for it is O31.

Our own repository has no product backend either: `api/` holds only
`config.ts` (flags), `annotations.ts` and `clicks.ts` (review tools), on
Vercel + Upstash.

### What is still a gap (2025 sources → today)

| # | Area | 2025 | Today | Gap |
| --- | --- | --- | --- | --- |
| 1 | Product shape | Creator tool: wellness pros build **campaigns** from a taxonomy; the LLM writes the script | Consumer-first: one sentence → a session, then chapters | No creator, campaign or pro-profile concept anywhere (app, admin, contract). A product decision, not a port. |
| 2 | Taxonomy | 16 entities: Pro profile, Script logic, Chakra, Concept, Skill, Mood, State, Audience, Wellness category, Method, Technique, Framework category, Framework, Style, Setting (world-building), Character. Nesting Concept → Skill → Mood → State; Method → Technique | "Building blocks" defined three times with different ids (J101 break 1); goal ids consistent | No single entity catalogue. The 2025 taxonomy is the obvious seed for O29's `src/domain/`. |
| 3 | Script structure | `ScriptVersion {plain_text, campaign_id, version_number, elements[]}`; each `ScriptElement {text, index_number, method/mood/state/framework/technique/skill name}` | `SessionSpec.chapters [{label, startSec, endSec, intent}]` (contract §8.4) | Chapters carry no entity tags, so feedback cannot be traced to the blocks that produced it. |
| 4 | Feedback loop | Free text → LLM `FeedbackEvaluation` (general 0–10, per-entity 0–10, mastery 0–10) and attribution `utility_index` −1…1 per entity → analytics aggregates | Check-in mood 1–5 + note, not linked to the build (J101 break 2); three feedback shapes (break 3) | No attribution, no per-block score, no aggregation. |
| 5 | Analytics | Campaign, script and entity performance, best combinations, user mastery over time, supply vs demand, revenue per script | Admin analytics are sample data on a separate dataset (break 4) | Nothing computed from real feedback; no supply/demand. |
| 6 | Editing | Seven LLM edit modes on script elements: suggest, (re)generate, in-between, merge, split, expand, simplify | Proposals in the cockpit and the "+" sheet; whole-session changes | No element-level editing (for a creator or for the admin). |
| 7 | Recommendations | Each step recommends the next entity, ranked, **with a reason** | Proposals with a Why? (v5) | Mostly matched; the reason field already exists as `basis`. |
| 8 | Quality | LLM-as-judge: 9 criteria scored 1–10 + strict breathing rules | Contract §8.8 lists evals but no rubric | Rubric missing on our side. |
| 9 | Media | Video and thumbnails (Luma), music (Beatoven), TTS | Parameter-driven visuals, Unsplash covers, bundled audio; vendors open (§11 of the contract) | No generation at all yet. |
| 10 | Pacing | `<break time="x.xs"/>` (max 3 s), dashes and ellipses; words-per-minute table | `voice.pace` in the spec | Pause markup missing; **the 2025 word table is wrong for meditation** (~310 words a minute is reading pace; guided meditation is roughly 100–130, so a 10-minute script at 3,094 words is about three times too long). |
| 11 | Safety | **None** in the prompts | `safety.classify` mandatory before every route (contract §8.7) | A 2025 gap. Keep ours. |
| 12 | Providers | Multi-provider routing (Azure OpenAI, Gemini, Claude, DeepSeek, Bedrock) with failover and cost routing | One gateway, Anthropic, model id as a policy field | A choice, not a gap. Provider failover can be added inside the gateway later. |
| 13 | Infrastructure | Job queue with WebSocket progress, circuit breakers, retries, cost tracking, health checks, audit trail | Same principles in contract §8.3 and §9 (SSE instead of WebSocket) | Aligned on paper; neither is built. |
| 14 | Deep Dive claims | Wellness State Graph (4,000 points, 120,000 edges), causal inference, RL with 768-/512-dim user vectors, Compassion Computational Index | Nothing | **Not supported by the 2025 prompts either.** Treat as roadmap; do not state as existing in decks or investor material. |
| 15 | Missing in both | Talk with analytics, Agents marketplace, Insight cards | Nothing | Need the 2025 code or a product decision. |

### What can be reused now (as text and shapes, not code)

| Reuse | From | Where it goes |
| --- | --- | --- |
| Script prompt 2's modality rules (breathing: 5–7 full written cycles; visualisation; affirmations; meditation phases; PMR; RAIN; hypnosis; mantra; "include only practices in the setup") | Wiki §Campaign a | `session.script` route policy (contract §8.2), after a safety and claims pass (remove "transforms lives", "healing") |
| `ScriptVersion` / `ScriptElement` with per-element entity tags | Wiki §Campaign a | Extend `SessionSpec.chapters` with block ids, as Zod in the contract |
| Feedback attribution prompt (`utility_index` −1…1 per entity, "none" when not mentioned) | Wiki §Notebook b | A new route linking a check-in note to the blocks of the build it rates; fixes J101 break 2 |
| `FeedbackEvaluation` / `EntitySatisfactionScore` | Wiki §Campaign b | Admin learning area (O28); scores stay inputs, never shown to the person as numbers |
| LLM-as-judge rubric (9 criteria, breathing rules) | Wiki §Notebook a | Contract §8.8 evals, run on every policy change |
| Seven edit modes | Wiki §Campaign c | Admin "Building blocks" editor; later the cockpit |
| Pause markup | Wiki §Campaign a | TTS input in the build pipeline |
| Media prompt templates (video, thumbnail, music with duration) | Wiki §Media | `VisualProvider` / `SoundProvider` adapters |
| Recommendation chain with reasons | Wiki §Recommendation | The allowed-change catalogue and `basis` |

Do **not** reuse: the words-per-minute table, the "world-renowned wellness
expert" persona, LLM scores as ground truth, or any Deep Dive figure.
