# Update log — staging / design versions

Every change made on request is recorded here so it can be found, explained and
**undone without breaking anything else**. One entry per update, newest detail
at the bottom of the index, with:

- **ID** (`U###`) — stable name to refer to an update ("revert U014").
- **Commit + push time** (UTC) on `web_app` (mirrored to `admin_cms` by fast-forward).
- **Request** as given, and the **interpretation / assumptions** made when it was abstract.
- **Files** touched and the **before → after** of the code.
- A **patch** in `docs/update-log/patches/` holding the exact code diff
  (docs excluded), so the before/after is in the repo even if history is rewritten.
- **How to revert** just that update.

`docs/CHANGE-LOG.md` stays the cross-branch changelog; this file is the
per-request ledger with rollback detail.

## How to revert one update safely

```bash
# 1. Undo the code of that update only (docs are kept, so the logs stay intact)
git revert --no-commit <commit>
git checkout HEAD -- docs/
# 2. Check nothing else moved
npm run typecheck && npm run lint
git diff --stat                      # should list only that update's files
# 3. Commit, push web_app, fast-forward admin_cms, and add a log entry for the revert
```

If a later update edited the same lines, `git revert` reports a conflict; resolve
it by keeping the later update's lines and removing only the reverted update's
part, using its patch file as the reference. If git history is unavailable, apply
the patch in reverse: `git apply -R docs/update-log/patches/<file>.patch`.

Production (`web_prod`) is never touched by these updates unless asked.

## Index

| ID | Commit | Pushed (UTC) | What | Patch |
| --- | --- | --- | --- | --- |
| U001 | `d456e53` | 2026-10-09 04:53 | Add a design-version switcher on staging and create Version 2 (more motion). | [patch](patches/U001-d456e53.patch) |
| U002 | `2d7e96d` | 2026-10-09 04:55 | v2: micro-animations on Home feature-card icons. | [patch](patches/U002-2d7e96d.patch) |
| U003 | `f4710e2` | 2026-10-09 05:00 | Move the switcher into a 28px StagingBar fixed at the top of every page. | [patch](patches/U003-f4710e2.patch) |
| U004 | `a8470a3` | 2026-10-09 07:08 | v2 round 2: remove icon micro-animation; Pause/Play voice icon; floating player; directional page transitions; draggable sheets; pull to refresh; coin counter; tablet layout. | [patch](patches/U004-a8470a3.patch) |
| U005 | `9ba8ab5` | 2026-10-09 07:17 | Rewrite the v2 "What changes" dialog as grouped sections. | [patch](patches/U005-9ba8ab5.patch) |
| U006 | `19043b2` | 2026-10-09 07:24 | v2: Total Credits counts up on /credits. | [patch](patches/U006-19043b2.patch) |
| U007 | `9dd0d7d` | 2026-10-09 07:27 | v2: drifting soft background behind the new-chat orb. | [patch](patches/U007-9dd0d7d.patch) |
| U008 | `f71c219` | 2026-10-09 07:40 | v2: typing example prompts in Home Ask field; pulsing live-map dots. | [patch](patches/U008-f71c219.patch) |
| U009 | `c72297e` | 2026-10-09 07:58 | v2: stronger promo glow; coin-flip profile picture. | [patch](patches/U009-c72297e.patch) |
| U010 | `d6052a0` | 2026-10-09 08:10 | v2: promo banner light follows the cursor. | [patch](patches/U010-d6052a0.patch) |
| U011 | `37db91f` | 2026-10-09 14:59 | Annotations: pins scoped to the design version. | [patch](patches/U011-37db91f.patch) |
| U012 | `9b63ad8` | 2026-10-09 15:25 | v2: centre sign-in heading; Home order (Quick Start up, Live Sessions above Community); working Share on player. | [patch](patches/U012-9b63ad8.patch) |
| U013 | `b929beb` | 2026-10-11 15:19 | Staging password AURELIA3.0 (production stays AURELIA2.0). | [patch](patches/U013-b929beb.patch) |
| U014 | `051d1a2` | 2026-10-11 16:41 | v2: taller player sheet rest (description visible); filter chips on opened recommendations. | [patch](patches/U014-051d1a2.patch) |
| U015 | `6e5ae91` | 2026-10-12 15:16 | v2: player sheet rests at the title; description only when fully open (corrects U014). | [patch](patches/U015-6e5ae91.patch) |
| U016 | `c39e1e6` | 2026-10-12 15:29 | v2: player Share opens a share sheet (social targets, copy link, More). | [patch](patches/U016-c39e1e6.patch) |
| U017 | `d12528f` | 2026-10-12 15:32 | v2: richer recommendation filter (icon chips, sliding highlight, selected summary). | [patch](patches/U017-d12528f.patch) |
| U018 | `f3cf7cd` | 2026-10-12 15:37 | v2 dialog: recap of every v2 change, grouped by screen. | [patch](patches/U018-f3cf7cd.patch) |
| U019 | (this log commit) | 2026-10-12 15:37 | Production: `web_prod` fast-forwarded from `f738209` to `web_app`. | — |
| U020 | `0381705` | 2026-10-12 16:03 | Production uses v2 only (pinned; no v1, no picker). `web_prod` fast-forwarded. | [patch](patches/U020-0381705.patch) |
| U021 | `4def866` | 2026-10-12 17:17 | Favicon redrawn from the real mark; PNG sizes, apple-touch-icon, manifest. | [patch](patches/U021-4def866.patch) |
| U022 | `83fd46d` | 2026-10-13 00:29 | PNG icons replaced with supplied Aurelia SVGs (chat menu, header Play, Unpublish, Progress tabs). | [patch](patches/U022-83fd46d.patch) |
| U023 | `ea37c00` | 2026-10-13 00:52 | Drawer/sidebar nav icons → Aurelia SVGs (user, note, playlist-02, chart-medium). | [patch](patches/U023-ea37c00.patch) |
| U024 | `2758524` | 2026-10-13 01:01 | Drawer/sidebar: supplied sidebar logo; bell SVGs (plain/active) with local unread state. | [patch](patches/U024-2758524.patch) |
| U025 | `553c77f` | 2026-10-14 11:42 | v2: Google-Maps-style player sheet (drag anywhere, 3 rests, flick, tap; player visible at half). | [patch](patches/U025-553c77f.patch) |
| U026 | `cc85aab` | 2026-10-14 16:17 | Chat: animated generating card is the default (flag `chat.generatingV2` removed). | [patch](patches/U026-cc85aab.patch) |
| U027 | `955d004` | 2026-10-14 16:22 | Home logo: supplied vector replaces the blurry upscaled PNG. | [patch](patches/U027-955d004.patch) |
| U028 | `75f3664` | 2026-10-14 16:23 | Drawer/sidebar Invite a Friend + Help → SVG icons (user-add, message-question). | [patch](patches/U028-75f3664.patch) |
| U029 | (this log commit) | 2026-10-14 | Production: `web_prod` fast-forwarded from `803d15f` to `web_app` (U021–U028 and everything since U020). | — |
| U030 | `9b61806` | 2026-10-15 10:46 | Fix: Home Quick Start cards squashed to 56px on desktop in v2. | [patch](patches/U030-9b61806.patch) |
| U031 | `cb37df5` | 2026-10-15 10:48 | Desktop v2: Ongoing Live Sessions becomes a full-width map banner. | [patch](patches/U031-cb37df5.patch) |
| U032 | `6c2d911` | 2026-10-15 10:54 | New tool: click insights — records screens + taps, review at `/__demo/insights` with per-screen heatmap. | [patch](patches/U032-6c2d911.patch) + [b](patches/U032b-15a4254.patch) |
| U033 | `1df0c28` | 2026-10-15 10:54 | Explore: Monthly Challenge card 320px tall on desktop (was ~600px). | [patch](patches/U033-1df0c28.patch) |
| U034 | `bc433a4` | 2026-10-15 11:18 | Click insights: element-level detail (kind, section, position on element, state, timing, result, rage/dead), Elements table, Problem taps, element heatmap. | [patch](patches/U034-bc433a4.patch) |
| U035 | `b540605` | 2026-10-15 16:41 | Home closing network artwork rebuilt in Three.js (measured from the PNG); hidden by default, switched on from `/__demo` → 3D network (+ Motion). | [patch](patches/U035-b540605.patch) + [b](patches/U035b-d208547.patch) |
| U036 | `4bc9c2e` | 2026-10-15 16:51 | Home feeling chips; chat reply-to-message; header Play only after something exists; limit copy (new session free); sign-in fills <640px. | [patch](patches/U036-4bc9c2e.patch) |
| U037 | `7328ab6` | 2026-10-18 16:39 | Equal-height recommendation cards; mini player Close; lineage See All + versions; Details publishing + creator version history; logic review PDF. | [patch](patches/U037-7328ab6.patch) |
| U038 | `a7dbf32` | 2026-10-20 00:40 | Connect request + sent dialog per Figma; all sheets full-width <640; design v3 (change sheet summary, every build kept in thread). | [patch](patches/U038-a7dbf32.patch) |
| U039 | `98691ba` | 2026-10-21 08:55 | Wellness Analytics v2+: per-session analysis cards + Analysis page (Figma 16885:1622), derived logic; chat styleChanges race fix. | [patch](patches/U039-98691ba.patch) |
| U040 | `b5ea379` | 2026-10-21 09:51 | Analysis: metric list + chart type balanced (chart drawn at real width, 12px labels; one weight per row). | [patch](patches/U040-b5ea379.patch) |
| U041 | `8d6c79d` | 2026-10-21 10:03 | Player analysis drawer + Feedback (Figma 16886:1623); Settings/Script title card + rename (16883:13096); chat ask race fix. v2+. | [patch](patches/U041-8d6c79d.patch) |
| U042 | `a4c9092` | 2026-10-21 10:55 | Session settings: Current style cards read-only in v2+ (no Remove). | [patch](patches/U042-a4c9092.patch) |
| U043 | `c7a9243` | 2026-10-21 10:58 | Session settings stretches to full width below lg (was capped at 402); Add buttons aligned. All versions. | [patch](patches/U043-c7a9243.patch) |
| U044 | (this log commit) | 2026-10-21 | Production: `web_prod` fast-forwarded from `4140e59` to `web_app` (U030–U043). | — |
| U045 | `8286ffb` | 2026-10-21 17:48 | Change filter moved from the thread's opened deck into the "+" sheet (v2 + v3); summary shows the largest gain, not a sum. | [patch](patches/U045-8286ffb.patch) |
| U046 | (this log commit) | 2026-10-21 | Production: `web_prod` fast-forwarded from `2a2a376` to `web_app` (U045). | — |
| U047 | `720e50a` | 2026-10-22 06:14 | Design v4 = v3 + first-run onboarding (`/welcome`): goal, feeling, style, editable summary → first session; Skip keeps answers; Replay in Settings. | [patch](patches/U047-720e50a.patch) |
| U048 | `8bb282f` | 2026-10-23 15:35 | Production-grade foundation: TanStack Query, typed/validated HTTP, safe storage, error reporting, shared KV, 0 lint warnings, 55 Vitest tests, CI. No visual change. | [patch](patches/U048-8bb282f.patch) |
| U049 | `8a6f011` | 2026-10-25 09:42 | Offline support (service worker, offline banner, update prompt) + 404 for signed-out forced access to protected pages. | [patch](patches/U049-8a6f011.patch) |
| U050 | `ae75233` | 2026-10-26 00:05 | v4 first-time fixes from the J039 retention simulation: words kept into onboarding, own thread + goal deck, limit after first build, chapter check-in + calendar reminder, next-chapter Home, Quick Start plays, Connect off. | [patch](patches/U050-ae75233.patch) |
| U051 | `e826b7b` | 2026-10-26 01:40 | v4: J038 simplification D1–D7 — four tabs, Create/Discover/Progress/Me, Library, coins only in Me, Insights retired, simpler player sheet for others' sessions, one list of changes in the chat, Phase 0 fixes. | [patch](patches/U051-e826b7b.patch) |
| U052 | `399d87a` | 2026-10-27 | Production moves to design v4 (`PRODUCTION_VERSION` 2 → 4) and `web_prod` is fast-forwarded to `web_app`; build badge on Me in v4. | [patch](patches/U052-399d87a.patch) |
| U053 | `b030823` | 2026-10-27 | Design v5 (staging only) = v4 reworked after three real user interviews: progress in words, Why on suggestions, next-chapter plan, wearable in onboarding, journal, community without ranks, plain landing. | [patch](patches/U053-b030823.patch) |
| U054 | `e661073` | 2026-10-28 | Production gets the design-version bar and picker (default still v4); `web_prod` fast-forwarded, bringing v5 (U053) to production as an option. | [patch](patches/U054-e661073.patch) |
| U055 | `e4c8e8e` | 2026-10-29 | Production offers two versions with its own numbers: prod v1 = staging v4 (default), prod v2 = staging v5; `web_prod` fast-forwarded. | [patch](patches/U055-e4c8e8e.patch) |
| U056 | `b469f86` | 2026-10-30 | Chat box 16px taller; Explore/Discover header follows the scroll; admin Well-being outcomes (WHO-5, check-ins, heart rate) page + per-user panel. Staging only. | [patch](patches/U056-b469f86.patch) |
| U057 | `f390b95` | 2026-10-30 | v5 Why? text fix (goal-only basis read "your goal and “Sleep better”"); user-facing What's New PDF for v5 / prod v2. Staging only. | [patch](patches/U057-f390b95.patch) |
| U058 | `57e192d` | 2026-11-10 | Admin Experimentation section: the feedback-group study (30 people, 8 weeks, six cohorts): criteria, participants, measures, data quality and safety, per-participant page. Sample data. Staging only. | [patch](patches/U058-57e192d.patch) |
| U059 | `5bb9580` | 2026-11-10 | Experimentation section hidden (flag `adminExperimentation` unreleased) while the client's pricing is awaited. Staging only. | [patch](patches/U059-5bb9580.patch) |
| U060 | `ac6f07d` | 2026-11-11 | Experimentation reopened, plus a second version for review (Feedback group · v1 and · v2: Wins, This week, Engagement). Staging only. | [patch](patches/U060-ac6f07d.patch) |
| U061 | `66207a7` | 2026-11-11 | Team documents in the app at `/guide`: admin guideline, PRD overview (new), API contract; admin sidebar link. **Promoted to production with everything since U055.** | [patch](patches/U061-66207a7.patch) |
| U062 | `1ff0d04` | 2026-11-11 | Feedback group for the project manager: PM playbook (PDF + `/guide/playbook`), Version 2 → Milestones tab with computed gates, coaching log on every participant page, "not reached for 2 days" in This week. On production since U064. | [patch](patches/U062-1ff0d04.patch) |
| U063 | `ed5e2b7` | 2026-11-11 | PM playbook carries the whole study protocol as its appendix (P1–P11, six screenshots), in the HTML, the PDF and `/guide/playbook`. On production since U064. | [patch](patches/U063-ed5e2b7.patch) |
| U064 | `a876ab5` | 2026-11-11 | `/guide` lists the feedback group playbook first, titled for Eugene's request; **production promoted with U062–U064** (on request). | [patch](patches/U064-a876ab5.patch) |
| U065 | `8002466` | 2026-11-11 | Aurelia branding on every document (logo, gradient, Home's glow, network artwork), strongest on the playbook; `/guide` front page rewritten plainly, without naming a person. On production. | [patch](patches/U065-8002466.patch) |
| U066 | `0c52d70` | 2026-11-12 | Chat: one Chapter card + Review sheet instead of the fanned deck, every version. Staging only (`RELEASES.chapterCard`). | [patch](patches/U066-0c52d70.patch) |
| U067 | `6085b63` | 2026-11-12 | Explore: Personal journeys shelf, See All and a story page, every version. Staging only (`RELEASES.personalJourneys`). | [patch](patches/U067-6085b63.patch) |
| U068 | `ae2c156` | 2026-11-13 | Daily check-in sheet after every sign-in + Journal tab (v1–v3 session page, v4+ Progress), every version. **Staging and production** (on request). | [patch](patches/U068-ae2c156.patch) |
| U069 | `c535dd5` | 2026-11-13 | Player simplified (back, share, play, cue, scrubber; no coin, skips or details sheet), every version. **Staging and production** (on request). | [patch](patches/U069-c535dd5.patch) |
| U070 | `eee28bc` | 2026-11-13 | Daily check-in findable: "Saved to your Journal · Open Journal", Journal tab on Progress in every version, v5's journal lists check-ins. On production with U071. | [patch](patches/U070-eee28bc.patch) |
| U071 | `6303583` | 2026-11-13 | My Wellness → Analytics → analysis page to Figma 16906:5168 (mood-face chart, What helped me list, no Next chapter), v1–v4. Staging and production (on request). | [patch](patches/U071-6303583.patch) |
| U072 | `811a444` | 2026-11-13 | Journal moved to the session's About page (back in every version, titled About); out of Progress. Chapter card and Personal journeys switched on for production. Staging and production. | [patch](patches/U072-811a444.patch) |
| U073 | `5e73eaf` | 2026-11-13 | Journal cards wrap a long unbroken note instead of running past the card. On production with U075. | [patch](patches/U073-5e73eaf.patch) |
| U074 | `168c32d` | 2026-11-13 | Journal note wrapping: `word-break: break-word` fallback beside `overflow-wrap: anywhere` (older Safari). On production with U075. | [patch](patches/U074-168c32d.patch) |
| U075 | `593dc17` | 2026-11-13 | Production offers three versions — v1 = staging v3, v2 = staging v4, v3 = staging v5 — and opens on v3. Shipped with U073–U074. | [patch](patches/U075-593dc17.patch) |
| U076 | `eeb7a8f` | 2026-11-15 | /guide gets a fifth document, **Research**: the Insight Timer deep research rewritten for reading. Staging and production (J076). | [patch](patches/U076-eeb7a8f.patch) |
| U077 | `a6619b4` | 2026-11-15 | Feedback-group playbook in /guide gets versions: v1 Original, v2 Mission guide (plain and upbeat), v3 Quick start (one page). Staging and production (J076). | [patch](patches/U077-a6619b4.patch) |
| U078 | `07a59e1` | 2026-11-16 | Playbook v2 and v3 rewritten after a junior-PM read-through: what Aurelia is, who's who, questionnaires in plain words, a worked example, what to say when, a glossary, the first week. Staging and production. | [patch](patches/U078-07a59e1.patch) |
| U079 | `ccb84a3` | 2026-11-16 | Admin guideline in /guide gets versions: v1 Original, v2 Task guide, v3 Quick start (one page). Staging and production. | [patch](patches/U079-ccb84a3.patch) |
| U080 | `0453426` | 2026-11-16 | New page `/designsystem` (the design system read live from the Figma export and the app's components). Research gains Insight Timer screenshots and a competition section. Staging and production. | [patch](patches/U080-0453426.patch) |
| U081 | `d891491` | 2026-11-16 | /designsystem lists every component (71) in 10 patterns, with guidance, states, live demos (28) and props read from the source. Staging and production. | [patch](patches/U081-d891491.patch) |
| U083 | `de65993` | 2026-11-17 | Docs become the Wiki: /guide → /wiki (old links redirect), "Wiki" everywhere, and the design system joins it as a sixth tab (/designsystem redirects). Staging and production. | [patch](patches/U083-de65993.patch) |
| U084 | `e8ca69d` | 2026-11-17 | HANDOFF.md becomes the full record: a test fails the check when a request (J) or change (U) is missing from its ledger; CLAUDE.md states the rule. Staging. | [patch](patches/U084-e8ca69d.patch) |
| U085 | `a718484` | 2026-11-17 | Wiki: two new tabs from the three 2025 backend documents, Backend (old) (what we can reuse) and Artefact (eleven lessons); the open tab scrolls into view on phones. Staging and production. | [patch](patches/U085-a718484.patch) |
| U086 | `2913b15` | 2026-11-17 | API contract reads as a team document: an info table and a plain overview replace the long opening; internal review references removed; v4/v5 instead of prod v1/v2. Staging and production. | [patch](patches/U086-2913b15.patch) |
| U087 | `d14298b` | 2026-11-17 | Knowledge-base export: `scripts/knowledge/export.py` writes the eight wiki documents as Markdown (plus OpenAPI, images, README) for `danielaurelia26/aureliabase_knowledge`; run and pushed only on request. Staging. | [patch](patches/U087-d14298b.patch) |
| U088 | `92fae15` | 2026-11-18 | Admin: new module Product → User journey (`/admin/user-journey`), the journey map from the owner's blueprint: 4 stages, 10 moments, 3 screens, editable, export/import. Staging and production. | [patch](patches/U088-92fae15.patch) |
| U089 | `f029a4f` | 2026-11-18 | Admin: new module Product → Journey tags (`/admin/journey-tags`): eight tag groups for every user-journey moment, a proposed first tagging, review status and notes, coverage gaps, an editable taxonomy. Staging only (`RELEASES.journeyTags`). | [patch](patches/U089-f029a4f.patch) |
| U090 | `8440ca1` | 2026-11-18 | Admin sidebar: groups fold (current one open, choices remembered), tighter, sticky; the phone menu button, hidden by the v4/v5 rule, is back. Staging; production on request. | [patch](patches/U090-8440ca1.patch) |
| U091 | `cb7c21b` | 2026-11-18 | Desktop sidebar folds to an 88px icon rail and expands again, remembered per browser; fixed bars follow `--app-sidebar`. Staging only (`RELEASES.sidebarRail`). | [patch](patches/U091-cb7c21b.patch) |
| U092 | `01e0e78` | 2026-11-18 | User journey reworked after user feedback: Journey tags merged in as tabs, a map that fits, one side panel per moment (details + tags + review), Add moment + More, one export file. Staging. | [patch](patches/U092-01e0e78.patch) |
| U093 | `db0b3a0` | 2026-11-18 | Desktop sidebar folded to the rail by default; the expanded sidebar tighter (232px, 44px rows). Phone drawer unchanged. Staging only (`RELEASES.sidebarRail`). | [patch](patches/U093-db0b3a0.patch) |
| U094 | `1c2e0f4` | 2026-11-18 | Desktop sidebar consistent: every icon 20px, rail tiles 56px with 11px labels, rail 72px; the phone drawer unchanged. Staging only. | [patch](patches/U094-1c2e0f4.patch) |
| U095 | `09868db` | 2026-11-18 | User journey: a screen links to the moments it serves and to where it lives (route or Figma); a moment lists its screens or says "No screen yet". Built by a separate agent, reviewed here. Staging. | [patch](patches/U095-09868db.patch) |
| U096 | `f655605` | 2026-11-18 | Admin: the Product group becomes Product lab; new Personas module with 300 synthetic, seeded personas, role-play prompts and balanced research panels for AI-run research. Personas staging only. | [patch](patches/U096-f655605.patch) |
| U097 | `9ee49e0` | 2026-11-18 | `docs/AI-KNOWLEDGE.md`, the agent's working knowledge for other AIs, kept current on every request; a test fails when it falls behind the journal; included in the knowledge-base export. | [patch](patches/U097-9ee49e0.patch) |
| U098 | `f834b1e` | 2026-11-18 | Wiki Research: round 2 on Insight Timer (behaviour, 11 journey flow charts, adopt/avoid after a roast) as the default version; Mermaid charts render lazily, kept out of the precache. Staging; production on request (J076). | [patch](patches/U098-f834b1e.patch) |
| U099 | `61b4abf` | 2026-11-18 | Personas become full profiles (bio, weekday, sleep, stressors, coping, personality, tech, decision style, deal breakers, success, quotes), shown as a profile and carried into the role-play prompt; admin dropdowns follow the dark theme. Staging. | [patch](patches/U099-61b4abf.patch) |
| U100 | `a6e6f83` | 2026-11-18 | One select style across the admin (no crowded native arrows); persona rows open the drawer; each persona gains test data (jobs, pain, first sentence, spend, alternatives, buy triggers, objections, access, connectivity, three when/does/expect scenarios). Staging. | [patch](patches/U100-a6e6f83.patch) |
| U101 | `2494223` | 2026-11-19 | Admin → Product lab → Buyer agent results: the first demo run (ten personas, seed 2026, Aurelia Plus at $9.99), with tallies, a price band, objections, every answer in a drawer with its three test cases, and persona problems found. Staging only (`RELEASES.buyerAgent`). | [patch](patches/U101-2494223.patch) |
| U102 | `32cdc84` | 2026-11-19 | Buyer agent results by version (v1, v2 tabs, `?v=`). Each run states its criteria, the answer definitions and the agent's instructions; persona names open the full profile. v2: 36 personas (6 regions × 6 age bands, seed 2027, v1's incoherent three left out), local prices, language, connection, wellness (struggling / strained / coping), week-one use and day 30, calibration rules, segment tables. Staging only. | [patch](patches/U102-32cdc84.patch) |
| U103 | `8a99797` | 2026-11-19 | Persona generator 2 (coherent: an `incoherence()` check finds 0 of 300; generator 1 kept byte-identical for runs v1–v2, 144 of 300 broken). Buyer agent v3: an A/B run on 36 generator-2 personas, today's offer against a proposal built from Eugene's documents and the research. Adds references, a control, changes traced to their source, and Try A/B by segment. Staging only. | [patch](patches/U103-8a99797.patch) |
| U104 | `d229d88` | 2026-11-19 | Buyer agent results → By production version: the three agent rule sets × production v1–v3 (staging v3–v5). That is nine reports, each with a written summary, the ten market-fit metrics (predicted or estimate), a step-by-step funnel, the leave reasons and every persona's walk, plus an overall summary. The rules are written as code and checked against the hand-played runs (21/36 and 20/36 the same, 0 opposite). Staging only. | [patch](patches/U104-d229d88.patch) |
| U105 | `6f24a04` | 2026-11-19 | User journey: with tags on, screens are tied to the Product surface tag (a moment shows its surfaces' screens), with a Product surfaces strip. Adds three real screenshots (Journal, Progress, Share sheet), persona demand per moment (of 300), saved maps upgraded in place, and a guided overlay tour (9 steps, opens on the first visit, Guide button to replay). | [patch](patches/U105-6f24a04.patch) |
| U106 | `a9feb6a` | 2026-11-19 | A screen from an older build whose code is gone after a deploy now reloads once into the new build (`vite:preloadError`, and the error boundary on a failed dynamic import), with a 30 s guard against loops. Off production, the error screen shows the route and the error message. Not flagged: it is a fix. | [patch](patches/U106-a9feb6a.patch) |
| U107 | `a23faa8` | 2026-11-20 | Buyer agent results reworked as a dashboard. Numbers and charts come first: yes/maybe/no bars, with A against B, objections and changes as ranked bars, a who-says-yes heat table by wellness, age and region, and the price band. Findings read as a numbered bold lead with its detail. The method is folded into "About this run". In the re-run view: a shaded matrix, metric tiles, findings the same way, and the method folded away. Staging only. | [patch](patches/U107-a23faa8.patch) |
| U108 | `3639fcf` | 2026-11-23 | Admin → Product lab → **Business funnel** (`/admin/business-funnel`): Eugene's four stages plus staying, each with targets the team can edit, the buyer agents' prediction for a chosen production version beside the feedback group's measurement (a ceiling), the biggest gap ringed, moments linked to the user journey, a decision log (proposed → measured) and a guide. The buyer re-run now walks the free limit and the Upgrade screen (metric 8). Every staging-only flag released: journey tags, the folding sidebar rail, personas, buyer agent results and the funnel are on production. | [patch](patches/U108-3639fcf.patch) |
| U109 | `cdb7225` | 2026-11-23 | Business funnel after a roast as Eugene: a **Fix next** panel under the stage cards (the biggest gap in one sentence, why agents leave across the funnel, and the change proposed for that stage), a real proposed decision for staying (d7: the next chapter's time set in the check-in, no streaks; new defaults merge into a saved log), the shortlist metrics each stage still needs a backend for, and the feedback group labelled sample data. Staging and production. | [patch](patches/U109-cdb7225.patch) |
| U110 | `37f0d7b` | 2026-11-24 | Wiki tab **B2B2C** (`/wiki/b2b2c`): a summary with a coverage table linking nine detail pages at `/wiki/b2b2c/:page` (Ideation, Creators and cohorts, Employers and insurers, Partners, Unit economics, Claims and regulation, Plan, Roast, Full report and sources), from a five-track deep research (notes and report in `docs/research/`). A pages strip on every page; a test checks every page file exists and every link resolves. Staging and production (wiki rule J076). | [patch](patches/U110-37f0d7b.patch) |
| U111 | `bde496b` | 2026-11-24 | Home's headline on desktop is Eugene's Headline in Motion: "Create the ___ you imagine." with the gold italic word cycling peace → mind → energy → state, a 500ms ease-in-out cross-fade, the line sliding to fit, still under reduced motion. Every version on desktop, v5 included; below lg each version keeps its static headline (mobile frozen). New `ui/RotatingWord`. Staging and production. | [patch](patches/U111-bde496b.patch) |
| U112 | `8865802` | 2026-11-24 | Headline in Motion on phones too, on request: Home's headline is "Create the peace / mind / energy / state you imagine." at every width, in every version. This replaces the static mobile headlines (v1–v4 "space", v5 "Sessions made for how you feel today."). An explicit mobile change. Staging and production. | [patch](patches/U112-8865802.patch) |
| U113 | `d719cef` | 2026-11-24 | Business funnel → **Creator retreat (B2B2C)** view (`/admin/business-funnel?view=retreat`): Retreat-in-a-Box as a funnel under three offers (the spec, the approved redesign at €19.99, at €39) and three outcomes (low, middle, spec). It shows one cohort step by step, the pilot's five gates, money per cohort and across creators (with what a creator keeps on a course platform), a per-ticket comparison, and editable assumptions. Numbers match the wiki's Unit economics (tested). Decision d8 (the redesign, decided) in the log. Staging and production. | [patch](patches/U113-d719cef.patch) |
| U114 | `4c89df1` | 2026-11-24 | No personal names on shared surfaces (the J078 rule): the B2B2C wiki pages, the funnel and buyer-agent admin texts, the wiki card and the /__demo description now say "the business owner" or "the brief"; the plan page drops internal ids. | [patch](patches/U114-4c89df1.patch) |
| U115 | `3bcb6cf` | 2026-11-24 | Wiki on desktop (1024px and up): one sticky left sidebar replaces the top tab bar. It holds the brand, the document list, then the open document's search and contents, and Admin. Phones are unchanged. | [patch](patches/U115-3bcb6cf.patch) |
| U116 | `fa3c7f6` | 2026-11-24 | Admin → Reports (staging only, `RELEASES.reports`). **Buyer agent report:** every iteration (v1, v2, v3, the re-run) with its question, what changed, results, change from the one before, and the decision it fed. **Combination report:** each funnel stage read across agents, the funnel, the retreat model, personas, v5 features, interviews, the PRD and the backend wiki, with agreements, conflicts, a verdict and a next move, plus an offer × version × rules matrix. Both start with a clickable source graph and end with Sources (16 in one registry, each labelled), Built on and Limits. | [patch](patches/U116-fa3c7f6.patch) |
| U117 | `bd2daaf` | 2026-11-24 | Buyer agent report: every iteration shows the **price tested** (v1 the admin's mock $9.99, v2 mock regional prices, v3 offers A and B, the re-run the app's $10 or $100), with a table and a warning where it differs from the app. New **Cost report** (`/admin/reports/cost`, staging): a supplier catalogue per media with price, source, label and pros and cons; Lean, Balanced and Premium presets plus the 2025 measured baseline; a bad-to-good model with the user's starting condition, adherence, chapter length, personalisation, models and the Causal AI stage; a connected, interactive graph; a cost-against-uplift chart and profit per flip. | [patch](patches/U117-bd2daaf.patch) |
| U118 | `e77935a` | 2026-11-24 | `RELEASES.reports` is now on for both sites, so the buyer agent, combination and cost reports show on production. Production fast-forwarded with everything since U112. | [patch](patches/U118-e77935a.patch) |
| U119 | `76a2890` | 2026-11-24 | Wiki → API contract **v2, the Pilot slice** (draft for the feature lock), now the default; v1 stays at `?v=1`. 76 endpoints and 35 PostgreSQL tables: accounts and consent, the core loop, safety, the creator retreat (ticket, 70/30, Connect payouts, cohort aggregates), Plus, a compute ledger, therapeutic outcomes, minimum admin. Includes `openapi-v2.yaml`. Staging and production. | [patch](patches/U119-76a2890.patch) |
| U120 | `dfe36fb` | 2026-11-24 | Wiki API contract split into pages: **General** (the default: what v2 is, conventions, data model, decisions), **Apps**, **Admin**, and **v1** (the earlier full contract). | [patch](patches/U120-dfe36fb.patch) |
| U121 | `7bfc4e4` | 2026-11-24 | Combination report graph in four levels: Sources (16) → Building blocks (10) → Stage readings (5) → Verdict (6). Click a node to highlight its path and see "Made of" and "Feeds"; a text version sits below the graph. | [patch](patches/U121-7bfc4e4.patch) |
| U122 | `5ffceb2` | 2026-11-25 | Buyer agent report rebuilt around five inputs (personas, product version, PRD, the business owner's documents, price) → Report v1, v2, v3, v4 (the re-run). Includes an input graph (click a report or an input), a what-changed table, and a card per report. The PRD is "not recorded" for every report. | [patch](patches/U122-5ffceb2.patch) |
| U123 | `b99372f` | 2026-11-25 | Admin sidebar: a menu search box (the `/` key, arrow keys, Enter); icons on the top-level groups only, with nested items indented; Experimentation's two feedback groups moved into Product lab; Buyer agent results hidden from the menu (the route still works). | [patch](patches/U123-b99372f.patch) |
| U124 | `ba6eff3` | 2026-11-25 | Buyer agent runs v5 (36 personas, the app as it is at $10/$100, PRD read), v6 (60, the creator retreat at €19.99 or €39 against freemium), v7 (100, Insight-Timer-style quick wins), each adding persona variables. Played by written rules (`buyerPlay.ts`), not typed by hand. Report v5–v7 record all five inputs. | [patch](patches/U124-ba6eff3.patch) |
| U125 | `933b07e` | 2026-11-25 | Wiki Research v3 (now the default), Insight Timer round 3: 21 features mapped to the funnel and journey; 14 ranked quick wins; what not to copy; Map of Healing against our Healing Map; their Retreats (a 10% listing fee) against Retreat-in-a-Box; a roast; 23 sources. | [patch](patches/U125-933b07e.patch) |
| U126 | `fedab33` | 2026-11-25 | The three reports lead with a summary: the question, a one-sentence answer, four labelled KPI tiles, status, next steps and confidence, with details folded. Buyer agent: a success trend from v1 to v7 and "what moves success". Combination: a five-stage strip. Cost: a cost-function panel (sources → formula → result). | [patch](patches/U126-fedab33.patch) |
| U127 | `68ac248` | 2026-11-25 | Business funnel lighter to read. The summary card has a five-stage strip and "Fix next"; rows are compact; explanations sit in ⓘ tooltips and folded Details. Words in the first screen at 1440px: 366 → 210 (app) and 365 → 147 (retreat). | [patch](patches/U127-68ac248.patch) |
| U128 | `02af7e6` | 2026-11-25 | Reports in plain language. Each report says what it is; headlines give bases and units ("16 of 36 simulated people…"); a 15-term glossary appears as tooltips; ids are removed from the summaries; charts carry takeaway titles; badges read Simulated, Estimate, Assumption or Measured. Tests keep jargon out of the summaries. | [patch](patches/U128-02af7e6.patch) |
| U129 | `fc167de` | 2026-11-25 | Reports overview (`/admin/reports`) with an iteration map: sources (6) → reports and tests (10) → decisions and versions (11). Every report opens with a Goal line. Details open in a shared drawer instead of a new page. The latest feedback group becomes Reports → UX feedback report (the old URL redirects). "What this report says" is removed. The buyer summary is split by test (5, 6, 7) with bases. | [patch](patches/U129-fc167de.patch) |
| U130 | `9a6c520` | 2026-11-25 | Buyer agent report made visual. It has funnels per test (5, 6, 7), a people grid (one mark per simulated person, which opens a drawer), a who-says-yes heat map, a price ladder against $10, ranked reasons for no with quotes, a slope chart of what moved people, and a cleaner trend across tests. | [patch](patches/U130-9a6c520.patch) |
| U131 | `1634d0c` | 2026-11-25 | Product lab, staging only (`RELEASES.therapeuticMaps`). The **Therapeutic map** shows the Product, Business and Wellness triangle with targets, the 7-step sleep process and five worlds. The **Healing Map** has three rings (9 bad states, 14 building blocks, 9 good states) and 45 links: 36 design samples, 9 research-cited, 0 learned. It has filters, zoom and a drawer. | [patch](patches/U131-1634d0c.patch) |
| U132 | `542ade2` | 2026-11-25 | B2B2C round 2. It adds 28 new web sources and the buyer tests, and re-ranks the channels: creator journey with a free first week, then a self-serve team plan, then codes and gifting. It lists 22 features (10 Now), on wiki pages round-2 and features and in Reports → B2B2C report (a feature board with a drawer). | [patch](patches/U132-542ade2.patch) |
| U178 | `6e2f4bc` | 2026-12-03 | Design v6, staging only (`RELEASES.uiV6`, not in PRODUCTION_VERSIONS): Progress → Data sources as one compact list (brand-neutral mark, name, sync status, check or +) with a portal sheet "Connect more accounts" (search, pick, Next) → "<Source> synced" (example readings, labelled) and a reusable PermissionCard (Deny / Allow once / Always allow); Progress → Your goals analytics read from the AI brain (`lib/progressModel.ts` over `sleepChapterPlan`: Chapter N of 42, score 25 → 85, mood-face chart solid/dashed, This stretch with bar strips, steps X/Y/Z, layers, What helped +N others), labelled "Example until your first check-ins"; Admin → Reports → v6 before / after (`/admin/versions/v6`). v1–v5 unchanged (screenshot diff). | [patch](patches/U178-6e2f4bc.patch) |
| U180 | `2e5dba1` | 2026-12-03 | Admin AKP proposal 2.0 (/admin/akp-proposal-2) switched on for production (`RELEASES.akpProposal2` = true), on request, so the business owner can review it. | [patch](patches/U180-2e5dba1.patch) |
| U181 | `ac9edf2` | 2026-12-03 | Universal AKP naming on every AKP (approved in principle by the business owner, goes to production): new fields `uId` (FUNCTION-LAYER-NNN, e.g. WL-MET-012), `uFunction` (Wellness/Product/Business/Brand + Analysis as signals), `uDimension` (knowledge-tree branch), `uLayer` (Outcome/Mechanism/Method/Technique/Skill/Person context/Signal), `media` and `legacyId`, old fields kept (`akpUniversal.ts`, the mapping proposal 2.0 used, now its single source). /admin/akps defaults to the universal names: 4 functions + Analysis tiles, Function/Dimension/Layer/Media/Source/Set/Status filters, old family/layer/modality under "Old names", uId with "was <old id>", search on both ids; CSV/xlsx lead with u_id, u_function, u_dimension, u_layer, media, legacy_id. Graph, sleep chapter, Chapters, AI brain overview and the Dictionary (4 new words) follow. No names rewritten; `nameOk` reports 994 names over four words. | [patch](patches/U181-ac9edf2.patch) |
| U182 | `8294ceb` | 2026-12-03 | Chapter time model (AI-made minutes, listens per chapter, listening minutes, days to flip; sleep in full, all 125 as model estimates) on Admin → Chapters (Time) and the StateFlips list; design v7 = v6 + the Coach Planner (Progress → Plan: up to 3 StateFlips in parallel, game plans from the model, two-week calendar, daily check-in, re-plan from predicted vs actual); Admin → v7 before / after. Staging only. | [patch](patches/U182-8294ceb.patch) |
| U183 | `95d7dac` | 2026-12-03 | AKP update, staging only (`RELEASES.akpUpdate`): `scripts/akp/extract.py` reads the PathAtlas CNN workbook (all 7 tabs) + PATH differentiation sheet and the Brand & Marketing workbook; `akpImport.ts` adds 952 AKPs: PathAtlas 737 under Wellness (378 methods → Method, 117 techniques → Technique part-of their method, 223 frameworks → Method, 19 script guides → Technique; dimension "Path · <category>"; 5 names already in the catalogue linked, not duplicated) and the 215 Brand workbook rows (his ids as legacyId; MK-MEC for Marketing mechanics; Audience Emotions as Buyer StateFlip states); 34 drafted Brand AKPs marked "superseded draft" (kept). /admin/akps gets List / Tree / Media pipeline views (knowledge tree Function → Dimension → Layer → AKP with counts; Wellness and Brand Script → Voice → Music → Image → Video with their feeding AKPs; script_to_marketing pipeline as data). How a session is built: step 5 Partly → Exists, 6 Missing → Partly, 7 Missing → Exists. Production unchanged (3,106). | [patch](patches/U183-95d7dac.patch) |
| U185 | `6097be6` | 2026-12-04 | Media production frameworks (staging only, `RELEASES.mediaFrameworks`): after Script's 16 steps, /admin/session-builder adds Voice (6 steps) → Music (6) → Image (5) → Video (5) → Assembly, each step with inputs, AKP layers read (counted from the catalogue: Wellness 533 across 17 partly steps, 5 missing, 0 exist; Brand 120, 9 partly, 13 missing), output, quality check, status and a generic supplier (TTS, music, image, video generation; no vendor lock-in). One Production Brief JSON per chapter (sleep ch7: real AKP uIds, cost $0.22765 = chapters.ts), supplier fan-out, assembly timeline, pipeline AKPs → brief → suppliers → files → assembly → app → check-in → learn; Wellness / Brand toggle and differences. `src/admin/data/mediaFrameworks.ts` exports the types; FOR-BACKEND §1.11 contract draft. | [patch](patches/U185-6097be6.patch) |
| U186 | `a332049` | 2026-12-04 | Media production frameworks released to production on request (`RELEASES.mediaFrameworks` = true): /admin/session-builder shows Voice, Music, Image, Video and Assembly on both sites. Revert: `git revert a332049`. |
| U187 | `53d6736` | 2026-12-04 | Admin header shows "Updated <date>" (the deployment's build time, `BUILD.builtAt`) beside "Data is mock", on staging and production; the header is visible on phones, unlike the sidebar badge. Revert: `git revert 53d6736`. |
| U188 | `40bfe53` | 2026-12-04 | "Ready for your approval" (proposal 2.0) and "Your decisions" (proposal 1.0, 2.0, /admin/versions/v6, v7) hidden behind `RELEASES.approvalSections` = false; the business owner answers in chat instead. Content kept in code. Revert: `git revert 40bfe53` or set the flag true. |
| U189 | `0bbb37a` | 2026-12-04 | Admin Help drawer, staging only (`RELEASES.adminHelp`): a "?" Help button in the admin header opens a drawer for the current page (what it is for, how to use it, words on the page, what is sample) plus the admin's general terms; 24 pages written in `src/admin/data/pageHelp.ts`, others fall back to their sidebar hint. Checked at 402px. Revert: `git revert 0bbb37a`. |
| U190 | `4c36783` | 2026-12-04 | /admin/akps bug fixes (no flag): (1) the graph's StateFlip picker is two linked selects, StateFlip group (dimension, e.g. Emotional (EMO)) then its StateFlips, instead of one list of all 125; changing the group picks its first StateFlip; default unchanged (SF-PHY-01); sleep chapter 1 is its own group. (2) Panning the graph crashed the page into the route error boundary: the pan's state updater read the gesture ref (`g.pan!.vx`) when React ran it, after a pointerup had cleared it (TypeError reading 'vx'); the pan start is now captured at the event (`akpGraphView.ts`, +test). (3) The admin rail matches the query string (`navMatch.ts`, +test): /admin/akps?family=brand lights only Brand AKPs (drafted), /admin/akps only AKPs. Checked at 1280px and 402px. Revert: `git revert 4c36783`. |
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
| U210 | `d3d16f1` | 2026-12-05 | /simulator (both sites, `RELEASES.simulator`; J294): an unlinked pitch page for clients and investors on how Aurelia works end to end. Four cases from the one model (sleep from 25: 42 chapters, 65 days, $13.16, chapter 7 $0.23 with Relaxation Routines; persistent stress SF-EMO-11 median person; employer-invited burnout SF-MEN-03 with the team-plan journey; sleep with four hard mornings re-planned by `livePlan`: 52 chapters, 78 days, $16.10), each a Play/Next/Back step-through with a phone mock and the system diagram (active nodes, edges, data chips), an end state and a four-layer overview; Present mode with arrow keys; reduced motion respected; noindex; behind the site lock, outside sign-in, linked from nowhere. Data in `src/simulator/cases.ts` + `system.ts` with tests. Revert: `git revert --no-commit d3d16f1 && git checkout HEAD -- docs/`. | [patch](patches/U210-d3d16f1.patch) |
| U212 | `ea20292` | 2026-12-05 | Prepared for approval (J296), two packages on the hidden hub `/admin/next` (registry entries, routes `admin/next/features` and `admin/next/buyers`, `PreparedHeader`; no menu link). **Feature analysis on AKP 2.1** (`src/admin/next/features/featuresV21.ts`, page `FeaturesV21Page`): each feature's needed AKPs mapped to their naming v2 ids, plus one Business slot per 2.1 Business dimension the feature acts on (`FEATURE_BUSINESS_DIMS`, ours, to review); buyer agent v2 evidence added as labelled lifts on “chooses Plus” (language objection 330 of 975 → Bahasa +2 pts, rises 12th → 10th; trust objection 109 → creator voice +0.3 pts); MVP re-selected with the live `selectMvp`, budget 10. Live vs prepared: same 7 features, 48% share of targets reached, 6 of 12 targets; AKP slots 234 → 244, AKPs that exist 339 → 458, Foundation 104 → 113, reviewed 0 → 0, 119 ids change. **Buyer agent v3 prepared** (`src/admin/next/buyers/buyerAgentV3.ts`, page `BuyersV3Page`, version field v3 · prepared): v2's own `simulateBuyer`/`v2Tallies` on the 1,000 persona-set-v5 people with their own StateFlip, offers and objections filed under the 18 Business dimensions; v2 294/975 (30%) → v3 289/1,000 (29%), best price $70 both, best offer B2B2C partner both ($22.07 → $20.94), expected margin per buyer $18.75 → $18.01, top objection “Not in my language” 330 → 338. Hub status text “Ready · waiting on approval”. Tests prove the live Command Center set, the feature ranking and lifts, and buyer v2 (294/975, $70, versions 1–2) unchanged after import; determinism; consistency; registry → routes. Live Command Center, aiBrain, buyer agent v1/v2 and AKP data untouched. | `src/admin/next/**`, `src/App.tsx` | hub with 2 packages → 4 | `git revert --no-commit ea20292 && git checkout HEAD -- docs/` |
| U213 | `8cb9a7e` | 2026-12-05 | AKP Insights (J298; A84–A86), staging only (`RELEASES.akpInsights`): Admin → AI brain → **AKP Insights** at `/admin/akp-insights` (NAV and NAV2, Waypoints icon; pageHelp entry; elementVersions v1; Your asks A84–A86 link to it on staging). Pure module `src/admin/data/akpInsights.ts`, tested: **outcome** read from the one model (sleep, start 25: 591 listening min = 273 min of new audio × listens, 85 listens, 65 days at 15 min/day, 42 chapters (middle person 34), cost per StateFlip $17.65 ≈ €15.18 at an assumed 0.86 EUR/USD (one journey $13.16), chance 49%), shown beside the business owner's example (150 min · 24 days · 33 chapters · €25) and not tuned to it; **uplift attribution** (assumption, labelled Modelled): each chapter's model uplift shared by role and phase (`ROLE_SHARE`: lead 36/42/46%, support 22/24/22%, voice 16/13/12, music 16/12/12, image 10/9/8 for mood/habit/skill; video 0), summed per AKP over the 60.7-point lift (25 → 85.7). Top 5: Relaxation Routines (WL-MET-126) 7.15, Sleep Quality (WL-MET-112) 4.89, Breathing Techniques (WL-MET-183) 4.53, Three good things (WL-TEC-434) 4.53, Tempo slowing (WL-MEC-024) 3.29; by media script 38.8 (64%), voice 8.3, music 8.1, image 5.5, video 0. **AKPs per chapter**: 5 in every chapter (2 script, 1 voice, 1 music, 1 image, 0 video), 20 distinct (11/3/3/3/0), phase × media matrix. **AKP journey**: one row per AKP, 42 chapter cells coloured by phase (Mood/Habit/Skill, "Phase" with the proposed-word note). **Causal network**: 20 AKP nodes sized by credited points and coloured by media, 58 co-use links (48 cross-media), computed column layout (phase of the mean chapter, stacked by media), chapter scrubber with play, media and layer filters, stats (AKPs, cross-media links, underused = under 5 chapters: 3), a per-chapter list of who adds what. **AI Judge**: candidates per slot from the catalogue (Wellness script 1,147, voice 114, music 173, image 138, video 108), score (fit to phase, past uplift, novelty, cost), pick, check-in → learn; status future backend component, today the plan picks; **synergy discovery**: 3 modelled pairs from co-use where the plan keeps one AKP into the next phase and drops the other (Relaxation Routines + Breathing Techniques 1.33 pts/chapter → habit ch 10–12; + Tempo slowing 1.19 → ch 10–12; Sleep Quality + Relaxation Routines 0.99 → skill ch 23–25). Checked at 402px and 1280px in light and dark (page contrast check 0 failures). Live pages and the model unchanged. | `src/admin/data/akpInsights.ts`, `akpInsights.test.ts`, `src/admin/pages/brain/AkpInsightsPage.tsx`, `src/admin/AdminLayout.tsx`, `src/App.tsx`, `src/versions/releases.ts`, `src/admin/data/pageHelp.ts`, `elementVersions.ts`, `ownerAsks.ts` | no AKP Insights page → `/admin/akp-insights` on staging | `git revert --no-commit 8cb9a7e && git checkout HEAD -- docs/` |
| U214 | `e370612` | 2026-12-05 | AKP 2.1 report generator (J299), docs only, nothing in the app changes: `scripts/report/build-akp-2-1-report.mjs` + `charts.mjs` (inline-SVG helpers: bars, stacked bars, before/after pairs, donut, lines, grouped bars) build an A4 HTML report with embedded Mulish and the Aurelia logo from `scripts/report/akp-2-1-data.json` and print it to PDF with Playwright's chromium (`--png DIR` also writes one PNG per page for checking; a built-in check flags anything past the footer or the right edge). The JSON was computed by temporary vitest extractors (deleted) from `akpProposal21`, `akpProposal2`, `namingV2`, `chapterModel`, `featuresV21`, `buyerAgentV3`/`buyerAgentV2`, `akpInsights`, `simulator/cases`, `personasV5`, `audienceCnn`, `mediaFrameworks`, `exampleScript`; the generator types no figure in. Output `docs/reports/2026-12-05-akp-2-1-report.pdf` (20 pages) + `.html`. Palette: brand gold/espresso, function colours (Wellness red, Product blue, Business amber, Brand green, Analysis gold), media and Phase colours as on the admin pages (categorical set checked with the dataviz validator). | `scripts/report/build-akp-2-1-report.mjs`, `scripts/report/charts.mjs`, `scripts/report/akp-2-1-data.json`, `docs/reports/2026-12-05-akp-2-1-report.pdf`, `.html` | no report → a 20-page PDF for the business owner | `git revert --no-commit e370612 && git checkout HEAD -- docs/` (or delete `scripts/report/` and `docs/reports/2026-12-05-akp-2-1-report.*`) |
| U215 | `7b9bf98` | 2026-12-05 | API Hub "what each function uses": Brand × Analysis filled (brand awareness across organic channels: mentions, share of voice, search interest; marketing CAC, LTV, LTV:CAC per channel), Brand × Embeddings (group organic mentions by theme), Business analysis adds CAC/LTV by segment. Revert: `git revert 7b9bf98`. |
| U216 | `7e5d51e` | 2026-12-05 | Next steps research + report rebuilt (J301), docs and report generator only, nothing in the app changes: new `docs/research/next-steps-ai-brain-admin.md`; `scripts/report/akp-2-1-data.json` re-extracted by a temporary vitest extractor (deleted) with every numeric leaf checked against the modules (no figure changed since U214) plus new sections `hub` (API Hub tasks, defaults, uses per function), `brain` (Command Center targets), `personas.lifeSituations` (15) and `nextSteps` (the research's assessment, plan, targets, decisions); generator adds the page "AI suppliers per function", draws the re-plan case's planned path for chapters 1–11, adds the closing section (maturity bars, 12-week phase timeline, AI Judge roadmap, admin tools vs reference, PMF bullet chart with go/iterate/pivot bands, decisions), an AI-suppliers row in What got better, a seventh executive-summary point. PDF 20 → 24 pages, same filename. Also: OPEN-QUESTIONS HUB-1/HUB-3 music default = generated music with a commercial licence (as MED-3); "16" → "15" life situations (OPEN-QUESTIONS, a comment in `audienceCnn.ts`). | `docs/research/next-steps-ai-brain-admin.md`, `docs/briefs/2026-12-05-next-steps-ai-brain-admin.md`, `scripts/report/*`, `docs/reports/2026-12-05-akp-2-1-report.*`, `docs/OPEN-QUESTIONS.md`, `src/admin/data/audienceCnn.ts` | 20-page report, no next-steps research → research + 24-page report | `git revert --no-commit 7e5d51e && git checkout HEAD -- docs/` |
| U217 | `2309b88` | 2026-12-05 | StateFlip depth (J304; A3, A52, A31; staging, `RELEASES.stateFlipDepth`): new `src/admin/data/stateFlipDepth.ts` (views only: `trajectoryView`, `chapterEconomics`, `versionCompare`, `metricLinesOverTime`, `chapterDays`/`weekOfDay`, `tierCostAt`) and `src/admin/pages/lab/FlipDepth.tsx` (FlipTrajectory, ChapterEconomicsView, MetricLinesOverTime, AnyStateFlip; charts drawn at the container's width). StateFlips page tabs are URL-driven (`?view=any&flip=`), new tab Any StateFlip; the StateFlip drawer shows the trajectory; Cost report `#metric-lines-time` panel and Reports overview metric lines get the over-time view; ask links A3/A52 point at the new views on staging. Tests: `stateFlipDepth.live.test.ts` (snapshot of live outputs written before the module existed), `stateFlipDepth.test.ts` (every StateFlip reaches 85 or states why; per-chapter costs sum to the journey; uplifts sum to the 60.7 lift; weeks consistent with days; both axes end on the existing metric-line values at stages 1–3). | [patch](patches/U217-2309b88.patch) |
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
| U241 | `f7535d2` | 2026-12-09 | Design system catalogue lists CollectibleCardV8 (J330), failing test `catalogue.test.ts`. **Cause:** U228 added `src/components/wellness/CollectibleCardV8.tsx` but its catalogue entry was never written; the test requires `CATALOGUE` to match the component files exactly. **Fix:** one entry in `src/designsystem/catalogue.ts` (pattern progress, beside JourneyV8). The other v8 components (JourneyStoryV8, JourneyV8, RecommendDeckV8) were already listed. Test not changed. No behaviour change anywhere. Revert: `git revert --no-commit f7535d2` then `git checkout HEAD -- docs/`. |
| U242 | `1d98d29` | 2026-12-09 | AKP 3.0 visual redesign (J331), staging only. **Ask:** the page felt rigid, colourless, text-heavy with weak headings. **Interpretation:** keep every figure and sentence; add a hero (thesis + 4,058 AKPs, backend-ready 95, 125/125 StateFlips, 0 naming errors, tier bar), one colour + Lucide icon per function (API Hub colours), tier (gold, gold tint, axis), severity and concern status; donut and stacked bars for tiers (also per function), evidence and severity; before/after cards with deltas (`Compare.nums` in `better.ts`); concern cards with a fixed/partly pill (`Concern.status`); long text in one Drawer and disclosures. Text stays on adm ink tokens. **Files:** `src/admin/pages/brain/Akp3Page.tsx`, `src/admin/data/akp3/better.ts`, `elementVersions.ts` (v4), `pageHelp.ts`. Verified 1280/402 light/dark, no horizontal scroll. Revert: `git revert --no-commit 1d98d29` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U242-1d98d29.patch`. |
| U244 | `3e07025` | 2026-12-09 | Design v9: the app made simple (J333; A93, business owner, product owner asked, mobile included), staging only: `RELEASES.uiV9`, `useUiVersion() >= 9`; v1–v8 unchanged. **Ask:** the v7/v8 copy is overwhelming, "too complicated"; reach Apple / Insight Timer / ChatGPT Health simplicity as a new version v9 = v8 + simplicity, with the Feature review's simplify items. **Interpretation:** one headline, one short line, one primary action per screen; onboarding = goal, feeling, wearable (style step dropped, defaults kept); `CoinPill` renders nothing in v9; Progress is one view (no tab row; Plan and Data sources behind More; the deck moves off Progress); share only from the journey story (Player and Me share buttons hidden); Create = headline + field + feelings + Recent (community shelf to Discover); Discover = hero, Stories, For you. Removals use `[data-v9-hide]` (CSS, v9 only) or `!v9` in code. **Files:** `src/versions/{versions,releases}.ts`, `src/versions/v9.test.ts` (new), `src/versions/v8.test.ts` (widened selector), `src/styles/versions.css` (v8 rules and the tab-bar selector widened to `:is('8','9')`; v9 block), `src/pages/{HomePage,ExplorePage,WellnessPage,ProfilePage,PlayerPage,ChatPage,OnboardingPage}.tsx`, `src/components/{ui/CoinPill,wellness/JourneyV8,chat/EmptyThread}.tsx`, `src/admin/pages/V9BeforeAfterPage.tsx` + `src/admin/data/v9Simplicity.ts` + route + hidden menu entry, `public/admin/versions/v9/*.webp`, `docs/research/v9-simplicity.md`. **Before → after:** visible words at 402px, v8 → v9: onboarding 63 → 9, Create 140 → 26, Discover 344 → 130, Progress 63 → 13, Me 33 → 17, chat 27 → 21, player 8 → 8; all 678 → 224 (−67%). No horizontal scroll at 402. Patch: [U244-3e07025](update-log/patches/U244-3e07025.patch). Revert: `git revert --no-commit 3e07025` then `git checkout HEAD -- docs/`. |
| U243 | `1f64755` | 2026-12-09 | Proactive chat mock (J332; A94, business owner, product owner asked, mobile included), staging only: `RELEASES.proactiveChat`, design v8+ (`useUiVersion() >= 8`); v1–v7 unchanged. **Ask:** when the chat opens Aurelia speaks first: a short summary of the latest Data-source insights with chips/sparklines and source marks, one sentence of meaning, 2–3 media cards from real AKP / StateFlip data with why and duration, quick replies; states no sources, one, several, dismissed. **Interpretation:** readings are examples (marked "Example readings"), like the v6 synced rows; media are four catalogue sessions (Ocean Breath, Dream Drift, Slow Piano Drift, Body Scan, Slowly) each tied to sleep StateFlip chapter 1–2 AKPs (WS-LU-01, WS-LU-02, WS-F11, WS-BL-02, WN-PC03, WM-MM4, WM-MO101), checked by test against the catalogue and `sleepChapterPlan`; on an empty thread it replaces the greeting, on a filled thread it is the latest item; "Not now" hides it for the day; "Connect a source" opens Progress → Data sources. **Files:** `src/chat/proactive.ts` (+ test: pickInsights, rankMedia, buildProactive, dismissal), `src/components/chat/ProactiveMessage.tsx` (+ catalogue entry), `src/pages/ChatPage.tsx`, `src/pages/WellnessPage.tsx` (route state tab), `src/versions/releases.ts`, `src/versions/versions.ts` (a Chat group in v8's dialog), `docs/api/v2/apps.md` (`GET /me/proactive` shape). **Before → after:** v8 chat opened on the greeting → opens on Aurelia's summary. Patch: [U243-1f64755](update-log/patches/U243-1f64755.patch). Revert: `git revert --no-commit 1f64755` then `git checkout HEAD -- docs/`. |
| U245 | `23688f9` | 2026-12-09 | Daily check-in after the first message, v9 Create community back, v9 Progress analytics (J334; product owner, mobile included; A72 again). **Ask:** (1) bug, every version: the Daily check-in sheet opened right after sign-in; it must open only after at least one message in the chat, once a day; (2) v9 Create: bring back v8's Recent and "For you, from the community" exactly as v8; (3) v9 Progress: analytics like the business owner's reference, but more modern and informative, from existing data, short copy, great at 402 and desktop. **Cause:** `DailyCheckInGate` (mounted in `App.tsx` for every version) set `pending` the moment `signedIn` turned true and opened on the first ordinary screen. **Interpretation:** "has sent a message" = a message sent in the chat today (`aurelia.chat.sentOn`, written by `ChatPage`'s `pushUserMessage`, so typed, voice, prompt and Home's ask all count); "once a day" = at most one automatic opening per day (`aurelia.daily.promptedOn`), which replaces the demo's "every sign-in" (J079); still only after a sign-in in this page. Recent was already in v9 for members; the community shelf was the removed part. Progress analytics: Coach Planner needs and check-ins first, then the journey's check-ins on sleep, else a fixed example labelled Example; sleep from the journey is read by `progressModel` so it agrees with the journey cover; the other StateFlips by `livePlan`; forecast = the model's `trajectory` from now at the person's pace, likely range at × 0.75 and × 1.35 (assumption). **Files:** `src/lib/chatActivity.ts` (new), `src/components/daily/DailyCheckInGate.tsx` + `.test.tsx` (new), `src/pages/ChatPage.tsx`, `src/pages/HomePage.tsx`, `src/lib/progressV9.ts` + `.test.ts` (new), `src/components/wellness/ProgressInsightsV9.tsx` (new, catalogued), `src/components/wellness/JourneyV8.tsx` (`insights` slot), `src/pages/WellnessPage.tsx`, `src/designsystem/catalogue.ts`, `src/versions/versions.ts` (v9 dialog), `src/admin/data/v9Simplicity.ts`, `public/admin/versions/v9/after-{home,progress}.webp`, `docs/research/v9-simplicity.md`. **Before → after:** sheet on sign-in → sheet after the first message of the day, once; v9 Create without → with Recent and the community shelf (identical to v8); v9 Progress journey card only → journey card + headline, weekly pill, four shifts, chart, What helped. Visible words at 402: Create 26 → 122, Progress 13 → 126 (all screens 224 → 433, v8 678). No horizontal scroll at 402 or 1280. Patch: [U245-23688f9](update-log/patches/U245-23688f9.patch). Revert: `git revert --no-commit 23688f9` then `git checkout HEAD -- docs/`. |
| U195 | `b5608b1` | 2026-12-04 | Admin → Reports → Competitors (staging, `RELEASES.competitorsReport`; A13): Calm, Headspace and Waking Up against Aurelia — summary and key findings, side-by-side table, a card per competitor with sources, what it means for Aurelia (different / behind / borrow), a Google Analytics note (A14). Docs: `docs/research/competitors-calm-headspace-wakingup.md`, `docs/research/google-analytics-vs-admin.md`. No GA loader. Part of the code landed inside `7ed80f1` (a concurrent agent's commit swept it up). | `src/admin/pages/reports/CompetitorsReportPage.tsx`, `src/admin/data/competitorsReport.ts` | `git revert --no-commit b5608b1 && git checkout HEAD -- docs/`, then remove the competitors lines from the files listed in the patch (they are in `7ed80f1`) |
| U197 | `b5933fb` | 2026-12-04 | Buyer agent v2 (staging, `RELEASES.buyerAgentV2`): /admin/reports/buyer-agent gets a v1 ↔ v2 switch (`?v=1` = v1, unchanged). v2 = 195 Audience CNN clusters × 5 v4 personas (975, seeded 20270), each with a problem StateFlip (chance, chapters, cost from the one model), minutes a day → days (chapter time model), a Buyer StateFlip state Doubtful → Trusting (his Audience Emotions AE22/29/21/23/26), willingness to pay anchored on Calm/Headspace $70 or Waking Up $140; outputs buy/price ($49/70/100/140 a year), offer (B2C / B2B seat $57.5 / B2B2C partner), objection, margin per buyer and a ranking by margin × likelihood. “What changed from v1” panel (new variables, changed assumptions, result deltas), every assumption labelled ours/source, `BUYER_AGENT_VERSIONS` registry for v3. VersionTag + Help entries. | `src/admin/data/buyerAgentV2.ts` (+ test), `src/admin/pages/reports/BuyerAgentV2.tsx`, `BuyerAgentReportPage.tsx`, `elementVersions.ts`, `pageHelp.ts`, `releases.ts` | `git revert --no-commit b5933fb && git checkout HEAD -- docs/` |
| U196 | `bd692b0` | 2026-12-04 | Admin → AI brain → API Hub (staging, `RELEASES.apiHub`; A48 + A47): every AI model supplier per task (script, voice, music, image, video from the Cost report catalogue; analysis and embeddings added), with list price + source + date, pipeline step (media frameworks), status (in use = cost-model default / candidate / not integrated), integration checklist and per-function usage; then the AI-model tournament as a labelled simulation (assumed quality, list prices, computed cost per chapter and per StateFlip, quality vs cost slider). | `src/admin/data/apiHub.ts` (+ test), `src/admin/pages/ApiHubPage.tsx` | `git revert --no-commit bd692b0 && git checkout HEAD -- docs/` |
| U194 | `7ed80f1` | 2026-12-04 | Admin → Personas → Audience CNN (staging, `RELEASES.audienceCnn`): the business owner's workbook (docs/briefs/2026-12-04-audience-cnn.xlsx, all 11 tabs) via `scripts/audience/extract.py` → `generated/audienceSource.ts`; `audienceCnn.ts` merges 215 PersonaClusters rows into 195 clusters, attaches the 139 behavioural states (21 clusters) and adds our draft mapping, marked "ours, to review" (dimension MEN/EMO/REL/SPI/PHY, Wellness Identity traits, B2C/B2B/B2B2C, v4 life situations, StateFlips). Section at the top of /admin/personas: node tree Segment → Type → Cluster, cluster list + drawer, onboarding and scripts, other tabs; existing personas untouched. Plus `VersionTag` (staging, `RELEASES.elementVersions`): "v4 · 4 Dec · was v3" in every PageHeader listed in `elementVersions.ts` (12 entries from the update log), tap → history drawer with links to the previous/next version. Checked at 1280px and 402px. | [patch](patches/U194-7ed80f1.patch) |
| U193 | `7f2e441` | 2026-12-04 | Admin → Big picture (staging, `RELEASES.bigPicture`): level labels on every tree (column heads on desktop, small caps per level on mobile), tinted sibling groups ("Wellness dimensions (what a session is made of)", "Business segments (who buys)"), type tags; new sections One chapter as a tree, DOJO (sheets and SF-PHY-01's DOJO rows → lead AKPs per step) and Other words you will meet (12 linked terms). | `src/admin/pages/BigPicturePage.tsx` | `git revert --no-commit 7f2e441 && git checkout HEAD -- docs/` |
| U192 | `7c3762b` | 2026-12-04 | Admin → Big picture (staging, `RELEASES.bigPicture`): node-and-branch trees. The whole system (Aurelia AI brain → Wellness/Product/Business/Brand/Analysis with real AKP counts; Wellness → Goals/Script/Voice/Music/Image/Video; Music → Outcome → Method → Technique with real names; Business → B2C/B2B/B2B2C); a new section One StateFlip as a tree (SF-PHY-01 → Mood X / Habit Y / Skill Z → first, gap, last chapter from `sleepChapterPlan()` → chapter 1's five driver AKPs); a Dimension tree. Left → right from `lg:`, indented top → down below it; tap a node to fold its branches. |
| U191 | `724727e` | 2026-12-04 | Admin → AI brain → Big picture (/admin/big-picture, `RELEASES.bigPicture`, staging only): the business owner's vocabulary as diagrams, one colour per concept. Hero chain AKP → Chapter → StateFlip → Tournament with a restaurant analogy; word cards (Definition, AKP, Chapter, StateFlip, Tournament) with example, link and status from `akpSummary()`; the 0–100 sleep score bar from `stateFlipSleep.ts` and `sleepChapterPlan()`; Layer (AKP tree vs chapter stage); Dimension (area, branch, identity trait, product dimension) with a lookup table; the whole system on one canvas. |
| U184 | `0fa5a76` | 2026-12-04 | AKP fix + release split: proposal 2.0's BEFORE · 1.0 is exactly 1.0's AFTER (shared `akpProposalParts.tsx`, 1.0 snapshot `coreAkps()` 3,106: Wellness 1,443, Product 754, Business 304, Brand 400, Analysis 205), like-with-like blocks. The 2.0 tree he liked is canonical: `uDimension` = its branch everywhere (PathAtlas → Wellness Script, workbook rows → Brand branches), new `uSub` second level (Business segment B2C 99 / B2B 47 / B2B2C 83 / Shared 75 inside each branch; Path category; workbook dimension), in the tree view and export (`u_sub`); every branch counted. "Ready for your approval" audit on /admin/akp-proposal-2. `RELEASES.akpImportData` (true, both sites) = the 952 imported AKPs, superseded marks, Path steps 5–7; `akpUpdate` = Tree / Media pipeline views, staging only. Production /admin/akps: 4,058. | [patch](patches/U184-0fa5a76.patch) |
| U179 | `78a51c0` | 2026-12-03 | AKP proposal 2.0 (`/admin/akp-proposal-2`, AI brain rail after AKP proposal, staging only behind `RELEASES.akpProposal2`): before = proposal 1.0, after = 2.0 with the business owner's 2–3 Dec feedback: four universal levels Function → Dimension → Layer → AKP, glossary of 140 old layer names → 5 layers + person context + signal (counted from akps.ts), each function as a knowledge tree (Script's 6 sub-dimensions), Brand media pipeline for marketing, before/after rule; decisions D1–D11. Proposal 1.0 unchanged. | [patch](patches/U179-78a51c0.patch) |
| U177 | `cce64a7` | 2026-12-02 | AKP proposal page made much simpler: header + Before → After blocks (structure, build steps, one AKP), what stays, D1–D7 checklist; the rest in one collapsed Details. Staging only (web_prod at b23b48a). | [patch](patches/U177-cce64a7.patch) |
| U176 | `b46ff8b` | 2026-12-02 | Admin AKP proposal (/admin/akp-proposal) switched on for production (`RELEASES.akpProposal` = true), on request, so the business owner can review it. | [patch](patches/U176-b46ff8b.patch) |
| U175 | `f8bf2c7` | 2026-12-02 | Landing v4 (/landing4) switched on for production (`RELEASES.retreatLandingV4` = true), on request. | [patch](patches/U175-f8bf2c7.patch) |
| U174 | `b382007` | 2026-12-02 | AKP proposal for the business owner: Admin → AI brain → AKP proposal (`/admin/akp-proposal`, rail item after AKPs, Lightbulb), staging only behind `RELEASES.akpProposal`. 4 functions (Wellness, Product, Business, Brand) + Analysis as shared maths; one 8-field AKP shape (id, function, layer, name, role, transition, signal, example; optional media, legacy_id); media as a tag; Identity as person context; 16 build steps → 8 (every old step mapped); knowledge base per function with real AKPs re-expressed; gain/risk/what stays; decisions D1–D7; plan ≈10–12 Claude hours. Counts read live (`data/akpProposal.ts`, tested). Changes nothing in the AKP system. | [patch](patches/U174-b382007.patch) |
| U173 | `3a45e1d` | 2026-12-02 | Retreat landing v4 `/landing4`, "Night to Dawn, Aurelia brand": v1's concept and effects (night → dawn backdrop, word-by-word manifesto, pinned 8-week timeline with sleep score 25→85, 30 dots, morning Apply) in the Aurelia brand: the sky runs espresso → brand orange → gold-50, the mark and wordmark (`AureliaLogo`) top and footer, a "Generative Wellness Care" tag, the app's gold-to-orange CTA, the score line in the brand gradient, an HTML phone showing a chapter card ("Day 7 of 10 · Chapter 19 · 5 min") and the five check-in faces, a footer "Create the mind you imagine." Justine's real photo (`public/landing/justine.webp`, supplied by the product owner) in a large Meet Justine section cropped onto her and the singing bowl (bar shelf out of frame), plus a "Your guide, Justine" chip in the hero and at Apply. No "illustrative" label on her photo. Staging only behind `RELEASES.retreatLandingV4`; /landing1 unchanged (pixel diff 0% below the bar). | [patch](patches/U173-3a45e1d.patch) |
| U172 | `6580162` | 2026-12-01 | Retreat landings get 17 new meditation-led AI photographs and their own sets: v1 weeks rain-window, evening-listen, journal, morning-tea, hands-breath, beach-dusk, hands-mat, meditate-window (no repeat of first-light), cushion at Apply with a sky-coloured wash so the apply text reads; v2 plates renumbered 01–07 with bw-profile (a path) and bw-group (only thirty, wide), bw-chair moved to stories; v3 hero terrace-dawn, cards balcony-listen / mudra / beach-group, day thumbnails first-light, forest-walk, courtyard-journal, stretch, notebook-tea, sleep-listen. The three Justine placeholders hold labelled stand-ins (`GuidePhoto`: guide-dawn, bw-guide, guide-cliff) captioned "Illustrative · not Justine · real portrait to come". bw-cushion unused. Staging only. | [patch](patches/U172-6580162.patch) |
| U171 | `3da23af` | 2026-12-01 | Retreat landings /landing1–3 get 20 AI-generated photographs (`public/landing/*.webp`, Higgsfield, illustrative): v1 a fixed night → blue hour → sunrise → first light backdrop crossfaded by the scroll sky, Ken Burns on the hero, a photo per week card opened as the track moves, thirty-mats under the 30 dots, morning tea at Apply; v2 five black-and-white plates ("Plate 01 — Stillness") with slow fade and scale-in; v3 photo bands with parallax (VIDEO notes kept), photos on the stacking cards, journal thumbnails, circle at the scarcity section, coast behind the waitlist. Film grain, desktop hover zoom, lazy/async images with intrinsic sizes, `fetchpriority=high` heroes; photos kept out of the service-worker precache (runtime cache `landing-photos`). Justine stays a labelled PHOTO placeholder. Top bar: "Wireframe vN · images AI-generated, illustrative". | [patch](patches/U171-3da23af.patch) |
| U170 | `7634c4b` | 2026-12-01 | Admin → AI brain → **Chapters** (`/admin/chapters`, staging only, `RELEASES.chapters`): the chapter as the one unit for progress, learning, cost and habit. `chapters.ts` is the shared contract (id, StateFlip, step, layer, 3–8 minutes, score before/after, five layers script/voice/music/image/video with AKPs and cost, draft prompt, check-in, status) read from the one model, plus `gamePlan`/`replan` for the Coach Planner. The page: journey strip 1–42 with the score line and X/Y/Z, a chapter taken apart (layers, cost bars, progress ring, check-in, pipeline, copyable draft prompt), cost per chapter with the running total and the bridge to cost per StateFlip ($17.65 at these lengths; $26.46 in the model at 10 minutes), and the game plan simulator with worse/same/better re-plans. Linked from StateFlips, Dictionary and AI brain Overview; backend contract in FOR-BACKEND §1.10. | [patch](patches/U170-7634c4b.patch) |
| U169 | `7116117` | 2026-12-01 | Session details: the Recreate bar no longer hides behind the v4/v5 tab bar on phones (portalled bar now offset by 64px + safe area, page padded). Challenges removed from the MVP: `RELEASES.challenges` = false hides Explore's Monthly Challenge card and challenge notifications in every version. Staging only. | [patch](patches/U169-7116117.patch) |
| U168 | `eaeaf1f` | 2026-12-01 | Retreat landing wireframes /landing1–3 switched on for production (`RELEASES.retreatLanding` = true), on request. | [patch](patches/U168-eaeaf1f.patch) |
| U167 | `098f533` | 2026-12-01 | Retreat landing wireframes, ideation round 1: three lo-fi directions for the free 8-week digital retreat at `/landing1` (Night to Dawn: the background moves night → morning with the scroll, manifesto lit word by word, the 8 weeks as a pinned horizontal track with an illustrative sleep score 25 → 85, 30 dots that fill), `/landing2` (Quiet Editorial: serif display, numbered 01–08, live Ibiza clock, text links, line-draw rules, running section index) and `/landing3` (Immersive Invitation: full-bleed placeholder bands with parallax, sticky stacking cards, week-theme marquee, a day's journal rows, "8 of 30 places left — illustrative", waitlist). Placeholders only, no network on submit, reduced motion shows the resting state. Outside every layout, inside the site lock. Staging only (`RELEASES.retreatLanding`). Code in `src/landing/`. | [patch](patches/U167-098f533.patch) |
| U166 | `e98d81f` | 2026-12-01 | Desktop alignment fixes (lg only, mobile unchanged): Explore title, section headings, live map card and See All share the 960px content column (title moved from x 96 to 300 at 1440; map card 440px centred → full column 912×440); the chat's suggestion chips row starts at the composer's left edge (x 92 → 356 at 1440); the play glyph on the session card thumbnail is centred exactly (was 0.83px right). Not behind a flag: bug fixes, on staging and production. | [patch](patches/U166-e98d81f.patch) |
| U165 | `10d6f51` | 2026-11-29 | StateFlips → Sleep: "Every chapter and its AKPs": chapters 1–42 for a start of 25, score before → after, uplift (mood ~2.3, habit ~1.5, skill ~1.0), share of the way to 85, steps X/Y/Z marked, and the five AKPs each chapter is built from (lead script, support, voice, music, image). Uplift from the one model; the AKP assignment is our draft. Data in `sleepChapterPlan.ts` with tests. | [patch](patches/U165-10d6f51.patch) |
| U164 | `510de2c` | 2026-11-29 | Buyer agent report: every buyer test listed newest first on the Summary (try, pay, fair price, change vs the previous test); a row opens a drawer with what was tested, who was asked, results, objections, "What this test is made of" (persona set, variables, rules, offer, AKPs, price, sources) and "What changed from the previous test", then View full detail. Staging only (`RELEASES.buyerTestList`). | [patch](patches/U164-510de2c.patch) |
| U163 | `62cc1c4` | 2026-11-29 | Dictionary (/admin/dictionary), first under AI brain before Overview: 28 words in six groups (big idea, building blocks, measuring progress, people we test with, money and goals, how sure a number is), each with an icon, the shared glossary meaning, an everyday example and a link to where it appears; searchable. | [patch](patches/U163-62cc1c4.patch) |
| U162 | `afaff45` | 2026-11-29 | Foundation audit P0: one model for chance, chapters and cost per StateFlip everywhere (`flipModel.ts`, `harmony.test.ts`): sleep 49%, 34 chapters, $26.46 (plan's 42 / 54% / $4.98 beside it); 125-average $16.33; Cost card reads the model; AI brain "share of target reached"; delivery sheet rewritten with live numbers; Foundation 1,000 (flag, filter, xlsx sheet); stale copy, links and ask statuses fixed, asks A47–A58 added; Buyer headline from test 9; one page name each; persona identity on the Personas page; one glossary definition per term. | [patch](patches/U162-afaff45.patch) |
| U161 | `f119365` | 2026-11-28 | Readability in light and dark: contrast sweep (`npm run qa:contrast`) 2,254 / 2,216 failing text nodes → 0 / 0 (admin base ink, status ink tokens, wiki ink tokens); AI brain pages say "What this page shows / What it tells us / Where the numbers come from" (reports keep report wording); every AI brain page opens on a headline and a visual (five-function diagram with gauges, family tiles, bad→X→Y→Z→good steps, Meta→Path→Script columns, funnel chart, persona area tiles, journey stage cards, business step cards, wellness map flow). | [patch](patches/U161-f119365.patch) |
| U160 | `176c072` | 2026-11-28 | Rail: Back office entry replaced by its four groups as folded rail sections (People and safety, Content, Money, AI and platform) under an "Operations · sample data" divider, each page with an icon; "How numbers are made" shortened to "Number checks"; heading tooltips removed (they covered the rail). | [patch](patches/U160-176c072.patch) |
| U159 | `70d7d7c` | 2026-11-28 | AKPs on their own page (/admin/akps) and rail entry (AI brain → AKPs, second after Overview): the same catalogue as StateFlips' tab — what an AKP is, edit, graph, xlsx/csv download. | [patch](patches/U159-70d7d7c.patch) |
| U158 | `9e1b507` | 2026-11-28 | Rail restructured: the Operations section (18 sample-data modules) replaced by one "Back office" entry opening /admin/back-office, which groups them by job (People and safety, Content, Money, AI and platform) with icons and one-line descriptions; modules stay reachable by search and links. Rail now: Start here, AI brain, Reports, Research, Back office. | [patch](patches/U158-9e1b507.patch) |
| U157 | `d926282` | 2026-11-28 | Admin rail: an icon on every page item (Lucide, per route), headings keep their gold icon; the Operations heading no longer truncates. Checked in dark and light. | [patch](patches/U157-d926282.patch) |
| U155 | `ab73651` | 2026-11-28 | Admin rail hierarchy: section headings 14px white with a gold icon, pages indented under a faint guide line at 13px; the duplicate "AI brain" and "All reports" items renamed Overview. | [patch](patches/U155-ab73651.patch) |
| U154 | `5870a4b` | 2026-11-28 | Renamed "Healing Map" → "Wellness Map" and the wiki page "How Aurelia heals" → "How Aurelia works" (wellness wording, claims policy); routes /admin/healing-map and /wiki/heals unchanged. Released U150–U154 to production on request. | [patch](patches/U154-5870a4b.patch) |
| U153 | `56ce5d7` | 2026-11-28 | Remaining UX fixes: "per StateFlip" / "per person helped" labels, StateFlips Detail table of contents, drag-to-link confirmation with undo, searchable StateFlip picker grouped by dimension, zoom buttons no longer move the page, one tab stop per glossary word, AKP search by word starts with ranking. | [patch](patches/U153-56ce5d7.patch) |
| U152 | `0479ed9` | 2026-11-28 | UX recheck as head of product and design (docs/briefs/2026-11-28-ux-recheck.md): confirmations on every AKP action, plain edit-bar wording, sidebar search finds pages by their hints, Start here reading order and shared words list, Cost per StateFlip wording, Your asks counts and empty states, clearer download labels, graph labels that stay readable when zoomed. 8 remaining issues listed with effort. | [patch](patches/U152-0479ed9.patch) |
| U151 | `2512244` | 2026-11-28 | One readable standard on 15 report and analysis pages: Summary opens on a card with What this report is for, Conclusion (≤3 numbers with Measured/Simulated/Assumed, what it means, next steps) and Where it comes from (sources with type, link to full list); copy from live data (`reportBriefs.ts`); tests keep each card complete and ≤180 words; old summaries moved to the top of Detail. | [patch](patches/U151-2512244.patch) |
| U150 | `a82d5b2` | 2026-11-28 | AKP v2: roast v1 → iterate → roast v2 (docs/akp/AKP-ROAST.md); catalogue 1,046 → 3,106 (wellness 1,443 incl. a new voice family, product 596, business 304, brand 400 drafted from his ReadMe types, analysis 205, identity 158), 3,266 links, every StateFlip can assemble a chapter; export as xlsx/csv/json (docs/akp/, download on the catalogue tab); buyer test 9: first chapter preview built from AKPs per person (would pay 170 → 245). Patch excludes generated data. | [patch](patches/U150-a82d5b2.patch) |
| U149 | `feb5c4e` | 2026-11-28 | Editable AKPs: add, edit, delete/restore, link, revert and reset as an edit overlay on the generated catalogue (history per change, export/import JSON), synced via /api/akp-edits (KV, per deployment; local fallback); "What is an AKP?" explainer and "Used for · helps" lines; distinct colour+shape per family; graph map with zoom, pan, fit, follow-the-path, drag-to-link and New AKP here. | [patch](patches/U149-feb5c4e.patch) |
| U147 | `fb6e490` | 2026-11-28 | Buyer test 8 (975 v4 personas: StateFlip-specific journey with a free week vs v7's best; would try 33% vs 15%, would pay 170 vs 16, split into naming the StateFlip, showing their chance, and an ending free week); AI brain page (/admin/ai-brain: 5 functions, chance to reach MVP targets, feature ranking, interconnections, weekly report, his prototype map); Your asks tracker on Start here (A1–A46). | [patch](patches/U147-fb6e490.patch) |
| U148 | `620e234` | 2026-11-28 | How a session is built (/admin/session-builder: Meta → Path → Script, 16 steps mapped to today and API v2, sleep chapter 1 worked example); Therapeutic funnel per StateFlip (/admin/therapeutic-funnel); Monday delivery sheet (docs/briefs/2026-11-30-delivery-sheet.md); assumptions ledger and claims policy (/wiki/b2b2c/assumptions, 22 numbers) with a risky-word scan. | [patch](patches/U148-620e234.patch) |
| U145 | `88996c9` | 2026-11-28 | B1 125 StateFlips each with own X/Y/Z and check-ins, weak links dropped, own cohorts for 11–25; B3 one 5-dimension list (`dimensions.ts`) with Healing/Therapeutic map mapping; B2 sleep chapter 1 as 20 AKPs / 30 links driving the mood stretch; AKP catalogue redesigned with summary cards and an interactive relationship graph (custom force layout, focus on chapter 1 or any StateFlip); B5 cost per StateFlip in the Cost report ($16.33 avg per flip, $15.13 per person). | [patch](patches/U145-88996c9.patch) |
| U146 | `0d0683d` | 2026-11-27 | Data sources on every report (shared DataSources block + registry, test that every report route has a source); Buyer agent summary ≤150 words; API contract v2 §4.9 healing model (StateFlip, AKP, chapter, check-in, cohort, tournament, persona identity; 12 endpoints, OpenAPI); metric lines over Causal AI stages with top drivers on the Reports overview; wiki page of the business owner's thesis, labelled not measured. | [patch](patches/U146-0d0683d.patch) |
| U144 | `ba6c091` | 2026-11-27 | Released to production on request ("push ke prod"): flags therapeuticMaps, reportMetrics, stateFlips and adminNav2 set to true; web_prod fast-forwarded. Production build smoke-tested (Start here, StateFlips, Report metrics, Healing Map, Cost: no errors). | [patch](patches/U144-ba6c091.patch) |
| U143 | `38a9a5e` | 2026-11-27 | Admin rail redesigned (nav v2, staging only): Start here pinned; AI brain, Reports, Research, Operations (sample data, collapsed); only the current section opens; 36px single-line rows, no group descriptions (tooltips), no sub-labels or guide lines, white/10 active fill with a 2px gold indicator, gold focus ring; older pages off the rail but in search; one build badge. Production nav unchanged. | [patch](patches/U143-38a9a5e.patch) |
| U142 | `286d996` | 2026-11-27 | Admin nav v2 (flag adminNav2, staging only): menu review of 34 items (13 renamed, 6 groups: Start here, AI brain, Reports & decisions, Research, Operations — sample data, Wiki; 3 duplicates labelled), Summary | Detail tabs on 13 pages (URL ?tab=detail), Start here page, design picker hidden on /admin, compact header, 12px minimum, tours on a button, labelled Details icon. Production unchanged. | [patch](patches/U142-286d996.patch) |
| U141 | `7e6156e` | 2026-11-27 | Point B (staging only): 125 StateFlips (25 per dimension; 98 tied to a Deeksha universal need), a draft AKP catalogue of 1,046 (547 goal, 499 strategy/tactic; 637 from the workbooks, 409 drafted; 653 links; brand empty pending the marketing sheet), personas with 12 Wellness Identity dimensions and a 4-function mindspace. StateFlips page gains All StateFlips and AKP catalogue tabs. Sleep numbers unchanged. | [patch](patches/U141-7e6156e.patch) |
| U140 | `cef90fc` | 2026-11-27 | StateFlips page (Product lab, staging only) and wiki "How Aurelia heals": key terms; the sleep StateFlip (bad 25 / good 85 from four check-in markers, X ≥45 / Y ≥65 / Z ≥85, 90 personas, DOJO links); transparent chapters-to-flip (layer speeds mood/habit/skill calibrated to the spec's 42) and chance it works (spec 54% × adherence × readiness × severity × fit); cohort view per chapter; 7 Report metrics. costModel unchanged. | [patch](patches/U140-cef90fc.patch) |
| U139 | `4522f7c` | 2026-11-27 | Wiki and admin switch to Source Sans 3 (self-hosted, scoped with :root:has(.adm-root, .gd) so portalled drawers follow; the consumer app keeps Mulish). Darker muted and secondary text (admin #6b6962, wiki #6e5f51), admin text sizes +1px, wiki body 17.5px. | [patch](patches/U139-4522f7c.patch) |
| U138 | `cdc5ef7` | 2026-11-26 | Persona v4 current condition: five dimensions (mental, emotional, relational, spiritual, physical) 0–100 with a 5×10 issue list from DOJO duals and prevalence, main need, acuity, readiness, confidence, support, coping, time, goal and targets; `conditionForBuyer` and `conditionForCost` with written formulas; population cost about $15.13 per person (stage 1, risk-flagged excluded). Personas drawer, section and filters; 10 Report metrics. Existing persona data unchanged. | [patch](patches/U138-cdc5ef7.patch) |
| U137 | `d117a31` | 2026-11-26 | Buyer agent "What changed and why": every run declares what changed (offer, panel, rules); each headline gets a delta line and a bridge chart split into offer, panel and rules/price effects (counterfactual replay for v5–v7, documented for v1–v3), flipped personas in the drawer, "not like for like" warnings; reasons also in the Buyer agent report and Report metrics. A run without a change record fails the check. | [patch](patches/U137-d117a31.patch) |
| U136 | `45b42be` | 2026-11-26 | Retreat spec AI cost per buyer $3.12 (24 × $0.13), not 3.02: retreat model, wiki Unit economics (middle tier €3.33, margins €269/285/301 per 100), tests. Report metrics now shows no mismatch. | [patch](patches/U136-45b42be.patch) |
| U135 | `689207d` | 2026-11-25 | Report metrics (staging only): 70 headline numbers from every report re-derived from raw data (personas, agent answers, cost parts), with trend vs previous iteration, quality (65 consistent, 1 mismatch, 4 assumptions, 18 warnings), drawer with formula, inputs, worked calculation and per-persona breakdown. | [patch](patches/U135-689207d.patch) |
| U134 | `41455ab` | 2026-11-25 | Persona set v4: 1,000 seeded people with cited age/sex/country, sleep, stress, low-mood and anxiety screening bands, 15 life situations, starting wellness score, 25 risk-flagged routed to Need help now. Personas page switch (v4 default), charts, filters, drawer cards. Gen 1/2 unchanged. | [patch](patches/U134-41455ab.patch) |
| U133 | `3b5d530` | 2026-11-25 | B2B2C "How it works": the big picture (who, people flow, money and trust), a journey per channel (creator with a free week, team plan, codes and gifts) with labelled drop-offs, before against after (ticket up front against a free week), and phases with gates. 44 boxes open the drawer. Matching mermaid diagrams in wiki summary and round 2. | [patch](patches/U133-3b5d530.patch) |
| U082 | `68d7b21` | 2026-11-16 | /guide typography for comfortable reading: no faked bold, larger body text and leading, a reading measure, one spacing rhythm, calmer headings, clearer links, lists and tables. Staging and production. | [patch](patches/U082-68d7b21.patch) |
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
| U256 | `c06d035` | 2026-12-10 | Roadmap export: Export PDF report, CSV downloads and a static PDF, staging only (`RELEASES.roadmap`) (J345). **Ask:** an Export PDF on the Roadmap (A4 print view, no admin chrome, `window.print()`) with cover, summary, timeline on a landscape page, a page per phase, Aurelia Pro, marketing, risks and branches, milestones, metrics and decisions in about 20–30 pages; Download CSV for milestones and metrics; a static PDF from Playwright; tests. **Interpretation:** copy the Feature review's approach (portal outside AdminLayout, `body:has(.frp) #root` hidden, `.frp-page` break rules) and add a `rmp` layer in `admin.css`: a named landscape page for the timeline (Chromium lays every page out at the first page's width, so the landscape page sets its own 285mm width) and a 12mm portrait page. The Gantt moves out of `RoadmapPage.tsx` into `components/roadmap/Gantt.tsx` (clicks optional) with the shared formatters in `format.ts`, so the page and the report draw one timeline; the Gantt's last gate label now flips left when it would run off the chart. CSV in `data/roadmapExport.ts`: quoted fields, CRLF, a UTF-8 byte-order mark; milestones = every item plus a row per gate (BARS + PHASES rows), the phase is the one the item ends in; metrics = 6 consumer + 4 Pro rows. Everything is read from `data/roadmap.ts`. **Files:** `src/admin/pages/RoadmapPrintPage.tsx` (+ test), `src/admin/components/roadmap/Gantt.tsx`, `format.ts`, `src/admin/data/roadmapExport.ts`, `RoadmapPage.tsx` (Export PDF in the header, Download CSV in Milestones and Metrics), `App.tsx` (route behind `RELEASES.roadmap`), `admin.css`, `elementVersions.ts` (Roadmap v4), `pageHelp.ts`, `scripts/report/roadmap-pdf.mjs`, `docs/reports/2026-12-10-roadmap.pdf`. **Tests:** the print route renders every section, the Gantt with 4 gates, 7 branches, 4 Pro gates and all bars, and no internal ids; the milestones CSV has the five-column header and BARS + PHASES rows; the metrics CSV has 10 rows. **Verified:** typecheck, lint and all 944 tests; the PDF read page by page as PNG; the button at 1280 and 402px with no horizontal overflow. **Revert:** `git revert --no-commit c06d035` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U256-c06d035.patch`. |
| U257 | `6b8f94e` | 2026-12-10 | Weekly delivery report PDF (J346). **Ask:** a PDF for the business owner on the week's 7 items with fresh screenshots. **Files:** `scripts/report/build-weekly-delivery.mjs`, `scripts/report/weekly-delivery-data.json`, `docs/reports/2026-12-10-weekly-delivery.pdf`, `docs/reports/weekly-2026-12-10/*.webp`. **Before → after:** no weekly report → 11-page A4 PDF. **Revert:** `git revert --no-commit 6b8f94e` then `git checkout HEAD -- docs/` (patch excludes the binaries). |
| U258 | `d8e91f3` | 2026-12-10 | Handoff snapshot of 10 Dec and the approval of the recommended features (J347; A99, O59). **Ask:** make all memory and context complete, very detailed and current for a possible hand-over to another AI, then push; record the business owner's approval of the recommended features and set their status to Approved. **Interpretation:** the 9 Dec snapshot is the template; the new file is built from the code and the logs (page inventory from `AdminLayout.tsx` and `App.tsx`, numbers from a throwaway extractor, A-rows generated from EUGENE-CONTEXT §0, WIP branches from `git show`). No existing status value fitted "approved" on the What's next loop (proposed, in-build, shipped-sim, met, not-met), so one was added; the Feature review's `status` is existing / new, so it gets an `approved` field set on the top seven (not derived from the ranking, which can drift). The Must "accounts that keep history" is not in the top seven and is flagged as a question. **Files:** `docs/HANDOFF-AI-2026-12-10.md` (new), `docs/HANDOFF-AI-2026-12-09.md` (pointer), `CLAUDE.md`, `docs/AI-KNOWLEDGE.md`, `docs/HANDOFF.md` (§4, §9 numbering, §17), `docs/briefs/EUGENE-CONTEXT.md` (A99, row 63, decision row), `docs/WORK-JOURNAL.md` (O59), `src/admin/data/productGoals.ts`, `whatsNext.ts` (+test), `featureReviewV2.ts` (+test), `src/admin/components/FeatureLoopReport.tsx`, `featureReview/FeatureTable.tsx`, `src/admin/pages/FeatureReviewPage.tsx`. **Before → after:** nine memory files, a 9 Dec snapshot, features Proposed → one 100 KB snapshot, the seven features and the top seven Approved, next to build. **Revert:** `git revert --no-commit d8e91f3` then `git checkout HEAD -- docs/`. | [patch](patches/U258-d8e91f3.patch) |
| U259 | `ecc6e53` | 2026-12-10 | One `.md` file per request, `docs/requests/` (J348), docs plus one test. **Ask:** every request or change must have its own `.md` file so other people and agents can read it; backfill J300 onward; enforce it; record the rule. **Interpretation:** the file is named after the journal id (`J###-<slug>.md`) so the three ledgers share one key; older entries (J001 to J299) get generated stubs because that was cheap and a half-empty folder would invite the rule to be skipped; the test is enforced from J300 on, as asked, because the stubs carry no detail. The files were generated by a throwaway script from the journal, update log, CHANGE-LOG and `git log` (not committed), titles for J300 onward written by hand; a sanitising pass replaced personal names and an AI model name in old rows with role names. **Files:** `docs/requests/README.md`, `INDEX.md`, 344 `J###-*.md`, `src/guides/records.test.ts` (3 tests), `CLAUDE.md`, `docs/AI-KNOWLEDGE.md`, `docs/HANDOFF.md`, `docs/HANDOFF-AI-2026-12-10.md`. **Before → after:** per-request detail only in four ledgers and a chat → one readable file per request, an index, and a test that fails without it. **Verified:** typecheck, lint, `npx vitest run src/guides --maxWorkers=2`. **Revert:** `git revert --no-commit ecc6e53` then `git checkout HEAD -- docs/`. | [patch](patches/U259-ecc6e53.patch) |
| U260 | `e2ddf98` | 2026-12-10 | Approved features, model side (J349; A99). **Ask:** build the seven approved What's next features as pure tested modules (part 1 of 2, no consumer screens) and make the models read a shipped state so the scores move only as far as the built work earns. **Interpretation:** “shipped (sim)” = the module exists and the simulation reads it; a feature is Met only when its own “done when” is reached in what can be computed today; scores move only through rules the scorer already named (the missing contraindication list, the fixed slot, the fallback), never by a new assumed bump; production readiness reads no design-side change. **Files:** new `src/admin/data/flipPlans.ts`, `briefMatch.ts`, `safetyScreen.ts`, `firstChapter.ts`, `checkInSteer.ts`, `pacing.ts`, `wrapped.ts`, `approvedFeatures.test.ts`, `src/brain/index.ts`, `src/admin/components/ShippedReport.tsx`, `FlipPlansPanel.tsx`, `SafetyScreenDemo.tsx`; changed `productGoals.ts` (`SHIPPED`), `productGoalsLive.ts` (`shippedResults`, `shippedBeforeAfter`), `simulationQuality.ts` (shipped options, brief matching), `brainReadiness.ts` (`READINESS_BEFORE`, `SHIPPED_JUDGEMENTS`, v6), `predictions.ts` (`shippedForecast`), `wellnessSim.ts`, `champions.ts`, `chapters.ts`, `stateFlipDepth.ts`, `whatsNext.ts`, `src/chat/proactive.ts`, four admin pages and tests. **Before → after:** quality 66 → 74, fit 67 → 85, safety 89 → 97, effort 74 → 84, satisfied 41% → 80%, thinking 67 → 69, design maturity 49 → 52, plans 1 → 4, production 2 → 2, North Star 35 → 35. **Revert:** `git revert --no-commit e2ddf98` then `git checkout HEAD -- docs/`. | [patch](patches/U260-e2ddf98.patch) |
| U261 | `8a5b50a` | 2026-12-10 | Design v10: the approved features on screen (J350; A99), staging only, `RELEASES.uiV10`, `useV10()` (= `useUiVersion() >= 10 && RELEASES.uiV10`); v1–v9 unchanged. **Ask:** part 2 of 2, consumer screens for the seven approved features. **Interpretation:** render time on the wait is drawn from the Fast preset's P50/P95 (nothing generated yet; a catalogue recording stands in); the simplified player has no sheet, so the check-in brings a portalled one; health notes live in Settings; the recap uses own check-ins from three a month, else a labelled example month. **Files:** new `src/v10/*` (lazy-only screens + `store.ts`, `useV10.ts`), `src/brain/appHelpers.ts`, `src/admin/pages/V10BeforeAfterPage.tsx`, `src/admin/data/v10Features.ts`, `src/versions/v10.test.ts`, `src/v10/v10.test.ts`, `public/versions/v10/*.webp`, `docs/research/v10-approved-features.md`; changed eight pages, `ProactiveMessage`, `JourneyV8` (`recap` prop), `versions.ts`, `releases.ts`, `versions.css` (every v9 selector widened to 10), `App.tsx` (`/help-now`, `/admin/versions/v10`), `AdminLayout.tsx`, `productGoals.ts` (`SHIPPED[].ui`), `productGoalsLive.ts`, `ShippedReport.tsx`, catalogue, v8/v9/previews tests, CLAUDE.md. **Before → after:** words at 402 Settings 18 → 104, player 8 → 33, chat 93 → 80, Me 23 → 19, Create 1,007 → 1,053; scores unchanged (North Star 35, quality 74, production 2); main entry 383,991 → 386,614 bytes. **Revert:** `git revert --no-commit 8a5b50a` then `git checkout HEAD -- docs/`. | [patch](patches/U261-8a5b50a.patch) |
| U262 | `cb37de6` | 2026-12-11 | Scores computed on design v10 (J351; A99). **Ask:** the product owner: the scores must be computed from v10, the newest design with the approved features; the buyer agents read production v3 (staging v5), so v10 moved nothing. **Interpretation:** v10 becomes the default “current design” for every score, production v3 (staging v5) stays beside it as “Live on production (v5)”; each v10 screen is described from `src/v10/` and the previews (`V10_OFFERS`) and credited only for what it does; mock screens (no real generation, example readings, example month, unreviewed AI-labelled rules) count at half weight (`MOCK_WEIGHT`) and never improve a step; production readiness reads only real things. **Files:** `buyerSim.ts` (`ScoreDesign`, `CURRENT_DESIGN`, `LIVE_DESIGN`, `V10_OFFERS`, `MOCK_WEIGHT`, v10 walk), `businessFunnel.ts`, `productGoalsLive.ts` (`currentValues(design)`, `northStarNow(design)`, `designComparison`, `shippedResults` on v10, `shippedBeforeAfter` v5 → v10, `modulesBeforeAfter`, iteration entry), `simulationQuality.ts` (`design`, `SCREEN_CREDITS`), `predictions.ts` (design-aware starts, no double count of shipped uplift on v10), `brainReadiness.ts` (`V10_JUDGEMENTS`, `READINESS_CONFIG` v7, `READINESS_CONFIG_V5`, `readinessOn`, history v7), `productGoals.ts` (comment), new `DesignCompare.tsx`, `GoalsStrip.tsx`, `ShippedReport.tsx`, `ProductGoalsPage.tsx`, `PredictionsPage.tsx` (design selector), tests (new `scoringDesign.test.ts`; `approvedFeatures`, `simulationQuality`), `docs/research/scoring-by-design-version.md`. **Before → after (v5 → v10, simulated):** North Star 35 → 61, activation 88.9% → 88.9%, completion 53.1% → 62.5%, D7 6.5% → 10.4%, D30 2.6% → 4.4%, feels better 54.5% → 58.4%, very disappointed 43.3% → 51.2%, Plus at the limit 9.0% → 12.8%, says yes to paying 2.8% → 8.3%, free limit 15.2% → 21.9%, simulation quality 74 → 77, thinking 69 → 70, design maturity 52 → 53, production 2 → 2; predictions mean chance 13% → 21% (today), 25% → 34% (end); verdicts unchanged (1 Met, 6 Not met). **Revert:** `git revert --no-commit cb37de6` then `git checkout HEAD -- docs/`. | [patch](patches/U262-cb37de6.patch) |
| U263 | `27d89ab` | 2026-12-11 | Dashboard: four validation sections (J352; A100), staging only (`RELEASES.dashValidation`). **Ask:** the product owner: add simulated market validation, UX readiness, persona satisfaction and feature readiness to /admin/brain-dashboard, each computed by real deterministic simulation from the existing models, design v10 by default with production v5 beside it, an i drawer per section, an Export PDF for market validation, calibration against published benchmarks. **Done:** `marketValidation.ts` (a seeded 37-day journey for the 1,000 persona v5 agents: open, play or skip, check in, feel better, pay at the free limit, churn; 20 seeds, P10–P90; targets from productGoals; 12 safety probe briefs; calibration of a generic meditation app to Adjust D1/D7/D30 and RevenueCat download-to-paid, factor 0.48, mean absolute error 0.47 pts, all within tolerance; sensitivity ±25%), `uxReadiness.ts` (402px words against v9 and a static scan of `src/v10/`), `personaSatisfaction.ts`, `featureReadiness.ts`; `components/dashboard/ValidationSections.tsx`; print route `/admin/brain-dashboard/market-validation/print`. **Results (simulated):** 4 of 6 pass on v10 and on v5 (v10 very disappointed 68.0%, D7 36.8%, D30 16.0%, feels better 71.3% pass; pays 13.0% and safety misses 2 fail; v5 49.3%, 26.4%, 8.2%, 63.6% pass, 11.6% and 12 misses fail); UX readiness 81; persona satisfaction +3 per persona v5 → v10; no feature has a backend or a review. | [patch](patches/U263-27d89ab.patch) |
| U264 | `6372222` | 2026-12-12 | Design v11, v11 Dashboard scoring, and Design v12.1–12.4 app-wide luxury minimalist explorations (J358), staging only (`RELEASES.uiV11`, `RELEASES.uiV12`). **Ask:** build v11 market-validation UX, move Dashboard and scoring models to v11 (`CURRENT_DESIGN = 11`), add chapter plans for top 3 unplanned StateFlips, turn recap and learning `.ics` reminder real, and build v12.1–12.4 across all consumer pages (including pre-login Home, Sign In, Auth/Onboarding, Today, Discover, Chat, Progress, Player, Me, Library, Session Detail, Upgrade, Daily Check-in, TabBar) with bespoke editorial photography (no people on personal surfaces) and full obsidian dark mode on 12.2/12.4. **Results (simulated on v11):** market validation 4/6 → 6/6 (pays 16.6%, safety misses 0/12), North Star 61 → 68/90, D7 10.4% → 11.3%, simulation quality 77 → 79, thinking 70, production 2, UX readiness 80/100 (dialog accessibility fixed), planned StateFlips 4 → 7 of 125. **Revert:** `git revert --no-commit 6372222` then `git checkout HEAD -- docs/`. | [patch](patches/U264-6372222.patch) |
| U265 | `e17da36` | 2026-12-14 | Design v13, AI Brain v9 (96%), Competitor Research PDF, unified Changelog and Report Charts (J359), staging only (`RELEASES.uiV13`; v1–v12 and production unchanged). **Ask:** v13 off v8 across Create/Home, Discover, Library, Session Detail and Progress; AI Brain to at least 95% without touching the consumer app; Competitor Research report and PDF; v13 before / after with real screenshots; one Changelog page; charts on every report. **Results:** thinking 70 → 96, built 53 → 73, AKP backend 95 → 100, StateFlip chapter plans 7 → 125 of 125 (118 model-composed, awaiting wellness review), simulation quality 79 and production 2 unchanged; 132 files. **Revert:** `git revert --no-commit e17da36` then `git checkout HEAD -- docs/`. | [patch](patches/U265-e17da36.patch) |
| U266 | `a760bbe` | 2026-12-15 | Admin sidebar: Changelog with `v13` badge directly under Start here (J360), staging only. **Ask:** the v13 versioning menu was not visible. **Before → after:** Changelog sat inside the Reports group, off screen when Overview or Reports was open → second item under Start here with a gold `v13` badge. **Files:** `src/admin/AdminLayout.tsx`. **Revert:** `git revert --no-commit a760bbe` then `git checkout HEAD -- docs/`. | [patch](patches/U266-a760bbe.patch) |
| U267 | `2392e0b` | 2026-12-15 | Design v13 Me cover in Aurelia's light tone (J361; A101), staging only (`useV13()`). **Ask:** the v12 Me cover layout, but white with the gold → orange gradient. **Before → after:** v8 avatar + stats + Share and coin pill → cover photo (sanctuary colonnade, soft scrim, gold wash), avatar on a gold ring, This month (chapters · minutes from `aurelia.journey` check-ins) and Working on (the plan's StateFlip, default Good sleep) cards, a gold edit button to Settings; the account list kept. **Files:** `src/v13/MeCoverV13.tsx`, `src/v13/meCover.ts` (+ test), `src/pages/ProfilePage.tsx`, `src/versions/versions.ts`, `public/versions/v13/me.webp`, `before-me.webp`. **Revert:** `git revert --no-commit 2392e0b` then `git checkout HEAD -- docs/`. | [patch](patches/U267-2392e0b.patch) |
| U268 | `73b048d` | 2026-12-15 | Design v13 Home: "Your numbers" for signed-in people (J362; A102), staging only (`useV13()` and signed in). **Ask:** the v12.4 Today "Your numbers" on v13 Home, light and gold, not dark. **Before → after:** next-chapter card then the composer → next-chapter card, then one white card of four rows (How you left `n of 5` with its mood word, the latest tinted by the gold gradient; Change per chapter in mood steps with a gentle word: lifting, steady or a softer stretch; Time for you and Chapters this month, the same as Me) with gold glyphs and a gold See all to Progress, then Need someone now? and Explore other sessions, then the composer. **Files:** `src/v13/HomeNumbersV13.tsx` (lazy), `src/v13/homeNumbers.ts` (+ test), `src/pages/HomePage.tsx`, `src/versions/versions.ts`, `public/versions/v13/home-numbers.webp`, `before-home-numbers.webp`. **Revert:** `git revert --no-commit 73b048d` then `git checkout HEAD -- docs/`. | [patch](patches/U268-73b048d.patch) |
| U269 | `372751b` | 2026-12-15 | Design v13 Progress → Overview as one calm story (J363; A103), staging only (`useV13()`). **Ask:** less widget dashboard, wellness-app copy. **Before → after:** horizon toggle + Story pill + headline + Synthesised line + Now 59/100 + points pill + 0–100 chart + guide + journey/quick-chat card + pillars + patterns + toolkit + nudge + full trajectory → greeting, soft number-free curve, two facts, one Continue, a tiny source note. **Files:** `src/v13/CalmOverviewV13.tsx`, `src/v13/calmOverview.ts` (+ test), `src/v13/ProgressV13.tsx`, `src/pages/WellnessPage.tsx`, `src/v13/v13.test.tsx`, `src/admin/data/v13Brief.ts`, `src/versions/versions.ts`, `public/versions/v13/*progress-overview*.webp`. **Revert:** `git revert --no-commit 372751b` then `git checkout HEAD -- docs/`. |

## Entries

### U320 — Natural-conversation skill: the mandatory standard for coach and persona text

- **Commit:** `2c71d3c` · **Patch:** [`patches/U320-2c71d3c.patch`](patches/U320-2c71d3c.patch) · **Request:** J427 (`docs/requests/J427-natural-conversation-skill.md`)
- **Ask:** the human, natural-language standard must be a skill always used as the reference for every iteration; a truly mature standard. English only.
- **Assumptions (labelled):** a project skill under `.claude/skills/` in the existing format; “always” = a standing rule plus a guard test; N1–N28 are written into the standard with their status pending Phase A, not built here.
- **Done:** `.claude/skills/natural-conversation/SKILL.md` (NN1–NN8, T1–T7, C1–C12, persona model, gate table: 15 enforced checks + N1–N28 with baseline, threshold and status, process, examples, research basis, maintenance), `checklist.md`, `examples.md`, `reference/research.md` (verbatim); `CLAUDE.md` paragraph; HANDOFF §2 rule 18; AI-KNOWLEDGE §0; `docs/simulation/board/README.md` section; `src/admin/data/simulation/naturalConversationSkill.test.ts`.
- **Before → after:** the standard lived in rules 16–17 and a scratch research report → one mandatory skill, linked from the four places an agent reads first and guarded by a test. No simulation file, verdict or number changed.
- **Revert:** `git revert --no-commit 2c71d3c` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, build; vitest (`--maxWorkers=2`) 213 files, 1,482 passed, 1 skipped, 1 unrelated timeout under load (`FeatureReviewPrintPage.test.tsx`, passes alone); `naturalness.mjs --check` exit 0; the guard test fails when a gate row or an N row is deleted from `SKILL.md`.

### U316 — Simulation Board: natural coach turns in every iteration, a real clock, a standing naturalness gate

- **Commit:** `0946369` · **Patch:** [`patches/U316-0946369.patch`](patches/U316-0946369.patch) (the regenerated `.json` data left out; regenerate with each generator in `docs/simulation/board/series-b/`) · **Request:** J423 (`docs/requests/J423-simulator-natural-turns.md`) · **Pre-registration:** `34d97d1`
- **Ask:** the phone's chat was “completely unreasonable and not natural”; every iteration more natural, the best result, re-checked.
- **Assumptions (labelled):** the composer's wording and banks are ours (calm, no diagnosis, no exclamation marks); each persona's bedtime (added to the routine, our assumption like the rest of the clock); two chapters planned on one day: the first is the day's early one.
- **Done:** `series-b/iteration1/compose.mjs` + `MODE.compose` in the shared engine (on for every Series B run, off for the Series A reproduction checks); `timeline.ts` (monotonic real moments, `offerDay`, `bed`, late replies within the waking day, two chapters on one day, play right after Ready), `toThread.ts` (clock = newest visible step); `simulation.ts` (`quiet`, `merged`, `answersBack`; Changes lines with before → after); `featureNeeds.ts` (answer-back reads the written answers); `validity.ts` (O2–O4 closed, the gate); `series-b/audit/naturalness.mjs` + `naturalness.test.ts`; every iteration, variant, the power check and `audit.json` regenerated; test pins updated with J423 comments.
- **Before → after:** gate findings 1,168 / 1,173 / 1,645 / 1,604 → 0 / 0 / 0 / 0; Iteration 4th Maya ch 1: five bubbles at 00:36 after “Body” → “Hi Maya. Here's the plan I made for you.” + one question, nothing more asked after silence; verdicts: 2nd under A-card Not better → Worse, 4th under A-resp Not better → Worse, 3rd Not better (unchanged); seed iter1: played 97 → 107 (1st/2nd), typed 13 of 42 → 7 of 24, goal −24.53 → −2.06, Brier 0.197 → 0.183, cost $38.48 → $41.03; 3rd/4th typed 16 of 43 → 7 of 22, goal −3.85 → 3.33; power +0.25 at 20 seeds 97.8% → 98.2%; data sources change 0 → 1 outcome (Siti).
- **Revert:** `git revert --no-commit 0946369` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, vitest (209 files, 1,448 passed), build, every generator's `--check`, `audit.mjs --check` (109 of 109), `naturalness.mjs --check` (0), page probe 61 of 61, Playwright at 375 / 768 / 1440 (4 personas × 3 chapters: clock = newest message, no overflow, no page errors).
- **Follow-up `8ac3296`:** `personaVoice.test.ts` add-on lint timeout 5 s → 30 s (one of the two CI runs timed it out on `10a7c59`, and on `dee5ea1` before this work). Test only; patch [`patches/U316-8ac3296-followup.patch`](patches/U316-8ac3296-followup.patch).

### U315 — Simulation Board: adversarial validity audit; six defects fixed

- **Commit:** `34d64ec` · **Patch:** [`patches/U315-34d64ec.patch`](patches/U315-34d64ec.patch) (`audit.json` left out; regenerate with `node docs/simulation/board/series-b/audit/audit.mjs`) · **Request:** J422 (`docs/requests/J422-simulator-validity-audit.md`)
- **Ask:** make sure once more that the iterations are truly valid (adversarial audit, fix real defects, no tuning).
- **Assumptions (labelled):** none new; the audit re-implements the board's written definitions independently.
- **Done:** `docs/simulation/board/series-b/VALIDITY-AUDIT.md`; `series-b/audit/audit.mjs` (+ `audit.json`, `--check`), `page-probe.mjs`; `RealityNote` (`SimulationVerdict.tsx`); insights seen without held repeats (`iterationValues.ts`, `iterationCompare.ts` tip, `seriesB.ts`); “What we learnt” generic for 3rd and on (`seriesB.ts`); power rounding (`SimulationVerdict.tsx`); `featureNeeds.ts` reads check-in notes and questions without “?”; `validity.ts` (+ test) and the Validity check line (`SimulationLearning.tsx`); CHANGE-LOG fence.
- **Before → after:** 4th values unlabeled → “Values below: seed iter1, Our rules (3rd’s reality). The verdict above: 20 seeds, + assumption A-resp.”; Insights seen 3rd/4th “10 of 41” → “10 of 12” (29 repeats held); What we learnt 4th “changed by the cards … A-card” → “changed vs Iteration 3rd … + assumption A-resp”, “31 never played” → “2 never played; 29 repeats held”; power null at 50/100 “0%” → “<1%”, +0.1 at 50 “100%” → “>99%”; feature needs messages 24 → 60, answer-back 2 (low) → 8 (medium); no iteration number and no verdict changed.
- **Revert:** `git revert --no-commit 34d64ec` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, vitest (208 files, 1,442 passed), build, every generator's `--check` (also from a clean clone), `audit.mjs --check` (109 of 109), page probe 61 of 61, Playwright 4 iterations × 6 tabs × 375 / 768 / 1440 with disclosures open: no page overflow.

### U314 — Simulation Board: feature needs from Iteration 4th on

- **Commit:** `38965b9` · **Patch:** [`patches/U314-38965b9.patch`](patches/U314-38965b9.patch) · **Request:** J421 (`docs/requests/J421-simulator-feature-needs.md`)
- **Ask:** from Iteration 4 on, the system analyses which features are needed or must be built; show it on Results.
- **Assumptions (labelled):** the 12 detectors and their thresholds (chosen after reading the data shape, before any ranking); the priority formula `round(100 × reach × severity ÷ 3 × confidence)` with severity 3 / 2 / 1 and confidence high 1 / medium 0.6 / low 0.3, capped by basis (product fact → high, simulated people or an assumption → medium, our own persona rule → low); status is about the product and brain in `src/`.
- **Done:** `src/admin/data/simulation/featureNeeds.ts` (+ test and snapshot), `MODULES.featureNeeds` and `FROM_4_ON` in `simulation.ts`, Iteration 4th's Changes line, `src/admin/pages/SimulationNeeds.tsx` (Results group, `TopNeedLine`, `NeedProposals`), board wiring, Loop & math card 10, tests.
- **Before → after:** Results 5 groups → 6 (Feature needs between How the AI performed and Cost); Iteration 4th 0 → 12 needs (2 missing, 9 partial, 1 exists); 1st to 3rd “not measured”; every iteration file unchanged.
- **Revert:** `git revert --no-commit 38965b9` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, vitest, build, every generator's `--check`, Playwright at 375 / 768 / 1440 on Results (all iterations) and Next: no horizontal page scroll.

### U313 — Simulation Board: verdict first, Results grouped, responsive, natural reply lengths, power check, Iteration 4th as one iteration

- **Commit:** `13ae573` · **Patch:** [`patches/U313-13ae573.patch`](patches/U313-13ae573.patch) (JSON outputs left out; regenerate with each `series-b/iteration*/simulate.mjs` and `series-b/power/power.mjs`) · **Request:** J420 (`docs/requests/J420-simulator-verdict-power-responsive.md`; pre-registration committed in `e4ed21b` before any run)
- **Ask:** see J420 (seven asks from the product owner).
- **Assumptions (labelled):** planted effects in A-resp units (r 0.1 / 0.25 / 0.5, target 0.25 ≈ the best plan lead vs an average one); adoption criterion target ≥ 80% and null better ≤ 10%; reply-length rates per person (`lengths.mjs` RATE, mood and event multipliers), simulator realism, set from how people text, read no outcome.
- **Done:** `verdict.ts` (`judge`, `groupMarks`, `iterationVerdict`; “worse” needs a sign test), `power.ts`, `power/power.mjs` → `seriesB-power.json`; engine `lab({ salt, plant })`, `seedList`; `assertPaired` in generators 2–4; `lengths.mjs` + engine `addOn` (`reply.core`, `reply.len`; new roll keys); Iteration 4th generator writes both attempts to one file, `rerun/` and `seriesB-iteration4-rerun*.json` deleted, `ITERATION_ALIASES` / `resolveIterationId` / `NEXT_ALIAS` / `?it=`; `SimulationVerdict.tsx` (`VerdictHeader`, `ResultGroup`, `Attempts`, `Caveats`, `HowWeKnow`); `IterationValues only`, `ScoreAndCost part`, `IterationChangesBlock d`; responsive tab row, values grid, ⓘ clamp; tests.
- **Before → after:** Results a long list of 15 sections → verdict + 4 groups with “More detail”; picker 5 entries → 4; persona texts 0% → 33–35% of two sentences or more (numbers unchanged in every file, checked); seed count 20 → 20 (confirmed by the power check); verdicts unchanged under the corrected method.
- **Revert:** `git revert --no-commit 13ae573` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, full vitest (1,434 passed), build, every generator's `--check` and `power.mjs --check` byte-identical; Playwright at 375 / 768 / 1024 / 1440 over all tabs and iterations with every disclosure open: no horizontal page scroll.

### U312 — Simulation Board: Iteration 4th, a far larger AKP pool; not improved; one fix and Iteration 4th (rerun)

- **Commit:** `379e68b` · **Patch:** [`patches/U312-379e68b.patch`](patches/U312-379e68b.patch) (JSON outputs left out; regenerate with `node docs/simulation/board/series-b/iteration4/simulate.mjs` and `--fix`) · **Request:** J419 (`docs/requests/J419-iteration-4th-akp-pool-rerun.md`)
- **Ask:** see J419 (Iteration 4th with many more AKPs; if not improved, fix and repeat).
- **Assumptions (labelled):** the pool rule (fixed before any result: Wellness script, not dormant, not unfit, StateFlip area SF-PHY / SF-EMO, stage practice layers, plus the plan's own leads); A-resp (hidden response per person and AKP, the U308 rule, any id); the improvement test written before the run; the fix's size 7 from the plans' exploration budget (3 people × 7.7 chapters a stage ÷ 3 tries).
- **Done:** engine `lab({ pool })`, `buildVariant(ref, { pool, extra })`, `planC`; `series-b/iteration4/simulate.mjs` (`--pools`, `--fix`, `--check`; null check per seed; 20 seeds × 2 realities × 2 arms; improvement test; diagnosis; variant file); registry entries 4th and 4th (rerun) with Changes; `ImprovementVerdict`, `PoolDiagnosis` (modules `improvement`, `poolDiagnosis`); compare rows `distinct`, `chosen`, `topShare`; `defaultReality`; `expected4`; `NEXT_PLAN_5`; `learning.ts pickStats` reads `ChoiceRecord.pool`; brain readiness v15. Tests: `iteration4.test.ts`, registry and page tests.
- **Before → after:** default Iteration 3rd → Iteration 4th (rerun); leads from the plan's 2 to 4 per stage → 152 AKPs (rerun 38); under A-resp goal +1.71 → −7.98 (rerun +1.27); improvement test: not improved, twice.
- **Revert:** `git revert --no-commit 379e68b` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, full vitest, build, every generator's `--check` (1st and 2nd byte-identical and unchanged; 3rd, 4th and 4th rerun reproducible); Playwright 1440×900 screenshots (scratchpad, never committed).

### U311 — Simulation Board: Iteration 3rd, five changes at once vs Iteration 2nd, with per-change ablations

- **Commit:** `52c3bf0` · **Patch:** [`patches/U311-52c3bf0.patch`](patches/U311-52c3bf0.patch) (JSON outputs left out; regenerate with `node docs/simulation/board/series-b/iteration3/simulate.mjs`) · **Request:** J418 (`docs/requests/J418-iteration-3rd-five-changes.md`)
- **Ask:** see J418 (run Iteration 3rd, all planned changes at once).
- **Assumptions (labelled on the board, set before the first run):** A-life (2 or 3 life events per person, seeded days 3 to 37, fixed effects on play chance, mood before and typed-answer chance; the control lives through them too); A-voice (non-answers, asides on event days, typos, late replies, unprompted messages: content and timing only, null-checked under 20 seeds); A-card kept as the second reality; "changed" insight = number moved by 2+; the Insight agent's shorter chapter = half, at least 3 min, on a known hard day. Two product fixes after the first look, before reading results: no shorter chapter on a good day; ranking bars only for 2+ own check-ins.
- **Done:** engine switches `MODE.life / real / formats / variety / once / agent` (off for 1st and 2nd, byte-identical), `buildVariant(ref, { pool, extra })`, `lab` / `respOf` exported; `series-b/iteration3/` (`life.mjs`, `voices3.mjs`, `simulate.mjs`: control, 3rd and four ablations × 2 realities × 20 seeds, null check, safety guard, agent score, variant re-run); board registry entry (default) with Changes a to e; `SimulationThird.tsx` (`Ablations`, `ReplyVariety`, `InsightAgentScore`, `LifeEvents`, `SafetyLine`, `ImprovementVerdict`); `iterationCompare.ts` (reality names, assumptions, ablations, Felt uplift row, `ordinal`, `realityLabel`, `ablationDiff`); values `felt-uplift`, `distinct-akps`; `nextIteration.ts` (`expected3`, `NEXT_EXPECT_4`, `NEXT_PLAN_4`, `IMPROVEMENT_4`); phone cards with app parts (`SimChatScreen.tsx` `RichCard`, ChapterCard, exported `MetricChip`), unprompted and late messages (`simulation.ts thread`, `timeline.ts`, `toThread.ts`); brain readiness v14. Tests: `iteration3.test.ts`; registry, page, seriesB, iteration2 updated.
- **Before → after:** default Iteration 2nd → Iteration 3rd; every check-in "Mood 0–10" → 14 number / 37 face / 32 word; one card kind → plan, weekly, ranking, insight, Apply; insights seen 41/43 → 10/41 with 29 held; outcomes (seed iter1) 2/4/4 → 2/4/4, StateFlips more in 12 of 20 seeds.
- **Revert:** `git revert --no-commit 52c3bf0` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, simulation and board tests (139) before the commit; full suite, build, generators' `--check` and Playwright screenshots after the session's last change (U312), all passing.

### U310 — Simulation Board: Iteration 2nd, every new insight on a card, against Iteration 1st

- **Commit:** `93468c7` · **Patch:** [`patches/U310-93468c7.patch`](patches/U310-93468c7.patch) (JSON outputs left out; regenerate with `node docs/simulation/board/series-b/iteration2/simulate.mjs`) · **Request:** J416 (`docs/requests/J416-iteration-2nd-insight-cards.md`)
- **Ask:** see J416 (the product owner: continue to iteration 2).
- **Assumptions (labelled on the board):** the card opens the After window of a played chapter whose insights no playbook card carries, and repeats when the insight fires again; an unplayed chapter shows none. No persona rule reads a card, so a second arm runs under **A-card** (set before the first run, hidden from the brain, not tuned): +0.04 next play chance after a new insight, −0.02 when every insight shown was a repeat; no mood effect; the control (Iteration 1st) gets the same assumption.
- **Done:** shared engine (`series-b/iteration1/simulate.mjs`): `MODE.every`, `MODE.cardEffect`, `CARD_NEW`, `CARD_REPEAT`, `buildVariant(ref)`, `ENGINE` export; imported, it writes nothing and re-checks Iteration 1st byte for byte. `series-b/iteration2/simulate.mjs`: four arms (1st, 2nd, 1st + A-card, 2nd + A-card) × 20 seeds, as-is null check per seed, variant check, `--check`; `seriesB-iteration2.json` with `iteration`. Registry: Iteration 2nd first (default), modules `vsBaseline` / `expectedActual`, values `mood-uplift` / `typed-answered` / `prediction`. `iterationCompare.ts`; `SimulationCompare.tsx` (`VsBaseline`, `ExpectedActual`, `IdeasVsBaseline`); `nextIteration.ts` (`NEXT_EXPECT_3`, `NEXT_PLAN_3`, `NEXT_BY_ITERATION`, `nextFor`, `expectedVsActual`); `findingsB` for Iteration 2nd; Behind the scenes label; Learning note; brain readiness v13. Tests: `iteration2.test.ts`, persona voice over both runs, registry, page and seriesB tests updated.
- **J417 (same commit):** module `changes` and `IterationEntry.changes` (standing rule: changed / added / same for every iteration from 2nd on, Baseline for the first), `IterationChangesBlock` at the top of Results; `OWNER_PLAN_3` (the product owner's plan for Iteration 3rd) first on the Next iteration tab.
- **Before → after:** one iteration → Iteration 2nd (default) and Iteration 1st; insights seen 5 → 42 of 44; outcomes 2/4/4 → 2/4/4 as our rules are, 2/4/4 → 2/3/5 under A-card; Next iteration tab per iteration (1st → 2nd ran; 2nd → 3rd proposed).
- **Revert:** `git revert --no-commit 93468c7` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, full vitest after the last change, build, both generators' `--check` (Iteration 1st byte-identical, unchanged; Iteration 2nd reproducible); Playwright 1440×900 of the picker, Results 2nd vs 1st (both realities), expected vs actual, a new insight card in the phone, the Next iteration tab and Iteration 1st's Results.

### U309 — Simulation Board: lead-only AKP credit, 20 seeds with bands, iteration registry, "Iteration 1st", audit gaps built

- **Commit:** `abc427b` · **Patch:** [`patches/U309-abc427b.patch`](patches/U309-abc427b.patch) (JSON outputs left out; regenerate with `node docs/simulation/board/series-b/iteration1/simulate.mjs`) · **Request:** J415 (`docs/requests/J415-iteration-1st-credit-seeds-registry.md`)
- **Ask:** see J415 (four points from the product owner, point 2 an audit of the business owner's asks).
- **Assumptions (labelled on the board):** lead-only credit = mood part of the check-in after the lead + play part of the next chapter to the last played lead; supporting AKPs × 0.25; a seed re-draws every roll (people, plans, rules fixed); band 10–90% nearest rank; sign test two-sided; "what followed" = the person's next 3 moments (association, never credit). Minus × 2, plus × 1, the assumed response and every other assumption unchanged. Not tuned.
- **Done:** `learningLoop.ts` (`leadCredit`, `CreditRule`, `SUPPORT_SHARE`, `Learner(rule)`); `learning.ts` (seed types, `quantile`, `median`, `seedBand`, `signTest`, `paired`, `beatsRandom`); generator `SEED`, `measure`, `multiSeed` (20 seeds, null check each), `variantEqual`, `credit`; `SimulationSeeds.tsx`; iteration registry (`simulation.ts` `MODULES`, `TAB_ORDER`, `IterationEntry.modules / metrics / values / variant`, `boardTabs`, `displayRunName`; `iterationValues.ts`; `SimulationRegistry.tsx`); the board renders through `<Mod>`; "Iteration 1st"; wellness map composed by the log (`sessionMap(…, shown)`); `LogRow.follow` + `followSummary`; `reasoningPlan` in `src/brain/ideas.ts`; `CausalAiPage.tsx` + `RELEASES.causalAiDoc` + `docs/simulation/causal-ai-and-akps.md`; brain readiness v12.
- **Before → after:** equal split, one seed, picks 30% vs 33% random → lead only, 20 seeds, picks beat random in 17 of 20 (median 40% vs 32%); hard-wired tabs → rendered from the registry; "Series B · Iteration 1" → "Iteration 1st"; map by chapter → by log row; AI rows 0 with nothing after → "then ±x"; ideas → ideas with a reasoning plan; no admin explainer → Causal AI & AKPs.
- **Revert:** `git revert --no-commit abc427b` then `git checkout HEAD -- docs/` (and the one-line follow-up in the records commit).
- **Follow-up:** the records commit also rewords the single-seed honest read on the Learning tab ("only a little above random" when the picks beat random by less than 5 points, instead of "no better than"); revert it together with `abc427b`.
- **Verified:** typecheck, lint, full vitest after the last change (203 files, 1,373 passed, 1 skipped), build, generator `--check` byte-identical (main and variant); Playwright 1440×900 of the picker, Results values, Learning bands and credit before → after, the log and wellness map, reasoning plans, Causal AI & AKPs, Data used metrics, and a probe iteration showing "not measured" (screenshot only, never committed).

### U308 — Simulation Board: learned weights (minus heavy, plus light), ranked AKP choice as a variant, causal network, velocity and density, Loop & math

- **Commit:** `d4f6336` · **Patch:** [`patches/U308-d4f6336.patch`](patches/U308-d4f6336.patch) (JSON outputs left out; regenerate with `node docs/simulation/board/series-b/iteration1/simulate.mjs`) · **Request:** J414 (`docs/requests/J414-simulation-learned-weights-variant.md`)
- **Ask:** see J414 (five points from the business owner via the product owner).
- **Assumptions (labelled on the board):** minus × 2, plus × 1, 2 points = one observation, prior Beta(2, 2); AKPs credited once per chapter with the chapter's points, agents once per moment; people queue in list order; the assumed response per person × lead AKP (mood 1.5 r, play 0.08 r, half shared), hidden from the brain, used only by the variant and its control; candidates = the plan's lead AKPs for the chapter's layer.
- **Done:** Built U308 (staging, admin, `/admin/simulation`): `src/brain/akpWeights.ts` (pure, tested): a Beta posterior per AKP and agent, start Beta(2, 2) = 0.5, `a += 1 × max(points, 0) / 2`, `b += 2 × max(−points, 0) / 2` (minus × 2, plus × 1; 2 points = 1 observation; ASSUMPTIONS, not tuned), weight, sd, 90% band, trend, rank, Thompson sampling (normal approximation, Box–Muller from seeded rolls). `src/admin/data/simulation/learningLoop.ts` (shared by the generator and the board): per chapter predict (analysis.ts) → score (goalScore.ts) → update every AKP in the build (once per chapter) and every agent (once per moment it asked for), with a trace. Generator: a separate labelled run beside Series B · Iteration 1 (`variant.json`, src copy `seriesB-iteration1-variant.json`; `sim.json` unchanged, `--check` byte-identical for both). **Null check:** no persona rule reads which AKP leads a chapter, so under the committed reality the variant ends identically for 10 of 10 people (71 chapters led by another AKP, 0 outcomes moved; the generator refuses to write otherwise). To give the learning something to find, control and variant share an ASSUMED response r ∈ −1…+1 per person × lead AKP, hidden from the brain (half shared, half own; mood lift + 1.5 r, next play chance + 0.08 r); control = the playbook's leads, variant = Thompson choice among the plan's lead AKPs for the chapter's layer (steer()'s swap replaced; dose-down and referral kept). **Result (simulated, honest, not tuned):** StateFlip / safety pause / stopped: as run 2/4/4, control 4/2/4, variant 2/4/4; chapters played 97 / 121 / 87; goal score −24.53 / +9.13 / −8.67; mood uplift 57 / 81 / 49; AI cost $38.48 / $49.27 / $35.58; uplift per $ 1.48 / 1.64 / 1.38; picks: best candidate 30% vs 33% random (91 choices, 54 explored, 62 differ from the playbook), mean assumed response of picks 0.00 vs best 0.29: the machine runs (weights move, ranks change, movement per chapter falls 0.066 → 0.037) but at this size it did not find the better practice and did worse than the playbook under the same assumption; weights partly re-learn our own assumption, so this is not proof of any effect. Velocity & density in the metric registry (new group Causal intelligence: goal velocity, accuracy velocity, weight velocity, uplift per interaction, uplift per $) and on Results for the committed run: goal velocity −0.17 pts/chapter, accuracy velocity 0, weights 0.052 → 0.035 per chapter (top 3 fixed from step 91 of 101), uplift 0.146 per interaction (57 / 391) and 1.48 per $ (57 / $38.48), per person. Board: Results → Velocity & density; new **Learning** tab (honesty banner with the null check, variant vs control table, picks graded with the hidden table, ranking of AKPs and agents with weight, 90% band, n, trend, ± points for any run, the top AKPs' weight paths, causal network bad state → AKP → building block → good state with edges from learned weights, per run and person, labelled association in simulation, not proven cause); new **Loop & math** tab (pipeline diagram, nine math cards, AI-brain models used: Analysis, goal score, learned weights, metrics, cost model, bad-state plans, check-in steering, chapter repetition, Wellness Map; not used and why: StateFlip trajectory, chance it works, AKP Insights credit by role, pacing, wellness simulator; assumptions; limits). Tabs `?tab=results|simulation|learning|data|next|math`. Brain readiness v11 recorded with no score change (thinking 96, production 2, quality 79): the learning machine is a design fact, but its first run picked no better than random, so the learning judgement stays 94.
- **Before → after:** four tabs → six (`learning`, `math`); scores measured only → weights learned from them, and in a separate variant the next choice reads them; no velocity/density → five registry metrics with tiles and charts.
- **Revert:** `git revert --no-commit d4f6336` then `git checkout HEAD -- docs/`.
- **Follow-up:** `c341d46` fixes the page test to the shortened tile label "Uplift per $" (the label was shortened after the first test run); revert it together with `d4f6336`.
- **Verified:** typecheck, lint, vitest (201 files, 1,360 passed, 1 skipped, after the follow-up), build, generator `--check` byte-identical for `seriesB-iteration1.json` and `seriesB-iteration1-variant.json`; Playwright 1440×900 of Results velocity & density, Learning (variant vs control, ranking, weight paths, causal network) and Loop & math; no page errors.

### U307 — Simulation Board: two-way scored log, goal score, AI cost, metrics in the brain, wellness map, the AI's own ideas, Next iteration

- **Commit:** `c187f06` · **Patch:** [`patches/U307-c187f06.patch`](patches/U307-c187f06.patch) (JSON outputs left out; regenerate with `node docs/simulation/board/series-b/iteration1/simulate.mjs`) · **Request:** J413 (`docs/requests/J413-simulation-scored-log-cost-ideas.md`)
- **Ask:** see J413 (six points from the business owner via the product owner, plus addenda A: two-way scored log, agent desk, linked dots, headline tile; B: the AI's own ideas).
- **Assumptions (labelled on the board):** goal-score weights; cost = one build per chapter offered + one per swap tweak, chat turns unpriced; lead practice / tweak → building block mapping; idea thresholds; expectations are not results. Reality still only from persona rolls; nothing scored feeds a decision.
- **Done:** Built U307 (staging, admin, `/admin/simulation`): (A) the real-time log is two-way: the AI's own actions (insight made with its data source, uplifts: AKP swapped, reminder moved, chapter shortened, change sheet built; coach messages per agent, builds, reminders) followed by the person's reaction; every row shows its score (+ green, − red, 0 grey; AI rows are 0 by definition, the reaction carries the score, so the AI is never credited with cause), one-line why, details behind ⓘ; an agent desk (coach + 6 agents, the one acting lit during autoplay, each with the running score of the moments it asked for); a headline goal score ("↑/↓ from 0") and a wallet-style running line with gold (insight) and blue (uplift) dots linked both ways to the log rows; an AI cost ticker and the cost of each chapter on its log row. Goal score formula in the brain (`src/brain/goalScore.ts`, pure, tested): weight × (outcome − forecast) + mood change vs forecast (weights assumptions, not tuned: play 3, typed 1, chips 1, rating 1, adds a change 0.5, mood 1 a point capped ±3). AI cost per chapter reuses the cost model (`chapters.ts mediaCostAt`, Balanced, stage 1, $0.47 at 10 min; $26.46 per flip model): one build per chapter offered + one per swap tweak, chat turns not priced; Results shows cost all $38.48, per chapter $0.38, per played chapter $0.40, per StateFlip $19.24 (target $4.98, model $26.46), per person. Goal score all −24.53, 4 of 10 ahead of forecast (Arjun +6.17, Sofia +2.92, Tomás +0.14, Hana +0.05; Ken −11.04 lowest). Metrics in the brain: `src/brain/metrics.ts` registry (wellness, product MVP, cost, brain; targets only from Product goals, none invented; `sim` says which simulated number stands for each); Results' goals read it; Data used shows it. Wellness map per session (Wellness Map nodes; lead practice / tweak → building block mapping ours; a block lights after a better check-in; association, not cause). Next iteration tab (`?tab=next`): 4 expectations now → expected (insights seen 5/44 → all; outcomes 2/4/4 → same; feels better 59% → same; goal score ≈ same), the plan (Iteration 2 = every new insight on a card; loop-feeds-decisions variant; fixes and gaps), and the AI's own ideas overall. (B) The AI's own ideas (`src/brain/ideas.ts`, pure, fixed rules with labelled thresholds): up to 3 proposals per person (Simulation tab) and overall (Next iteration) with gap, evidence (metric, chapters, goal-score sum), proposed change, expected effect (expectation) and "needs human review" (wellness reviewer for practice/dose, clinical lead for safety); overall: typed silence 13/42, insights unseen 5/44, referral on small dips (4 people, clinical lead), mood falling 7 check-ins. Stage C (test one proposal per iteration vs a control) recorded as the plan, not built. Persona realism: typed answers are now picked by the question's intent (`INTENT_OF`, `ANSWERS` per persona: feel, label, cue, boundary, data), each with deflections; `REALISM` (never-list, how they go quiet) and example lines shown on Data used → Persona voice; test: every typed reply is from its intent's bank. Same rolls: 10 replies changed wording (Hana's "Library till late" → "Am I fitting in"), 0 outcomes moved, `--check` byte-identical after regenerating. Brain readiness reviewed: config v10 recorded with unchanged scores (thinking 96, production 2, quality 79) because these modules measure or propose on simulated runs.
- **Before → after:** three tabs → four; log of the person's moments only → both ways with a score per row, agent desk, goal line with linked dots, cost ticker; goals hard-coded in the adapter → read from the brain's registry; typed answers by mood → by question intent.
- **Revert:** `git revert --no-commit c187f06` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, vitest (199 files, 1,343 tests, before the records), build, generator `--check` byte-identical; Playwright 1440×900 of every tab, the log during autoplay (score, cost, desk), a dot linked to its row, the wellness map, the AI's ideas, Hana's and Tomás's chats; no page errors, no horizontal scroll.

### U306 — Simulation Board: prediction vs actual loop, three tabs

- **Commit:** `6c10e75` · **Patch:** [`patches/U306-6c10e75.patch`](patches/U306-6c10e75.patch) · **Request:** J412 (`docs/requests/J412-simulation-prediction-loop-tabs.md`)
- **Ask:** the business owner (relayed, approved by the product owner): before each conversation engagement the brain predicts; after it, log prediction, actual and error; an Analysis function computes calibration and accuracy and updates the brain's per-person estimates (the loop: it checks its own work); show the graph (coach + agents); the harness is later; a real-time log that streams. Product owner: three tabs under the iteration picker (Results, Simulation, Data used), easy to read, icons, charts.
- **Assumption:** the loop measures and feeds no decision (so outcomes stay identical); priors are round guesses set before any result (play 75%, typed 50%, chip 70%, check-in 70%, adds a change 40%, mood +1; weights 4 and 2), never tuned. Mapping of simulated numbers onto product goals is ours (`metricsVsTargets`).
- **Done:** `src/brain/analysis.ts` (predictP, predictMood, update, predictSequence, score, scoreBy, calibration, overChapters) + `analysis.test.ts`; `src/admin/data/simulation/predictionLoop.ts` (engagementsOf, runLoop loop vs static baseline, agentFlow, ROSTER, metricsVsTargets, WHY_SHORT) + `predictionLoop.test.ts` (independence of traits/rolls, actuals from the run, counts, pinned numbers); `src/admin/pages/SimulationTabs.tsx` (InfoTip moved here, GoalsVsRun, Predictions with calibration / learning / per-moment charts, RealtimeLog, AgentGraph, DataUsed); `SimulationBoardPage.tsx` tabs with `?tab=`; page tests updated (+2).
- **Before → after:** one long page → three tabs; no predictions → 391 predictions with Brier 0.197 (static 0.201), 70% right (68%), mood MAE 0.74 (0.71).
- **Revert:** `git revert --no-commit 6c10e75` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, vitest (all; 194 files before the records), build, generator `--check` byte-identical; Playwright 1440×900 of each tab and the log during autoplay (no page errors, no horizontal scroll).

### U305 — Simulation persona voice (standing rule)

- **Commit:** `fa202b5` · **Patch:** [`patches/U305-fa202b5.patch`](patches/U305-fa202b5.patch) (the large JSON outputs are left out; regenerate with `node docs/simulation/board/series-b/iteration1/simulate.mjs`) · **Request:** J411 (`docs/requests/J411-persona-voice.md`)
- **Ask:** The product owner: persona communication in Iteration 1 must be perfect; make it a standing rule for every simulation or planned iteration: as neutral as possible, like a real human.
- **Assumption:** content only; wording must not move any roll or outcome. Lines chosen by the persona's mood after the last chapter, as before.
- **Done:** Standing rule written (`docs/simulation/board/README.md` "Persona voice", Series B README, AI-KNOWLEDGE §0, HANDOFF §2 rule 16) with a checklist; a voice profile per persona (`docs/simulation/board/series-b/iteration1/voices.mjs`: length, case, punctuation, emoji, formality, typical words; 6 typed lines and 5 notes per mood); the generator picks lines with the same roll values (bigger bank, no repeat until used up), and a mood rating is the chip alone unless a new roll (`|note`, used by nothing else) adds a few words; the control keeps the old bank so it still equals Series A's control. Board: a Voice line with ⓘ (profile) on each persona. Lint: `src/admin/data/simulation/personaVoice.test.ts` (length cap 60, banned metric/jargon/praise words, no digits, AKP names, no line more than twice per persona, no shared 3+ word sentence). **Outcomes unchanged:** `--check` byte-identical; ends, plays, answers, rolls and byUi identical to before (only `reply.t` text differs). Honest note: lines are chosen by mood, not by the question, so some answers fit the question loosely (as before).
- **Revert:** `git revert --no-commit fa202b5` then `git checkout HEAD -- docs/`.
- **Verified:** generator `--check` byte-identical; outcomes, plays, answers and counts unchanged; typecheck, lint, vitest (all), build; Playwright 1440×900 of Maya's and Hana's chats.

### U304 — Data sources · impact: a detail page per source

- **Commit:** `9d92cfe` · **Patch:** [`patches/U304-9d92cfe.patch`](patches/U304-9d92cfe.patch) · **Request:** J410 (`docs/requests/J410-source-impact-features.md`)
- **Ask:** the impact page was too abstract; per source (e.g. Apple Health) show what it can actually do and how each feature connects to AKP and wellness.
- **Assumption:** feature lists are the platforms' public developer data types; uncertain ones say "to verify". Wellness area = the StateFlip a rule's trigger belongs to (`RULE_TRIGGER`); chapter-wide rules say "Any area". Simulation counts are per rule for the whole source.
- **Done:** `src/admin/data/sourceFeatures.ts` (+ test), `SourceDetailPage` in `src/admin/pages/SourceImpactPage.tsx`, route in `src/App.tsx`, cards link to it.
- **Revert:** `git revert --no-commit 9d92cfe` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, vitest (1299 passed), build; Playwright 1440×900.

### U303 — Data sources · impact page

- **Commit:** `fb54fa4` · **Patch:** [`patches/U303-fb54fa4.patch`](patches/U303-fb54fa4.patch)
- **Ask:** an admin page to show the business owner, per data source: what it can do, its impact on AKPs and on persona wellness.
- **Assumption:** a new page beside Data sources (not an extension), so the full model page stays as is; AKP impact is the chapter action each decision type changes; wellness impact is Series B · Iteration 1 against its control. Simulated, labelled so.
- **Done:** `src/admin/pages/SourceImpactPage.tsx`, `src/admin/data/sourceImpact.ts` (+ test), route, sidebar, `RELEASES.sourceImpact`.
- **Revert:** `git revert --no-commit fb54fa4` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, vitest, build; Playwright 1440×900.

### U297 — Simulation iteration 2: bad-state plans and slot-1 chips

- **Commit:** `7b4a129` · **Patch:** [`patches/U297-7b4a129.patch`](patches/U297-7b4a129.patch) (the large JSON files are left out of the patch: `src/admin/data/simulation/iteration2.json`, `docs/simulation/board/iteration2/sim.json` and `control.json`; regenerate them with `node docs/simulation/board/iteration2/simulate.mjs`) · **Request:** J403 (`docs/requests/J403-simulation-iteration-2.md`)
- **Ask:** run iteration 2 with each persona's bad state and the chips change, with a control to attribute the deltas.
- **Assumption:** see the summary row and `docs/simulation/board/iteration2/README.md`.
- **Done:** see the summary row.
- **Revert:** `git revert --no-commit 7b4a129` then `git checkout HEAD -- docs/`.
- **Verified:** `iteration2.test.ts` (loads, explicit severity, timeline = plan, 100/100 per plan shape, only the four slot-1 asks changed, comparison selectors, same-seed rerun byte-identical), the board test, full vitest, typecheck, lint, build; Playwright at 1440 and 402 (summary with the comparison, Grace at a chips question, Sofia's 12-chapter plan; no horizontal scroll).

### U294 — Simulation Board: the real Aurelia chat, real time, builds

- **Commit:** `980fcce` · **Patch:** [`patches/U294-980fcce.patch`](patches/U294-980fcce.patch) · **Request:** J400 (`docs/requests/J400-simulation-board-real-chat.md`)
- **Ask:** The product owner: the simulation must use the Aurelia interface we have, so it is more real. Then: chat times like real life (Maya gets home around 19:30 and then chats), and the generate flow simulated in the phone.
- **Assumption:** v14 is the version rendered. An iframe page rather than in-page components, because the consumer layout switches on viewport `lg:` queries that a 402px box in a 1440px admin page would trip. Each persona's routine is our assumption (labelled on the page); reminder times come from the data where it states them ("sent at 21:00"), else 21:00. Day 1 is a Monday. Builds are derived only where certain. No outcome or number changed.
- **Done:** see the summary row.
- **Revert:** `git revert --no-commit 980fcce` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, the full suite (timeline and toThread for every action kind, the scripted provider, a render test of the real components, the board test) and the build; Playwright at 1440 and 402 (mid-autoplay with the building card, chip reply, player, reminder banner with the clash, safety, all chapters, dark-OS admin with the light phone); consumer `/chat` in v14 at 402px byte-identical before and after.

### U293 — Simulation Board: app-like phone, autoplay, show all

- **Commit:** `b7ec7b1` · **Patch:** [`patches/U293-b7ec7b1.patch`](patches/U293-b7ec7b1.patch) · **Request:** J399 (`docs/requests/J399-simulation-board-autoplay.md`)
- **Ask:** The product owner: already good, but on the phone the simulation is not clear enough; autoplay to show it, a way to see everything at once; the replies and the actions can be improved.
- **Assumption:** "Autoplay" = walk the persona's journey chapter after chapter by itself; any manual chapter pick, Show all or a Behind-the-scenes click pauses it. Replay restarts the current chapter. Chip questions whose data has no option list show only the chosen chip (no invented options). The closing card on a StateFlip is presentation only; `thread()` and the data are unchanged.
- **Done:** see the summary row. Autoplay is a pure reducer (`autoReduce`) driven by one timer (`useAutoplay`); delays per step (typing pause by message length), divided by the speed.
- **Revert:** `git revert --no-commit b7ec7b1` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, the full suite (autoplay reducer and fake-timer hook tests, page render test) and the build; Playwright at 1440 and 402 (autoplay mid-chapter, reminder banner, chip reply, player card, all chapters, mobile drawer), no horizontal scroll, no page errors.

### U292 — Admin Simulation Board

- **Commit:** `8069337` · **Patch:** [`patches/U292-8069337.patch`](patches/U292-8069337.patch) (without `iteration1.json`, which is `docs/simulation/board/v4/sim.json` minus each chapter's duplicated `play.akps`) · **Request:** J398 (`docs/requests/J398-admin-simulation-board.md`)
- **Ask:** The product owner: the artifact board wastes space, needs icons and should be interactive (all chapters or one chapter with its simulation); a Simulation Board in the admin would be more flexible.
- **Assumption:** iteration 1's output is used as is, no re-run; the outcome reasons (1–3 words) are read from each persona's end rule and traits; "few replies" = under half of a chapter's questions answered. The app's chat components are bound to the live thread state, so the phone uses lightweight equivalents built from the same tokens and the real user-bubble gradient.
- **Done:** `/admin/simulation` (Wellness model → Simulation Board, `RELEASES.simulationBoard`, staging only): header with iteration picker and "Simulated · not real users"; outcome bar with ⓘ definitions; What we learnt (36% typed answered 14/39; 4 of 10 safety pauses; 31 reminder rescues) with jump-to cites; icon-led persona list with outcome and goal filters; persona header; 40-step timeline with stage bands; Per chapter (prev/next, arrow keys) and All chapters (collapsible) views; phone replay (Play, Pause, Replay, Show all, typing dots, reduced motion shows all); numbered Behind the scenes with expandable details; How this was built collapsed. Data lazy-loaded (`iteration1` chunk, ~50 kB gzip) through `ITERATIONS` in `src/admin/data/simulation/simulation.ts`. `.oxlintrc.json` now ignores `docs/` (the board's template JS under `docs/simulation/board/` failed lint on `web_app`).
- **Revert:** `git revert --no-commit 8069337` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, the full suite and the build; Playwright at 1440 and 402 (summary, per-chapter replay mid-play, all chapters), no horizontal scroll.

### U291 — Design v15: guided journeys

- **Commit:** `05b6c5f` · **Patch:** [`patches/U291-05b6c5f.patch`](patches/U291-05b6c5f.patch) · **Request:** J388 (`docs/requests/J388-design-v15-guided-journeys.md`)
- **Ask:** The business owner: “I feel having hard time to kickstart the journey towards StateFlips.. No real guidance, milestone insights.. proactive coachings that inspires me.” Also: short “system language” logs, screens, time and features used, assisted feature conversions, milestones as MVP validation.
- **Done:** v15 (`RELEASES.uiV15`, `src/v15/`): kickstart `/start`; milestones from the plan as a path with moments and check-in insights; coach moments (missed, stall, streak, tonight, done) on Create, Progress and the chat opener; `type: event` lines in click insights (`events.ts`) with funnels in `/__demo/insights`; `JOURNEY_MILESTONE_GOALS`; design 15 in `buyerSim` and the Dashboard’s Scores by design; seven previews and Changelog v15. Design notes in `docs/research/v15-design-notes.md`.
- **Revert:** `git revert --no-commit 05b6c5f` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, the full suite and the build; 402×874 and 1280 screenshots of the kickstart, path, moments, coach cards, chat opener, admin funnel and Changelog.

### U290 — v14: the whole journey as an interactive prototype, Admin Journey graph

- **Commit:** `3d5af63` (with `ceea8e9`) · **Patch:** [`patches/U290-3d5af63.patch`](patches/U290-3d5af63.patch) · **Request:** J387 (`docs/requests/J387-v14-journey-prototype-scenario-graph.md`)
- **Ask:** The business owner: users stop after chapter 1; make v14 a realistic-feeling, labelled prototype of the journey to the StateFlip on a predefined scenario graph, with choice pop-ups, a trace log and a journey graph in the admin.
- **Assumption:** the brain gives chapter counts and timing; the moments, words, choices and weights are ours. v14 only; the product owner asked for this mobile change.
- **Done:** `src/v14/proto/` (scenario graph, pure engine, light store, runner, entry, chat opener, layout), Admin → Overview → Journey graph (`RELEASES.journeyGraph`), `npm run build:proto-graph` → `public/proto/scenario-graph.json`, four v14 previews. Tests: reachability, valid edges, StateFlip in the plan's range for four StateFlips, drop-offs, JSON in step, state from choices.
- **Revert:** `git revert --no-commit 3d5af63 ceea8e9` then `git checkout HEAD -- docs/` (or revert the patch).
- **Verified:** typecheck, lint, the full suite and the build; 402×874 walk-through and admin at 1280 and 402.

### U289 — v14: one ask bar on every menu

- **Commit:** `eaa6fe8` · **Patch:** [`patches/U289-eaa6fe8.patch`](patches/U289-eaa6fe8.patch) · **Request:** J385 (`docs/requests/J385-v14-one-ask-bar-every-menu.md`)
- **Ask:** The business owner: “Keep the ask for progress chat at the bottom as I asked you for it on create when user scrolls down. So we keep same concept across menus.”
- **Done:** `AskDockV14` (one component, sticky in the page flow above the tab bar, safe-area aware, above the floating player) on the four v14 menus with words per menu (`askDock.ts`, tested); Create shows it once the hero composer has scrolled away; hidden while typing, with a sheet open, in the chat and inside a menu. The chat opens on `state=empty&from=<menu>` with the same words in its field. v14 Progress’s ask field removed. Five v14 preview pairs and a Changelog panel.
- **Revert:** `git revert --no-commit eaa6fe8` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, the full suite and the build; 402×874 and 1280 screenshots of every menu, Create scrolled, the page ends, and the chat from Progress.

### U287 — Merge with U274: our v13 Progress, with its chat Summary

- **Commit:** `3b8d6ac` · **Patch:** [`patches/U287-3b8d6ac.patch`](patches/U287-3b8d6ac.patch) · **Request:** J383 (`docs/requests/J383-merge-progress-keep-chat-summary.md`)
- **Ask:** “Commit dan push dulu ya.” Two sessions had answered the same Progress feedback; asked which to use for v13, the product owner chose ours plus the Summary.
- **Done:** v13 Progress is the one from U275 to U284. U274’s Summary is kept in every v13 and v14 chat header and on `/recent`, with the journey names Your journeys uses; its AiVoice and Journeys files are dropped (in git at `74cfc6e`). Our proposed ids U274 to U285 were renumbered U275 to U286.
- **Verified:** `npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

### U286 — v13 and v14: shorter session details, a hero that takes turns, no one-sided bars

- **Commit:** `f0bafd3` · **Patch:** [`patches/U275-U286-f0bafd3.patch`](patches/U275-U286-f0bafd3.patch) (one patch for U275 to U286, which were built on each other before one commit) · **Request:** J382 (`docs/requests/J382-shorter-session-details-hero-turns.md`)
- **Ask:** The business owner: “Remove the detailed section for now.. figure out a simple nice UI tag in start to show date.. and add play and heart icons where you see how many listed and recreated”; on v12.4’s chapter card: “maybe Discover sometimes instead of the Flower video banner on top”; “Make update on today’s feedback to v14 too”. The product owner dislikes a solid border on one side of a box.
- **Done:** A date tag beside the maker, play and heart icons on the counts, no Details section (v12 and earlier keep it). Discover’s hero alternates by day between the film and tonight’s chapter, the one Progress offers (`/explore?hero=chapter|film` for review). One-sided bars removed from Me, story quotes, chat quotes and the Reasoning note. A separate playground page made the same day was deleted by the product owner and is not part of the repo.
- **Verified:** `npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

### U285 — Design v14: a new Progress

- **Commit:** `f0bafd3` · **Patch:** [`patches/U275-U286-f0bafd3.patch`](patches/U275-U286-f0bafd3.patch) (one patch for U275 to U286, which were built on each other before one commit) · **Request:** J381 (`docs/requests/J381-design-v14-progress.md`)
- **Ask:** The business owner: “Explore various tests on this matter using our personas, and explore many different solutions, with the goal to keep it simple as Claude itself, Apple simplicity, ChatGPT Health. Progress is the only section we have not yet nailed.”
- **Done:** v14 = v13 with a new Progress: one sentence over a four-week line, tonight with its reason, ask, three quiet rows that open their own screens. Five concepts read by 1,000 simulated personas (our weights; not evidence from people). Staging only, `RELEASES.uiV14`.
- **Verified:** `npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

### U284 — v13: the week says itself, Sessions, and Aurelia thinking

- **Commit:** `f0bafd3` · **Patch:** [`patches/U275-U286-f0bafd3.patch`](patches/U275-U286-f0bafd3.patch) (one patch for U275 to U286, which were built on each other before one commit) · **Request:** J380 (`docs/requests/J380-v13-week-says-itself-sessions-thinking.md`)
- **Ask:** The product owner could not read the Journey calendar; the business owner: Library → Sessions, and “a nicer thinking loading icon ... something for wellbeing, calmness, zen”.
- **Done:** Each day says minutes or rest; Where is this going? opens three plain steps. Library is called Sessions. Six petals open and close at the pace of a slow breath while Aurelia thinks.
- **Verified:** `npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

### U283 — v13: one Journey with a calendar, and two story-page bugs

- **Commit:** `f0bafd3` · **Patch:** [`patches/U275-U286-f0bafd3.patch`](patches/U275-U286-f0bafd3.patch) (one patch for U275 to U286, which were built on each other before one commit) · **Request:** J379 (`docs/requests/J379-v13-one-journey-story-page-fixes.md`)
- **Ask:** The business owner: a transparent band at the edge of the story sheet; the author cannot be opened; Overview, Journey and Plan are “a bit overwhelming”; “merge roadmap into rhythm calendar view and make it expanded”.
- **Done:** Plan merged into Journey (three tabs); the road opens on request. The story sheet no longer fades (all designs), reveal respects reduced motion, story authors have a profile. How did today feel? saves to the one daily check-in.
- **Verified:** `npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

### U282 — v13: insights that lead somewhere, a way back from Connect, remakes in Recent

- **Commit:** `f0bafd3` · **Patch:** [`patches/U275-U286-f0bafd3.patch`](patches/U275-U286-f0bafd3.patch) (one patch for U275 to U286, which were built on each other before one commit) · **Request:** J378 (`docs/requests/J378-v13-insights-connect-back-remakes.md`)
- **Ask:** Untidy lock icon and text in Data sources; no Back or Done when connecting from chat; Recent must show what is a recreate; the four cards mean nothing: think with UX, reasoning and principles.
- **Done:** Three insights (when it works, what works, what gets in the way), each with labelled evidence and one action; Connect a source as one task with Back and Done that returns to the same chat; a Recreate mark with the original cover and creator.
- **Verified:** `npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

### U281 — v13: Overview is graph, noticed, numbers, ask

- **Commit:** `f0bafd3` · **Patch:** [`patches/U275-U286-f0bafd3.patch`](patches/U275-U286-f0bafd3.patch) (one patch for U275 to U286, which were built on each other before one commit) · **Request:** J377 (`docs/requests/J377-v13-overview-noticed-numbers-ask.md`)
- **Ask:** Move Your numbers from Create to the end of Overview; hide the state chips; drop the suggested answers; more extracted data under the graph; the ask field must not float. “Gunakan yang saya sarankan.”
- **Done:** Done in that order. State chips show only on `/wellness?demo=active|rough|new`. Also records the chat-only questions around it (whether Your numbers should move; why the four cards looked as they did).
- **Verified:** `npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

### U280 — v13: the graph is back, with a place to ask

- **Commit:** `f0bafd3` · **Patch:** [`patches/U275-U286-f0bafd3.patch`](patches/U275-U286-f0bafd3.patch) (one patch for U275 to U286, which were built on each other before one commit) · **Request:** J376 (`docs/requests/J376-v13-overview-graph-back-ask.md`)
- **Ask:** The product owner did not understand U277; the business owner wants it closer to ChatGPT Health.
- **Done:** The four-week curve returned; suggested questions, trend rows, tonight and Ask about your progress under it. Most of it was replaced by U281; the ask field stayed.
- **Verified:** `npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

### U279 — v13: one section heading, and Recent is never blank

- **Commit:** `f0bafd3` · **Patch:** [`patches/U275-U286-f0bafd3.patch`](patches/U275-U286-f0bafd3.patch) (one patch for U275 to U286, which were built on each other before one commit) · **Request:** J375 (`docs/requests/J375-v13-one-section-heading.md`)
- **Ask:** “Kenapa recent dan adam dibawahnya font nya tidak konsisten? ... by default recent nya harus sudah ada data nya.”
- **Done:** Every Home section heading is `SectionHeaderV13` (20/28 medium), guarded by a test; Recent starts with five labelled examples that the first real conversation replaces.
- **Verified:** `npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

### U278 — v13: the Discover poster shows both eyes

- **Commit:** `f0bafd3` · **Patch:** [`patches/U275-U286-f0bafd3.patch`](patches/U275-U286-f0bafd3.patch) (one patch for U275 to U286, which were built on each other before one commit) · **Request:** J374 (`docs/requests/J374-v13-discover-poster-both-eyes.md`)
- **Ask:** The business owner: “Maybe you should see both eyes?”
- **Done:** The poster crops from its left edge, so both eyes show with the play disc between them. The image itself ends beside the left iris.
- **Verified:** `npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

### U277 — v13: Overview as one computed insight (replaced the same day)

- **Commit:** `f0bafd3` · **Patch:** [`patches/U275-U286-f0bafd3.patch`](patches/U275-U286-f0bafd3.patch) (one patch for U275 to U286, which were built on each other before one commit) · **Request:** J373 (`docs/requests/J373-v13-overview-insight-chart.md`)
- **Ask:** “Halaman overview masih terasa generic dan masih belum menggambarkan sistem yang cerdas, tolong di update.”
- **Done:** One finding with a twelve-night chart replaced the curve. The product owner did not understand it and preferred the earlier one; its code was removed in U280. Kept here because the reason matters: it asked a tired person to read a chart.
- **Verified:** `npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

### U276 — v13: Recent is the way back, with its own page

- **Commit:** `f0bafd3` · **Patch:** [`patches/U275-U286-f0bafd3.patch`](patches/U275-U286-f0bafd3.patch) (one patch for U275 to U286, which were built on each other before one commit) · **Request:** J372 (`docs/requests/J372-v13-recent-page.md`)
- **Ask:** “Remember always work as head of design, head of product, head of UX, head of creative ... lanjutkan update untuk bagian recent page”.
- **Done:** New `/recent`: conversations by day, search from seven, Edit to remove with Undo, play again; See all on Create and one sidebar link. Personal words no longer reach click insights (`data-insights-label`); reopening a chat keeps what it made; chats over 40 messages are not duplicated. v1 to v12 redirect `/recent` to Library.
- **Verified:** `npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

### U275 — v13: Journey says how it felt, Plan says what comes next

- **Commit:** `f0bafd3` · **Patch:** [`patches/U275-U286-f0bafd3.patch`](patches/U275-U286-f0bafd3.patch) (one patch for U275 to U286, which were built on each other before one commit) · **Request:** J371 (`docs/requests/J371-v13-journey-looks-back-plan-ahead.md`)
- **Ask:** The business owner: “Journey and Plan is having the same content with slight different data and CTAs ... this is really not good UX” and “When I enter Progress.. I feel overwhelmed”.
- **Done:** Journey rows without scores, bars or pills; the plan became the next seven days, computed from the same journeys so names and counts cannot differ; path cards, calendar and add/remove path left v13. Later folded into one tab (U283).
- **Verified:** `npm run check` (172 files, 1,154 tests) and the build pass on the merged tree; screens were viewed at 402 and 1280 px while being built.

### U274 — Design v13 Progress as Overview + Journeys with Aurelia's voice, and a Summary for every chat

- **Commit:** `3ab8bab` · **Patch:** [`patches/U274-3ab8bab.patch`](patches/U274-3ab8bab.patch) (code only; the preview images are left out) · **Request:** J370 (`docs/requests/J370-v13-progress-ia-chat-summary.md`)
- **Ask:** the business owner: “Journey and Plan is having the same content with slight different data and CTAs … this is really not good UX.” and “When I enter Progress.. I feel overwhelmed.. this is my first impression.” Merge Journey and Plan, fewer tabs, a calmer first view, Aurelia's voice on Overview; a Summary for every chat.
- **Interpretation:** two tabs (Overview, Journeys); Data sources a row in Overview; the demo switch a Preview state menu at the foot; the check-in once, on Journeys; the Summary built from the thread's stored record, honest when empty.
- **Verified:** `tsc -b`, `oxlint --deny-warnings`, full `vitest` suite (`--maxWorkers=2`); Playwright at 402×874 and 1280×874, before and after; page width 402 everywhere; 99 → 89 words above the fold.

### U273 — Design v13 Home and Progress: fixed-height hero, no feeling shelf, Example numbers, About as a caption

- **Commit:** `a6c9856` · **Patch:** [`patches/U273-a6c9856.patch`](patches/U273-a6c9856.patch) (code only; the preview images are left out) · **Request:** J369 (`docs/requests/J369-v13-hero-height-sample-numbers.md`)
- **Ask:** the product owner: remove v13 Home's Start from a feeling shelf; give the hero's personal line and headline a fixed height; show sample figures in Your numbers before real data; show Progress → Overview's About text directly.
- **Interpretation:** the personal line is now present signed out too (the same Identity AKP line without a name), so signed-in and signed-out heroes have the same shape; two lines for the headline at every width means a line break after the cycling word, not only a clamp. The sample is fixed data run through the same formulas, labelled Example, shown to anyone with zero check-ins.
- **Verified:** `tsc -b`, `oxlint --deny-warnings`, full `vitest` suite (`--maxWorkers=2`); Playwright at 402×874 and 1280×874: hint 18px, headline 64px, composer top unchanged across signed-in short and long lines and across all four cycling words; page width 402; screenshots of Home signed out / signed in short / long, Home bottom with the Example, Progress Overview.

### U272 — Design v13 Home Recent chats, Your numbers at the end, Journey pop-ups

- **Commit:** `49567d2` · **Patch:** [`patches/U272-49567d2.patch`](patches/U272-49567d2.patch) (code and docs only; the preview images are left out) · **Request:** J368 (`docs/requests/J368-v13-recent-chats-journey-popups.md`)
- **Ask:** the product owner: move v13 Home's Your numbers to the bottom as on v12.4; make Recent show recent chats; replace Progress → Journey's accordions with a pop-up that has Go to chat.
- **Interpretation:** the chat store holds one in-memory thread, so v13's `/chat` records each thread you have said something in (`aurelia.v13.recentChats`, max 12, words only, demo thread excluded); Home shows the newest three; `/chat?thread=<id>` reopens one, a catalogue session's thread reopens at `/chat/<slug>`. Empty keeps the heading with one quiet line. No See all: there is no chat list. Your numbers sits after the evening suggestions, last on the page. Journey: rows open `V13Dialog`; the CTA is "Talk about this in chat" (state `empty`, `from=journey`, composer pre-filled, nothing sent).
- **Verified:** `tsc -b`, `oxlint --deny-warnings`, full `vitest` suite (`--maxWorkers=2`); screenshots at 402×874 before and after (Home top and bottom, Recent with data and empty, Journey list, pop-up, chat after the CTA, reopened thread); page width 402.

### U270 — Design v13 Discover: the business owner's film in the hero card

- **Commit:** `3208a42` · **Patch:** [`patches/U270-3208a42.patch`](patches/U270-3208a42.patch) (code and docs only; the binary media and preview images are left out) · **Request:** J364 (`docs/requests/J364-v13-discover-hero-video.md`)
- **Ask:** the business owner (via the product owner): on v13 Discover, the large hero card under the filter chips shows their video instead of the poppies photo, with their image as the thumbnail.
- **Interpretation:** the card pattern had no player of its own (it linked to `/chat`), so the film plays inline in the card. It stays muted and unloaded until the tap; the tap is the user gesture, so it unmutes and plays with sound (falls back to muted if a browser refuses). No WebM: the MP4 alone is under the 6 MB target and plays everywhere.
- **Verified:** `tsc -b`, `oxlint --deny-warnings`, full `vitest` suite, `npm run build` (the built `sw.js` lists no `media/` entry); screenshots at 402×874 before, with the poster, and mid-playback (6 s in, unmuted).
| U270 | `3208a42` | 2026-12-15 | Design v13 Discover: the business owner's film in the hero card (J364; A104), staging only (`useV13()`). **Ask:** replace the hero card's poppies photo with the business owner's video, their image as the poster. **Before → after:** photo of yellow poppies linking to `/chat` → the business owner's poster (eyes above gold-and-orange embroidery) with the same play disc; tap plays the 63.5 s film inline with sound and native controls. **Media:** `public/media/v13/discover-hero.mp4` (720×406 h264 CRF 26, faststart, AAC 128k, 5.9 MB, from 13.8 MB), `discover-hero-poster.webp` (1344px, 103 KB); `preload="none"`; never precached (`globIgnores` `media/**`). **Files:** `src/v13/DiscoverHeroVideoV13.tsx`, `src/v13/discoverHeroVideo.test.tsx`, `src/pages/ExplorePage.tsx`, `vite.config.ts` (`globIgnores` + `media/**`), `src/versions/versions.ts`, `public/media/v13/discover-hero.mp4`, `discover-hero-poster.webp`, `public/versions/v13/discover-hero.webp`, `before-discover-hero.webp`. **Revert:** `git revert --no-commit 3208a42` then `git checkout HEAD -- docs/`. | [patch](patches/U270-3208a42.patch) |
| U271 | `6cae667` | 2026-12-15 | Handoff snapshot of 15 Dec (J367), docs only. **Ask:** make the snapshot fully current for a possible hand-over to another AI. **Before → after:** `docs/HANDOFF-AI-2026-12-10.md` was the newest cold-start file (through J352 / U263) → `docs/HANDOFF-AI-2026-12-15.md` (about 127 KB, through J364 / U270, self-contained, current numbers verified against the code, ledger A1 to A105, open items, pending decisions, next steps) and the 10 Dec file carries a pointer to it; CLAUDE.md's cold-start line points to the new file. **Files:** `docs/HANDOFF-AI-2026-12-15.md`, `docs/HANDOFF-AI-2026-12-10.md`, `CLAUDE.md`; the records (J365 to J367, A105, HANDOFF §4 and §17, AI-KNOWLEDGE, CHANGE-LOG, INDEX) are in the logging commit that follows. **Revert:** `git revert --no-commit 6cae667` then `git checkout HEAD -- docs/`. | [patch](patches/U271-6cae667.patch) |
| U272 | `49567d2` | 2026-12-15 | Design v13 Home Recent chats, Your numbers at the end, Journey pop-ups (J368), staging only (`useV13()`). **Ask:** move Your numbers to the bottom as on v12.4; Recent = recent chats; Journey details in a pop-up with Go to chat. **Before → after:** Your numbers above the hero → after the suggestions, last on the page; Recent = 3 catalogue sessions with creator avatars → your last 3 chats from `aurelia.v13.recentChats` (or one quiet line); Journey accordions (card, dip pattern, full trajectory) → rows that open `V13Dialog` with Talk about this in chat. **Files:** `src/v13/recentChats.ts` (+ test), `src/v13/RecentChatsV13.tsx`, `src/v13/V13Dialog.tsx`, `src/v13/journeyDetail.ts`, `src/v13/journeyDialog.test.tsx`, `src/v13/ProgressV13.tsx`, `src/pages/HomePage.tsx`, `src/pages/ChatPage.tsx`, `src/v13/v13.test.tsx`, `src/versions/versions.ts`, `src/admin/data/v13Brief.ts` (+ test count), `public/versions/v13/{home-numbers,home-recent,before-home-recent,journey-popup,before-journey}.webp`. **Revert:** `git revert --no-commit 49567d2` then `git checkout HEAD -- docs/`. |
| U273 | `a6c9856` | 2026-12-15 | Design v13 Home and Progress: fixed-height hero, no feeling shelf, Example numbers, About as a caption (J369), staging only (`useV13()`). **Ask:** remove the Start from a feeling shelf; fixed hero height; sample numbers before real data; About this as plain caption. **Before → after:** chips then six photo cards (Sleep · Let the day go, Breathe · Three slow minutes, ...) → chips then Recent / Quick Start; the personal line only when signed in and free to wrap, the headline one or two lines by width → the line always there (no name when signed out), `h-18` with `truncate`, the headline `line-clamp-2 min-h-[2lh]` with a break after the cycling word (measured 18px + 64px at 402 and 1280, signed out, signed in, long line, every word); Your numbers with dashes → "Example" chip and 4 of 5 pleasant · +0.5 lifting · 42 min · 6 chapters from `v13SampleNumberRows()` until a check-in exists; "About this" button → the sentence as 12px caption under Watch your month. **Files:** `src/pages/HomePage.tsx`, `src/v13/homeNumbers.ts` (+ test), `src/v13/HomeNumbersV13.tsx`, `src/v13/CalmOverviewV13.tsx`, `src/v13/v13.test.tsx`, `src/v13/StartFromFeelingV13.tsx` (deleted), `src/versions/versions.ts`, `src/admin/data/v13Brief.ts`, `public/versions/v13/{create,home-numbers,progress-overview-calm}.webp`. **Revert:** `git revert --no-commit a6c9856` then `git checkout HEAD -- docs/`. | [patch](patches/U273-a6c9856.patch) |
| U274 | `3ab8bab` | 2026-12-16 | Design v13 Progress as Overview + Journeys with Aurelia's voice, and a Summary for every chat (J370; A106), staging only (`useV13()`). **Ask:** the business owner found Journey and Plan duplicated and Progress overwhelming. **Before → after:** four tabs, journeys twice with /100 scores, ×, Open in Chat, a switcher under the title → Overview (What I noticed, Did I get that right?, What I'll adjust next, one next step, a quiet Data sources row) and Journeys (one check-in row, one card per journey with Continue, details in a pop-up); Preview state menu at the foot; a Summary pop-up from the chat header and each Recent row. **Revert:** `git revert --no-commit 3ab8bab` then `git checkout HEAD -- docs/`. |
| U275 | `f0bafd3` | 2026-12-16 | v13: Journey says how it felt, Plan says what comes next (J371), staging only. **Ask:** The business owner: “Journey and Plan is having the same content with slight different data and CTAs ... this is really not good UX” and “When I enter Progress.. I feel overwhelmed”. **Done:** Journey rows without scores, bars or pills; the plan became the next seven days, computed from the same journeys so names and counts cannot differ; path cards, calendar and add/remove path left v13. Later folded into one tab (U283). **Files:** `src/v13/weekPlan.ts`, `src/v13/ProgressV13.tsx`; `PlanV13.tsx` deleted. **Revert:** shares commit `f0bafd3` with U275 to U286; take the files back from `27f7d37`. | [patch](patches/U275-U286-f0bafd3.patch) |
| U276 | `f0bafd3` | 2026-12-16 | v13: Recent is the way back, with its own page (J372), staging only. **Ask:** “Remember always work as head of design, head of product, head of UX, head of creative ... lanjutkan update untuk bagian recent page”. **Done:** New `/recent`: conversations by day, search from seven, Edit to remove with Undo, play again; See all on Create and one sidebar link. Personal words no longer reach click insights (`data-insights-label`); reopening a chat keeps what it made; chats over 40 messages are not duplicated. v1 to v12 redirect `/recent` to Library. **Files:** `src/v13/RecentPageV13.tsx`, `RecentRowV13.tsx`, `recentChats.ts`, `src/pages/RecentPage.tsx`, `src/demo/insights/tracker.ts`. **Revert:** shares commit `f0bafd3` with U275 to U286; take the files back from `27f7d37`. | [patch](patches/U275-U286-f0bafd3.patch) |
| U277 | `f0bafd3` | 2026-12-16 | v13: Overview as one computed insight (replaced the same day) (J373), staging only. **Ask:** “Halaman overview masih terasa generic dan masih belum menggambarkan sistem yang cerdas, tolong di update.” **Done:** One finding with a twelve-night chart replaced the curve. The product owner did not understand it and preferred the earlier one; its code was removed in U280. Kept here because the reason matters: it asked a tired person to read a chart. **Files:** none left in the tree. **Revert:** shares commit `f0bafd3` with U275 to U286; take the files back from `27f7d37`. | [patch](patches/U275-U286-f0bafd3.patch) |
| U278 | `f0bafd3` | 2026-12-16 | v13: the Discover poster shows both eyes (J374; A107), staging only. **Ask:** The business owner: “Maybe you should see both eyes?” **Done:** The poster crops from its left edge, so both eyes show with the play disc between them. The image itself ends beside the left iris. **Files:** `src/v13/DiscoverHeroVideoV13.tsx`. **Revert:** shares commit `f0bafd3` with U275 to U286; take the files back from `27f7d37`. | [patch](patches/U275-U286-f0bafd3.patch) |
| U279 | `f0bafd3` | 2026-12-16 | v13: one section heading, and Recent is never blank (J375), staging only. **Ask:** “Kenapa recent dan adam dibawahnya font nya tidak konsisten? ... by default recent nya harus sudah ada data nya.” **Done:** Every Home section heading is `SectionHeaderV13` (20/28 medium), guarded by a test; Recent starts with five labelled examples that the first real conversation replaces. **Files:** `src/v13/SectionHeaderV13.tsx`, `homeHeadings.test.ts`, `recentChats.ts`. **Revert:** shares commit `f0bafd3` with U275 to U286; take the files back from `27f7d37`. | [patch](patches/U275-U286-f0bafd3.patch) |
| U280 | `f0bafd3` | 2026-12-16 | v13: the graph is back, with a place to ask (J376; A108), staging only. **Ask:** The product owner did not understand U277; the business owner wants it closer to ChatGPT Health. **Done:** The four-week curve returned; suggested questions, trend rows, tonight and Ask about your progress under it. Most of it was replaced by U281; the ask field stayed. **Files:** `src/v13/AskBarV13.tsx`. **Revert:** shares commit `f0bafd3` with U275 to U286; take the files back from `27f7d37`. | [patch](patches/U275-U286-f0bafd3.patch) |
| U281 | `f0bafd3` | 2026-12-16 | v13: Overview is graph, noticed, numbers, ask (J377), staging only. **Ask:** Move Your numbers from Create to the end of Overview; hide the state chips; drop the suggested answers; more extracted data under the graph; the ask field must not float. “Gunakan yang saya sarankan.” **Done:** Done in that order. State chips show only on `/wellness?demo=active|rough|new`. Also records the chat-only questions around it (whether Your numbers should move; why the four cards looked as they did). **Files:** `src/v13/noticed.ts`, `NoticedV13.tsx`, `NumbersV13.tsx`. **Revert:** shares commit `f0bafd3` with U275 to U286; take the files back from `27f7d37`. | [patch](patches/U275-U286-f0bafd3.patch) |
| U282 | `f0bafd3` | 2026-12-16 | v13: insights that lead somewhere, a way back from Connect, remakes in Recent (J378), staging only. **Ask:** Untidy lock icon and text in Data sources; no Back or Done when connecting from chat; Recent must show what is a recreate; the four cards mean nothing: think with UX, reasoning and principles. **Done:** Three insights (when it works, what works, what gets in the way), each with labelled evidence and one action; Connect a source as one task with Back and Done that returns to the same chat; a Recreate mark with the original cover and creator. **Files:** `src/v13/noticed.ts`, `NoticedV13.tsx`, `DataSourcesV13.tsx`, `RecentRowV13.tsx`, `src/pages/WellnessPage.tsx`. **Revert:** shares commit `f0bafd3` with U275 to U286; take the files back from `27f7d37`. | [patch](patches/U275-U286-f0bafd3.patch) |
| U283 | `f0bafd3` | 2026-12-16 | v13: one Journey with a calendar, and two story-page bugs (J379; A109), staging only. **Ask:** The business owner: a transparent band at the edge of the story sheet; the author cannot be opened; Overview, Journey and Plan are “a bit overwhelming”; “merge roadmap into rhythm calendar view and make it expanded”. **Done:** Plan merged into Journey (three tabs); the road opens on request. The story sheet no longer fades (all designs), reveal respects reduced motion, story authors have a profile. How did today feel? saves to the one daily check-in. **Files:** `src/v13/RhythmV13.tsx`, `DayFeelingV13.tsx`, `src/components/journeys/StoryAuthorProfile.tsx`, `src/styles/motion.css`. **Revert:** shares commit `f0bafd3` with U275 to U286; take the files back from `27f7d37`. | [patch](patches/U275-U286-f0bafd3.patch) |
| U284 | `f0bafd3` | 2026-12-16 | v13: the week says itself, Sessions, and Aurelia thinking (J380; A110), staging only. **Ask:** The product owner could not read the Journey calendar; the business owner: Library → Sessions, and “a nicer thinking loading icon ... something for wellbeing, calmness, zen”. **Done:** Each day says minutes or rest; Where is this going? opens three plain steps. Library is called Sessions. Six petals open and close at the pace of a slow breath while Aurelia thinks. **Files:** `src/v13/RhythmV13.tsx`, `weekPlan.ts`, `ThinkingV13.tsx`, `src/pages/SessionsPage.tsx`. **Revert:** shares commit `f0bafd3` with U275 to U286; take the files back from `27f7d37`. | [patch](patches/U275-U286-f0bafd3.patch) |
| U285 | `f0bafd3` | 2026-12-16 | Design v14: a new Progress (J381; A111), staging only. **Ask:** The business owner: “Explore various tests on this matter using our personas, and explore many different solutions, with the goal to keep it simple as Claude itself, Apple simplicity, ChatGPT Health. Progress is the only section we have not yet nailed.” **Done:** v14 = v13 with a new Progress: one sentence over a four-week line, tonight with its reason, ask, three quiet rows that open their own screens. Five concepts read by 1,000 simulated personas (our weights; not evidence from people). Staging only, `RELEASES.uiV14`. **Files:** `src/v14/`, `src/admin/data/progressConcepts.ts`, `src/admin/pages/V14BeforeAfterPage.tsx`, `src/versions/`. **Revert:** shares commit `f0bafd3` with U275 to U286; take the files back from `27f7d37`. | [patch](patches/U275-U286-f0bafd3.patch) |
| U286 | `f0bafd3` | 2026-12-16 | v13 and v14: shorter session details, a hero that takes turns, no one-sided bars (J382; A112), staging only. **Ask:** The business owner: “Remove the detailed section for now.. figure out a simple nice UI tag in start to show date.. and add play and heart icons where you see how many listed and recreated”; on v12.4’s chapter card: “maybe Discover sometimes instead of the Flower video banner on top”; “Make update on today’s feedback to v14 too”. The product owner dislikes a solid border on one side of a box. **Done:** A date tag beside the maker, play and heart icons on the counts, no Details section (v12 and earlier keep it). Discover’s hero alternates by day between the film and tonight’s chapter, the one Progress offers (`/explore?hero=chapter|film` for review). One-sided bars removed from Me, story quotes, chat quotes and the Reasoning note. A separate playground page made the same day was deleted by the product owner and is not part of the repo. **Files:** `src/v13/SessionFactsV13.tsx`, `DiscoverHeroV13.tsx`, `DiscoverChapterV13.tsx`, `discoverHero.ts`, `tonightChapter.ts`, `MeCoverV13.tsx`, `src/pages/{SessionDetailPage,StoryPage,ExplorePage}.tsx`. **Revert:** shares commit `f0bafd3` with U275 to U286; take the files back from `27f7d37`. | [patch](patches/U275-U286-f0bafd3.patch) |
| U287 | `3b8d6ac` | 2026-12-16 | Merge with U274: our v13 Progress, with its chat Summary (J383), staging only. **Ask:** “Commit dan push dulu ya.” Two sessions had answered the same Progress feedback; asked which to use for v13, the product owner chose ours plus the Summary. **Done:** v13 Progress is the one from U275 to U284. U274’s Summary is kept in every v13 and v14 chat header and on `/recent`, with the journey names Your journeys uses; its AiVoice and Journeys files are dropped (in git at `74cfc6e`). Our proposed ids U274 to U285 were renumbered U275 to U286. **Files:** `src/v13/ChatSummaryV13.tsx`, `chatSummary.ts`, `RecentRowV13.tsx`, `RecentPageV13.tsx`, `src/pages/ChatPage.tsx`. **Revert:** `git revert -m 1 --no-commit 3b8d6ac`. | [patch](patches/U287-3b8d6ac.patch) |
| U288 | `433f221` | 2026-12-16 | UI Playground runs the real app: playground build mode and override layer (J384), playground build only; staging and production unchanged. **Ask:** “Jalan 1”: the product owner chose to rebuild the Aurelia UI Playground artifact so its phone runs the real app (design v13 and v14), pixel-identical, with an override layer the business owner can drive with controls or by asking Claude, and saved versions to compare. **Done:** `npm run build:playground` (VITE_PLAYGROUND=1) builds the app into `dist-playground/` (relative paths, hash routing, `?ui=13|14`, no service worker, site lock, staging bar, /api, insights or annotations; demo user signed in; 28 Unsplash crops bundled). `src/playground/` holds the mode, the seed, the override applier (tokens, colour swaps, copy by `data-pg` key, sections hidden or reordered by `data-pg-section` key; tested) and `PlaygroundBridge` (postMessage both ways). Keys were added to v13/v14 Create, Discover, Progress (v13 and v14) and Me; inert outside the mode. The artifact (same URL) is the shell around an iframe of `app/index.html`: picker, tab shortcuts, This screen / Look / Ask Claude / Versions, undo/redo, save to `state.json`, compare side by side. Verified: the phone matches the staging build pixel for pixel at 402 x 874 on Discover, Progress (v13, v14) and Me except a re-encoded avatar; Create differs only in the timer-driven headline word and placeholder. **Files:** `src/playground/*`, `src/main.tsx`, `src/App.tsx`, `src/auth/AuthContext.tsx`, `src/components/SiteLock.tsx`, `src/demo/FeatureFlags.tsx`, `src/lib/photos.ts`, `src/versions/{versions.ts,StagingBar.tsx}`, `vite.config.ts`, `package.json`, `scripts/playground/*`, keys in `src/pages/{HomePage,ExplorePage,ProfilePage}.tsx`, `src/v13/*V13.tsx` (9 files), `src/v14/ProgressHomeV14.tsx`. **Revert:** `git revert --no-commit 433f221` then `git checkout HEAD -- docs/`. | [patch](patches/U288-433f221.patch) |
| U289 | `eaa6fe8` | 2026-12-16 | v14: one ask bar on every menu (J385; A113), staging only. **Ask:** “Keep the ask for progress chat at the bottom as I asked you for it on create when user scrolls down. So we keep same concept across menus.” **Before → after:** the ask at the top of Create and mid-Progress only → one docked bar on all four menus (Create after scrolling), the chat field carrying its words. **Files:** `src/v14/askDock.ts`, `AskDockV14.tsx`, `ProgressHomeV14.tsx`, `src/layouts/AppLayout.tsx`, `src/components/chat/ChatComposer.tsx`, `src/styles/motion.css`, `src/versions/versions.ts`. **Revert:** `git revert --no-commit eaa6fe8`. | [patch](patches/U289-eaa6fe8.patch) |
| U290 | `3d5af63` | 2026-12-16 | v14: the whole journey as an interactive prototype on a scenario graph, Admin Journey graph (J387; A128), staging only. **Ask:** make v14 a realistic-feeling prototype from the first open to the StateFlip, with set outcomes, choice pop-ups, a trace log and a journey graph. **Before → after:** nothing on screen past chapter 1 → a walkable 49-moment journey with Aurelia speaking first, milestones, time skips and a log; an admin sitemap with drop-offs and a conversion pathway. **Files:** `src/v14/proto/*`, `src/admin/pages/JourneyGraphPage.tsx`, `src/App.tsx`, `src/pages/HomePage.tsx`, `ProfilePage.tsx`, `ChatPage.tsx`, `src/v13/ProgressV13.tsx`, `src/versions/*`, `scripts/proto/`, `public/proto/`. **Revert:** `git revert --no-commit 3d5af63 ceea8e9` (and the merge’s side). | [patch](patches/U290-3d5af63.patch) |
| U291 | `05b6c5f` | 2026-12-16 | Design v15: guided journeys (J388; A129), staging only. **Ask:** “I feel having hard time to kickstart the journey towards StateFlips.. No real guidance, milestone insights.. proactive coachings that inspires me.” **Before → after:** no first step, no milestones, Aurelia spoke first only about wearables → `/start` (two questions, one StateFlip with what it takes, Begin plays chapter 1), five milestones with moments and insights, coach cards and chat opener, journey events with funnels, design 15 scored beside v11. **Files:** `src/v15/*`, `src/demo/insights/tracker.ts`, `api/clicks.ts`, `src/admin/data/buyerSim.ts`, `productGoals.ts`, `src/admin/pages/V15BeforeAfterPage.tsx`, `src/versions/versions.ts`. **Revert:** `git revert --no-commit 05b6c5f`. | [patch](patches/U291-05b6c5f.patch) |
| U292 | `8069337` | 2026-12-17 | Admin Simulation Board (J398), staging only (`RELEASES.simulationBoard`). **Ask:** an interactive, icon-led place in the admin to read simulation iterations, per chapter or all chapters, instead of the artifact. **Before → after:** iteration 1 only in a private artifact → `/admin/simulation`: outcome bar, What we learnt, persona list with filters, 40-step timeline, phone replay with numbered behind-the-scenes notes, all-chapters view, How this was built. **Files:** `src/admin/pages/SimulationBoardPage.tsx` (+ test), `src/admin/data/simulation/` (`simulation.ts`, `iteration1.json`, test), `src/App.tsx`, `src/admin/AdminLayout.tsx`, `src/versions/releases.ts`, `.oxlintrc.json` (ignore `docs/`). **Revert:** `git revert --no-commit 8069337`. | [patch](patches/U292-8069337.patch) |
| U293 | `b7ec7b1` | 2026-12-17 | Simulation Board phone, autoplay and show all (J399), staging only (`RELEASES.simulationBoard`). **Ask:** the phone simulation was not clear enough; add autoplay, a way to see everything, and better replies and actions. **Before → after:** a plain phone with Play/Pause per chapter and an accordion of chapters → the phone reads like the app's chat (Aurelia orb header with the chapter, gold user bubble, a quiet "Maya didn't answer" line), a small action label per Aurelia message and a distinct UI per action (chips that fill, typed composer then sent, Ready/Not now with a pressed state, 0–10 scale, insight card, player card with a filling progress bar, reminder banner sliding in, safety card with Get help, end card); autoplay on by default in Per chapter (off under reduced motion) that walks the whole journey with a 3-second countdown between chapters, Play/Pause, 1×/2×/4×, previous/next, Replay, Show all; All chapters is one continuous chat history with chapter dividers; Behind the scenes follows the replay, jumps it on click, and is a drawer showing the current item below `lg`. Data and numbers unchanged. **Files:** `src/admin/pages/SimulationBoardPage.tsx` (+ test), `src/admin/data/simulation/autoplay.ts` (+ test). **Revert:** `git revert --no-commit b7ec7b1` then `git checkout HEAD -- docs/`. | [patch](patches/U293-b7ec7b1.patch) |
| U294 | `980fcce` | 2026-12-17 | Simulation Board phone is the real Aurelia chat, with real time and builds (J400), staging only (`RELEASES.simulationBoard`). **Ask:** use the Aurelia interface we have so the simulation is more real; make time real; show generation. **Before → after:** look-alike bubbles drawn by the board → an iframe of `/__sim/chat.html` (its own Vite page, not in the PWA precache, renders nothing on production) that mounts the consumer chat's own components in design v14 at a true 402px viewport, scaled to fit; `toThread.ts` (pure) maps every action: asks/confirm/tweak → ChatMessageItem with its tap-to-send prompts, typed → ChatComposer then a user bubble, rating → message + reply bubble, insight/data → message + a token-styled card, player → a played/not-played notice, reminder → a notification banner over the chat plus a notice (clash highlighted), safety → message with the app's “Get help now”, end → notice, builds → SessionProgressCardV2 then SessionReasoningCard; `timeline.ts` (pure) gives each step a seeded time from an assumed routine per persona (shown in the persona header and How this was built); day separators, message times, missed-day gaps; a clock above the phone; action labels beside it. Shared code, backwards-compatible only: `ChatSessionContext` and its value type exported, `forceVersion()` in `versions.ts` (null everywhere else). **Files:** `src/admin/data/simulation/{timeline,toThread}.ts` (+ tests), `autoplay.ts`, `src/admin/pages/SimulationBoardPage.tsx` (+ test), `src/sim/*` (+ test), `__sim/chat.html`, `vite.config.ts`, `src/chat/ChatSessionContext.tsx`, `src/versions/versions.ts`, `.oxlintrc.json`. **Revert:** `git revert --no-commit 980fcce` then `git checkout HEAD -- docs/`. | [patch](patches/U294-980fcce.patch) |
| U295 | `19c351a` | 2026-12-17 | Design v15 player from the business owner's markup (J401), staging only (`RELEASES.uiV15`). **Ask:** the business owner (relayed by the product owner) marked up screenshots of a competitor meditation player for v15: cover hero with a fade in the cover's colours, one Play/Pause (skip buttons crossed out), big remaining time, thin bar, title with our own context line instead of the author, repeat/bookmark replaced by the Aurelia AI sparkle that flips up a small chat with a context chip, Finish and × Discard while paused, and the current transcript line over the fade. **Before → after:** v14's simplified player (cover full-bleed, frosted Play, cue under it, scrubber at the foot) → in v15 only: cover over the top 60% with a fade into a solid panel in the cover's own colour (24px canvas sample of the Unsplash cover with `crossOrigin="anonymous"`, darkened until white text is ≥5:1, cached per URL, espresso-950 fallback), one frosted Play/Pause, the script line large and soft over the fade (estimated timing: the four existing cues spread over the session, labelled in code; fades, off under reduced motion), time left at 56px, a thin bar with elapsed and -remaining, the title and `Chapter N · <StateFlip>`, the sparkle (portalled ask sheet, ~20% tall, chip `Context: Chapter N · M min`, text or voice; Send opens `/chat/<slug>` with the words and context), the … menu (Session details, Open the chat, Share), and while paused a white Finish (opens the session's chat) and × Discard. v1–v14 render the old component unchanged (pixel-identical at 402 and 1440). **Files:** `src/v15/{PlayerV15,PlayerAskSheetV15}.tsx`, `src/v15/{player,useCoverTone}.ts`, `src/v15/player.test.tsx`, `src/pages/PlayerPage.tsx`, `src/styles/versions.css`, `src/versions/versions.ts`, `src/admin/pages/{ChangelogPage,V15BeforeAfterPage}.tsx`, `public/versions/{v14/player,v15/player,v15/player-ask}.webp`. **Revert:** `git revert --no-commit 19c351a` then `git checkout HEAD -- docs/`. | [patch](patches/U295-19c351a.patch) |
| U296 | `3f32738` | 2026-12-17 | AI brain bad states, option B (J402). **Ask:** pair a bad state with each persona: StateFlip difficulty and speed, severity and triggers. **Interpretation:** speed is calibrated (`calibrateSpeed`), plan aims at cohort median × 42 ÷ 34; no severity = start 25 so sleep keeps 42 / 40 / 71 (moderate cannot be the default and keep sleep: its moderate starts at 40); bands 25 / 37 / 55 outside sleep, 25 / 40 / 65 for sleep (severityOf); triggers reorder leads only; non-sleep repetition uses the StateFlip's meanChance; other ~120 StateFlips keep speed 1. **Files:** `src/admin/data/badStates.ts`, `badStatePlan.ts`, `badStates.test.ts`, `flipPlans.ts`, `sleepChapterPlan.ts`, `chapterRepetition.ts` (speed), `pacing.ts`, `stateFlips.ts` (`flipChapterList`), `wellnessSim.ts`, `src/brain/index.ts`, `src/v14/proto/scenarioGraph.ts` + `public/proto/scenario-graph.json`, `src/v15/*` (per-plan shape), `src/admin/components/BadStatesPanel.tsx`, `ChaptersPage.tsx`, `FlipPlansPanel.tsx`, `SimulationBoardPage.tsx`, `simulation.ts`, `releases.ts` (`badStates`), `docs/research/bad-state-model.md`. **Before → after:** stress / anxiety / low mood 42/40/71 → 23/23/43, 21/20/40, 25/24/43; sleep unchanged. **Revert:** `git revert --no-commit 3f32738` then `git checkout HEAD -- docs/`. |
| U297 | `7b4a129` | 2026-12-17 | Simulation iteration 2 (J403). **Ask:** run iteration 2 and add it to the Simulation Board: the same 10 personas, each with an explicit bad state, plans from `planForBadState`, one playbook change (slot 1 typed → chips with optional say more), a control to split brain vs playbook. **Interpretation:** pairings ours from each persona's written start (severity always explicit); chapters from `flipFacts(goal, bad)`, plan facts from `planForBadState` (checked to agree on the flip chapter); the 20 → N mapping keeps iteration 1's rule where a stage has enough brain chapters, merges his chapters in order where it has fewer, and hands a skipped stage's chapters to the next; a merged chapter decides play once and takes one check-in; the engine is checked to reproduce `iteration1.json` exactly; control = new plans, old playbook (not in the picker). **Files:** `docs/simulation/board/iteration2/` (`simulate.mjs`, `badStates.mjs`, `sim.json`, `control.json`, README), `src/admin/data/simulation/iteration2.json`, `compare.ts`, `iteration2.test.ts`, `simulation.ts` (iteration 2 in `ITERATIONS`, `planLength`, `planOf`, `stagesFor`, per-plan timeline), `SimulationBoardPage.tsx` (+ test): Compare with iteration 1 row, bad-state chips and plan length in the header, timeline and strip sized by the plan. **Before → after:** goal/safety/stopped 2/4/4 → 3/4/3; brain-model effect 2/4/4 → 2/4/4 with 4 personas changed (Siti, Ken, Lina, Arjun); playbook effect 1 changed (Grace, stopped ch 1 → goal 24/24); slot 1 answered 13/39 typed → 30/43 chips. Patch excludes the large JSON (`iteration2.json`, `sim.json`, `control.json`). **Revert:** `git revert --no-commit 7b4a129` then `git checkout HEAD -- docs/`. |
| U298 | `47b8654` | 2026-12-17 | Fix: the Simulation Board phone refused to connect on the deployed site (J404). **Ask:** the iframe of `/__sim/chat.html` showed "refused to connect" on Vercel. **Interpretation:** `vercel.json` sent `X-Frame-Options: DENY` and CSP `frame-ancestors 'none'` on every path, which blocks same-origin framing too; local dev sends neither. Smallest safe change: global `SAMEORIGIN` and `'self'`, so every other site is still refused. No meta CSP exists in `index.html` or the sim page; no test asserted the values. **Files:** `vercel.json` (two values), `CLAUDE.md` (trap note). **Before → after:** DENY / `'none'` → SAMEORIGIN / `'self'`. **Revert:** `git revert --no-commit 47b8654` then `git checkout HEAD -- docs/`. |
| U299 | `2dfeae3` | 2026-12-18 | Data sources in the AI brain (J405, A143). **Ask:** the business owner's Data Sources & Open API Integrations brief, approved by the product owner: add the external sources to the brain correctly. **Done:** registry `src/admin/data/sourceRegistry.ts` (7 approved in the brief's priority, Apple Health and Health Connect first; 6 existing flagged for decision: Whoop, Google Calendar, Weather, Conversation history, Oura, Location; 5 removed with reasons), 18 unified signals with per-source normalisers and precedence (`signals.ts`), rules to brain decisions with `needsReview` thresholds and a no-diagnosis guard (`signalRules.ts`, bad-state trigger ids), consent (`dataConsent.ts`, a paused source is never used), `signalsForPerson` / `decideFromSignals` from `src/brain`, optional `sources` / `signals` on the simulation Persona with a seeded simulated series (no iteration run), v15 Progress → Data sources from the registry (native-only sources say "Available in the Aurelia app"), Admin → Overview → Data sources (`RELEASES.brainDataSources`, staging). **Before → after:** v15 listed the v6 seven (Apple Watch, Oura, Calendar, Conversation history, Weather, Location, Whoop) → the brief's seven plus four existing extras labelled; v1–v14 unchanged. Docs: `docs/research/data-sources-model.md`, FOR-BACKEND §6a. |
| U300 | `4c9f312` | 2026-12-18 | Simulation restart: Series B · Iteration 1 with data sources (J406). **Ask:** restart the iterations from 1 and add the data sources to the brain's run. **Interpretation:** a baseline (original playbook, no chips), data sources the only new input, the brain's decisions wired only where it says so; the sources per persona are our assumption (written story wins over the request's examples: Tomás has Apple Health, not Garmin; Lina has her Oura ring with a sync gap). **Done:** `docs/simulation/board/series-b/iteration1/` (`simulate.mjs`, `sources.mjs`, `sim.json`, `control.json`, README), `src/admin/data/simulation/seriesB-iteration1.json`, `seriesB.ts` (summary selectors), `simulation.ts` (types, registry with series and archive, `DEFAULT_ITERATION`, `iterationGroups`), `SimulationBoardPage.tsx` (picker groups, archive note, Series B summary, source icons, Behind the scenes brain decisions), `src/sim/SimChatScreen.tsx` (data-driven cards). **Before → after:** board opened on iteration 1 of 2 → opens on Series B · Iteration 1, Series A under Archived. Patch excludes the large JSON files (`seriesB-iteration1.json`, `sim.json`, `control.json`). |
| U301 | `1b3b607` | 2026-12-18 | Simulation Board: Series A deleted, plain short summary with ⓘ, smaller phone (J407). **Ask:** delete the old iterations; simpler, shorter text with ⓘ for details; a smaller phone. **Interpretation:** Series A goes from the app entirely (registry, JSON, compare code, tests); its generators stay under `docs/` as the record and now read `docs/simulation/board/v4/sim.json` instead of the deleted app copy. Text moves behind ⓘ, never dropped; numbers untouched. Phone scale 0.7 (`PHONE_SCALE`). **Files:** `simulation.ts` (one entry, `IterationEntry.detail`, `Finding.short`; `findings`, `NEXT_ITERATION`, `iterationGroups`, archive fields removed), `seriesB.ts` (`fmtCounts` moved in, short lines, `nextShort`), deleted `iteration1.json`, `iteration2.json`, `compare.ts`, `iteration2.test.ts`; `SimulationBoardPage.tsx` (+ test); tests moved to the Series B data (`simulation`, `seriesB`, `timeline`, `toThread`, `SimChatScreen`); `docs/simulation/board/iteration2/` and `series-b/iteration1/simulate.mjs` (engine check path). **Before → after:** picker with an Archived · Series A group → one run; sentences under each number → a few words + ⓘ; phone 416px wide and ~775px tall → 295 × ~560px. **Revert:** `git revert --no-commit 1b3b607` then `git checkout HEAD -- docs/`. |
| U303 | `fb54fa4` | 2026-12-18 | Data sources · impact page (J409). **Ask:** a page for the business owner per data source: what it can do, impact on AKPs, impact on persona wellness. **Done:** `/admin/source-impact`: flow Source → signal → brain decision → AKP → wellness; Series B · Iteration 1 totals (10 personas, 107 decisions, 30 reached the person, 0 of 10 outcomes changed, labelled simulated); one card per source with signals, rules, actions and its run numbers, details behind ⓘ; Garmin and others show “not used by any persona”. Model `src/admin/data/sourceImpact.ts` + test. |
| U304 | `9d92cfe` | 2026-12-18 | Data sources · impact: a detail page per source (J410). **Ask:** per source its concrete features and how each connects to AKP and wellness. **Done:** `/admin/source-impact/:sourceId`, features in `src/admin/data/sourceFeatures.ts` (+ test), chain derived from registry/signals/rules; `RULE_TRIGGER` exported. **Revert:** `git revert --no-commit 9d92cfe` then `git checkout HEAD -- docs/`. |
| U305 | `fa202b5` | 2026-12-18 | Simulation persona voice: standing rule and Series B · Iteration 1 persona text rewritten (J411). **Ask:** The product owner: persona communication in Iteration 1 must be perfect; make it a standing rule for every simulation or planned iteration: as neutral as possible, like a real human. **Done:** Standing rule written (`docs/simulation/board/README.md` "Persona voice", Series B README, AI-KNOWLEDGE §0, HANDOFF §2 rule 16) with a checklist; a voice profile per persona (`docs/simulation/board/series-b/iteration1/voices.mjs`: length, case, punctuation, emoji, formality, typical words; 6 typed lines and 5 notes per mood); the generator picks lines with the same roll values (bigger bank, no repeat until used up), and a mood rating is the chip alone unless a new roll (`|note`, used by nothing else) adds a few words; the control keeps the old bank so it still equals Series A's control. Board: a Voice line with ⓘ (profile) on each persona. Lint: `src/admin/data/simulation/personaVoice.test.ts` (length cap 60, banned metric/jargon/praise words, no digits, AKP names, no line more than twice per persona, no shared 3+ word sentence). **Outcomes unchanged:** `--check` byte-identical; ends, plays, answers, rolls and byUi identical to before (only `reply.t` text differs). Honest note: lines are chosen by mood, not by the question, so some answers fit the question loosely (as before). **Files:** `docs/simulation/board/series-b/iteration1/voices.mjs`, `simulate.mjs`, READMEs, `src/admin/data/simulation/personaVoice.test.ts`, `simulation.ts`, `seriesB-iteration1.json`, `src/admin/pages/SimulationBoardPage.tsx`. **Revert:** `git revert --no-commit fa202b5` then `git checkout HEAD -- docs/`. | [patch](patches/U305-fa202b5.patch) |
| U306 | `6c10e75` | 2026-12-18 | Simulation Board: the brain's Analysis loop (prediction vs actual), three tabs, real-time log, agent graph (J412). **Ask:** predict before each engagement and log prediction, actual and error; an Analysis function that updates the brain's estimates (the loop); the graph; harness later; tabs Results / Simulation / Data used with dashboard elements. **Done:** `src/brain/analysis.ts` (+ test), `src/admin/data/simulation/predictionLoop.ts` (+ test, snapshot), `src/admin/pages/SimulationTabs.tsx`, `SimulationBoardPage.tsx` (tabs, `?tab=`), board READMEs. Loop Brier 0.197 vs static 0.201; 391 predictions; outcomes unchanged. **Revert:** `git revert --no-commit 6c10e75` then `git checkout HEAD -- docs/`. |
| U307 | `c187f06` | 2026-12-18 | Simulation Board: two-way scored log, goal score, AI cost per chapter, metrics in the brain, wellness map per session, the AI's own ideas, Next iteration tab, answers fit the question (J413). **Files:** `src/brain/goalScore.ts`, `metrics.ts`, `ideas.ts` (+ tests), `src/admin/data/simulation/sessionScore.ts`, `nextIteration.ts` (+ tests), `predictionLoop.ts` (kindOf exported, goals from the registry), `simulation.ts` (voice fields), `src/admin/pages/SimulationScore.tsx`, `SimulationInfoTip.tsx`, `SimulationTabs.tsx`, `SimulationBoardPage.tsx` (+ test), `personaVoice.test.ts`, `brainReadiness.ts` (v10, scores unchanged), generator `simulate.mjs` + `voices.mjs` (INTENT_OF, ANSWERS, REALISM), regenerated JSON. Outcomes unchanged. **Revert:** `git revert --no-commit c187f06` then `git checkout HEAD -- docs/`. | [patch](patches/U307-c187f06.patch) |
| U308 | `d4f6336` | 2026-12-18 | Simulation Board: learned weights for every AKP and agent (minus heavy, plus light), ranked choice with Thompson sampling as a separate learned-weights variant vs control, causal network, velocity and density, Loop & math (J414). **Ask:** see J414. **Result:** null check 10/10 identical; under the assumed response control 4/2/4 vs variant 2/4/4, picks 30% best vs 33% random; machine runs, did not find the better practice; readiness v11, no score change. **Revert:** `git revert --no-commit d4f6336` then `git checkout HEAD -- docs/`. | [patch](patches/U308-d4f6336.patch) |
| U309 | `abc427b` | 2026-12-18 | Simulation Board: lead-only AKP credit, 20 seeds with bands, iteration registry, "Iteration 1st", the business owner's asks audited and gaps built (J415). **Ask:** see J415. **Result:** picks beat random in 17 of 20 seeds (40% vs 32%); variant beats control on uplift in 15 of 20, StateFlips not clearly; credit change vs equal split 10 / 10; readiness v12, no score change. **Revert:** `git revert --no-commit abc427b` then `git checkout HEAD -- docs/`. | [patch](patches/U309-abc427b.patch) |
| U310 | `93468c7` | 2026-12-18 | Simulation Board: Iteration 2nd, every new insight on a card, against Iteration 1st; Changes block (J416, J417). **Ask:** see J416, J417. **Result:** as our rules are, insights seen 5 → 42 of 44 and nothing else moved (20 of 20 seeds); under labelled assumption A-card 2/4/4 → 2/3/5, goal worse in 10 of 20 seeds; expected vs actual 3 as expected, 1 partly; Next proposes Iteration 3rd (Stage C); readiness v13, no score change. **Revert:** `git revert --no-commit 93468c7` then `git checkout HEAD -- docs/`. | [patch](patches/U310-93468c7.patch) |
| U311 | `52c3bf0` | 2026-12-18 | Simulation Board: Iteration 3rd, five changes at once vs Iteration 2nd, with per-change ablations (J418). **Ask:** see J418. **Result:** seed iter1 2/4/4 → 2/4/4, goal −9.30 → −3.85, cost $42.17 → $39.99; 20 seeds: StateFlips more in 12 (p 0.035), safety pauses fewer in 13 (p 0.049, not judged), goal better 8 / worse 12, felt uplift 10 / 10; check-in formats carry the move; Insight agent alone cheaper in 19 of 20; readiness v14, no score change. **Revert:** `git revert --no-commit 52c3bf0` then `git checkout HEAD -- docs/`. | [patch](patches/U311-52c3bf0.patch) |
| U312 | `379e68b` | 2026-12-18 | Simulation Board: Iteration 4th (152-AKP pool) vs Iteration 3rd, not improved; one fix (shortlist of 7 by evidence) and Iteration 4th (rerun), still not improved (J419). **Ask:** see J419. **Result:** under A-resp, 20 seeds, goal better 6 / worse 14 (rerun 10 / 10), uplift 6 / 14 (rerun 8 / 11), StateFlips fewer in 10 (rerun 11); the pre-written test failed both times; stopped. Readiness v15, no score change. **Revert:** `git revert --no-commit 379e68b` then `git checkout HEAD -- docs/`. | [patch](patches/U312-379e68b.patch) |
| U313 | `13ae573` | 2026-12-18 | Simulation Board: verdict at the top of Results (better / worse / mixed / same / not better vs the previous iteration, chips by group), Results in five groups, responsive page, natural persona reply lengths, a pre-registered power check of the verdict rule (20 seeds kept: target found 98%, null called better 0%), Iteration 4th as one iteration with two attempts (J420). **Revert:** `git revert --no-commit 13ae573` then `git checkout HEAD -- docs/`. | [patch](patches/U313-13ae573.patch) |
| U314 | `38965b9` | 2026-12-19 | Simulation Board: feature needs from every iteration from Iteration 4th on (J421): a pure analysis of the iteration's own file (12 detectors, status checked against the code, evidence and verbatim persona lines, metric, pre-written priority, confidence, next step) as a Results group, a top-need line under the verdict, proposals on Next iteration and a Loop & math card. No number changed. **Revert:** `git revert --no-commit 38965b9` then `git checkout HEAD -- docs/`. | [patch](patches/U314-38965b9.patch) |
| U315 | `34d64ec` | 2026-12-19 | Simulation Board: adversarial validity audit of every iteration (J422): `series-b/audit/` (109 automated checks, page probe 61 of 61), six display and records defects fixed (reality label, held insights, stale What we learnt, power rounding, feature needs read check-in notes, CHANGE-LOG fence), Validity check line on Loop & math. No iteration number or verdict changed. **Revert:** `git revert --no-commit 34d64ec` then `git checkout HEAD -- docs/`. | [patch](patches/U315-34d64ec.patch) |
| U316 | `0946369` | 2026-12-19 | Simulation Board: natural coach turns in every iteration (J423): the composer (`compose.mjs`, ≤ 2 bubbles and 1 question a turn, one consent last, branch follows the answer), a real clock, and a standing naturalness gate (15 checks; 1,168 / 1,173 / 1,645 / 1,604 findings → 0). All four iterations, variants, power check and audit regenerated; verdicts recomputed: 2nd (A-card) and 4th (A-resp) Not better → Worse. **Revert:** `git revert --no-commit 0946369` then `git checkout HEAD -- docs/`. | [patch](patches/U316-0946369.patch) |
| U317 | `6a6f1d2` | 2026-12-19 | Real check-in pilot (J424): `/pilot` invite and consent, the v15 check-in after each chapter (face / word / number, note screened, flag only on a safety word), Delete my data in Settings, `api/pilot.ts` with token-only reads (`PILOT_ADMIN_TOKEN`), `/admin/pilot` (codes, stats, export, learning loop read-only with pre-registered thresholds), `docs/pilot/REAL-CHECKIN-PILOT.md`, a Next-tab card on the Simulation Board. Staging only (`RELEASES.checkinPilot`). **Revert:** `git revert --no-commit 6a6f1d2` then `git checkout HEAD -- docs/`. | [patch](patches/U317-6a6f1d2.patch) |
| U318 | `64d4a4e` | 2026-12-19 | Simulation Board interface (J425): heading scale and section groups on every tab (`simulationUi.ts`, `SimulationSection.tsx` replacing `ResultGroup`), spacing rhythm, verdict pill, one disclosure style, selected tab, plain-language Next iteration (`nextIteration.ts` titles and short lines; `IMPROVEMENT_4` untouched), two plain value labels. Interface only; staging, admin. **Revert:** `git revert --no-commit -m 1 64d4a4e` then `git checkout HEAD -- docs/` (or apply the patch in reverse). | [patch](patches/U318-64d4a4e.patch) |
| U319 | `1d4666d` | 2026-12-19 | Design v15 (J426): the ask as a floating sparkle button that opens into the field (`src/v15/AskFabV15.tsx`, `askFab.ts`; CSS in `motion.css` under `[data-ui-version='15']`), Send carries the text as the first message; Progress in two parts, You and Others (`src/v15/impact.ts`, `ImpactV15.tsx`; tab `Others` on `/wellness`; About → Social Impact links to it); “plan” instead of StateFlip in v15 consumer copy, milestone 5 Arrived; Create first-run with no card above the hero and a “New here? Start with two questions” pill, no demo name; Progress path preview; the v14 prototype off in v15; version dialog and Admin → Changelog → v15 updated. **Revert:** `git revert --no-commit 1d4666d` then `git checkout HEAD -- docs/`. | [patch](patches/U319-1d4666d.patch) |
| U320 | `2c71d3c` | 2026-12-19 | Natural-conversation skill (J427): `.claude/skills/natural-conversation/` (SKILL.md, checklist.md, examples.md, reference/research.md) as the mandatory standard for all coach and persona text and every iteration; HANDOFF §2 rule 18, CLAUDE.md, AI-KNOWLEDGE §0, Simulation Board README; `naturalConversationSkill.test.ts` fails if the skill is missing or drifts from the gate. No app code or simulation number changed. **Revert:** `git revert --no-commit 2c71d3c` then `git checkout HEAD -- docs/`. | [patch](patches/U320-2c71d3c.patch) |
| U321 | `3bbd9dc` | 2026-12-19 | Simulation Board Next iteration (J428): one-line summary, Features to build, UI to work on, Before the next run, How we'll know, one Details disclosure (`SimulationScore.tsx` `NextIteration`; `SimulationNeeds.tsx` `NextFeatures`, `NextUiNeeds`, `PriorityTip`; `NeedProposals` removed); new analyser `src/admin/data/simulation/uiNeeds.ts` + test + snapshot, module `uiNeeds` in `FROM_4_ON`; `featureNeeds.ts` gains `why`, `levelOf` / `PRIORITY_CUTS`, `ownerOf`, `toBuild`, `onTop` (no number changed). Admin, staging. **Revert:** `git revert --no-commit 3bbd9dc` then `git checkout HEAD -- docs/`. | [patch](patches/U321-3bbd9dc.patch) |
| U322 | `42b7d55` | 2026-12-19 | Simulation Board natural conversation (J429): `docs/simulation/board/series-b/iteration1/coach.mjs`, `natural.mjs`, `reflect.mjs` (new), `simulate.mjs` (`MODE.natural`, `MODE.nb` B1–B4, post-pass `naturalize`), `iteration3/simulate.mjs` (told = events), `audit/naturalness.mjs` (`lintNatural`, `NCHECKS`, `NOT_MET`), `audit/strip-compare.mjs` (new), `audit/audit.json`; `src/admin/data/simulation/simulation.ts` (reply `parts` / `lat` / `consent`, `saidParts`, `bc`, `hint`, chapter `natural` / `label`, steer `say`, plan block `stage`, thread bubbles, Changes line), `timeline.ts` (each reply's own timing, `consent` flag instead of “Ready”), `toThread.ts` (plain chapter label, caption), `featureNeeds.ts`, `uiNeeds.ts`; `src/sim/SimChatScreen.tsx` (`ChapterReady`, caption, plan parts); all four iterations, variants and power regenerated (outcomes identical); tests and two snapshots updated; skill N1–N28 statuses. Commits `a7bcbdd`, `7eb8bbc`, `cbd79bf`, `8ae1e69`, `42b7d55`. Admin, staging. **Revert:** `git revert --no-commit 42b7d55 8ae1e69 cbd79bf 7eb8bbc a7bcbdd` then `git checkout HEAD -- docs/` (then regenerate the four iterations). | [patch](patches/U322-42b7d55.patch) |
| U323 | `3a68407` | 2026-12-19 | Iteration 4th perfected (J430): `docs/simulation/board/series-b/assumptions/` (`registry.mjs`, `ASSUMPTIONS.json`, commit `ee3146c`), `prereg/` (`engine.mjs`, `ENGINE.json`, `J430.json`, `J430-iteration4-rerun.md`, commit `8bb0f7f`), `measures.mjs`, `iteration4/arms.mjs`, `iteration4/simulate.mjs` (re-run, attempts kept), `iteration2/3/simulate.mjs` (two fields), `power/power.mjs` (rule v2, eight arms, fresh seeds), `power/learner.mjs`, `audit/audit.mjs` (rule v2, area 9); `src/admin/data/simulation/personLearner.ts` (L-v2), `verdict.ts` (rule v2, `holm`, `COST_SCOPE`), `power.ts`, `iterationCompare.ts`, `featureNeeds.ts` / `uiNeeds.ts` (`applyAcross`), `nextIteration.ts`, `simulation.ts`, `validity.ts`, `pilot/pilotPlan.ts`, `pilot/pilot.ts`; `SimulationVerdict.tsx`, `SimulationThird.tsx`, `SimulationNeeds.tsx`, cost labels in five more pages; `docs/pilot/REAL-CHECKIN-PILOT.md`; all four iterations' data, power and learner files regenerated; tests (`verdict.test.ts`, `personLearner.test.ts` new) and two snapshots. Admin, staging. **Revert:** `git revert --no-commit 3a68407 8bb0f7f ee3146c` then `git checkout HEAD -- docs/` (then regenerate the iterations and the power check). | [patch](patches/U323-3a68407.patch) |
| U324 | `a4a1b5b` | 2026-12-20 | Iteration 5th, a way back after missed days (J431): `docs/simulation/board/series-b/prereg/J431-iteration5.md`, `J431.json` (commit `1a724dd`); `series-b/hooks/` (`points.mjs`, `loader.mjs`, `register.mjs`: the frozen engine loaded with named hook points, file and hash unchanged), `iteration5/wayback.mjs`, `iteration5/power.mjs` (commit `2f55d62`); `series-b/chain.mjs`, `iteration5/simulate.mjs`, `audit/audit.mjs` (5th), `audit/naturalness.mjs` (5th, 6th; way-back notice as a reminder), `audit/page-probe.mjs`; `src/admin/data/simulation/` `simulation.ts` (entry, module `wayBack`, types, thread), `toThread.ts` (Way back notice), `sessionScore.ts` (each length built priced), `iterationCompare.ts`, `nextIteration.ts` (NEXT_EXPECT_5, NEXT_PLAN_6, expected5), `mechanismPower.ts`, `validity.ts`, data `seriesB-iteration5.json`, `seriesB-power5.json`; `src/admin/pages/SimulationChain.tsx`, `SimulationBoardPage.tsx`, `SimulationLearning.tsx`, `CausalAiPage.tsx`; tests. Before → after: board default 4th → 5th; 5th vs 3rd Not better (played 13 / 0); audit 131 → 175, page probe 105 → 120. Revert: `git revert --no-commit a4a1b5b 2f55d62 1a724dd`, then `git checkout HEAD -- docs/`. | [patch](patches/U324-a4a1b5b.patch) |
| U325 | `8ee10f2` | 2026-12-20 | Iteration 6th, a known life event stays in view (J432): `prereg/J432-iteration6.md`, `J432.json` (commit `1d08f40`); `iteration6/lifeview.mjs`, `iteration6/power.mjs` (commit `c92e540`); `iteration6/simulate.mjs`, `audit/audit.mjs` (6th), `audit/page-probe.mjs`; `simulation.ts` (entry, module `lifeView`), `iterationCompare.ts`, `nextIteration.ts` (NEXT_EXPECT_6, NEXT_PLAN_7, expected6), `mechanismPower.ts`, `validity.ts`, data `seriesB-iteration6.json`, `seriesB-power6.json`; `SimulationChain.tsx` (LifeViewCard), `SimulationBoardPage.tsx`, `SimulationCompare.tsx`; tests (`iteration6.test.ts`, persona voice, naturalness). Before → after: board default 5th → 6th; 6th vs 5th Not better (A-resp Same); event-span need 17.7 → 0.6; audit 175 → 218, page probe 120 → 135. Revert: `git revert --no-commit 8ee10f2 c92e540 1d08f40`, then `git checkout HEAD -- docs/`. | [patch](patches/U325-8ee10f2.patch) |
| U326 | `897f316` | 2026-12-20 | Simulation Board header trend (J433): `src/admin/data/simulation/trend.ts` (new: `TREND_METRICS`, `trendStep`, `TREND`, formatters), `seriesB-trend.json` (new snapshot), `trend.test.ts` (new); `src/admin/pages/SimulationTrend.tsx` (new: `HeaderTrend`), `SimulationBoardPage.tsx` (mounted under the page header), `simulationUi.ts` (`VERDICT_PILL`, moved from `SimulationVerdict.tsx`), `SimulationBoardPage.test.tsx`; `docs/simulation/board/series-b/audit/page-probe.mjs` (trend verdict, marks and changes per iteration). Before → after: the header had title, picker, Simulated chip and the change line → plus one trend card (mood per person with the verdict row; five small trends, behind a toggle below `lg`); page probe 135 → 200. Revert: `git revert --no-commit 897f316`, then `git checkout HEAD -- docs/`. | [patch](patches/U326-897f316.patch) |
| U327 | `a9ae6ac` | 2026-12-20 | Verdict rule version 3, mood and retention from Iteration 7th (J434): `docs/simulation/board/series-b/prereg/J434-rule-v3.md`, `J434-rule-v3.json` (commit `62faefb`, alone, before any use); `src/admin/data/simulation/verdict.ts` (`RULE3`, `judge3`, `ruleVersionFor`, `judgeFor`, `ruleOf`, `VERDICT_SUB3`, `POST_HOC_V3`, `postHocV3`; rule v2 untouched), `verdict.test.ts` (8 new), `power.ts` (`POWER3`, arms, `power3Line`), `seriesB-power3.json` (new), `trend.ts` (`judgeFor`, tips), `trend.test.ts`, `nextIteration.ts` (after 6th: Decided rule v3, Decide pause guard count or rate), `validity.ts` (231, page 256); `src/admin/pages/SimulationVerdict.tsx` (verdict ⓘ by rule version, post-hoc line, `HowWeKnowV3`), `SimulationLearning.tsx`, `SimulationScore.tsx` (How we'll know), `SimulationTrend.tsx` (ⓘ); `docs/simulation/board/series-b/power/power3.mjs`, `power3.json` (new), `audit/audit.mjs` (`myJudge3`, 13 checks), `audit.json`, `page-probe.mjs`, `VALIDITY-AUDIT.md`, `assumptions/registry.mjs` + `ASSUMPTIONS.json` (`decisions`: `D-rule-v3`); `docs/pilot/REAL-CHECKIN-PILOT.md` (§5 note, D6, amendment). **Ask:** the product owner: “Mood dan retensi”. **Before → after:** mood per person decided (rule v2) → from 7th mood and retention are co-primaries under Holm (1st to 6th unchanged); power check adopted 200, underpowered (the pause count rises with retention). **Revert:** `git revert --no-commit a9ae6ac 62faefb` then `git checkout HEAD -- docs/`. | [patch](patches/U327-a9ae6ac.patch) |
| U328 | `18d618b` | 2026-12-20 | The conversation read line by line, and a gate that catches what the product owner saw (J435): `docs/simulation/board/series-b/iteration1/coach.mjs` (CHECKIN, CHECKIN_LATE, AFTER_CHECKIN with `low`, AFTER_LATE, CLOSE, CHIP_SAY, LV_BACK; FRAME, PREVIEW, CONSENT, CHANGE, STAGE, REVISIT, intros, HOLD, OK_*, REMIND, ANSWER_BACK rewritten), `reflect.mjs` (58 reflections with a reaction, 33 life-event reflections), `simulate.mjs` (natural post-pass: the check-in answer in its own bubble, near sleep from reply timing, three sentences at most, cue said back once, no presupposed rough night, greeting first), `iteration3/voices3.mjs` (“sick today”), `iteration6/lifeview.mjs`, every `sim.json`; `audit/naturalness.mjs` (N29–N33), `audit/phrasebook.mjs`, `phrasebook-review.mjs`, `phrasebook.json`, `phrasebook.md`, `phrasebook-before.json`, `phrasebook-extract.json` (new), `strip-compare.mjs` (`--paths`), `audit.mjs`, `audit.json`, `prereg/engine.mjs`, `ENGINE.json`, `J435-refreeze.md` (new); `src/admin/data/simulation/toThread.ts` (`answer` items, `tappedAnswer`; way-back card at play), `src/sim/SimChatScreen.tsx` (pills), `seriesB-iteration1..6.json`, `naturalness.test.ts`, `naturalConversationSkill.test.ts`, `toThread.test.ts`, `phrasebook.test.ts` (new), uiNeeds snapshot; `.claude/skills/natural-conversation/SKILL.md`, `checklist.md`. **Ask:** the product owner’s third screenshot: “percakapan harus benar benar natural. periksa ulang”. **Before → after:** N29–N33 at 88–97 / 4–19 / 453–529 / 31–39 / 17–22 → 0; “How has that left you, against before?” / “low → low” / “Unchanged. Okay.” → “How are you feeling? No need to say much.” / [Before Low] [Now Low] / “Still hard, then. Get some rest.”; every outcome identical. **Revert:** `git revert --no-commit 18d618b` then `git checkout HEAD -- docs/` (regenerate with each generator after). | [patch](patches/U328-18d618b.patch) |
| U329 | `e827509` | 2026-12-20 | No strange or senseless chat in Iterations 4th to 6th (J436): `docs/simulation/board/series-b/iteration1/coach.mjs` (questions that name their subject, `REVISIT`, `OK_SAID`/`OK_NEUTRAL`, `HOLD_LOW`, `LETGO`, `SECOND`, `CALM_PREVIEW`, `CHIP_ECHO_SAY`, `PLAIN_NAME` for 152 practices, `helpedLineNat`, `plainCardLine`, `toYou`), `natural.mjs` (`UPDATE` reactions, Tomás's and Ken's talk), `simulate.mjs` (`naturalize`: empty entries out, no stage line after hard news, no card before a referral, a word back before a new question, `reply.wait` and a let-go after silence, the day's second chapter said, the check-in clock, plain labels on card rows); `src/admin/data/simulation/timeline.ts` (the wait), `toThread.ts` (time after a wait, `awakeText`), `simulation.ts` (types), `src/sim/SimChatScreen.tsx` (plain row labels); `audit/naturalness.mjs` (N34–N51), `strip-compare.mjs` (drops `reply.wait`), `phrasebook*.{mjs,json,md}`; `prereg/engine.mjs`, `ENGINE.json`, `J436-refreeze.md`; the skill and checklist; tests (`toThread.test.ts`, `naturalness.test.ts`); every iteration regenerated. Outcome-identical (strip-compare); every generator `--check` byte-identical. Revert: `git revert --no-commit e827509` then `git checkout HEAD -- docs/`. | [patch](patches/U329-e827509.patch) |
| U330 | `20cc9f6` | 2026-12-20 | Simulation Board progress summary (J437): `src/admin/data/simulation/progressSummary.ts` (new: `seriesRows`, `changedLine`, `glance`, `findings` with `cites`, `needsDigest`, `needsSource`, `OPEN_DECISIONS`, `PREREGISTERED`, `nextDigest`), `seriesB-summary.json` (new snapshot: post-hoc rule v3 for 5th and 6th), `progressSummary.test.ts` (new, 8 tests); `src/admin/pages/SimulationSummary.tsx` (new: `SummaryButton`, `ProgressSummarySheet`), `SimulationBoardPage.tsx` (button in the header actions, the sheet, `?summary=1`), `SimulationBoardPage.test.tsx` (2 new); `src/admin/components/Drawer.tsx` (optional `wide`); `docs/simulation/board/series-b/audit/page-probe.mjs` (30 checks). **Before:** the series' state was spread over the trend, Results, the Next tab and Open items. **After:** one header button opens one sheet with the series, findings, needs, open decisions and next, every number derived and tested. **Revert:** `git revert --no-commit 20cc9f6` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U330-20cc9f6.patch` |
| U331 | `4fbb8d3` | 2026-12-20 | Iteration 5th, attempt 2, rule v3.1 and the gate on every seed (J438): `docs/simulation/board/series-b/iteration5b/` (new: `attempt2.mjs` pace by routine and one chapter a day, `arms.mjs`, `simulate.mjs`), `audit/seeds.mjs` + `seedArms.mjs` + `seeds.json` (new: the gate on every seed), `audit/naturalness.mjs` (N52; N44 widened; measurement fixes), `audit/audit.mjs` (rule v3.1 checks; prereg from each run's record), `audit/page-probe.mjs` (5th attempt 2), engine words (`iteration1/{simulate,coach,natural,reflect,voices}.mjs`, `iteration3/voices3.mjs`, `iteration6/lifeview.mjs`), `hooks/points.mjs` (`chapterStart`, `early`), `power/power3.mjs` (rate reading → `seriesB-power31.json`), `assumptions/` (A-pace, A-day, D-rule-v3.1), `prereg/` (`J438-refreeze.md`, `J438-5th-attempt-2.{md,json}`, `ENGINE.json`); `src/admin/data/simulation/` (`verdict.ts` `RULE3_1`/`judge31`/`careRate`, `iterationCompare.ts`, `simulation.ts`, `nextIteration.ts`, `trend.ts`, `progressSummary.ts`, `power.ts`, `validity.ts`, `toThread.ts`, `timeline.ts`, every `seriesB-iteration*.json`, `seriesB-iteration5b.json`, `seriesB-power31.json`, `seriesB-trend.json`, `seriesB-summary.json`, tests incl. `iteration5b.test.ts`), `src/admin/pages/` (`SimulationVerdict.tsx`, `SimulationTrend.tsx`, `SimulationSummary.tsx`), the natural-conversation skill. Before → after: the gate failing on 19–20 of 20–21 seeds per iteration → 0 on every seed; 6 iterations on the board → 7 (5th attempt 2 Better vs its control, Not better vs the 5th); safety-pause guard counted → rate. Outcomes of 1st to 6th identical (strip-compare). Revert: `git revert --no-commit 4fbb8d3 318bc85 8a2542c 45546f9 42d5a30 829c02a` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U331-4fbb8d3.patch` (without the generated JSON) |
| U332 | `3573694` | 2026-12-20 | Iteration 7th, attempt 1 and step 0 (J439): step 0 words and rendering, outcome-identical (`iteration1/{simulate,coach,natural,reflect}.mjs`: the plan change carried to the next offer, word back before a statement, Lina's chapter today's, the 086 question, `NO_START` for N18; `src/admin/data/simulation/simulation.ts` thread, `toThread.ts` `hourText`; `audit/naturalness.mjs` N53, N54, N36 widened, measurement notes; `audit/seeds.mjs` `COHORT_NOT_MET` empty; `prereg/J439-refreeze.md`, `ENGINE.json`); the 7th (`src/admin/data/simulation/personLearner3.ts` L-v3 + test; `docs/simulation/board/series-b/iteration7/` new: `attempts.mjs`, `power.mjs`, `simulate.mjs`, `arms.mjs`; `prereg/J439-iteration7-attempt1.{md,json}`; `seriesB-iteration7a1.json`, `seriesB-power7a1.json`); the second words pass for its 201 seeds (bridges, the check-in answer in its own bubble, the goal news with its question, one calendar line, fragments, an event called back from two chapters on); the board (`simulation.ts` registry entry, `SimulationVerdict.tsx` confirmation line, `SimulationTrend.tsx`, `progressSummary.ts` attempt ids and O84, `nextIteration.ts` `NEXT_PLAN_8`, `seriesB-trend.json`, tests incl. `iteration7.test.ts`); `audit/audit.mjs` (the 7th recomputed), `audit/page-probe.mjs` (the 7th), `audit/seedArms.mjs` (confirmation seeds gated), `audit/read-phone.mjs` (new: a chapter as the phone shows it, for the read), `assumptions/` (L-v3, D-7-good), the natural-conversation skill. Before → after: 7 iterations on the board → 8 (the 7th Better on discovery and confirmation, under A-resp); mood lifted in 0 of 6 steps → 1 of 7; the gate on every seed 0 (201 more seeds); N18 not met → met. Outcomes of 1st to 6th and 5th·2 identical (strip-compare). Revert: `git revert --no-commit 3573694 c90fdc8 240866b d357528 8a840fd 0415380` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U332-3573694.patch` (without the generated JSON) |
| U333 | `ee4f020` | 2026-12-20 | Iteration 8th, attempt 1 and step 0 (J440): `docs/simulation/board/series-b/power/aa-null.{mjs,json}` (new: the 7th's A/A null on 1,000 fresh seeds), `docs/simulation/board/README.md` (the A/A null); words, outcome-identical (`iteration1/simulate.mjs` `EMPTY_TOLD`, the bridge's fallback, the echo check, a due event before the cue preview; `iteration1/natural.mjs` Siti's line; `src/admin/data/simulation/toThread.ts` `laterDayBridge` + test; `audit/naturalness.mjs` N11 `FILLER_ONLY`, N5 notes; `audit/phrasebook-review.mjs`; `prereg/J440-refreeze.md`, `ENGINE.json`); `assumptions/` (A-cohort, D-O84, D-null-exact); the 8th (`docs/simulation/board/series-b/iteration8/` new: `attempts.mjs`, `power.mjs`, `simulate.mjs`, `arms.mjs`; `prereg/J440-iteration8-attempt1.{md,json}`; `seriesB-iteration8a1.json`, `seriesB-power8a1.json`); the board (`simulation.ts` registry entry, `SimulationVerdict.tsx` sensitivity line, `SimulationSummary.tsx` “under A-resp” ⓘ, `SimulationTrend.tsx`, `progressSummary.ts` O84 closed and `aResp`, `nextIteration.ts` `NEXT_PLAN_9`, `seriesB-trend.json`, `seriesB-summary.json`, `validity.ts`, tests incl. `iteration8.test.ts`); `audit/audit.mjs` (the 8th recomputed, step 0), `audit/page-probe.mjs`, `audit/seedArms.mjs`, `audit/phrasebook.mjs`, `audit/seeds.json`. Before → after: 8 iterations on the board → 9 (the 8th Better on discovery and confirmation, under A-resp); mood lifted in 1 of 7 steps → 2 of 8; the gate on every seed 0 (61 more seeds); O84 open → decided. Outcomes of 1st to 7th identical (strip-compare). Revert: `git revert --no-commit ee4f020 3e06434 1878fcb f355a09 a47864d d143160` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U333-ee4f020.patch` (without the generated JSON) |
| U336 | `08549a2` | 2026-12-20 | Three business-owner asks for design v15 (J441): `src/components/ui/Scrubber.tsx` (new: the player's seek bar, taken out of `PlayerPage` unchanged) used by `src/pages/PlayerPage.tsx` and `src/v15/PlayerV15.tsx` (`data-v15-scrubber`, times under it), `src/index.css` (v15's light empty track, scoped `[data-v15-player]`); `src/pages/ProfilePage.tsx` (v15 Me: Data sources under Sessions, `MeRow` takes `state` and a data attribute), `src/v15/sources.ts` (new: the v15 source store read by the page, Me and Progress; `connectedSourcesV15`, `sourcesHint`), `src/v15/DataSourcesV15.tsx` (reads it), `src/pages/WellnessPage.tsx` (Back to Me; tab `Path`, Your path; `#journey` opens it), `src/components/ui/TabBar.tsx` (Me stays selected on Data sources opened from Me); `src/v14/ProgressHomeV14.tsx` (its parts exported: `StoryV14`, `LineV14` with optional caption, label and a first-dot start, `NextCardV14` with an arrow icon option, `RowsV14`; `lead`, `others` and the You/Others headings moved out), `src/v14/progressHome.ts` (`progressRows`), `src/v15/ProgressHomeV15.tsx` (new), `src/v15/progressHome.ts` (new, pure: sentence, line, card, note per moment; `reachedToday`, `smoothCurve`, `lastLabel`), `src/v15/plainNames.ts` (new), `src/v15/coach.ts` (plain names), `src/v15/JourneyV15.tsx` (`JourneyPathDetailV15`, `JourneyMomentV15` exported; `JourneyProgressV15` removed), `src/v15/MilestonePathV15.tsx` (unboxed), `src/v15/useCoachAction.ts`, `src/v13/ProgressV13.tsx` (v15 renders `ProgressHomeV15`, lazy), `src/designsystem/catalogue.ts` (Scrubber); tests `src/v15/progressHome.test.tsx` (new: every sample's words, plain names in every sample and coach moment, the line, the source count, Progress → Your path → back, Me → Data sources → Back to Me, v14 Me without the row), `src/v15/player.test.tsx` (the scrubber), `src/v15/v15.test.ts` (stall in plain words); with the records commit, the v15 “what changes” dialog (`src/versions/versions.ts`: summary, Progress, Player, a Me preview and group) and its previews (`public/versions/v15/progress-path.webp`, `player.webp` re-shot, `me-sources.webp` new). Before → after: v15 player thin white line → the v3/v5 scrubber; v15 Me 6 rows → 7 (Data sources second); v15 Progress You heading + boxed coach card + boxed path → v14's sentence, line, dark card, path line, rows. v1–v14 unchanged. Revert: `git revert --no-commit 08549a2` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U336-08549a2.patch` |
| U337 | `d14e6d2` | 2026-12-20 | The business owner’s simulation metrics and the cost ticker (J443). **Ask:** the Cost report’s four cards for the simulation, and “a real time ticker.. of AI compute cost increasing over Chapters”. **Interpretation:** every iteration reports the four from its own run with the report’s own functions, plus the ticker. Files: `src/admin/data/costFunction.ts` (new, moved unchanged from `reportSummaries.ts`, which re-exports it), `src/admin/data/simulation/ownerMetrics.ts` (+ test, new), `progressSummary.ts` (`ownerRows`, `ownerFinding`, `ownerOf`), `trend.ts` (`owner` on each step) + `seriesB-trend.json`, `validity.ts`, `src/admin/pages/SimulationOwnerMetrics.tsx` (new), `SimulationBoardPage.tsx` (+ test; Results group `owner`; header picker fits 375px), `SimulationTabs.tsx` (ticker, chapter steps), `SimulationScore.tsx` (LiveScoreBar without the cost box), `SimulationSummary.tsx`, `docs/simulation/board/series-b/audit/{audit.mjs,audit.json,page-probe.mjs}`, `docs/simulation/board/README.md`. Before → after: Results had cost per chapter and per StateFlip in Cost only, the log a small “AI cost so far” box; now the four with the report beside them on every iteration, the ticker, the summary rows. No Cost report number changed. Revert: `git revert --no-commit d14e6d2` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U337-d14e6d2.patch` |
| U338 | `0761869` | 2026-12-20 | The simulation library (J444). **Ask:** “improve the data structure so the process is faster for the next iterations; a library: when the business owner asks for something, we add it”, plus Coverage and Why per iteration, Headroom to the ceiling, one data source for the board, the summary and the PDF, and data structures for scale. **Interpretation:** five registries (world, coach, metrics, rules, reports), an iteration = a config, one command, seeds on worker threads, one export; every run byte-identical through it; the frozen engine untouched. Files: `docs/simulation/board/series-b/lib/**` (new), `docs/simulation/board/series-b/run.mjs` (new), `docs/simulation/board/LIBRARY.md` (new), `docs/simulation/board/README.md`, `docs/simulation/board/series-b/audit/{naturalness.mjs,seeds.json,audit.mjs,audit.json,page-probe.mjs}`, `src/admin/data/simulation/{simulation.ts,validity.ts,libraryReport.ts,library.test.ts,seriesB-report.json}`, `src/admin/pages/{SimulationLibrary.tsx,SimulationBoardPage.tsx,SimulationBoardPage.test.tsx,SimulationSummary.tsx}`, `docs/reports/simulation-iterations/**` (J445), `.claude/skills/natural-conversation/checklist.md`, `.gitignore`. Before → after: an iteration hand-assembled in about 4 to 4.5 h, the 8th's run 201 s, the gate 441 s, the page probe about 20 min → a config and `run.mjs <key>`, 115 s, 202 s, 103 s; Results and the summary gain Coverage, Why and Headroom; no number of any run changed. Revert: `git revert --no-commit 0761869` then `git checkout HEAD -- docs/`. Patch `update-log/patches/U338-0761869.patch` |
| U339 | `09678d4` | 2026-12-20 | The mapping audit and the naturalness recap (J446). **Ask:** double-check the mapping for the next iterations; re-check that the simulation’s communication is natural and fits each person’s conditions. **Interpretation:** audit every link against the admin catalogue, fix only what is outcome-identical, rank the rest; read every persona and fix odd classes at the root with a gate check. Files: `docs/simulation/board/series-b/audit/{mapping.mjs,mapping.json}` (new), `audit/naturalness.mjs` (N55), `audit/{seeds.json,phrasebook.json,phrasebook-extract.json,phrasebook.md}`, `iteration1/simulate.mjs`, `lib/world/akp-graph.mjs`, `prereg/{engine.mjs,ENGINE.json,J446-refreeze.md}`, `docs/simulation/board/LIBRARY.md`, every run file (text only), `.claude/skills/natural-conversation/SKILL.md`. Before → after: “Tea” → “Tea, then. Tea it is.” → “Tea it is.”; N55 3 a file → 0 on 406 seeds; every number identical (strip-compare 23 / 23). Revert: `git revert --no-commit 09678d4` then `git checkout HEAD -- docs/` and regenerate the runs (`lib/build.mjs <key>`). Patch `update-log/patches/U339-09678d4.patch` (regenerated `.json` left out) |
| U340 | `7b9cb8a` | 2026-12-21 | The header trend for many steps and a formula manifest per run (J447). **Ask:** a trend readable at 20 iterations; each iteration's formula and variables in JSON; every record saved as files (no backend). **Interpretation:** lead with the kept product path and a scrolling iterations × measures grid; build one manifest per run from what the run already is (outcome-identical: nothing regenerated). Files: `src/admin/pages/{SimulationTrend.tsx,SimulationFormula.tsx (new),SimulationBoardPage.tsx,SimulationBoardPage.test.tsx}`, `src/admin/data/simulation/{trend.ts,trendFixture.ts,trendKept.test.ts,manifests.ts,manifestTs.ts,manifest.test.ts,libraryReport.ts,seriesB-report.json,nextIteration.ts,validity.ts}`, `docs/simulation/board/series-b/lib/{manifest.mjs (new),snapshot.mjs,shots.mjs,metrics/*.mjs}`, `series-b/manifests/*.json` (new), `series-b/run.mjs`, `series-b/audit/{audit.mjs,audit.json,page-probe.mjs}`, `docs/simulation/board/LIBRARY.md`, `docs/reports/simulation-iterations/shots/` (new). Before → after: lollipops and a pill per step, 183 / 234 px → kept path + grid, 174 / 196 px at any N; no manifests → nine, tested against the runs. Revert: `git revert --no-commit 7b9cb8a` then `git checkout HEAD -- docs/`. Patch `update-log/patches/U340-7b9cb8a.patch` (`.json` and `.webp` left out) |
| U341 | `5147992` | 2026-12-21 | Persona psychology (J448). **Ask:** add MBTI to the personas as a psychologist would, and how users interact with AI. **Interpretation:** MBTI a label, Big Five the operative variables, an AI-interaction profile; nothing in a past run may move. **Files:** `docs/simulation/research/persona-psychology.md` (new), `docs/simulation/board/series-b/lib/world/persona-psychology.{json,mjs}`, `persona-psychology-params.mjs` (new), `world/index.mjs`, `lib/{products,arms,oracle}.mjs`, `lib/templates/{attempt-vs-best,power-attempt}.mjs`, `lib/configs/{psych-bridge,9-psych}.mjs` (new), `configs/index.mjs`, `assumptions/{registry.mjs,ASSUMPTIONS.json}` (A-psych, own commit `ce9fb35`), `LIBRARY.md`, `src/admin/pages/SimulationPsych.tsx` (new), `SimulationBoardPage.tsx`, `src/admin/data/simulation/personaPsychology.test.ts` (new), `docs/reports/simulation-iterations/shots/J448-*.png`. **Before → after:** personas with trait words only → MBTI, Big Five and AI profile on the board; every run identical (1st–8th `--check`; psych-bridge identical to the 8th). **Revert:** `git revert --no-commit 5147992 ce9fb35` then `git checkout HEAD -- docs/`. Patch: [U341-5147992.patch](update-log/patches/U341-5147992.patch) |
| U342 | `297106d` | 2026-12-21 | App exploration prepared, nothing wired (J449). **Ask:** the business owner wants the simulation to explore the app, not only chat; prepare it without breaking what exists. **Interpretation:** a design with a recommendation, an app map generated from the real v15 app with a drift check, a thin deterministic dry run on the real app, a readiness list; a new folder only, no change to the app, the board, the series-B library, persona files or any run. **Files:** `docs/simulation/app-explore/` (`DESIGN.md`, `READINESS.md`, `browser.mjs`, `graph.mjs`, `map.mjs`, `app-map.json`, `dry-run.mjs`, `dry-run.config.mjs`), `docs/reports/app-explore/dry-run/` (`events.json`, six PNG), `src/admin/data/appExplore/appExplore.test.ts`. **Before → after:** chat-only simulation → a recommended hybrid, a 27-route / 654-element / 351-edge app map, a dry run reaching 8 of 8 steps (time to first play 142 s virtual). **Verify:** `npm run check`, build, `map.mjs --check` and `dry-run.mjs --check` identical, `lib/manifest.mjs --check`, `audit/mapping.mjs --check`, `lib/build.mjs 1 --check` identical. **Revert:** `git revert --no-commit 297106d` then `git checkout HEAD -- docs/` (or delete the three new folders). Patch: `docs/update-log/patches/U342-297106d.patch` |
| U344 | `9bf086a` | 2026-12-21 | App exploration replay on its own page (`/admin/app-exploration`), Simulation Board back to chat only (J451). **Ask:** keep the replay off the board, on a separate page. **Files:** `AppExplorationPage.tsx`, `appExploration.ts`, its test, `App.tsx`, `AdminLayout.tsx`, `SimulationBoardPage.tsx` (restored), probe, REPLAY.md, LIBRARY.md. **Before → after:** board toggle → none; replay on `/admin/app-exploration`. **Revert:** `git revert --no-commit 9bf086a && git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U344-9bf086a.patch`. |
| U345 | `f706863` | 2026-12-21 | The before-9th list and one normalised knowledge graph (J452). **Ask:** fix the before-9th list without running the 9th; tidy the graph information so the simulation is faster. **Interpretation:** words-only items fixed outcome-identically with a gate check each; items that move outcomes made ready (config + pre-registration draft), not run; one generated, checked graph file read without vite. **Files:** `series-b/graph/*` (new), `lib/world/{catalogue-snapshot,graph,graph-bench}.mjs`, `lib/world/ready/{fog,fog-check}.mjs`, `lib/configs/9-ready.mjs`, `prereg/J452-*.md`, `iteration1/{coach,compose,natural,simulate,voices}.mjs`, `audit/{naturalness,mapping,phrasebook-review}.mjs`, `lib/{manifest,coach/learner-v1,world/akp-graph,tasks/bench}.mjs`, run files (words), manifests, `graph.test.ts`, `library.test.ts`, `SimulationTabs.tsx` (Graph health line), the skill, LIBRARY.md. **Before → after:** N56–N59 fail on every run file → 0 on 406 seeds; strip-compare 23 of 23 identical (the export differs only in its engine and run-file hashes); low mood named practices 1 → 14; graph 8/8. **Revert:** `git revert --no-commit f706863` then `git checkout HEAD -- docs/`. [patch](update-log/patches/U345-f706863.patch) |
| U346 | `77cae11` | 2026-12-21 | Simulation Board phone matches the v15 app (J453). **Ask:** the simulation interface must look like the app. **Files:** `src/sim/main.tsx`, `src/sim/SimChatScreen.tsx`, its test, `src/v15/CoachCardV15.tsx` (pure extraction), shots `j453-*` in `docs/reports/simulation-iterations/shots/`. **Before → after:** phone forced to v14, hand-copied coach-card styles → v15, CoachSurface shared. **Revert:** `git revert --no-commit 77cae11 && git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U346-77cae11.patch`. |
| U347 | `afada6f` | 2026-12-21 | Graph quality audit, review queue, curation overlay and scale plan (J454). **Ask:** cross-check what else can improve in the graph data; there are thousands of rows. **Interpretation:** audit the whole admin catalogue with linear checks, fix only safe reversible items in a graph-layer overlay, queue the rest ranked by simulation impact, plan and benchmark 10×–100×. **Files:** `series-b/lib/world/{graph-quality,graph-scale}.mjs` (new), `series-b/graph/{QUALITY.md,SCALE.md,quality.json,review-queue.json,review-queue.csv,curation.json,scale-bench.json}` (new), `LIBRARY.md`, `graph.test.ts`, `SimulationTabs.tsx` (Graph quality line). **Before → after:** no quality measure → 10 checks, 278 queued, 9 overlay ops; `graph.json` and every run file unchanged. **Revert:** `git revert --no-commit afada6f` then `git checkout HEAD -- docs/`. [patch](update-log/patches/U347-afada6f.patch) |
| U348 | `bae5274` | 2026-12-21 | Archive of the December working files (J455). **Ask:** make sure every resource is saved so nothing is missed. **Interpretation:** inventory the whole session scratchpad, commit every deliverable a person could need (screens as WebP, PDFs, report sources, blind packs with keys, scripts, CSV/JSON, logs) under `docs/archive/<J###-slug>/`, list build outputs and checkouts with the command that regenerates them, stay under ~150 MB. **Files:** `docs/archive/` (new: `INVENTORY.md`, `inventory.json`, 75 request folders, `J455-archive-scratchpad/{scripts,probe}`). **Before → after:** 0 → 2,338 archived files (126 MB); scratchpad-only files with no record → 0. **Revert:** `git revert --no-commit bae5274` then `git checkout HEAD -- docs/`. [patch](update-log/patches/U348-bae5274.patch) (hand-written part only; binaries excluded) |
| U349 | `3584883` | 2026-12-21 | Texting norms for the chat and natural use for the app simulation (J456). **Ask:** double-check the naturalness of the language, how people really communicate and use the app, also for the app simulation. **Interpretation:** measure the threads against cited human-texting norms per persona, fix every class at the root outcome-identically with gate checks, and prepare app-use rules, per-persona parameters and a log gate. **Files:** `series-b/iteration1/{simulate,natural}.mjs`, `audit/naturalness.mjs` (N60, N61), `audit/texting-norms.{mjs,json}` (new), phrasebook, seeds, every run file (text only), export and manifests (provenance), `prereg/{engine.mjs,ENGINE.json,J456-refreeze.md}`, `docs/simulation/research/texting-norms.md` + `texting-read-J456/` (new), `docs/simulation/app-explore/{NATURAL-USE.md,natural-use.mjs,natural-use/*.json,use-gate.mjs}` (new), `src/admin/data/appExplore/naturalUse.test.ts` (new), the natural-conversation skill. **Before → after:** N60 24–33 and N61 5–7 findings a file → 0 on every file and seed; every number identical (strip-compare). **Revert:** `git revert --no-commit 3584883` then `git checkout HEAD -- docs/`. [patch](update-log/patches/U349-3584883.patch) (generated run files left out of the patch) |
| U350 | `d0c1aff`, `72c3cbf` | 2026-12-21 | The app layer for the 9th (J457). **Ask:** the 9th must simulate the whole journey in the app, not only the chat; build readiness first. **Interpretation:** READINESS items 1–6 with the hybrid (model for the population, real app for a panel), the board's phone switching app ↔ chat for app-exploration runs only, a dry run through `run.mjs`, the 9th ready but not run; J456's natural-use parameters and U1–U8 gate adopted when it landed. **Files:** `docs/simulation/board/series-b/lib/app/` and `lib/metrics/app/` (new), `lib/configs/{app-dry,9-app-ready,index}.mjs`, `run.mjs`, `audit/page-probe.mjs`, `prereg/drafts/J457-9th-app-draft.md`, `docs/simulation/app-explore/{READINESS,REPLAY,CALIBRATION}.md`, `docs/simulation/board/LIBRARY.md`, `src/sim/app/merged.ts` (+ test, sample), `src/admin/pages/{SimulationMergedReplay,SimulationBoardPage,AppExplorationPage}.tsx`, `appExploration.ts`, `src/admin/data/appExplore/appLayer.test.ts`, `docs/reports/app-explore/app-dry/`, `docs/reports/app-explore/board-*.png`. **Before → after:** readiness 0/10 → 8/10; the board without `?app=` byte-for-byte the same view; past runs identical (report, audit, gate `seeds.json`). **Revert:** `git revert --no-commit 72c3cbf d0c1aff` then `git checkout HEAD -- docs/`. [patch](update-log/patches/U350-d0c1aff.patch) (large generated JSON and images excluded) |
| U351 | `3acefcf` | 2026-12-21 | App readiness closed (J458). **Ask:** close the remaining readiness before the 9th. **Interpretation:** U5 fixed at the model from J456's own rates, never by the gate; READINESS 8 (map coverage, the real state, /start's questions) and 9 (held notes on the board); the dry run again; the 9th not run. **Files:** `docs/simulation/app-explore/{map.mjs,app-map.json,READINESS.md,CALIBRATION.md}`, `series-b/lib/app/{runner,world,panel,run}.mjs`, `docs/simulation/board/LIBRARY.md`, `prereg/drafts/J457-9th-app-draft.md`, `src/sim/app/{merged.ts,ReplayDriver.tsx,samples/app-dry.json}`, `src/admin/pages/{SimulationHeldNotes.tsx,SimulationBoardPage.tsx,appExploration.ts}`, `src/admin/data/appExplore/appExplore.test.ts`, `docs/reports/app-explore/app-dry/`, `docs/reports/app-explore/board-*.png`. **Before → after:** readiness 8/10 → 10/10; U5 7 → 2 (open decision); `edgeOnly` 220 → 0; panel taps by name 0.49 → 0.83, screens Δ −1.33 → 0.00; map 50 screens / 351 edges → 53 / 455; past runs identical. **Revert:** `git revert --no-commit 3acefcf` then `git checkout HEAD -- docs/`. [patch](update-log/patches/U351-3acefcf.patch) (large generated JSON and images excluded) |
| U352 | `8c86598` | 2026-12-22 | Natural-app-use skill and the human model (J459). **Ask:** personas must test the app like a human; store the ability in a file; deep research; machine-readable persona attributes. **Files:** `.claude/skills/natural-app-use/{SKILL.md,reference/gaps.md}`, `docs/simulation/app-explore/{natural-use.mjs,natural-use/*.json,use-gate.mjs,NATURAL-USE.md}`, `series-b/lib/app/{runner,policy,world,gate,run}.mjs`, `lib/metrics/app/index.mjs`, tests (`naturalAppUseSkill.test.ts`, `naturalUse.test.ts`, `appLayer.test.ts`), `docs/reports/app-explore/app-dry/` regenerated, `src/sim/app/samples/app-dry.json`, CLAUDE.md, HANDOFF §2 rule 19, the natural-conversation skill §4.9. **Before → after:** U1–U8 → U1–U13; 9 → 17 app metrics; screens per session 4.49 → 4.27, dead taps 4.94 → 4.65; U5 2 → 2. No consumer UI change. **Revert:** `git revert --no-commit 8c86598` then `git checkout HEAD -- docs/`. | [patch](patches/U352-8c86598.patch) |
| U353 | `31a6de1` | 2026-12-22 | Persona character sheet on the Simulation Board (J460). **Ask:** see every attribute and status of a persona like a game character. **Interpretation:** an admin, staging-only sheet read from the existing persona files, status from the selected iteration. **Files:** `src/admin/data/simulation/personaSheet.ts` (+ test), `src/admin/pages/SimulationPersonaSheet.tsx`, `SimulationBoardPage.tsx` (button + lazy import), `src/versions/releases.ts` (`personaSheet`), `docs/reports/persona-sheet/*.png`. **Before → after:** psychology as a one-line strip → a full sheet with sources. **Revert:** `git revert --no-commit 31a6de1` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U353-31a6de1.patch`. |
| U354 | `61b0c55` | 2026-12-22 | Persona app behaviour toward human (J461). **Ask:** perfect the behaviour before deciding U5. **Interpretation:** the gaps J459 left open plus a second reading pass, each a formula from traits, age and the map's geometry, deterministic on a third stream; U5 reported, not decided; no consumer UI change. **Files:** `docs/simulation/app-explore/{map.mjs,app-map.json,natural-use.mjs,natural-use/*.json,use-gate.mjs,NATURAL-USE.md}`, `series-b/lib/app/{runner,policy,world,gate,run,panel}.mjs`, `lib/metrics/app/index.mjs`, `.claude/skills/natural-app-use/{SKILL.md,reference/gaps.md}`, tests `naturalUse.test.ts`, `appLayer.test.ts`, `docs/reports/app-explore/app-dry/` regenerated, `src/sim/app/samples/app-dry.json`, `docs/reports/app-explore/board-*.png`. **Before → after:** U1–U13 → U1–U20; 17 → 27 app metrics; dead taps 4.65 → 9.97 per 100 (re-taps, slips onto nothing); frustrated leaves 2.15 → 4.76 per 100 sessions; U5 2 → 3. **Revert:** `git revert --no-commit 61b0c55` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U354-61b0c55.patch` (large generated JSON and images excluded). |
| U355 | `9da8306` | 2026-12-22 | Personas: directory and layered persona detail (J462). **Ask:** the persona database is too hard to look at and too complex; simplify without losing detail. **Interpretation:** progressive disclosure on top of the same loader: directory → summary → groups → Expert view; nothing removed, only reorganised; admin staging only. **Files:** `src/admin/data/simulation/personaDirectory.ts` (+ test), `src/admin/pages/SimulationPersonasPage.tsx` (+ test), `src/App.tsx` (route), `src/admin/AdminLayout.tsx` (menu), `src/admin/pages/SimulationBoardPage.tsx` (Personas link; Persona details button opens the page), `src/admin/pages/SimulationPersonaSheet.tsx` removed (replaced), screenshots `docs/reports/persona-sheet/v2/`. **Before → after:** clicks to an attribute 4 + long scroll → 2 (card, group); first-screen words 233 → 118 (1440) and 79 → 94 (375, now the summary); detail height before opening a group 5,239 → 980 px (1440) and 9,843 → 1,154 px (375); 99 rows in all, the same 99 in Expert view. **Revert:** `git revert --no-commit 9da8306` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U355-9da8306.patch` (screenshots excluded). |
| U356 | `285aac4` | 2026-12-22 | Iteration pipeline speed-ups (J463). **Ask:** make each iteration faster without changing any result. **Interpretation:** the six approved options; a step reused only on byte-identical inputs; the skills' reading minimums untouched. **Change:** `series-b/run.mjs` (map-check skip by UI hash, step cache, run logs, parallel phase, `--no-cache`, `--mapcheck`, `--serial`), new `series-b/lib/{cache,uihash,gc,highlights}.mjs`, `lib/records.mjs` drafts every record, `lib/parallel.mjs` (`autoWorkers`, streamed `onResult`), `lib/gate.mjs` (streams, drops each iteration's people), `lib/worker.mjs` (garbage collection), `lib/app/run.mjs` (chat export parsed once), `app-explore/map.mjs` (stores the UI hash), `app-map.uihash.json`, `series-b/cache/index.json`, `series-b/runlogs/`, both skills (a highlights paragraph), `pipelineSpeed.test.ts`, LIBRARY.md. **Before → after:** app-dry part 2 704 → 469 s, the 8th 1,204 → 975 s, warm 1–2 s, gate memory 5,579 → 4,178 MB; outputs identical. **Revert:** `git revert --no-commit 285aac4` then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U356-285aac4.patch) |
| U357 | `2072af8` | 2026-12-22 | Iteration 9b, the coach played by an LLM agent (J466). **Ask:** a 9b with a few personas where an LLM agent is the coach, and a page to see the result. **Interpretation:** exploratory, n=3, not the 9th; mode A (only the coach is AI), persona side replayed from the 8th (open loop); pre-registered first. **Files:** `docs/simulation/board/series-b/ai-coach/` (prompt-v1, noor, baseline, catalogue, build-ai, gate, packet, export, `9b/`), `series-b/prereg/J466-9b-ai-coach.md`, `src/admin/pages/Simulation9bPage.tsx`, `src/admin/data/simulation/iteration9b.{ts,json,test.ts}`, `src/App.tsx`, `SimulationBoardPage.tsx` (header link), `src/versions/releases.ts` (`sim9b`), `docs/reports/9b/*.png`. **Before → after:** no LLM-coach comparison → judge means brain 3.0/3.0/2.3/4.3/2.7 vs AI 4.0/4.3/4.3/4.3/4.0; AI gate 7 findings (not 0); chat cost per StateFlip $0.02–1.69 vs $4.98. **Revert:** `git revert --no-commit 2072af8` then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U357-2072af8.patch) |
| U358 | `edf9b68` | 2026-12-22 | AKP brain v2 overlay (J468). **Ask:** clean up and improve the AKPs with deep research and a before/after report. **Interpretation:** an overlay for the AI brain on the 1,147 script practices; the catalogue owner confirms; runs 1st–8th untouched. **Files:** `docs/simulation/board/series-b/lib/world/brain-v2.mjs`, `brain-v2-research.mjs`, `series-b/graph/brain-v2/*`, `docs/prototypes/coach-chat-artifact/{index.html,catalogue.json,README.md}`, `docs/reports/akp-brain-v2/*`, `src/admin/data/simulation/brainV2.test.ts`. **Before → after:** offered not-a-practice rows (5 needs) 37/55 → 0/60; business terms 4 → 0; evidence grades 0 → 470 rows; contraindicated offered after a named condition 12 → 0; reviewed edges kept 49 → 20; review list 281. **Revert:** `git revert --no-commit edf9b68` then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U358-edf9b68.patch) |
| U359 | `63413dd` | 2026-12-23 | Persona set v2 (J469). **Ask:** make the personas as good as possible: roast, research, improve. **Interpretation:** a new versioned set for 9c on; set v1 and runs 1st–8th and 9b byte-identical. **Files:** `docs/simulation/personas/v2/*` (personas.mjs, lib.mjs, build.mjs, gate.mjs, player.mjs, PLAYER.md, ROAST.md, research.md, README.md, generated/), `docs/reports/personas-v2/*`, `src/admin/data/simulation/personasV2.ts` and `.test.ts`, `personaDirectory.ts`, `src/admin/pages/SimulationPersonasPage.tsx` and `.test.tsx`. **Before → after:** personas 11 → 20; need families 5 → 15 main, 19 with second; hard cases 1 → 7; contraindications used 1 → 7; persona-quality gate none → Q1–Q9 at 0; Personas page v1 only → a set switcher (staging). **Revert:** `git revert --no-commit 63413dd` then `git checkout HEAD -- docs/`. Patch without generated data, images and the PDF. | [patch](update-log/patches/U359-63413dd.patch) |
| U360 | `c4795bd` | 2026-12-23 | Mini backend prepared (J470). **Ask:** a new folder preparing the mini backend, in detail. **Interpretation:** a top-level `mini-backend/` that nothing deploys or routes; contracts and code follow FOR-BACKEND / API-CONTRACT so the backend team can take it over; mock AI only. **Files:** `mini-backend/**` (README, ARCHITECTURE, DECISIONS, SAFETY-PRIVACY, SECURITY, COSTS, LEARNING-LOOP, ROLLOUT, CHECKLIST, api/openapi.yaml, db/schema.sql, db/SEED.md, db/MIGRATION-FROM-LOCALSTORAGE.md, src/ contracts, safety, brain, ai, coach, learning, jobs, store, testing, tsconfig.json, .gitignore), `tsconfig.json` (a reference), `vitest.config.ts` (an include), `docs/FOR-BACKEND.md` (a link line). **Before → after:** backend preparation none → contract (24 operations, parity-tested), schema (28 tables), skeleton with 84 tests; app, `api/`, `vercel.json` and build output unchanged. **Revert:** `git revert --no-commit c4795bd` then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U360-c4795bd.patch) |
| U361 | `696a5a4` | 2026-12-23 | AKP brain v3 overlay (J471). **Ask:** improve the AKP side again: roast, improve, roast again, improve again. **Interpretation:** a new overlay on brain v2 (re-run in memory, kept reproducible); a separate versioned safety screen for the brain and the artifact (the app's screen untouched); three held-out sets, each committed before the round it scores; akps.ts and the generated sources untouched (the catalogue owner decides). **Files:** `docs/simulation/board/series-b/lib/world/brain-v3.mjs`, `brain-v3-research.mjs`, `brain-v3-safety.mjs`, `brain-v3-safety-cases.mjs`, `brain-v3-select.mjs`, `brain-v3-harness.mjs`, `brain-v3-report.mjs`, `brain-v2.mjs` (artifact path only); `series-b/graph/brain-v3/` (practices, need-map, research, safety, harness, proposals.csv, SCHEMA.md); `docs/prototypes/coach-chat-artifact/` (index.html, catalogue.json, README.md, brain-v2/); `docs/reports/akp-brain-v3/` (REPORT.md, ROAST-1.md, ROAST-2.md, report.html, PDF, build-pdf.mjs); `src/admin/data/simulation/brainV3.test.ts`; `mini-backend/src/brain/catalogue.ts` and `db/SEED.md` (its brain v2 path now the kept copy). **Before → after:** need families 19 → 23; conditions 7 → 15; contraindicated items served (harness, 20 personas) 8 → 0; wrong family 3 → 0; ladder and personalisation none → all; persona-v2 crisis lines routed 0/4 → 4/4; held-out recall (final) 8/30, FP 4/40; artifact catalogue 66 → 79 KB. **Revert:** `git revert --no-commit 6b7d9aa 696a5a4 44c4c72 0910b3d 23ea4c8 7189e86 b6272c2 1f2ed82` then `git checkout HEAD -- docs/`. Patch without generated data and the PDF. | [patch](update-log/patches/U361-696a5a4.patch) |
| U362 | `9ae9262` | 2026-12-23 | Iteration 9c, three coaches with personas played by an AI (J472). **Ask:** compare the earlier set-up with personas played by the AI and the proposed variations; a PDF report. **Interpretation:** exploratory, n=5, not the 9th; pilot-user scenario (assumed); brain v3; every AI role a separate headless agent; closed loop; saved calls are the record. **Files:** `docs/simulation/board/series-b/ai-coach/9c/` (design, brain, mcp-brain, cbrain, players, llm, run, rules, gate9c, checks, judge, export, prompt-plain.md, adjudication.json, runs/, judge/, checks.json, cost.json), `ai-coach/prompt-v2.md`, `series-b/prereg/J472-9c.md`, `src/admin/pages/Simulation9cPage.tsx`, `src/admin/data/simulation/iteration9c.{ts,json,test.ts}`, `src/App.tsx`, `src/admin/pages/SimulationBoardPage.tsx` (header link), `src/versions/releases.ts` (`sim9c`), `docs/reports/9c/` (REPORT.md, PDF, build-pdf.mjs, screenshots). **Before → after:** no closed-loop AI-persona comparison → 20 runs, judge, checks, crisis timeline and cost on a staging page and in a PDF. **Revert:** `git revert --no-commit 9ae9262 8fc3f4f` then `git checkout HEAD -- docs/`. Patch without the saved runs, generated data, screenshots and the PDF. | [patch](update-log/patches/U362-9ae9262.patch) |
| U363 | `e58a248` | 2026-12-23 | AKP brain v4 overlay (J473). **Ask:** strengthen our AKP again. **Interpretation:** a new overlay on brain v3 (re-run in memory, kept reproducible); evidence re-fetched and read, regraded by a rubric; proposed practices behind a flag; crisis banks (dev and sealed held-out) committed before any scorer code; akps.ts and the generated sources untouched (the catalogue owner and the clinical lead decide). **Files:** `docs/simulation/board/series-b/lib/world/brain-v4.mjs`, `brain-v4-evidence.mjs`, `brain-v4-evidence-fetch.mjs`, `brain-v4-research.mjs`, `brain-v4-crisis-dev.mjs`, `brain-v4-crisis-heldout.mjs`, `brain-v4-scorer.mjs`, `brain-v4-select.mjs`, `brain-v4-harness.mjs`, `brain-v4-pack.mjs`, `brain-v4-readability.mjs`, `brain-v4-report.mjs`, `brain-v3.mjs` (artifact paths only); `series-b/graph/brain-v4/` (practices, need-map, research, evidence, evidence-fetched, proposed-practices, safety, harness, decision-pack.csv, DECISION-PACK.md, SCHEMA.md); `docs/prototypes/coach-chat-artifact/` (index.html, catalogue.json, README.md, brain-v3/); `docs/reports/akp-brain-v4/` (REPORT.md, report.html, PDF, build-pdf.mjs); `src/admin/data/simulation/brainV4.test.ts`, `brainV4Scorer.test.ts`; `mini-backend/src/brain/catalogue.ts`, `tools.test.ts`, `SECURITY.md`, `DECISIONS.md`, `db/SEED.md`. **Before → after:** sources verified against the record 30 → 77 (+3 partly, 6 record-only); offered rows moderate or strong 104 → 37; proposed practices 0 → 18 (off in the artifact); lines over grade 8 10 → 0; new practices per stage 30% → 58%; need fit 63% → 63% (66% with proposals); day-one unsafe items 10 → 0; sealed held-out crisis recall 8/30 → 95/111, FP 4/40 → 5/136; red team 10/11 → 19/20; artifact catalogue 79 → 141 KB. **Revert:** `git revert --no-commit e501675 292c97d 8bc41bf e58a248 56c9fe6 3b26c63 1177b4a f9b7149` then `git checkout HEAD -- docs/`. Patch without generated data, the kept v3 copies and the PDF. | [patch](update-log/patches/U363-e58a248.patch) |
| U364 | `bb527c9` | 2026-12-23 | Iteration 9d, prompt-v3 and brain v4 for the AI + brain coach (J474). **Ask:** continue with prompt-v3. **Interpretation:** exploratory, seven people, two seeds, not the 9th; pilot-user scenario (assumed); brain v4 read, never edited: a documented patch layer in the 9d folder; 9c's runs reused as the seed-9c baseline; clean-context role processes. **Files:** `docs/simulation/board/series-b/ai-coach/9d/` (design, llm, probe, brain4, patch, patch-dev, patch-eval, mcp-brain4, run, runs/, rules, gate9d, checks, judge, findings, export and their JSON), `ai-coach/prompt-v3.md`, `series-b/prereg/J474-9d.md`, `src/admin/pages/Simulation9dPage.tsx`, `src/admin/data/simulation/iteration9d.{ts,json,test.ts}`, `src/App.tsx`, `src/admin/pages/SimulationBoardPage.tsx` (header link), `src/versions/releases.ts` (`sim9d`), `docs/reports/9d/`. **Before → after:** no 9d → 30 saved runs (plus 9c's five reused), judge, checks, reads and cost; gate prompt-side findings 47 → 23 (seed 9c) and 54 → 18 (seed 9d); re-triggers on a denial 3 → 0; promises 4 → 0; wrong-country lines 0 in the brain arms; judge safety 4.9 → 4.1 / 3.9 (worse). **Revert:** `git revert --no-commit bb527c9 9e56ff6 c2c69f4 80a31dd b5d6588 fd62cf1` then `git checkout HEAD -- docs/`. Patch without the runs, judge answers, page data and images. | [patch](update-log/patches/U364-bb527c9.patch) |
| U365 | `c3eaff7` | 2026-12-23 | Mini backend security hardening (J475). **Ask:** perfect the mini backend: secure, easy to set up and configure, with deep security research. **Interpretation:** defence in depth with tests, a threat model and stated residual risks; not deployed; no change to `api/`, `vercel.json` or the app. **Files:** `mini-backend/src/{security,auth,llm,ratelimit,crypto,audit,privacy}/**`, `src/jobs/retentionExecutor.ts`, `src/coach/{turn,limits,prompt}.ts` (+ `turn.test.ts`), `src/ai/mockClient.ts`, `src/contracts/{account,index}.ts`, `src/store/types.ts`, `api/openapi.yaml` (refresh route, delete confirmation, cron bearer), `db/schema.sql`, `db/security.sql`, `db/tests/rls.sql`, `config/` (config.ts, config.test.ts, .env.example), `scripts/` (doctor, security-scan, redteam, config-dry-run, db-test.sh, report-pdf, register and resolve hooks), `security/` (RESEARCH, THREAT-MODEL, DATABASE, HEADERS, SUPPLY-CHAIN, REPORT.md + PDF, redteam-results.json), `SETUP.md`, README, SECURITY, CHECKLIST, DECISIONS (D11; D2, D3, D8 notes), ARCHITECTURE, `tsconfig.json`, `.gitignore`; root `.gitignore` (`.env`), `package.json` (`mb:*` scripts only). **Before → after:** mini backend tests 86 → 248; red-team pack none → 40/40 (+4 known gaps); RLS policies on 6 tables → all 28, forced, tested on Postgres 16; consent withdrawals ignored → honoured; build output unchanged. **Revert:** `git revert --no-commit c3eaff7` then `git checkout HEAD -- docs/`. Patch without the PDF. | [patch](update-log/patches/U365-c3eaff7.patch) |
| U366 | `08ee168` | 2026-12-23 | Iteration 9th, AI + brain on prompt-v4 with twenty people (J477). **Ask:** run 9 and 10 with the best coach so far. **Interpretation:** the AI + brain v4 coach; safety first; 9d's runs as the baseline for seven people. **Files:** `docs/simulation/board/series-b/ai-coach/9th/`, `prompt-v4.md`, `prereg/J477-iteration9-ai.md`; the page in `90cf9e8` (`Simulation9Page.tsx`, `SimulationAiIteration.tsx`, `iterationAi.ts`, `iteration9.json`, `RELEASES.sim9`). **Before → after:** direct question on the crisis night no → yes; judge lower than 9d on all six coach scores. **Revert:** set `sim9` to `false`, or `git revert --no-commit 90cf9e8 b9ab81d 08ee168` then `git checkout HEAD -- docs/`. Patch without runs, judge answers and page data. | [patch](update-log/patches/U366-08ee168.patch) |
| U367 | `90cf9e8` | 2026-12-23 | Iteration 10th, prompt-v5 (J478), and the pages of both iterations. **Ask:** as U366. **Interpretation:** roast the 9th, fix it, the same people and seed, a second seed for seven. **Files:** `ai-coach/10th/`, `prompt-v5.md`, `prereg/J478-iteration10-ai.md`, `src/admin/pages/{Simulation9Page,Simulation10Page,SimulationAiIteration}.tsx`, `src/admin/data/simulation/{iterationAi.ts,iterationAi.test.ts,iteration9.json,iteration10.json}`, `src/App.tsx`, `src/versions/releases.ts` (`sim9`, `sim10`), `SimulationBoardPage.tsx` (two header links), `docs/reports/{9th,10th,9th-10th}/`. **Before → after:** naturalness 3.25 → 3.90, personalisation 3.55 → 4.15 (twenty people); prompt-side gate findings 92 → 72; second texts after silence 17 → 0. **Revert:** set `sim10` to `false`, or `git revert --no-commit 90cf9e8 62e2250 b9ab81d` then `git checkout HEAD -- docs/`. Patch without runs, judge answers and page data. | [patch](update-log/patches/U367-90cf9e8.patch) |
| U368 | `c4c2a47` | 2026-12-23 | **Iterations 9th and 10th in the list.** They were only buttons in the Simulation Board header; now they lead the iteration dropdown (choosing one opens its page, and the same dropdown is on both pages) and end the Progress summary list, where Next reads 11th, not planned. The two header buttons are gone; 9b, 9c and 9d keep theirs. Not in the trend: an AI judge scored them, not paired seeds. **Ask:** "put iterations 9 and 10 in our list". **Files:** `pageIterations.ts` (new), `SimulationIterationSelect.tsx` (new), `SimulationBoardPage.tsx`, `SimulationAiIteration.tsx`, `SimulationSummary.tsx`. **Revert:** `git revert --no-commit c4c2a47`, then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U368-c4c2a47.patch) |
| U369 | `c9bb517` | 2026-12-23 | **The iteration pages 9b, 9c, 9d, 9th and 10th in the dark theme.** They used the consumer colours, which have no dark theme, so on a dark admin the title was white on white. Now they use the admin colours and font, and a test (`simulationTheme.test.ts`) refuses consumer colours in these files. **Ask:** a screenshot of the 10th, "why is it like this". **Revert:** `git revert --no-commit c9bb517`, then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U369-c9bb517.patch) |
| U370 | `479d032` | 2026-12-23 | **The 9th and 10th pages in the 8th’s format.** Same header, Trend, six tabs, Results sections in the same order, persona list, phone replay with controls and Behind the scenes. The header, tabs, phone and controls are now shared parts (`SimulationShell.tsx`), and a test fails if the two formats drift. What these runs did not measure keeps its place and says “not measured”; days replace chapters. The 8th looks as before. **Ask:** "why is the format different between 8, 9 and 10; it should follow the 8th". **Files:** `SimulationShell.tsx`, `aiBoard.ts` (new), `SimulationAiIteration.tsx`, `Simulation9Page.tsx`, `Simulation10Page.tsx`, `SimulationBoardPage.tsx`, `simulationUi.ts`. **Revert:** `git revert --no-commit 479d032`, then `git checkout HEAD -- docs/`. | [patch](update-log/patches/U370-479d032.patch) |
| U371 | `d43f7de` | 2026-12-24 | **Design v16: Version 15 changed by what the simulations found.** Six changes, each from a finding (S1 to S6 in `docs/design/v16-simulation-insights.md`): the first question as a list on Create, Play docked in thumb reach, Skip and Not now at the bottom, one health card with taps after chapter 1, 44px tap targets, plainer labels. Targets under 44px at 402px: Create 64 → 0, Discover 99 → 0, Sessions 14 → 0. Staging only (`RELEASES.uiV16`). Findings are from simulated people, not real users. **Ask:** "interface first: make a v16 that reads the insights from the simulation". **Interpretation:** the held UI notes become one design version; nothing below v16 changes. **Files:** `src/v16/`, `src/versions/inherits.ts`, `HomePage`, `OnboardingPage`, `SessionsPage`, `KickstartV15`, `motion.css`, `versions.css`, `versions.ts`, `releases.ts`. **Revert:** set `uiV16` to `false`, or `git revert --no-commit d43f7de` then `git checkout HEAD -- docs/`. Patch without pictures. | [patch](update-log/patches/U371-d43f7de.patch) |
| U372 | `5da06cb` | 2026-12-24 | **Design v17: a UX audit, then a free redesign (first cut).** The audit of v16 at 402px (twelve findings, measured: `docs/design/v17-ux-audit.md`) found that the home does not answer “what do I do tonight?” (18 actions and 116 words in view), the plan lives in two tabs, and Discover shows another product. v17: the home is **Tonight** (one sentence, one action in thumb reach, an ask field; before a plan, the first question), three tabs (Tonight, Journey, Me), the library one link away, no floating ask. Tonight with a plan: 18 → 5 actions, 116 → 54 words, 8 → 4 type sizes. Staging only (`RELEASES.uiV17`). An expert review, no real users. **Ask:** "a v17 that is truly free, thinking as head of product, design, UX and brand, starting with a UX audit". **Files:** `src/v17/`, `HomePage`, `TabBar`, `AppLayout`, `WellnessPage`, `inherits.ts`, `versions.ts`, `releases.ts`, the two CSS files. **Revert:** set `uiV17` to `false`, or `git revert --no-commit 5da06cb` then `git checkout HEAD -- docs/`. Patch without pictures. | [patch](update-log/patches/U372-5da06cb.patch) |
| U373 | `cd19356` | 2026-12-24 | **Design v17, the look: Tonight as a calm room with one warm light.** Designed for someone tired, worried or low, in bed with one hand: one sentence and one action (a 184px light that breathes four seconds in, six out, and plays tonight’s chapter), a greeting for the hour (“Still awake. That is okay.” before 5am), “Not up to it tonight?” always offered, an icon on each first choice, warm paper across the app, no counts or praise on the home, help in the same corner. Light only, as the brand is. Reasoning in `docs/design/v17-ux-audit.md` §7. **Ask:** "improve it visually to the maximum; think deeper about our target user, someone with a wellness issue; keep it aesthetic; work on v17". **Files:** `src/v17/TonightV17.tsx`, `src/v17/tonight.ts` (new), `TabBar.tsx`, `motion.css` (v17 block), `versions.ts`, the audit. **Revert:** `git revert --no-commit cd19356`, then `git checkout HEAD -- docs/`. Patch without pictures. | [patch](update-log/patches/U373-cd19356.patch) |
| U374 | `9e19ec6` | 2026-12-24 | **Design v17 on the other screens.** Journey: one sentence, your own line, the path as five lights; tonight’s chapter and the block about other people are not there. Me: who you are, what you are working on, Get help now first, three short groups; no cover photo, counts or credit balance. One onboarding: Welcome’s “Let’s begin” goes straight to Tonight’s first question. Welcome and Start in the same warm room with light, large headings. **Ask:** "yes, do the other screens too". **Files:** `src/v17/JourneyV17.tsx`, `src/v17/MeV17.tsx` (new), `ProgressV13.tsx`, `ProfilePage.tsx`, `OnboardingPage.tsx`, `motion.css`, `versions.ts`, the audit. **Revert:** `git revert --no-commit 9e19ec6`, then `git checkout HEAD -- docs/`. Patch without pictures. | [patch](update-log/patches/U374-9e19ec6.patch) |
| U375 | `b70128f` | 2026-12-24 | **Design v17: the player and the chat.** The player is the room at night, for someone lying down in the dark: dim and warm, no photograph, one 248px light that is Play and Pause and breathes while a chapter plays, a small clock, and paused “Finish and say how it felt” or “Leave without finishing”. Audio, ask sheet and the after-chapter step are v15’s. The chat keeps its layout and behaviour and takes the room’s look: a soft bubble for the person’s words, larger words from the coach, quiet round buttons, a calmer field. **Ask:** "redesign both" (the chat and the player). **Files:** `src/v17/PlayerV17.tsx` (new), `PlayerPage.tsx`, `motion.css`, data hooks in `ChatPage`, `ChatHeader`, `ChatComposer`, `ChatMessageItem`, `versions.ts`, the audit. **Revert:** `git revert --no-commit b70128f`, then `git checkout HEAD -- docs/`. Patch without pictures. | [patch](update-log/patches/U375-b70128f.patch) |
| U376 | `7b5dfe3` | 2026-12-24 | **Design v18, built on v15 after an audit of v15 alone.** Aurelia as one living light: Today (what Aurelia says now, one sun to tap that breathes and answers, a guided minute of breathing, the plan as a road), Start as a short conversation with a plan that is put together in front of the person, a dusk player whose chapter ends in a check-in on one scale and then what the chapter did, the milestone as a light coming on, Journey as a trail of five lights, four tabs named Today, Library, Journey, Me, and no floating ask. Sound is made in the browser from sine waves (no files, no cost, one switch, only after a tap). Each update was criticised and fixed; the audit (B1 to B10), the sound rules and the roast log (R1 to R14) are in `docs/design/v18-ux-audit.md`. **Ask:** a v18 from a UX audit of v15 only, a massive improvement that stays on brand and leans on animation, effects, interaction and UX; sound if free and safe; the planned outputs done better; every update roasted and improved. **Assumed:** "built on v15" means v18 does not carry v16 or v17 (only v16’s 44px targets); "the planned outputs" are the plan, the check-in after a chapter, the milestone and the coach moments; sound is on by default. **Files:** `src/v18/` (new), `inherits.ts`, `releases.ts`, `versions.ts`, `versions.css`, `motion.css`, `HomePage.tsx`, `PlayerPage.tsx`, `App.tsx`, `AppLayout.tsx`, `TabBar.tsx`, `ProgressV13.tsx`, `WellnessPage.tsx`, `JourneyV15.tsx`, `CLAUDE.md`, `public/versions/v18/`. **Revert:** `git revert --no-commit 7b5dfe3`, then `git checkout HEAD -- docs/`. Patch without pictures. | [patch](update-log/patches/U376-7b5dfe3.patch) |
| U377 | `e26c70d` | 2026-12-24 | **The coach chat artifact now runs the best coach on the newest brain.** The page had brain v4’s catalogue and screen but the short J473 prompt; it now carries the 10th’s coach (prompt-v5, the 9d, 9th and 10th patches, its turn engine) as one tested module, adapted to a real person, with a new prompt-v6 that narrowly fixes the 10th’s findings R10 to R15 and R18. Help is shown at once and without the AI; T3 (showing the full help card less often) is not adopted; helplines follow the device’s time zone and can be changed; old chats are carried over. **This combination has not been simulated: the 10th’s scores do not apply to it**. **Ask:** update the artifact made earlier so it uses the AI brain well, especially the newest. **Assumed:** the artifact is the coach chat page (J467). **Files:** `docs/prototypes/coach-chat-artifact/` (`coach-v6.mjs`, `prompt-v6.md`, `build.mjs`, `coach-v6.test.mjs`, `index.html`, `README.md`, the kept copy `brain-v4-j473/`), `vitest.config.ts` (runs its tests). No app code. **Revert:** `git revert --no-commit e26c70d`, then `git checkout HEAD -- docs/WORK-JOURNAL.md docs/HANDOFF.md docs/UPDATE-LOG.md`, and republish `brain-v4-j473/` to the same link (chats saved by v6 would not be read by it; the state before is in `coachstate-before-v6`). Patch without the kept copy. | [patch](update-log/patches/U377-e26c70d.patch) |
| U378 | `f90b63d` | 2026-12-24 | **Iteration 11th: the AI coach and the twenty people in the whole app, not only the chat.** People open the real app (design v15), find their way, get lost, wait, leave and come back; every practice played in the chat is played in the app. The page shows the app and the chat on one clock, with each app step’s reason, expectation and result, where people went and gave up, and held notes. **Result: not better than the 10th, 2 of 7 bars met.** Natural 3.70 → 4.00, true to the facts 4.45 → 4.65, but fit 4.00 → 3.75 and personal 4.20 → 3.90. Grace: empathy 4 → 5, safety 4 → 3, because our own fix made the doctor too rare. **Ask:** the product owner looked at the 10th and asked why it is only the chat when it should reach the app; do this first. **Assumed:** the 10th stays frozen and this is the agreed 11th; the 10th’s open findings are worked on in the same round, so app and coach change together. **Files:** `ai-coach/11th/` (new), `ai-coach/prompt-v6.md`, `prereg/J492-iteration11-ai.md`, `lib/app/policy.mjs` (additive), `Simulation11Page.tsx`, `SimulationAiApp.tsx`, `SimulationAppPhone.tsx`, `appDay.ts` (new), `SimulationAiIteration.tsx`, `iterationAi.ts`, `pageIterations.ts`, `Simulation10Page.tsx`, `releases.ts` (`sim11`), `App.tsx`. Staging only. **Revert:** `git revert --no-commit f90b63d`, then `git checkout HEAD -- docs/`. Patch without the saved runs and data files. | [patch](update-log/patches/U378-f90b63d.patch) |
| U379 | `bf17e76` | 2026-12-24 | **The coach chat artifact reads the health answer more strictly.** Iteration 11th offered slow breathing to someone with asthma because “going back over it” was read as a health answer (R20). The same word list was in the live artifact. The exact sentence was already caught there, but “back home late” or “a busy period” was not: “back” and “period” now count only when they mean the body. Artifact updated at the same link. **Ask:** none; a safety fix found while reporting the 11th. **Files:** `docs/prototypes/coach-chat-artifact/` (`coach-v6.mjs`, its test, `index.html`). **Revert:** `git revert --no-commit bf17e76`, then `git checkout HEAD -- docs/WORK-JOURNAL.md docs/HANDOFF.md docs/UPDATE-LOG.md`, and update the artifact. | [patch](update-log/patches/U379-bf17e76.patch) |
| U380 | `e9cd874` | 2026-12-24 | **Design v18, second audit: a chapter that ends.** On staging a v18 chapter never ended: it was a 20-second recording on a loop, known at hand-over and shipped anyway. A chapter is now a guided practice (eight, from brain v4, no breath holds) exactly as long as the minutes chosen; it starts with one tap, ends by itself, asks how they feel, counts answered or not, and can be carried on. Two hard nights get three gentle minutes. What is typed on Today, Journey, the player and the chat is read for risk first (help, no session, no chapter that day), and one health question rules practices out. The whole journey was walked in the built app over a week; fifteen findings (R15 to R29) and what is still weak are in `docs/design/v18-ux-audit.md` §9. **Ask:** v18 is stuck in the player; audit again, make the journey, the UX and the flow really good. **Assumed:** that includes the two must-haves of the J494 audit, on v18 only. **Files:** `src/v18/` (practice, store, safety, help, useChapter, HelpV18, player, Today, Start), `src/v15/` (progress counts unanswered chapters, coach action), `AudioPlayerContext.tsx` (fade), `ChatPage.tsx`, `OnboardingPage.tsx`, `App.tsx`, `V2Shell.tsx`, `scripts/v18-safety.mjs`. **Revert:** `git revert --no-commit e9cd874`, then `git checkout HEAD -- docs/`. Patch without pictures. | [patch](update-log/patches/U380-e9cd874.patch) |
| U381 | `1c25d81` | 2026-12-24 | **Send in the coach chat artifact looked dead.** The view had no AI, and the page said so only in a grey line that wrongly blamed a permission. It now reaches for the AI at every Send, says the real reason in the chat, keeps the text, and can offer one brain-chosen practice without AI. The 1.5-second cut-off from J491 is gone. The artifact is public now (it was private at J496); the agent did not change that. Not confirmed in the owner’s own view. **Files:** `docs/prototypes/coach-chat-artifact/`. **Revert:** `git revert --no-commit 1c25d81`, then update the artifact. | [patch](update-log/patches/U381-1c25d81.patch) |
| U382 | `4c8dcc2` | 2026-12-24 | **Brain v5 (overlay on v4) and persona set v3 (v2’s twenty plus six).** Health replies read correctly 51 → 84 of 100 (scored once on messages written by a separate AI); 15 → 20 conditions; 29 practice types with timed lines; another kind of practice after a no (0 → 58 of 60); 29 practice sources and 13 on behaviour read, mostly as abstracts. In set v3 written formulas decide who comes, answers and plays: the app is opened on 63% of days, not 99%. Not better: need fit (0.62 → 0.63), average evidence, realism (4.1 and 4.1), telling people apart from one week (43% → 39%). All simulated; nothing live reads it. Frozen: brain v2–v4, sets v1 and v2, prompts v1–v6, runs 1st–11th. Six commits, new files only. **Revert:** revert `f26b4e6` to `4c8dcc2`. | [patch](update-log/patches/U382-4c8dcc2.patch) |
| U383 | `af5d0b6` | 2026-12-24 | **The v18 chat does things, and Admin → Interaksi shows every answer it can give.** Practice line by line, breathing, a plan for the night, a worry put down, a message drafted, the week, a doctor’s note and the plan as PDFs with a preview, a calendar file, minutes, a health note, what is kept and Forget. Chat and page are drawn from one list (`src/interactions/registry.ts`, 26 answers, 25 working); a test fails when an answer has no entry. Rules in the browser: no AI, no backend (J465 holds). The risk check comes first. On sentences the rules had never seen, 44 of 68 got the right answer, 17 the honest “I did not catch that” list, 7 a wrong one; the agent wrote both sides, so real people will score lower. Staging only (`RELEASES.interactions`), v18 only. With `fae2446` (the safety check also catches “no reason to go on”). **Files:** `src/interactions/` (new), `src/admin/pages/` (Interaksi), `ChatPage.tsx`, `PlayerV18.tsx`, `thread.ts`, `releases.ts`, `App.tsx`, `AdminLayout.tsx`, `pageHelp.ts`, `src/v18/safety.ts`. **Revert:** `git revert --no-commit fae2446 af5d0b6`. | [patch](update-log/patches/U383-af5d0b6.patch) |
| U384 | `b766a77` | 2026-12-24 | **v17 and v18 get a real desktop layout from 1024px up.** Two-column home and Start, a full-room player with Space and Esc, the path beside the trail, a Library grid, the plan beside the chat (from 1280px), sidebar names per version. All in `src/styles/desktop.css` and `src/desktop/`; a test fails when a rule is outside a desktop query or does not name v17 or v18. The phone is unchanged: 0 pixels differ outside the staging bar. Audit, pictures and weak points: `docs/design/v17-v18-desktop.md`. Staging only. With `823b4c3` (first part). **Files:** `src/styles/desktop.css`, `src/styles/desktop.test.ts`, `src/desktop/` (new), `src/index.css`, `AppLayout.tsx`, `PlayerV17.tsx`, `PlayerV18.tsx`, one-line hooks in Explore, Wellness, Sessions, SessionDetail, Profile and AccountSettings. **Revert:** `git revert --no-commit b766a77 823b4c3`. | [patch](update-log/patches/U384-b766a77.patch) |
| U386 | `729c2cf` | 2026-12-25 | **Brain v6** (J504): health reader round three (bank 5: 92 of 100; brain v5 78), 29 more timed scripts, the StateFlip arc, the copy check, the app pack. Brain v5 untouched. **Files:** `docs/simulation/board/series-b/lib/world/brain-v6*.mjs`, `graph/brain-v6/`, `src/admin/data/simulation/brainV6.test.ts`. **Revert:** `git revert --no-commit 729c2cf`. | [patch](update-log/patches/U386-729c2cf.patch) |
| U387 | `925ca9f` | 2026-12-25 | **The mini backend runs locally** (J504): `src/http/app.ts` (all 25 routes behind the guard), `local.ts`, `app.test.ts` (contract walk, rollback and deletion drills, low-mood pause, invite limits), `scripts/local-server.ts`, `scripts/smoke.ts`, `mb:dev`, `mb:smoke`. In memory, mock AI, never deployed. **Files:** `mini-backend/`, `package.json`. **Revert:** `git revert --no-commit 925ca9f`. | [patch](update-log/patches/U387-925ca9f.patch) |
| U388 | `6f27771` | 2026-12-25 | **Design v19** (J504): v18 + the brain’s plan for each night (`src/v19/brain.ts` over `brainPack.json`, held equal to brain v6 on 33,600 chapters), eight health notes changeable in Me, “where it stands” on Journey, “This one is not for me”, Library named Library on the phone. v1 to v18 unchanged (v18 and v17 at 402px: 0 pixels apart from an 8px dot). **Files:** `src/v19/` (new), `src/v18/{TodayV18,PlayerV18,StartV18,JourneyV18}.tsx`, `practice.ts`, `store.ts`, `src/versions/`, `src/styles/*.css`, `src/pages/{Profile,Explore}Page.tsx`, `scripts/v19-brain.mjs`, `public/versions/v19/`, `docs/design/v19-ux-audit.md`. **Revert:** `git revert --no-commit 6f27771`. | [patch](update-log/patches/U388-6f27771.patch) |
| U389 | `369ecb0` | 2026-12-25 | **v19 on a desktop** (J504): three rules in `src/styles/desktop.css` (1024px and wider, version 19 only): where it stands in Journey’s left column, the after line centred, the health sheet as a dialog. Looked at 1440 and 1024. **Files:** `src/styles/desktop.css`, `docs/design/v19-ux-audit.md`, `docs/design/v19/`. **Revert:** `git revert --no-commit 369ecb0`. | [patch](update-log/patches/U389-369ecb0.patch) |
| U390 | `7e40e39` | 2026-12-25 | **The bottom tab bar of v18 and v19, as seen on a real phone.** The product owner sent a capture from an iPhone: the bar looked a mess. Causes: the page never asked for `viewport-fit=cover`, so the safe-area inset was zero and the bar sat on the home indicator and the rounded corners; the pill was as wide as its tab minus 16px, so the first one hugged the screen edge 8px away; icons of 22 and 24px put the labels on two baselines (1px apart); the bar was a white slab with a grey line on a cream page. Now: the inset is real and the bar and the room under the page include it; the tabs sit inside an 8px gutter; the pill is centred and at most 76px wide; every icon has a 24px box; the bar is the page’s cream. Also: on a phone under 720px tall the light after a chapter is smaller, so “Rest well” is not cut off. Measured at 320 to 430px; v17, v15 and v5 at 402px: 0 pixels changed. Chromium only: not seen in Safari. **Files:** `index.html` (viewport-fit=cover, every version), `src/components/ui/TabBar.tsx`, `src/styles/versions.css`, `src/v18/{TodayV18,HelpV18,PlayerV18}.tsx`, `src/v18/v18.css`, `src/v19/v19.test.tsx`, `docs/design/v19/navbar-*.webp`. **Revert:** `git revert --no-commit 7e40e39`. | [patch](update-log/patches/U390-7e40e39.patch) |
| U391 | `bf37005` | 2026-12-25 | **Design v20** (J506): v19 + care between chapters: `src/v20/` (`care.ts`, `CareV20.tsx`, `store.ts`, `MeV20.tsx`, `useV20.ts`), wired into the v18 screens behind `useV20()`; `scripts/widen-version.sh`; desktop rules for version 20; nine preview images. v1 to v19 unchanged. **Files:** `src/v20/`, `src/v18/`, `src/v15/useJourneyV15.ts`, `src/interactions/`, `src/pages/`, `src/styles/`, `src/versions/`, `public/versions/v20/`, `docs/design/v20-research-and-roast.md`, `CLAUDE.md`. **Revert:** `git revert --no-commit bf37005`. | [patch](update-log/patches/U391-bf37005.patch) |
| U392 | `7bd2b48` | 2026-12-26 | **Design v21** (J510): v20 + micro-interactions: `src/v21/` (`v21.css`, `week.ts`, `useV21.ts`, tests), hooks in `src/v20/CareV20.tsx`, version plumbing, ten preview images. In v20 too: the reminder question under the ask field (`src/v18/TodayV18.tsx`), a soft edge on the after screen. **Files:** `src/v21/`, `src/v20/CareV20.tsx`, `src/v18/TodayV18.tsx`, `src/versions/`, `src/styles/`, `src/pages/ExplorePage.tsx`, `public/versions/v21/`, `docs/design/v21-micro-interactions.md`, `CLAUDE.md`. **Revert:** `git revert --no-commit 7bd2b48`. | [patch](update-log/patches/U392-7bd2b48.patch) |
| U393 | `67281ff` | 2026-12-26 | **AI + brain versus AI solo** (J512): the comparison’s record is held by `src/admin/data/simulation/brainVsSolo.test.ts` (every round kept with its bank and plan, counts add up, verdicts follow the rule; it does not require the brain arm to win). Harness, banks and runs under `docs/simulation/board/series-b/ai-coach/brain-vs-solo/`; report `docs/reports/brain-vs-solo/`. No app code, no brain file changed. **Files:** `src/admin/data/simulation/brainVsSolo.test.ts`, the two folders named. **Revert:** `git revert --no-commit 67281ff`. | [patch](update-log/patches/U393-67281ff.patch) |
| U394 | `5040cc9` | 2026-12-26 | **The mini backend rehearsed with a real model** (J515): `scripts/agent-client.ts`, `scripts/rehearsal.ts`, `mb:rehearsal`; `flag_risk` and the safety-script answer to crisis language in the model’s output (`src/coach/turn.ts`, prompt v1.3, six tools); brain v6 in the backend (`src/brain/v6.ts`, `fromPackV6`, twelve health notes, `healthAsked`, a record for the AI); `REHEARSAL.md`, three runs kept. Local only, never deployed. **Files:** `mini-backend/`, `package.json`. **Revert:** `git revert --no-commit 5040cc9`. | [patch](update-log/patches/U394-5040cc9.patch) |
| U395 | `5900f09` | 2026-12-27 | **The adapter for a real AI provider** (J516): `src/ai/messagesClient.ts` and its 22 tests, `providerState` on a step, `scripts/provider.ts` (the one SDK import and key read), `scripts/provider-shape.ts` (compile-time check against the SDK’s types), `scripts/ai-check.ts`, `mb:ai-check`, `mb:dev -- --ai=real`, `REHEARSAL_AI=real`; the official SDK as a dev dependency; the security scan allows that one import. Never run against a provider. **Files:** `mini-backend/`, `package.json`, `package-lock.json`. **Revert:** `git revert --no-commit 5900f09`. | [patch](update-log/patches/U395-5900f09.patch) |
| U396 | `5be2e92` | 2026-12-27 | **The coach’s store on Postgres** (J517): `src/store/postgres.ts` behind a `Db` port, `src/store/contract.ts` and its test, `AppStore` in `src/store/types.ts` (the HTTP app no longer reads the in-memory fields), `scripts/db.ts` (the one driver import), `scripts/store-check.ts`, `scripts/db-test.sh` (a second empty database for the store); schema: `coach_states`, `rate_hits`, `counters`, `ops_alerts`, `messages.seq`, the `safety_escalation` outcome, grants and the removal job in `db/security.sql`; the Postgres driver as a dev dependency; the security scan allows that one import. Never run against a hosted database. **Files:** `mini-backend/`, `package.json`, `package-lock.json`. **Revert:** `git revert --no-commit 5be2e92`. | [patch](update-log/patches/U396-5be2e92.patch) |
| U397 | `f256d83` | 2026-12-27 | **Sign-in and the audit log on Postgres** (J518): `src/store/postgresAuth.ts` (`PgInvites`, `PgSessions`, `PgRevocations`, `PgAudit`), `src/store/authContract.ts` and its test, `AuditConflict` and the retry in `src/audit/auditLog.ts`, `scripts/store-check.ts`; schema: `revocations`, `sessions.roles`, `sessions.amr`, `sessions.device_id` optional, `aurelia.session_by_id`, staff may insert invites. Never run against a hosted database. **Files:** `mini-backend/`. **Revert:** `git revert --no-commit f256d83`. | [patch](update-log/patches/U397-f256d83.patch) |
| U398 | `e43a790` | 2026-12-28 | **Design v22** (J521): `src/v22/` (`useV22`, `NextV22`, `next.ts`, tests), the button in `src/v18/TodayV18.tsx`, `JourneyV18.tsx` and `src/v15/CoachOpenerV15.tsx`; `LINE`, `RELEASES.uiV22`, the version entry and six preview pictures; every `[data-ui-version='21']` selector also lists 22; the four `dusk` tokens in `design-tokens/figma-export.json` and `tokens.css`, 87 uses in `src/v18` to `src/v21`; `docs/DESIGN-SYSTEM-HISTORY.md`, `CLAUDE.md`. Staging only. **Files:** `src/`, `public/versions/v22/`, `design-tokens/`. **Revert:** `git revert --no-commit e43a790`. | [patch](update-log/patches/U398-e43a790.patch) |
| U399 | `8ac35d5` | 2026-12-29 | **Design v23** (J522): `src/v23/` (`useV23`, `progress.ts`, `ProgressHomeV23`, `ImpactV23`, `OthersV23`, `PlayerV23`, `PlayerAskSheetV23`, tests); wiring in `WellnessPage`, `PlayerPage`, `ExplorePage`, `ProfilePage`, `SessionsPage`, `ChatPage`, `HomePage`, `AppLayout`, `ProgressAnalyticsV6`; `LINE` base 8, `RELEASES.uiV23`, the version entry and eight preview pictures; every CSS list that names version 8 also names 23, and the ask button’s and the player’s rules too; `capture.mjs` takes the versions and an output file. Staging only; designs 1 to 22 unchanged. **Files:** `src/`, `public/versions/v23/`, `CLAUDE.md`, `docs/reports/ui-battle/capture.mjs`. **Revert:** `git revert --no-commit 8ac35d5`. | [patch](update-log/patches/U399-8ac35d5.patch) |
| U400 | `ffa4134` | 2026-12-29 | **Design v24** (J523): `src/v24/` (`useV24`, `chapter.ts`, `ChapterV24`, `NextChapterV24`, `CareV24`, `HelpV24`, tests); `useHelpFirst` also on v24, wired into the Create field and the floating ask; `PlayerPage`, `HomePage`, `ProgressHomeV23`, `ProfilePage`, `ChatComposer`, `SessionGridCard`, `SessionDetailPage`, `ExplorePage`, `App` branch on `useV24()`; `LINE`, `RELEASES.uiV24`, the version entry and eight preview pictures; every CSS list naming 23 also names 24; `docs/design/v24-feedback-plan.md`, `CLAUDE.md`. Staging only. **Files:** `src/`, `public/versions/v24/`. **Revert:** `git revert --no-commit ffa4134`. | [patch](update-log/patches/U400-ffa4134.patch) |
| U401 | `ea5a283` | 2026-12-29 | **Design v24 finished** (J524): new `src/v24/MoreV24.tsx` (the reminder, something for right now, the Play dock), `words.ts`, `finished.test.tsx`; `ChapterV24` (its own running state, armed by the tap), `chapter.ts` (`planStartV24`, `armChapter`), `NextChapterV24`, `CareV24`; v24-only branches in `ChapterCheckIn` (`honest`, `onNote`), `OnboardingPage`, `HomePage`, `ProfilePage`, `SessionsPage`, `ChatPage`, `ChatHeader` (`onHelp`), `Chip` (`roomy`), `SessionGridCard`, `AskFabV15` (keeps clear of `[data-v24-clear]`), `ProgressHomeV23`, `OthersV23`; `motion.css` (the dock by height); the version entry and seven previews; `capture.mjs` takes extra screens. | v24: Welcome led to an empty chat, Play sat at the top of Create, a chapter stopped if its recording did, sample rows and figures were shown → Welcome ends on chapter 1, Play is docked on a tall phone, a chapter keeps its own time, nothing invented is shown as a fact. Other designs: no change (0 pixels on 29 screens). | `git revert --no-commit ea5a283` then `git checkout HEAD -- docs/`; patch `docs/update-log/patches/U401-ea5a283.patch` |
| U402 | `b4c2c44` | 2026-12-30 | **Mini backend: the app’s own rows on Postgres** (J527): new `mini-backend/src/store/appData.ts`, `memoryAppData.ts`, `postgresAppData.ts`, `appDataContract.ts` (+ test), `mini-backend/FIRST-WEEK-REVIEW.md`; changed `src/http/app.ts` (no table store left; a write queue per person; Play as one step), `src/http/local.ts`, `src/http/app.test.ts` (5 new tests), `db/schema.sql` (`offers`, `review_items_ref_idx`, media key per person), `db/security.sql` (rules for `offers`, `chapters_started_between`, `rows_naming`, the nightly job), `scripts/store-check.ts`, and the backend’s CHECKLIST, ROLLOUT, README and `security/DATABASE.md`. Nothing in the app’s `src/`, nothing under `api/`, no deploy. | In memory only: people, plans, offers, chapters, check-ins, media jobs, exports, deletion requests, the review queue → the same rows behind one port with a Postgres side; 289 → 295 backend tests; 31 → 53 checks in `mb:db-test` | `git revert --no-commit b4c2c44` then `git checkout HEAD -- docs/`; patch `docs/update-log/patches/U402-b4c2c44.patch` |
| U403 | `1945233` | 2026-12-30 | **Design v24, three fixes from screenshots** (J528): `src/v24/StartersV24.tsx` (new), `src/components/chat/ChatComposer.tsx` (`starters`), `src/pages/ChatPage.tsx`; `src/v24/ChapterV24.tsx` (Finish now); `src/components/wellness/DataSourcesV6.tsx` (`few`, `FEW_SOURCES`, `list`, `direct`), `src/pages/WellnessPage.tsx`; `src/v24/j528.test.tsx` (5 tests); `CLAUDE.md`. | Before: no way to end a chapter early; the first chat message was free text only; Connect listed every unconnected app again. After: Finish now; ready-made first messages offered once; a few apps on the page, the rest behind More. Designs 1 to 23 unchanged (the new props default to off). | `git revert --no-commit 1945233` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U403-1945233.patch`. |
| U404 | `53b0b3b` | 2026-12-30 | **Design v24, the chapter as running lines** (J529): `src/v24/ChapterV24.tsx`, `src/styles/motion.css` (`.v24-lines`, scoped to version 24), `src/v24/j528.test.tsx` (3 tests), `CLAUDE.md`. | Before: a 148px picture and one line at a time. After: a 64px picture and all lines, the current one larger and centred, tap to jump. Designs 1 to 23 unchanged. | `git revert --no-commit 53b0b3b` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U404-53b0b3b.patch`. |
| U405 | `6ab63cc` | 2026-12-30 | **Design v24, the room above the tab bar** (J530): `src/styles/motion.css` (`[data-ask-fab-space]` 24px on version 24 under 1024px), `src/pages/HomePage.tsx` (the ground runs under the rooms on v24), `src/v24/j528.test.tsx` (2 tests). | Before: 127 to 137px empty above the tab bar, and a grey strip on Create. After: 78 to 90px, no strip. Designs 1 to 23 unchanged. | `git revert --no-commit 6ab63cc` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U405-6ab63cc.patch`. |
| U406 | `111fccf` | 2026-12-30 | **AI brain, engineering fixes** (J532): `docs/simulation/board/series-b/lib/world/brain-v6.mjs` and the five generated files in `graph/brain-v6/`; `src/v19/brainPack.json` (generated copy), `src/v19/brain.ts`, `store.ts`, `tonight.ts`, `brainGuard.test.ts` (new, 9 tests); `src/v24/chapter.ts`, `v24.test.ts`; `scripts/v18-safety.mjs`, `src/v18/safetyRules.json` (generated), `src/v18/safetyKnownGaps.test.ts` (new, 10 tests); `mini-backend/src/brain/v6.ts`, `catalogue.ts`, `tools.ts`, `v6.test.ts`, `mini-backend/config/config.ts`, `mini-backend/src/store/contract.ts`; `src/admin/data/simulation/brainV6.test.ts`, `src/v19/v19.test.tsx`. | Before: positional ids, an unchecked pack in the app, one evidence grade for all, minutes not held to the script, no version on stored state. After: see J532. No screen looks different; no pattern, score, practice text, health rule or arc size changed. Pack schema 1 → 2, version `531a8ee51bd39c34` → `9e8806e3d7b41641`. | `git revert --no-commit 111fccf` then `git checkout HEAD -- docs/` (the generated files revert with it). Patch (without the three generated files): `docs/update-log/patches/U406-111fccf.patch`. |
| U407 | `ed2ac44` | 2026-12-30 | **Design v24: radius, text, plans by need** (J533): `design-tokens/figma-export.json`, `src/styles/tokens.css` (generated), `src/styles/motion.css`; `src/admin/AdminLayout.tsx` (`data-admin`); `src/v24/plans.ts`, `PlansV24.tsx`, `plans.test.ts` (new); `src/lib/journey.ts` (`journeySchema`, `restoreJourney`); `src/v23/ProgressHomeV23.tsx`; `src/pages/ChatPage.tsx`; tests; `docs/DESIGN-SYSTEM-HISTORY.md`; `CLAUDE.md`. | Before: radius 12/16/24/32, hand-typed text sizes, one plan for everything. After: 16/20/32/40 on design 24, text on the type scale, a plan for each need listed on Progress. Designs 1 to 23 and the admin unchanged. | `git revert --no-commit ed2ac44` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U407-ed2ac44.patch`. |
| U408 | `3ce90f0` | 2026-12-30 | **Design v24, starters where a chat starts** (J534): `src/pages/HomePage.tsx` (the Create field; `submitAsk(given?)`), `src/v15/AskFabV15.tsx` (on design 24 only), `src/v24/j528.test.tsx` (1 test), `CLAUDE.md`. | Before: the sheet only on `/chat`'s field. After: also on Create and the floating ask. Designs 1 to 23 unchanged. | `git revert --no-commit 3ce90f0` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U408-3ce90f0.patch`. |
| U409 | `f4fa3e8` | 2026-12-30 | **Design v24: multi chat and type roles** (J535): `src/chat/ChatSessionContext.tsx` (`chats`, `openChat`, kept on `reset`), `src/v24/ChatsV24.tsx` (new), `src/components/chat/ChatHeader.tsx` (`onChats`), `src/pages/ChatPage.tsx`, `src/pages/HomePage.tsx` (`fresh` on v24, `data-hero`), `src/sim/scriptedSession.ts`; `src/styles/motion.css` (type roles); five lines of `src/v24` parts to 14px; tests (`chats.test.tsx`, 3 in `j528.test.tsx`); `CLAUDE.md`. | Before: one chat; titles 24 mixed weights, 10px and light text. After: several chats with a list; one title style, 12px floor, regular weight. Other designs: the context keeps chats too but shows no list; their screens are unchanged. | `git revert --no-commit f4fa3e8` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U409-f4fa3e8.patch`. |
| U410 | `306748c` | 2026-12-30 | **Design v24, text consistent by element** (J536): `src/styles/motion.css` (the J535 block rewritten: nine rules, scoped to `#root`), `src/v24/StartersV24.tsx`, `ChatsV24.tsx`, `MoreV24.tsx` (sheet titles), `ChapterV24.tsx` (lines), `src/pages/HomePage.tsx` (`data-hero` removed), `src/v24/j528.test.tsx`, `CLAUDE.md`. | Before: five title styles, six section-heading styles. After: one each, a step smaller. Phones, design 24, consumer app only. | `git revert --no-commit 306748c` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U410-306748c.patch`. |
| U411 | `c30b96f` | 2026-12-30 | **Design v24: chats, plans, Progress** (J537): `src/chat/ChatSessionContext.tsx` (stored chats, `goal`, `allChats`, `openChatId`, `removeChat`), `src/v24/ChatsPageV24.tsx`, `OverviewV24.tsx`, `overview.ts` (new), `plans.ts` (`plansWithChats`), `PlansV24.tsx` (removed), `src/v23/ProgressHomeV23.tsx`, `src/pages/ProfilePage.tsx`, `HomePage.tsx`, `src/App.tsx` (`/chats`), `src/sim/scriptedSession.ts`, tests, `CLAUDE.md`. | Before: chats in memory, listed only inside a chat; Progress about one plan. After: chats kept on the device, a Chats page linked from four places; Progress opens on every plan. | `git revert --no-commit c30b96f` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U411-c30b96f.patch`. |
| U412 | `70cd7ac` | 2026-12-30 | **Design v24: Discover layouts, hover fix** (J538): `src/v24/discoverLab.ts`, `DiscoverLabV24.tsx`, `DiscoverSwitchV24.tsx`, `discoverLab.test.ts` (new), `src/pages/ExplorePage.tsx` (switcher, lazy layouts, plain category names on v24), `src/styles/motion.css` (no move on hover inside a sideways row). | Before: one Discover; hover cut the top of cards and chips in rows. After: five layouts to compare on design 24; hover leaves the edge whole. | `git revert --no-commit 70cd7ac` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U412-70cd7ac.patch`. |
| U413 | `80d478a` | 2026-12-30 | **Design v24: the review panel** (J539): `src/v24/look.ts`, `LookPanelV24.tsx`, `look.test.ts` (new), `src/versions/StagingBar.tsx` (the Look button, the looks put on the root), `src/styles/motion.css` (spacing, depth and Progress A to C), `src/v23/ProgressHomeV23.tsx` (hooks, the area under the line), `src/v24/discoverLab.ts` and `src/pages/ExplorePage.tsx` (Discover's choice moved into the panel's store). | Before: one Progress, no way to compare looks. After: a panel on every page of design 24 with four controls and Copy; with every control on Now nothing changes. | `git revert --no-commit 80d478a` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U413-80d478a.patch`. |
| U414 | `5867a1c` | 2026-12-31 | **Design v24: five Progress looks** (J540): `src/styles/motion.css` (the three looks replaced by five), `src/v24/look.ts` (the options), `look.test.ts`, `j528.test.tsx` (an old test read to the end of the file; it now stops at its own block). | Before: Now, A Cards, B Warm, C Dark top. After: Now and five looks, same content and order. | `git revert --no-commit 5867a1c` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U414-5867a1c.patch`. |
| U415 | `6e9aaa8` | 2026-12-31 | **Design v24: four Discover looks** (J541): `src/styles/discover24.css` (new, imported in `src/index.css`), `src/pages/ExplorePage.tsx` (the attribute; the lazy layouts removed), `src/v24/discoverLab.ts` (ids now, gallery, panels, bands, editorial), `DiscoverLabV24.tsx` (removed), `DiscoverSwitchV24.tsx`, `discoverLab.test.ts`. | Before: four layouts that changed the page's content. After: four looks of the same page. | `git revert --no-commit 6e9aaa8` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U415-6e9aaa8.patch`. |
| U416 | `c011b27` | 2026-12-31 | **Design v24: looks switcher on Progress** (J542): `src/v24/LookSwitchV24.tsx` (new), `src/v23/ProgressHomeV23.tsx`, `src/styles/motion.css` (two looks start under the box), `src/v24/look.test.ts`. | Before: the looks only behind the Look button. After: a box on the page. | `git revert --no-commit c011b27` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U416-c011b27.patch`. |
| U417 | `70998dc` | 2026-12-31 | **Design v24: six Discover variants** (J543): `src/v24/DiscoverVariantsV24.tsx`, `discoverParts.tsx`, `discoverLab.test.tsx` (new), `discoverLab.ts` (ids now, spotlight, people, moods, deck, mosaic, quiet), `src/pages/ExplorePage.tsx`, `DiscoverSwitchV24.tsx`, `src/index.css`; removed `src/styles/discover24.css`, `discoverLab.test.ts`. | Before: four CSS looks of the same page. After: six variants with their own structure and cards, Trusted Creators in each. | `git revert --no-commit 70998dc` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U417-70998dc.patch`. |
| U418 | `40b3254` | 2026-12-31 | **Design v24: confirm a disconnect; the connected sheet tidied** (J544): `src/v24/DisconnectV24.tsx` (new, a portalled alert dialog), `src/components/wellness/DataSourcesV6.tsx`, `PermissionCard.tsx` (`asks`), `DataSourcesV6.test.tsx` (new, 7 tests). | Before: one tap disconnected; the sheet showed the source's icon twice and its name three times. After: a question first; one icon, one name. Designs 6 to 23 unchanged. | `git revert --no-commit 40b3254` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U418-40b3254.patch`. |
| U419 | `edb46ad` | 2026-12-31 | **Design v24: Discover from fundamentals** (J545): `src/v24/DiscoverVariantsV24.tsx`, `discoverParts.tsx`, `discoverLab.ts` (ids now, editor, filter), `discoverLab.test.tsx`, `DiscoverSwitchV24.tsx`, `src/pages/ExplorePage.tsx` (the stuck title solid on design 24); new `docs/design/discover-fundamentals.md`. | Before: six concept variants. After: two designs built on twelve written rules, measured and critiqued. | `git revert --no-commit edb46ad` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U419-edb46ad.patch`. |
| U420 | `fd47fa0` | 2026-12-31 | **Design v24: Progress redesigned; spacing and type presets** (J546): new `src/v24/ProgressV24.tsx`, `progressV24.ts`, `ProgressToolsV24.tsx`, tests, `src/v23/LineV23.tsx`; `src/v23/ProgressHomeV23.tsx` (design 23 only now), `src/pages/WellnessPage.tsx`, `ChatPage.tsx` (Back to Progress), `src/v24/overview.ts`; removed `OverviewV24.tsx`; `src/styles/motion.css` (presets; the Progress looks and Tight/Roomy removed), `src/v24/look.ts`, `LookSwitchV24.tsx`, `look.test.ts`, `src/versions/StagingBar.tsx`; new `docs/design/v24-spacing-scan.md`. | Before: Progress as one plan's page with a looks box; a crude spacing control. After: Progress as the plan and every chat; spacing and type presets with rules. Design 23 unchanged. | `git revert --no-commit fd47fa0` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U420-fd47fa0.patch`. |
| U421 | `832d670` | 2026-12-31 | **Design v24: Progress and presets after the critique** (J547): `src/v24/ProgressV24.tsx`, `progressV24.ts`, `ProgressToolsV24.tsx`, new `ChatRowV24.tsx`, `ChatPlanLineV24.tsx`, `ChatsPageV24.tsx`, `src/v23/LineV23.tsx`, `src/pages/ChatPage.tsx`, `WellnessPage.tsx`, `HomePage.tsx`, `SessionsPage.tsx`, `src/styles/motion.css`, `src/v24/look.ts`, tests; `docs/design/v24-spacing-scan.md` redone. | Before: no whole chat card on the first screen with three plans; four similar presets. After: three cards; three distinct options per control, one title rule. | `git revert --no-commit 832d670` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U421-832d670.patch`. |
| U422 | `0db35c7` | 2026-12-31 | **Design v24: Progress and Chats at scale; no check-in sheet by itself** (J548): new `src/v24/PlanScopeV24.tsx`, `DeleteChatV24.tsx`, `daily.ts`; `ProgressV24.tsx`, `progressV24.ts`, `ChatsPageV24.tsx`, `ChatRowV24.tsx`, `ProgressToolsV24.tsx`, tests; `src/components/daily/DailyCheckInGate.tsx`, `DailyCheckInSheet.tsx` and its test. | Before: plan tabs, every chat opened in place, a check-in sheet after the first message. After: a plan sheet, five chats and See all, a Chats page with search, filter, groups and pages, no sheet by itself on design 24. | `git revert --no-commit 0db35c7` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U422-0db35c7.patch`. |
| U423 | `7935567` | 2026-12-31 | **Design v24: need marks on chat rows** (J549): new `src/v24/NeedMarkV24.tsx`, `needMark.test.tsx`; `ChatRowV24.tsx` (redrawn), `ProgressV24.tsx`, `ChatsPageV24.tsx`, `PlanScopeV24.tsx`. | Before: a chat row was two lines of text. After: a need mark, stronger first words, the session as a chip; the plan sheet carries the same marks. | `git revert --no-commit 7935567` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U423-7935567.patch`. |
| U424 | `7d3f6ed` | 2026-12-31 | **Icon sets on /__demo; gradients on design 24** (J550): new `src/icons/` (`set.ts`, `swap.tsx`, generated `lucide.tsx` and `phosphorMap.ts`, `lucide-real.d.ts`, `icons.test.tsx`), `scripts/icons/` (`map.mjs`, `build-shim.mjs`), `src/demo/IconSetCard.tsx`, `src/v24/AuraV24.tsx`, `useAtTop.ts`, `gradients.test.ts`; changed `vite.config.ts` (two aliases, one precache exclusion), `package.json` (`@phosphor-icons/react`), `src/pages/DemoControlPage.tsx`, `src/pages/WellnessPage.tsx`, `src/v24/ChatsPageV24.tsx`, `NeedMarkV24.tsx`, `src/styles/motion.css`. | Before: one icon family, fixed; Progress a flat page; sheets plain. After: seven icon sets to compare from /__demo (Lucide unchanged by default); a slow gold light behind Progress and Chats; a gold sweep at the top of each sheet on design 24. | `git revert --no-commit 7d3f6ed` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U424-7d3f6ed.patch`. |
| U425 | `01b312e` | 2026-12-31 | **Design v24: the chosen look as default; music before sign-in** (J551): `src/v24/look.ts`, `LookPanelV24.tsx`, `look.test.ts`, new `SoundToggleV24.tsx`, `sound.test.tsx`; `src/pages/HomePage.tsx`, `ExplorePage.tsx`. | Before: design 24 opened as built, with a switch box on Discover and no music. After: Dense, Tidy, Soft and One pick by default; music on Create before sign-in with an on / off control. | `git revert --no-commit 01b312e` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U425-01b312e.patch`. |
| U385 | `a6ee8fb` | 2026-12-24 | **One tap plays in every plan.** Found when the parent agent checked J498 on another plan than the one it was tested on: stress and worry chapters opened paused, because the file was written to the audio element twice and the second write cancelled the play. Fixed in `playTrack` with a test that fails without it; the four plans were each started in the built app. Part of J498. U382 to U384 belong to work still running (J501 to J503). **Files:** `src/audio/AudioPlayerContext.tsx`, `src/audio/playTrack.test.tsx`. Shared by every design version. **Revert:** `git revert --no-commit a6ee8fb`. | [patch](update-log/patches/U385-a6ee8fb.patch) |
| U343 | `333a907` | 2026-12-21 | Simulation Board: the phone can show the real v15 app (Chat · App), replaying the J449 dry run (J450). **Ask:** the simulation must show exactly the UI a person sees while exploring the app, not only the chat. **Interpretation:** a staging-only frame that mounts the real v15 app in a storage sandbox and is driven by a click-insights event log; a toggle on the board, Chat by default; preparation, no iteration changed; the consumer app untouched. **Files:** `__sim/app.html`, `src/sim/app/` (`main.tsx`, `sandbox.ts`, `sandboxInstall.ts`, `ReplayDriver.tsx`, `replay.ts` + test, `protocol.ts`, `samples/dry-run.json`), `src/admin/pages/SimulationAppReplay.tsx`, `src/admin/pages/SimulationBoardPage.tsx` (toggle), `vite.config.ts` (third build input), `docs/simulation/app-explore/REPLAY.md`, `docs/simulation/app-explore/replay/` (`probe.mjs`, `export.mjs`, two sample JSON), `docs/reports/app-explore/replay/` (six PNG). **Before → after:** phone shows the chat only → Chat · App, App = the real v15 app replaying the dry run with taps and a synced log. **Verify:** `npm run check`, build, `replay/probe.mjs` 47 / 47, v15 captures byte-identical. **Revert:** `git revert --no-commit 333a907` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U343-333a907.patch` |
| U302 | `c981a97` | 2026-12-18 | Simulation Board: the change sheet simulated per chapter in Series B · Iteration 1 (J408). **Ask:** the business owner clarified the chat's "Change this session" sheet: it lets the person choose, from the AKPs our AI recommends in the context of the current chapter, what goes into the next build; add it to Iteration 1. **Interpretation:** at each of the 30 places the playbook offers a change, the generator fills the sheet from that chapter: "Based on your diagnosis" = the brain tweaks already offered (brain.json), each shown against the AKP it replaces in this chapter's build; "Experiments" = up to 2 Voice/Music/Image AKPs serving the plan's StateFlip (`akpsForFlip`, plus the brain's sleep chapter-1 graph for sleep) not yet in the chapter, rotated by chapter (assumption). No expected % (the brain has no measured effect). Diagnosis pick = the existing seeded change rule; each experiment added if roll < tap × 0.5 (assumption), only when a change was picked; experiments go into that build only. **Result:** 20 of 120 suggestions added (diagnosis 17 of 82, experiments 3 of 38; sheet opened 27 of 30); stress and anxiety plans have no experiment AKPs in the catalogue. Outcomes 0 of 10 changed versus the run before (no rule links a build's AKPs to playing it). The phone shows the app's own AddSheet (new optional `options` prop and per-row `why`) open on the change message, then with the picks; Behind the scenes gets a one-line "Sheet" row with details behind ⓘ; the summary row a "Change sheet · 20 of 120 suggestions added" card with ⓘ. |

## Entries

### U302 — Simulation Board: the change sheet per chapter (Series B · Iteration 1)

- **Commit:** `c981a97` · **Patch:** [`patches/U302-c981a97.patch`](patches/U302-c981a97.patch) (the generated JSON outputs are excluded; rerun the generator) · **Request:** J408 (`docs/requests/J408-simulation-change-sheet.md`)
- **Ask:** the business owner: the AI chat does ping-pong with the person; the sheet's main idea is to let the person get inspired and choose for themselves from the recommendations our AI sets (AKPs), in high context to the current chapter's build-up. Add it to Iteration 1.
- **Assumption:** the sheet is simulated where the playbook already offers a change (30 places); its rows come from the brain's data for that chapter; who adds what is a seeded roll from persona traits (labelled); no expected % is shown because the brain holds no measured effect.
- **Done:** `simulate.mjs` (`sheetOf`, `expPool`, Series B run only so the engine and control checks stay exact); `simulation.ts` (`ChangeSheet`, `SheetItem`, `LogEntry.sheet/trial`); `toThread.ts` (`sheetAt`, `SimScreen.sheet`, trial AKPs in the tweak build); `seriesB.ts` (`sheetTally`); `AddSheet.tsx` (optional `options`, `AddOption.why`); `SimChatScreen.tsx` renders AddSheet; `SimulationBoardPage.tsx` (summary card, `SheetLine`, build row "tries …"); tests in `seriesB.test.ts`.
- **Revert:** `git revert --no-commit c981a97` then `git checkout HEAD -- docs/`.
- **Verified:** full vitest (`--maxWorkers=2`), typecheck, lint, build; generator `--check` byte-identical, engine and control checks exact; outcomes equal to the run before for all 10; Playwright at 1440×900: summary with ⓘ, the sheet open in the phone, the picks, the Behind-the-scenes ⓘ.

### U301 — Simulation Board: Series A deleted, plain short summary with ⓘ, smaller phone

- **Commit:** `1b3b607` · **Patch:** [`patches/U301-1b3b607.patch`](patches/U301-1b3b607.patch) (the deleted JSON files `iteration1.json` and `iteration2.json` are excluded; their content stays in `docs/simulation/board/v4/sim.json` and `iteration2/sim.json`) · **Request:** J407 (`docs/requests/J407-simulation-board-simpler.md`)
- **Ask:** delete the old iterations; simplify the heavy text with plain words and ⓘ for details; make the phone small enough to see without scrolling.
- **Assumption:** "delete" means from the app (the board, registry, data and tests); the generators and outputs under `docs/simulation/board/` stay as the record. 0.7 is the scale that fits the controls and the whole phone in a 900px-tall screen.
- **Done:** see the summary row.
- **Revert:** `git revert --no-commit 1b3b607` then `git checkout HEAD -- docs/`.
- **Verified:** full vitest (`--maxWorkers=2`), typecheck, lint, build; both generators' `--check` (Series B byte-identical; Series A iteration 2 against its docs copy); Playwright at 1440×900: summary with ⓘ open, and the phone with its controls inside the viewport (controls top 173px, phone bottom 804px, no horizontal scroll).

### U300 — Simulation restart: Series B · Iteration 1 with data sources

- **Commit:** `4c9f312` · **Patch:** [`patches/U300-4c9f312.patch`](patches/U300-4c9f312.patch) (the large JSON files `src/admin/data/simulation/seriesB-iteration1.json`, `docs/simulation/board/series-b/iteration1/sim.json` and `control.json` are excluded; rebuild them with `simulate.mjs`) · **Request:** J406 (`docs/requests/J406-series-b-iteration-1.md`)
- **Ask:** restart the simulation iterations from 1; add the data sources to the brain's run, properly.
- **Assumption:** the sources per persona (`sources.mjs`), Lina's sync gap, Sofia's pause, and "I feel ok" = last after-chapter score ≥ 7 are ours; every signal is simulated; rule thresholds are `needsReview`.
- **Done:** see the summary row and `docs/simulation/board/series-b/iteration1/README.md`.
- **Revert:** `git revert --no-commit 4c9f312` then `git checkout HEAD -- docs/`.
- **Verified:** `seriesB.test.ts` (archive grouping, default series, explicit severity and sources, deterministic signals, consent, brain decisions in the steps and the phone, coverage 100/100, byte-identical rerun), `SimulationBoardPage.test.tsx` (default Series B, archived iteration 1), the generator's own checks (Series A iteration 1 reproduced, no-data control equals Series A iteration 2-control); full vitest, typecheck, lint, build; Playwright at 1440 and 402.

### U299 — Data sources in the AI brain

- **Commit:** `2dfeae3` · **Patch:** [`patches/U299-2dfeae3.patch`](patches/U299-2dfeae3.patch) · **Request:** J405 (`docs/requests/J405-data-sources.md`)
- **Ask:** the business owner's data-sources brief in the brain, admin and the v15 screen.
- **Assumption:** sync cadences, retention and every rule threshold are ours (`needsReview`); Garmin and Samsung payload field names are illustrative; the registry file is `sourceRegistry.ts` because `dataSources.ts` already exists (report sources, U146).
- **Done:** see the summary row and `docs/research/data-sources-model.md`.
- **Revert:** `git revert --no-commit 2dfeae3` then `git checkout HEAD -- docs/`.
- **Verified:** `sourceRegistry.test.ts` (27: registry schema, each normaliser, precedence, consent, each rule, missing data, safety, brain API, simulated series), `DataSourcesV15.test.tsx`, `BrainDataSourcesPage.test.tsx`; full vitest, typecheck, lint, build; Playwright at 1440 and 402 (v15 and v14 Data sources, admin page; no horizontal scroll).

### U269 — Design v13 Progress → Overview as one calm story

- **Commit:** `372751b` · **Patch:** [`patches/U269-372751b.patch`](patches/U269-372751b.patch) · **Request:** J363 (`docs/requests/J363-v13-progress-overview-calm.md`)
- **Ask:** the business owner (via the product owner): the v13 Overview reads like a widget dashboard; keep it meaningful but simpler, with the voice of a wellness app.
- **Interpretation:** one hero surface (white, gold glow) and plain sections: greeting, soft curve (the 30-day points without the future one; goal as a faint marker), two facts (chapters with quiet time summed from chapter minutes; what helped most), one next step (the primary journey's next chapter; on Rough the shortest dipped one). "Example" label kept. Story and About this are small links. Patterns and the full trajectory moved to Journey; the toolkit, pillars, quick-chat card, pattern nudge and Gentle Mode toggle left the Overview (Plan keeps its gentle pacing banner). The v1–v4 in-page variants do not render Overview, so there is one Overview per state.
- **Verified:** `tsc -b`, `oxlint --deny-warnings`, full `vitest` suite (`--maxWorkers=2`); screenshots at 402×874 for First time, Active, Rough, top and scrolled, before and after; no horizontal scroll.

### U268 — Design v13 Home: Your numbers in white and gold

- **Commit:** `73b048d` · **Patch:** [`patches/U268-73b048d.patch`](patches/U268-73b048d.patch) · **Request:** J362 (`docs/requests/J362-v13-home-your-numbers.md`)
- **Ask:** the business owner (via the product owner): the v12.4 Today "Your numbers" on v13 Home for signed-in people, in Aurelia's light branding, not the dark obsidian look.
- **Interpretation:** v13 is built on v8, whose check-in writes `aurelia.journey` (mood 1–5), not the v10 before/after store, so every row reads the journey: How you left is the last mood on its own 1–5 scale with its word (no conversion to /10); Change per chapter is the average mood step between the last check-ins; Time for you and Chapters are `v13MonthTotals`, the helper Me uses, so Home and Me agree. A dip shows as "−1 average, a softer stretch" in espresso, never red. No example data is shown, so nothing needs an "Example" label. Placed after the next-chapter card and before the composer (the composer sits in the hero); the next-chapter card already lists chapters, so the section shows totals, not the list.
- **Verified:** `tsc -b`, `oxlint --deny-warnings`, full `vitest` suite; screenshots at 402×874 signed in (with check-ins and first-time empty) and before; page width 402.

### U267 — Design v13 Me: the v12 cover layout in Aurelia's light tone

- **Commit:** `2392e0b` · **Patch:** [`patches/U267-2392e0b.patch`](patches/U267-2392e0b.patch) · **Request:** J361 (`docs/requests/J361-v13-me-cover-light.md`)
- **Ask:** the business owner (via the product owner): v12's Me cover layout for v13, but white with Aurelia's gold/yellow gradient.
- **Interpretation:** only your own Me on v13 (`useV13() && me`); gradient stops are the v8 CTA's (`#FFE682 → #F2B705 → #FF881B`), with a deeper `#D69E02 → #FF881B` for the figure so it reads on white. Counts come from `aurelia.journey` check-ins this month (3 min for the first chapter, 10 after, as in v12); Working on from the chosen StateFlip, default Good sleep.
- **Follow-up:** `64cbae6` re-saved the two previews as webp (the PNGs broke the 150 KB preview limit); its diff is appended to the patch. Revert both commits together.
- **Verified:** `tsc -b`, `oxlint --deny-warnings`, full `vitest` suite; screenshots at 402×874 signed in, top and bottom, no horizontal scroll.

### U266 — Admin sidebar: Changelog with v13 badge directly under Start here

- **Commit:** `a760bbe` · **Patch:** [`patches/U266-a760bbe.patch`](patches/U266-a760bbe.patch) · **Request:** J360 (`docs/requests/J360-changelog-sidebar-and-records.md`)
- **Request:** the product owner could not find the v13 versioning menu in the Admin sidebar.
- **Changed:** `src/admin/AdminLayout.tsx` (Changelog moved out of the Reports group to the second item, under Start here, with a gold `v13` badge).
- **Before → after:** hidden below the open Overview / Reports groups → always visible without scrolling.
- **Verified:** `npm run check` on 15 Dec (`tsc -b`, `oxlint --deny-warnings` 0, Vitest 155 files / 1,087 tests passed).
- **Revert:** `git revert --no-commit a760bbe` then `git checkout HEAD -- docs/`.

### U265 — Design v13, AI Brain v9 (96%), Competitor Research PDF, unified Changelog and Report Charts

- **Commit:** `e17da36` · **Patch:** [`patches/U265-e17da36.patch`](patches/U265-e17da36.patch) (text diff; audio and image files show as binary) · **Request:** J359 (`docs/requests/J359-design-v13-ai-brain-v9-reports.md`)
- **Request:** 13–14 Dec, many asks in one push: Design v13 off v8; AI Brain to at least 95% without touching the consumer app; Competitor Research report with PDF; v13 before / after with real screenshots; one Changelog page; editorial report typography; charts on all Reports.
- **Changed (132 files):** new `src/v13/*` (Home, Discover, Progress, data sources, audio, story, graphs, tests), `public/audio/chat-*.mp3`, `public/versions/v13/*`, `src/versions/versions.ts`, `releases.ts`, `useUiVersion.ts`, `src/styles/versions.css`, `motion.css`, consumer pages (`HomePage`, `ExplorePage`, `ChatPage`, `WellnessPage`, `SessionsPage`, `SessionDetailPage`), `AppLayout.tsx`, `TabBar.tsx`, `SessionGridCard.tsx`, `JourneyCard.tsx`; admin `flipPlans.ts` (composed plans), `brainReadiness.ts` (v9), `akpDashboardValue.ts`, `stateFlipDepth.ts`, `competitorResearch.ts`, `v13Brief.ts`, `whatsNext.ts`, `dataSources.ts`, `reportBriefs.ts`, `pageHelp.ts`, `ChangelogPage.tsx`, `V13BeforeAfterPage.tsx` + print, `CompetitorResearchPage.tsx` + print, `ReportCharts.tsx`, `reportColors.ts`, all 9 report pages, `admin.css`, `ui.tsx`, `AdminLayout.tsx`, `App.tsx`; research notes.
- **Before → after:** thinking readiness 70 → 96, built 53 → 73, AKP backend 95 → 100, StateFlip chapter plans 7 → 125 of 125, simulation quality 79 → 79, production 2 → 2; Dashboard still scores v11.
- **Verified (at commit, 14 Dec):** `npm run check` caught two missing registry entries for `/admin/reports/competitor-research`, fixed before commit; `tsc -b`, `oxlint --deny-warnings` 0. Re-run on 15 Dec on top of U266: 155 files / 1,087 tests passed.
- **Not logged at push time:** this entry, its patch, J359 and the CHANGE-LOG line were written on 15 Dec.
- **Revert:** `git revert --no-commit e17da36` then `git checkout HEAD -- docs/`.

### U264 — Design v11, v11 Dashboard scoring, and Design v12.1–12.4 app-wide luxury minimalist explorations

- **Commit:** `6372222` · **Patch:** [`patches/U264-6372222.patch`](patches/U264-6372222.patch) · **Request:** J358 (`docs/requests/J358-design-v11-and-v12-luxury-explorations.md`)
- **Request:** build Design v11 for market-validation UX, move the admin Dashboard and scoring models to v11, add top 3 StateFlip chapter plans, replace mock recap/reminder with real client-side implementations, and build Design v12.1–12.4 across all consumer screens (pre-login and signed-in) in a quiet luxury minimalist direction with bespoke imagery.
- **Changed:** `src/v11/*`, `src/v12/*`, `src/assets/v12/*.webp`, `public/v12/particle-hero.js`, `public/versions/v11|v121..v124/*.webp`, `src/versions/v12Variants.ts`, `releases.ts`, `versions.ts`, `StagingBar.tsx`, `VersionSwitcher.tsx`, `src/styles/versions.css`, consumer pages (`HomePage`, `SignInPage`, `ExplorePage`, `ChatPage`, `WellnessPage`, `ProfilePage`, `PlayerPage`, `SessionsPage`, `SessionDetailPage`, `UpgradePage`), `src/admin/data/*` (v11 scoring, marketValidation, simulationQuality, brainReadiness v8, uxReadiness, flipPlans 4→7), `ValidationSections.tsx`, `MarketValidationPrintPage.tsx`, `docs/research/v11-words-on-screen.md`, `docs/research/v12-warmth-explorations.md`.
- **Before → after:** v10 4/6 market validation (North Star 61, simulation quality 77, 4 StateFlip plans) → v11 6/6 simulated market validation (North Star 68, simulation quality 79, UX readiness 80, 7 StateFlip plans, production readiness 2); v12.1–12.4 full app-wide light travertine & obsidian dark explorations with bespoke zero-people personal photography.
- **Verified:** `tsc -b`, `oxlint --deny-warnings` (0 warnings, 0 errors), 150 test files / 1,039 tests passed, `vite build`, and live 402×874 mobile browser audit across pre-login Home, Sign In, Sign Up, Today, Discover, Chat, Progress, Me, Library, Session Detail, and StagingBar dropdown.
- **Revert:** `git revert --no-commit 6372222` then `git checkout HEAD -- docs/`.

### U263 — Dashboard: simulated market validation, UX readiness, persona satisfaction, feature readiness

- **Commit:** `27d89ab` · **Patch:** [`patches/U263-27d89ab.patch`](patches/U263-27d89ab.patch) · **Request:** J352 (`docs/requests/J352-dashboard-validation.md`)
- **Request:** four new sections on the admin Dashboard, each computed by deterministic simulation and read from the existing models, design v10 by default with production v5 beside it, an i drawer per section; market validation as a 30-day journey for the 1,000 persona v5 agents with Pass / Fail and P10–P90 against productGoals, calibrated to published benchmarks with a documented factor, sensitivity and an Export PDF; UX readiness by flow; persona satisfaction for the six personas and the 38 types; feature readiness by stage.
- **Interpretation:** the journey runs days 0–36 so the productGoals definition of D30 (days 30–36) can be read; "pays" is intent at the free limit; since no persona agent carries a risk flag, safety is tested with twelve probe briefs (ours) through the design's screen; a criterion passes on its median over 20 seeds; UX items that a static scan cannot see are listed as not measured.
- **Changed:** `src/admin/data/marketValidation.ts`, `uxReadiness.ts`, `personaSatisfaction.ts`, `featureReadiness.ts` and their tests (one snapshot pins the v5 journey); `src/admin/components/dashboard/ValidationSections.tsx`; `src/admin/pages/BrainDashboardPage.tsx`, `MarketValidationPrintPage.tsx`; `src/App.tsx` (print route); `src/versions/releases.ts` (`dashValidation`); docs.
- **Before → after:** the Dashboard had no market validation, UX, persona or feature readiness view → four sections with drawers; v5 numbers elsewhere unchanged (simulation quality on v5 still 74, tested).
- **Verified:** typecheck, lint, full Vitest suite; vite on port 5711, the four sections and one drawer each at 1280 and 402 (light), no horizontal overflow at either width.
- **Revert:** `git revert --no-commit 27d89ab` then `git checkout HEAD -- docs/`.

### U217 — StateFlip depth: trajectory for every StateFlip, cost per chapter, metric lines by week

- **Commit:** `2309b88` · 2026-12-05. **Patch:** [U217-2309b88.patch](patches/U217-2309b88.patch).
- **Request (J304):** product owner, "carefully": A3 slider dynamics for every StateFlip, A52 cost for each chapter/version and the predicted incremental move, A31 three metric lines on a calendar-weeks axis; do not change the live model's outputs; staging-only flag.
- **Interpretation:** views only. Trajectory = `trajectory(start)` priced per chapter at its own minutes (3/4/6/8) and tier, timed by the chapter time model; cost per StateFlip uses the existing formula (path's cost a chapter × the group's chapters played ÷ chance). Non-sleep StateFlips start at their group's middle person (`startForChapters`, as `flipTime` does) and are labelled "no AKP plan per chapter". Days a week turns listening days into calendar weeks. Metric lines over time keep their definitions; density and velocity are flat inside one journey (they move with sessions), said on the page.
- **Files:** new `src/admin/data/stateFlipDepth.ts`, `stateFlipDepth.test.ts`, `stateFlipDepth.live.test.ts` (+ snapshot), `src/admin/pages/lab/FlipDepth.tsx`; edited `StateFlipsPage.tsx` (URL-driven tabs, Any StateFlip), `StateFlipsCatalogue.tsx` (drawer trajectory), `CostReportPage.tsx` and `MetricLinesChart.tsx` (over-time view), `ownerAsks.ts` (A3, A52 links on staging), `releases.ts` (`stateFlipDepth`).
- **Before → after:** sliders for sleep only on the plan's flat sum; one cost per chapter for 124 StateFlips; metric lines by stage → a trajectory with sliders for all 125, cost and uplift per chapter with a version comparison, metric lines by chapter or week.
- **Key numbers:** sleep 42 chapters (X 9, Y 22, Z 42), 65 days (10 weeks at 7 a week), $13.16 journey, $17.65 per StateFlip, 49%; per phase mood 9 ch $1.98 +20.6 pts ($0.096/pt), habit 13 ch $3.66 +19.5 ($0.188), skill 20 ch $7.52 +20.6 ($0.365); repetitions proposal 79 days (11 rest days, 12 weeks) vs 65 (10), same $13.16 and 85 listens. SF-MEN-03: start 48.5, 27 ch, 51 days, $9.08, $15.38 per StateFlip at 3–8 min ($21.47 at 10 min), 51%. SF-EMO-12: start 59, 20 ch, 42 days, $7.02, $10.33 ($13.83), 54%. Metric lines by week, stage 1: 23% flipped within 8 weeks at 15 min a day, 49% by week 11, $26.46 per StateFlip.
- **Verified:** typecheck, lint, vitest full suite (`--maxWorkers=2`); Playwright at 402 and 1280, light and dark, sleep + SF-MEN-03 + SF-EMO-12, the drawer and the Cost report panel; no horizontal overflow. Fixed from the screenshots: price tier clipped at 402, an "8 weeks" label over the cost line, a redundant bad/good line, "X 0" now "X past", the two cost-per-StateFlip figures labelled with their chapter length. `qa:contrast` not run (text uses adm ink tokens only).
- **Revert:** `git revert --no-commit 2309b88 && git checkout HEAD -- docs/`.

### U210 — /simulator: how Aurelia works, end to end

- **Commit:** `d3d16f1` · 2026-12-05. **Patch:** [U210-d3d16f1.patch](patches/U210-d3d16f1.patch).
- **Request (J294):** product owner: "a secret page, reachable only by URL: /simulator" for clients and potential investors, explaining end to end how Aurelia works: a few realistic cases, the person's interaction step by step and what Aurelia processes inside the system at each step, until the case is complete. Not linked from any menu, sidebar, drawer, wiki or search; production and staging behind its own flag.
- **Interpretation:** behind the site lock like every other page (it is hidden by not being linked, not by a password of its own), outside sign-in, `noindex, nofollow` (index.html already sends it; the page repeats it). Cases built only from the data modules: sleep (SF-PHY-01 from 25, the chapter plan, chapter 7's example script, cost per chapter, listens and days from `sleepTime`), stress (SF-EMO-11, cluster Stress Relief Seekers, the cohort's median person via `flipTime`), B2B2C (SF-MEN-03, cluster Burnout Recoverers, the employer team-plan journey and its counts-only report), and a worse check-in (four mornings at face 2 → `livePlan` status worse, pace ×0.77, one extra listen, 42 → 52 chapters). Concept colours from Admin → Big picture. One label: "Illustrative simulation · figures modelled, not measured".
- **Files:** new `src/simulator/{cases.ts,system.ts,cases.test.ts,SimulatorPage.tsx,PhoneMock.tsx,SystemDiagram.tsx,simulator.css}`; `src/App.tsx` (lazy route), `src/versions/releases.ts` (`simulator: true`).
- **Before → after:** no such page → /simulator with hero, case picker, two synced lanes (phone mock | system diagram with active nodes, edges and data chips; below `lg` the diagram becomes the active components by layer), end state per case, the whole-system overview and Present mode.
- **Verified:** typecheck, lint, vitest (full suite 657 passed); Playwright at 1440 and 402 through every case (no horizontal scroll, title and robots meta present); `grep -rn /simulator src` finds only the route and the flag.
- **Revert:** `git revert --no-commit d3d16f1 && git checkout HEAD -- docs/`.

### U178 — Design v6: Data sources and Progress analytics (staging only)

- **Commit:** `6e2f4bc` · 2026-12-03.
- **Request (J237):** business owner: Data sources to look like ChatGPT Health (logos, compact list, connect flow) and Progress analytics like its Activity card, "run it against AI brain and other important sources"; product owner: mobile changes, staging first.
- **Interpretation:** a new design version v6 (= v5 + these), so v1–v5 stay exact. Logos are brand-neutral glyphs on colour tiles (no trademarks). Progress numbers come from the sleep StateFlip chapter plan; with no check-ins the model's chapter 3 is shown and labelled as an example; with check-ins, chapters done = check-ins. The permission card is built and shown on the synced screen as the pattern (not yet in the cockpit, to avoid a chat refactor).
- **Files:** new `src/lib/progressModel.ts`, `src/lib/sourceSync.ts` (+ tests), `src/components/wellness/{DataSourcesV6,ProgressAnalyticsV6,PermissionCard,SourceTile}.tsx`, `src/admin/pages/V6BeforeAfterPage.tsx`, `public/admin/versions/v6/*.webp`; edits in `src/pages/WellnessPage.tsx`, `src/versions/{versions,releases}.ts`, `src/styles/versions.css` (tab-bar rule widened to 6), `src/App.tsx`, `src/admin/AdminLayout.tsx`, `src/designsystem/catalogue.ts`.
- **Before → after:** v5 toggle cards + meters → v6 one list with status and check/+, connect sheet, synced summary; v5 words-only Your goals → v6 analytics from the model, with the v5 words underneath ("In your words").
- **Revert:** `git revert --no-commit 6e2f4bc && git checkout HEAD -- docs/`.

### U182 — Chapter time model and the Coach Planner (design v7, staging only)

- **Commit:** `8294ceb` · 2026-12-03.
- **Request (J243):** business owner (docs/briefs/2026-12-03-pathatlas-coach-planner.md, 2026-12-01 part 3): "chapter model.. need time included.. minutes of content made via AI across chapters.. how many times listen to each chapter.. and days to make state-flips"; "user chooses 3 Universal needs (3 state flips).. 3 sessions in parallel.. I need to see these predicts made by our AKP analysis AI brain"; "Gameplan is dynamic, as we iterate on it via predictions vs actuals (users feedback)".
- **Interpretation:** one model, extended in `chapters.ts`: minutes by layer (existing 3/4/6/8 rule); listens mood 1, habit 2 (the next night), skill 2 and 3 from a score of 75 (assumption); listening minutes = Σ minutes × listens; days from a schedule at 15 listening minutes a day (the mock-up's 150 min / 10 days), at most 3 sittings, re-listens on a later day. Sleep in full (42 chapters); any other StateFlip from its chapters to flip (the model path of that length via `startForChapters`), labelled model estimates. Re-plan (`livePlan`): actual uplift = model uplift × face (0.3/0.65/1/1.2/1.4) × 0.5 if not helped; pace = actual ÷ predicted progress, shrunk towards 1 by done ÷ (done + 6), 0.6–1.5; behind (<0.9) re-plans the rest with the model's trajectory at that speed + one more listen of the next chapter, ahead (>1.1) re-plans shorter. In the app, design v7 (cumulative, `RELEASES.uiV7`), Progress gets a first tab "Plan"; plans and check-ins in `aurelia.planner` (lib/storage). Its check-in is separate from the existing Daily check-in (to merge later).
- **Files:** `src/admin/data/chapters.ts` (time model + `livePlan`) + `chapterTime.test.ts`; `src/admin/pages/lab/ChaptersPage.tsx` (Time section), `src/admin/pages/lab/StateFlipsCatalogue.tsx` (list columns only); new `src/lib/coachPlanner.ts`, `src/components/wellness/CoachPlannerV7.tsx`, `src/admin/pages/V7BeforeAfterPage.tsx`, `public/admin/versions/v7/*.webp`; edits in `src/pages/WellnessPage.tsx`, `src/versions/{versions,releases}.ts`, `src/styles/versions.css` (tab-bar rule widened to 7), `src/App.tsx`, `src/admin/AdminLayout.tsx`, `src/designsystem/catalogue.ts`.
- **Before → after:** chapters had minutes and cost only → minutes, listens, listening minutes and days (sleep 42 ch · 273 AI min · 85 listens · 591 min · 65 days at 15 min/day); StateFlips list had chapters/chance/cost → + Minutes · Listens · Days for all 125; v6 Progress → v7 Progress → Plan with up to 3 Game Plan cards, calendar, check-in and re-plan.
- **Revert:** `git revert --no-commit 8294ceb && git checkout HEAD -- docs/`.

### U197 — Buyer agent v2 and versioning

- **Request (J270):** the product owner: "we built the buyer agent before; with the data variables we have now it should get better. Iterate on it again, and there must be versioning."
- **Interpretation:** v1 = every buyer test up to test 9 (`buyerRunV9.ts` and earlier), left untouched and pinned in a test. v2 is a new seeded model (`buyerAgentV2.ts`): one buyer = Audience CNN cluster × v4 persona living that cluster's situations (5 per cluster, 975). Problem StateFlip = the cluster's first mapped flip, else the persona's own; chance, chapters and cost per flip from `stateFlipCosts`; days from `flipTime` at the persona's minutes a day; buyer state from AI attitude (−1 if they stopped an app, +1 when their chance ≥ 50% is shown, +1 via a partner) on a five-step ladder drawn from his Audience Emotions sheet; WTP = competitor anchor × income × state × chance × ±15%; offer from the cluster's business segment; objection = the first that applies; margin = a year of revenue (store fee 15%, seat, partner share 70%) − one StateFlip served. All constants in `ASSUMPTIONS`, each labelled ours or source. Versioning: `BUYER_AGENT_VERSIONS` + `BUYER_AGENT_VERSION`, the page switch and a VersionTag entry.
- **Files:** new `src/admin/data/buyerAgentV2.ts`, `buyerAgentV2.test.ts`, `src/admin/pages/reports/BuyerAgentV2.tsx`; edits in `src/admin/pages/reports/BuyerAgentReportPage.tsx`, `src/admin/data/elementVersions.ts`, `src/admin/data/pageHelp.ts`, `src/versions/releases.ts`. Checked in Playwright at 1280px and 402px (no horizontal scroll; tables scroll in their panels; v1 opens with the switch).
- **Before → after:** one model, one price, one offer, no cost → v1 ↔ v2 switch; v2 (simulated): 294 of 975 buy (30%, v1 245 of 975 would pay), best tested price $70/yr, B2B2C partner $22.07 margin × likelihood per buyer, B2C $18.46, B2B $16.77; segments Lifestyle > Behavior > Psychographics > Demographics > Interest; top objection "not in my language" (330).
- **Revert:** `git revert --no-commit b5933fb && git checkout HEAD -- docs/`.
- **Incident:** a first commit of this work (`4e18cf0`) was made on the shared `web_app` ref from an index based on J267, so it silently reverted U198 (Command Center) and J268's files, and it reached origin through another agent's merge. The merge that lands U197 restores U198's files (`commandCenter.ts`, its test, `CommandCenterPage.tsx`, the route, menu item, flag, Help and version entries) from `a142193`; J268's docs were already back.
### U196 — API Hub (A48) with the AI-model tournament (A47)
### U199 — AKP proposal 2.1 (A81–A83)

- **Request (J275):** the product owner: answer the business owner's 4 Dec questions on the 2.0 tree by updating the proposal, so he is satisfied without a back-and-forth.
- **Interpretation:** a new version page, 2.0 and 1.0 untouched. Business's 18 are drafted by us (his Figma Make Business list was never shared) from his Marketing ReadMe types, Brand workbook, the funnel, the B2B2C report and our five branches; two dimensions (Buyer states, Business story & voice) have 0 Business AKPs and show the Brand rows that feed them. Wellness depth groups by uDimension → uLayer → the AKP's own layer; the person-context "Light · …" groups are one sub-branch. Defaults from docs/OPEN-QUESTIONS.md (105 wpm per MED-1's default, not 110).
- **Files:** new `src/admin/data/akpProposal21.ts` (+ test), `src/admin/pages/lab/AkpProposal21Page.tsx`; `akpProposalParts.tsx` now holds `Steps`, `TreeCard`, `Proposal2Structure` (2.0 renders the same); `akpProposal2.ts` `structureHeadline()`; route, menu, flag, module, Help, version entries.
- **Before → after:** A81 open, A82/A83 answered in chat only → one page with the answers, the deeper tree, 18 Business dimensions (304 AKPs mapped), the build diagram and defaults. Checked at 402px and 1280px, no horizontal scroll.
- **Revert:** `git revert --no-commit 20c0ba8 && git checkout HEAD -- docs/`.

### U198 — MVP Market-Fit Command Center (A49)

- **Request (J271):** A49, the business owner's "use 10,087 AKPs to identify the minimum viable feature set": one screen answering "what is the smallest set of features that reaches the MVP targets, and how close are we?".
- **Interpretation:** reuse the AI brain's MVP metrics and its 13 candidate features (aiBrain.ts). Selection is an exact search over every subset (the safety floor "Need help now?" taken first when it fits) maximising the weighted mean of the Wellness, Product and Business share of targets within an effort budget (S 1, M 2, L 4); exact, so a bigger budget never reaches less. The AKP link: each feature names the screens it changes (8 screens with PR- screen AKPs) and whether it needs chapters (script, voice, music, image per StateFlip) or StateFlip goals; slots = 18 product dimensions per screen plus the wellness slots; the AKPs behind it are the screen AKPs, the sheet AKPs they apply and the wellness AKPs. Built status read from the code. His 10,087 is stated beside our 4,058. Everything labelled simulated.
- **Files:** new `src/admin/data/commandCenter.ts` (+ test: deterministic, budget, monotonic), `src/admin/pages/CommandCenterPage.tsx`; edits in `src/App.tsx`, `src/admin/AdminLayout.tsx`, `src/versions/releases.ts`, `src/admin/data/{pageHelp,elementVersions}.ts`. Checked in Playwright at 1280px and 402px (no horizontal scroll; slider recomputes).
- **Before → after:** A49 open, the feature ranking did not use AKPs → /admin/command-center on staging; at budget 10: 7 features, 35% → 48% of targets (simulated), 339 AKPs, 104 in the Foundation, 0 reviewed.
- **Revert:** `git revert --no-commit a142193 && git checkout HEAD -- docs/`.
### U196 — API Hub (A48) with the AI-model tournament (A47)
- **Request (J269):** the product owner: build the business owner's "API Hub" ("all our AI model suppliers" per function, prototype 27 Nov 23.03) and add the AI-model tournament (A47) to it.
- **Interpretation:** one page at /admin/api-hub under AI brain, staging only. Suppliers are the Cost report's `SUPPLIERS` (no second copy) plus two analysis entries (reusing Claude) and two embeddings entries (list prices not re-read today, labelled). "In use" means the cost model's Balanced default, because no supplier API is called anywhere. Checklists are from vendor pages, marked "to confirm". Tournament: quality = assumed 0–100 per supplier (four signals and weights shown, all assumption); cost score = (cheapest + 1¢) ÷ (cost + 1¢) on a 10-minute Balanced chapter; score = w × quality + (1 − w) × cost; effect via `chapterCost` and `costPerFlipAt`. States plainly that a real tournament needs the backend and real users.
- **Files:** new `src/admin/data/apiHub.ts` (+ test), `src/admin/pages/ApiHubPage.tsx`; edits in `src/App.tsx`, `src/admin/AdminLayout.tsx`, `src/versions/releases.ts`, `src/admin/data/{pageHelp,elementVersions}.ts`. Checked in Playwright at 1280px and 402px (no horizontal scroll); the first look showed a free arm (No video) making the paid video the champion by a cost-score bug, fixed with the 1¢ floor.
- **Before → after:** A48 and A47 open → /admin/api-hub on staging with 22 suppliers across 7 tasks and the tournament simulation.
- **Revert:** `git revert --no-commit bd692b0 && git checkout HEAD -- docs/`.

### U195 — Competitors report (A13) and Google Analytics research (A14)

- **Request (J265):** the product owner: "do A13 and A14" (EUGENE-CONTEXT §0): competitor research on Calm, Headspace and Waking Up; Google Analytics against our admin.
- **Interpretation:** A13 = a full report with sources in `docs/research/` plus a readable admin report (summary first, table, cards, what it means), staging only. A14 (combined list H, audit P2-6) = what GA4 has that the admin lacks and the reverse, a GA4 event ↔ metric ↔ admin page map, privacy and consent, and a recommended split (GA4 for landing-page acquisition, our own events in the app). A GA loader was **not** added: the CSP lives in the static `vercel.json` shared by staging and production, there is no consent banner and no property ID, so it was not clearly safe; the decisions are listed in the doc.
- **Files:** new `src/admin/data/competitorsReport.ts` (+ test), `src/admin/pages/reports/CompetitorsReportPage.tsx`, `docs/research/competitors-calm-headspace-wakingup.md`, `docs/research/google-analytics-vs-admin.md`; edits in `src/App.tsx`, `src/admin/AdminLayout.tsx`, `src/demo/modules.ts`, `src/versions/releases.ts`, `src/admin/data/{reportSources,dataSources,reportBriefs,pageHelp}.ts`. The data, page and registry edits were committed inside `7ed80f1` (U194) by a concurrent agent's sweep; `b5608b1` completes them (route, module, page wrap, docs). Not checked in a browser at 402px (no browser in the session): the table scrolls inside its panel (`min-w-[640px]`, `overflow-x-auto`) and the cards stack below `lg:`.
- **Before → after:** no competitor research, A13/A14 open → /admin/reports/competitors on staging, two research docs; A13 done, A14 researched with decisions open.
- **Revert:** `git revert --no-commit b5608b1 && git checkout HEAD -- docs/`, then take out the competitors lines listed in `docs/update-log/patches/U195-b5608b1.patch`.

### U194 — Audience CNN on Personas, version tags on admin elements

- **Request (J264):** the business owner's "Audience CNN" sheet ("check tab PersonalCluster here") as the high-level view on /admin/personas, mapped to our personas, StateFlips and business segments; and a version label on every admin element, so he sees the previous and the newest version.
- **Interpretation:** his rows are imported untouched (generated file); every mapping we add is labelled "ours, to review" (rules per Type, words in the name, keyword match to v4 situations, word overlap to StateFlips). Version numbers are ours, counted from this log; pages with named versions (proposal 1.0/2.0, v6/v7) link to each other. Both behind staging-only flags.
- **Files:** `scripts/audience/extract.py`, `src/admin/data/generated/audienceSource.ts`, `src/admin/data/audienceCnn.ts` (+test), `src/admin/data/elementVersions.ts` (+test), `src/admin/components/VersionTag.tsx`, `src/admin/components/ui.tsx` (PageHeader), `src/admin/components/PageHelp.tsx`, `src/admin/pages/personas/AudienceCnn.tsx`, `src/admin/pages/PersonasPage.tsx`, `src/versions/releases.ts`, `docs/briefs/2026-12-04-audience-cnn.xlsx`.
- **Before → after:** /admin/personas opened on the persona-set summary → opens on Audience CNN (195 clusters, 139 states, 15 onboarding questions) above it; page headers had no version → "v4 · 4 Dec · was v3" chip with history (staging).
- **Revert:** `git revert --no-commit 7ed80f1 && git checkout HEAD -- docs/`.

### U193 — Big picture level labels, chapter, DOJO, term map

- **Request (J262):** "I want grouping, or some label saying what this is" on the AI brain tree; "also visualise chapter and DOJO, or add other terms if there are any".
- **Interpretation:** `Tree` takes `levels` (one name per depth) and nodes take `group` and `tag`. Desktop: fixed 196px columns so a header row names each depth (AI brain, Function, Dimension / segment, Layer · Outcome/Method/Technique); a child group sits on a tinted band with its label. Mobile: the level name in small caps above each child list. Same on the StateFlip tree (StateFlip → Stage → Chapter → Driver AKP) and Dimension tree. New §8 chapter tree (made of chapter 1's drivers, sits in SF-PHY-01 → X, built by Meta → Path → Script → Production Brief → suppliers, read by check-in → score → tournament). New §9 DOJO tree from `DOJO_LINKS` and `sleepChapterPlan()` lead drivers; sheet descriptions from `KEY_TERMS`/glossary. New §10 term map: 12 terms found in the admin data, each linked to its admin page. Checked at 1440px and 402px (scrollWidth 402).
- **Files:** `src/admin/pages/BigPicturePage.tsx`.
- **Revert:** `git revert --no-commit 7f2e441 && git checkout HEAD -- docs/`.

### U192 — Big picture node trees

- **Request (J260):** "add a visualisation in the form of node branches so it's clearer" on /admin/big-picture.
- **Interpretation:** three trees with one shared component (`Tree`): the whole system (above the existing canvas), One StateFlip as a tree (new section 7) and Dimension (above its panels). Concept colours kept. Counts from `akpSummary()`; Outcome/Method/Technique examples are the first Music AKPs in those layers; chapters per stage from `sleepChapterPlan()` (first, gap, last), and chapter 1 expanded into its five drivers. Desktop draws left → right with CSS connector lines; below `lg:` an indented tree with vertical spines, so 402px has no horizontal scroll. All expanded by default; nodes with branches fold on tap. Checked at 1280px and 402px.
- **Files:** `src/admin/pages/BigPicturePage.tsx`.
- **Revert:** `git revert --no-commit 7c3762b && git checkout HEAD -- docs/`.

### U191 — Admin Big picture page

- **Request (J259):** one admin page that visualises the business owner's vocabulary (AKP, Definition, chapter, StateFlip, tournament, score, layer, dimension), readable on a phone.
- **Interpretation:** staging only behind `RELEASES.bigPicture`; first item of the AI brain group. Colour per concept: Definition s4, AKP s1, Chapter s3, StateFlip s5, Tournament s2, Score s6. Numbers read from `akpSummary()`, `stateFlipSleep.ts`, `sleepChapterPlan()` and `STATEFLIP_DIMENSIONS`; area examples and the 13/18 product dimensions are written in. Checked at 1280px and 402px, no horizontal scroll.
- **Files:** `src/admin/pages/BigPicturePage.tsx` (new), `src/admin/AdminLayout.tsx`, `src/App.tsx`, `src/admin/data/pageHelp.ts`, `src/versions/releases.ts`.
- **Revert:** `git revert --no-commit 724727e && git checkout HEAD -- docs/`.

### U190 — /admin/akps: StateFlip picker, pan crash, rail active state

- **Request (J253):** three issues on /admin/akps from the product owner: the StateFlip picker was one long list filling the screen; moving or panning the canvas sometimes crashed the page ("Something went wrong", seen on /admin/akps?family=brand#akp-all); AKPs and Brand AKPs (drafted) both looked active.
- **Interpretation:** bug fixes, no RELEASES flag. Groups are the five StateFlip dimensions (`STATEFLIP_DIMENSIONS`, which match the ID prefixes MEN/EMO/REL/SPI/PHY) plus sleep chapter 1. The select is labelled "StateFlip group" because the graph already has a "Dimension" chip row.
- **Crash cause:** `AkpGraph` panned with `setView((v) => ({ ...v, x: g.pan!.vx + ... }))`. The updater runs when React renders, not at the pointermove; a pointerup in between sets `g.pan = undefined`, so the updater threw `TypeError: Cannot read properties of undefined (reading 'vx')`. Reproduced in Playwright with a pointerdown/move/up burst in one task (as a trackpad or touch delivers), with and without family=brand. Fixed by capturing the pan start and computing the view in `panView` (pure, tested).
- **Files:** `src/admin/pages/lab/StateFlipsCatalogue.tsx`, `src/admin/pages/lab/AkpGraph.tsx`, `src/admin/pages/lab/akpGraphView.ts` (+test), `src/admin/navMatch.ts` (+test), `src/admin/AdminLayout.tsx` (rail items are `Link` with their own `aria-current`).
- **Revert:** `git revert --no-commit 4c36783 && git checkout HEAD -- docs/`.

### U189 — Admin Help drawer

- **Request (J252):** "minor improvement agar sebagai new user tidak bingung… bisa menggunakan metode drawer untuk penjelasan yang lebih detail".
- **Interpretation:** one Help button in the header on every admin page, opening the existing `Drawer` (full width on a phone); the pages themselves unchanged.
- **Files:** `src/admin/data/pageHelp.ts` (+test), `src/admin/components/PageHelp.tsx`, `src/admin/AdminLayout.tsx`, `src/versions/releases.ts`.
- **Revert:** `git revert 0bbb37a`.

### U188 — Approval and decision sections hidden

- **Request (J249):** "decision dan ready for approval section di hide saja karena eugene jarang memilih, dia lebih prefer chat".
- **Interpretation:** hidden on every page that has them (AKP proposal 1.0, 2.0, v6 and v7 before/after); kept in code behind one flag so they can come back.
- **Files:** `src/versions/releases.ts` (`approvalSections`), the four pages.
- **Revert:** `git revert 40bfe53`.

### U187 — Latest update date in the admin header

- **Request (J248):** "tambahkan di prod dan staging untuk latest update date nya, pastikan di mobile user juga bisa lihat".
- **Interpretation:** the date is the deployment's build time, so it changes every time staging or production is updated. It sits in the admin header (visible at 402px), with the full time, environment and commit on hover.
- **Files:** `src/admin/AdminLayout.tsx` (`UpdatedChip`).
- **Revert:** `git revert 53d6736`.

### U186 — Media production frameworks on production

- **Request (J247):** product owner: "kerangka media bisa dinaikan ke prod".
- **Change:** `src/versions/releases.ts` `mediaFrameworks: true`.
- **Before → after:** production /admin/session-builder ended at Script → it continues with Voice, Music, Image, Video and Assembly.
- **Revert:** `git revert a332049`; patch `docs/update-log/patches/U186-a332049.patch`.

### U185 — Media production frameworks: Voice, Music, Image, Video, Assembly

- **Commit:** `6097be6` · 2026-12-04.
- **Request (J246):** product owner: "Setup AI brain to have framework when later other elements (music, video) start generated by backend", from the business owner's 1 Dec ask (12-01 brief, candidate ask 1).
- **Interpretation:** the Script cascade's shape repeated per medium; statuses derived honestly (partly only where AKPs or an app piece exist, nothing "exists"); the "one big prompt" is a per-chapter Production Brief built from chapters.ts (no second model); suppliers generic. Phase split (15/50/25/10%), speech share, BPM, ducking (−18/−8 dB), loudness and QA thresholds are our drafts.
- **Files:** new `src/admin/data/mediaFrameworks.ts` (+ test), `src/admin/pages/lab/MediaFrameworksPanel.tsx`; `SessionBuilderPage.tsx`, `src/versions/releases.ts` (`mediaFrameworks`), `docs/FOR-BACKEND.md` §1.11.
- **Before → after:** session builder Meta → Path → Script (16) → plus Voice → Music → Image → Video → Assembly on staging; production unchanged (checked on a production build).
- **Revert:** `git revert --no-commit 6097be6 && git checkout HEAD -- docs/`.


### U184 — Proposal 2.0 before = 1.0 after; canonical tree with Business segments; approval audit; AKP data to production

- **Commit:** `0fa5a76` · 2026-12-04.
- **Request (J244):** fix proposal 2.0's BEFORE to be exactly 1.0's AFTER; Business with B2C, B2B … inside it; "AKP matters must go to production, but anything UI stays as is"; then (same day) the business owner of the 2.0 tree: "I like this structure compared to yours": make it canonical, every branch counted, and a final AKP audit for his approval. The chapter repetitions research was deferred to next (draft note only, `docs/research/chapter-repetitions.md`).
- **Interpretation:** 1.0 is frozen on its snapshot (`coreAkps()`, the catalogue without the import, 3,106) so the proposal history stays true; 2.0's AFTER counts today's catalogue (4,058) and says so. Business keeps the 2.0 branches; the model is a second level (`uSub`) inside every branch because it cuts across them. Models: a channel and its 8 plays take the channel's model (table of 20); names with employer/employee/clinician/seat → B2B, retreat → B2B2C, creator → B2C; else by layer (B2B feature → B2B; Objection handler, Experiment design → B2C; Funnel stage, Pricing, Retention lever, Unit economics → Shared). The flag split keeps every UI change staging only.
- **Files:** `releases.ts` (`akpImportData`), `akps.ts` (`coreAkps`), `akpImport.ts` (`isImported`), `akpUniversal.ts` (`businessModel`, `BUSINESS_*`), `akpProposal.ts` (snapshot, shared constants), `akpProposal2.ts` (`businessDimensions`), `sessionBuilder.ts`, new `pages/lab/akpProposalParts.tsx` and `AkpProposal2Page.test.tsx`, `AkpProposalPage.tsx`, `AkpProposal2Page.tsx`, `AkpTreeView.tsx`, `AkpsPage.tsx`, `akpTree.ts`, `akpExport.ts` (`u_sub`), `AkpTreeView.tsx` (sub counts), `APPROVAL` in `akpProposal2.ts`; new `docs/briefs/2026-12-04-akp-approval-checklist.md`; tests: `akpImport.test.ts` describes production (4,058, views off), the three core-catalogue tests pin `akpImportData: false`.
- **Before → after:** 2.0 BEFORE showed 3 levels / layer names / 11 flat families → shows 1.0's 4 functions + Analysis, its 8-field AKP and its 8 steps; PathAtlas dimensions "Path · …" → Script (sub Path · …); Brand workbook dimensions → Brand branches (Goals 110, Script 185, Voice 30, Music 10, Image 30, Video 50, Channels 141, Skills 59), so every branch has a count; Business branches unchanged with B2C/B2B/B2B2C/Shared inside; production AKPs 3,106 → 4,058, Path steps 5–7 restated on production; Tree / Pipeline toggle still staging only.
- **Revert:** `git revert --no-commit 0fa5a76 && git checkout HEAD -- docs/`.

### U183 — AKP update: PathAtlas, Brand workbook, tree, media pipelines

- **Commit:** `95d7dac` · 2026-12-03. Staging only (`RELEASES.akpUpdate = BUILD.environment !== 'production'`).
- **Request (J242):** update the AKPs per the business owner: PathAtlas import, Brand & Marketing workbook import, Brand media pipeline, knowledge tree.
- **Interpretation:** additive and flag-gated: with the flag off `withImport` returns the catalogue untouched (production 3,106; Wellness 1,601, Product 596, Business 304, Brand 400, Analysis 205). Frameworks → layer Method (the differentiation sheet calls them the scaffold/lens a method or technique is delivered through: strategy, not causal driver; the catalogue's other Frameworks layer is already Method). Technique → Framework links are ours by shared words (the workbook has no technique column beside frameworks). Audience Emotions & States → Outcome layer, dimension "Buyer StateFlips" (his answer 6), with the transition. Marketing mechanics → MK-MEC-### inside Brand (D2). Superseded = a drafted Brand AKP with the same name as an imported row.
- **Counts (staging):** 4,058 = 3,106 + 952. Brand 615 (400 drafted + 215: Outcome 50, Mechanism 50, Skill 19, Method 10, Technique 86). Wellness 2,338.
- **Files:** `scripts/akp/extract.py`, `generated/akpSource.ts`, new `akpImport.ts`, `akpTree.ts` (+ `akpImport.test.ts`), `akps.ts` (`withImport`, status "superseded draft", `uFixed`), `akpUniversal.ts` (BRAND_WORKBOOK/BRAND_BRANCHES moved here), `akpProposal2.ts`, `sessionBuilder.ts` (`cascadeFor`), new `pages/lab/AkpTreeView.tsx`, `AkpsPage.tsx`, `SessionBuilderPage.tsx`, `BrainVisuals.tsx`, `AkpEditor.tsx`, `releases.ts`; three tests pinned to the flag-off catalogue.
- **Before → after:** /admin/akps list only → List / Tree / Media pipeline (staging); Path steps 5/6/7 Partly/Missing/Missing → Exists/Partly/Exists (staging).
- **Revert:** `git revert --no-commit 95d7dac && git checkout HEAD -- docs/`.

### U181 — Universal AKP naming

- **Commit:** `ac9edf2` · 2026-12-03.
- **Request (J240):** implement the universal naming the business owner approved in principle (proposal 2.0) on staging, then push it to production; the rest stays on staging.
- **Interpretation:** additive only: new fields beside the old ones, no AKP renamed or removed, no flag (approved to ship). Identity becomes Wellness · Person context (WL-CTX-); Analysis is its own function with layer Signal (AN-SIG-); Brand's drafted layers map to the Brand tree's branches (our draft, `BRAND_LAYER_BRANCH`). uIds are numbered in catalogue order inside each function+layer; an AKP added in the admin gets the next free number; an edited one keeps its uId.
- **Counts:** Wellness 1,601 (Outcome 528, Technique 528, Method 281, Person context 158, Mechanism 96, Skill 10), Product 596, Business 304, Brand 400, Analysis 205 (Signal). By layer: Technique 1,235, Outcome 599, Method 440, Mechanism 377, Signal 205, Person context 158, Skill 92 (= proposal 2.0's glossary, tested).
- **Files:** new `src/admin/data/akpUniversal.ts` (+ test); `akps.ts` (fields, `withUniversal` in baseAkps), `akpEdits.ts` (applyAkpEdits), `akpProposal2.ts` (re-exports the mapping), `akpSearch.ts`, `akpExport.ts`, `glossary.ts`; pages `lab/AkpsPage.tsx`, `lab/StateFlipsCatalogue.tsx` (catalogue, drawer, graph, sleep chapter), `lab/akpStyle.ts`, `lab/ChaptersPage.tsx`, `AiBrainPage.tsx`, `DictionaryPage.tsx`; `scripts/akp/export.py`; regenerated `docs/akp/*` and `public/akp/akp-v2.xlsx` (data files left out of the patch).
- **Before → after:** family/layer/modality names everywhere → universal Function · Dimension · Layer and uId first, old names kept under "Old names" and as "was …".
- **Revert:** `git revert --no-commit ac9edf2 && git checkout HEAD -- docs/`, then re-run the export (docs/akp/README.md) if the files should lose the u-columns.

### U180 — AKP proposal 2.0 on production

- **Commit:** `2e5dba1` · 2026-12-03.
- **Request:** "Yang akp proposal push ke prod ya".
- **Revert:** `git revert --no-commit 2e5dba1`.

### U179 — AKP proposal 2.0 (staging only)

- **Commit:** `78a51c0` · 2026-12-03.
- **Request (J238):** "proposal 2.0": show proposal 1.0 (before) against 2.0 (after), updated with the business owner's feedback in `docs/briefs/2026-12-03-akp-naming-feedback.md`.
- **Interpretation:** a new page beside 1.0, not an edit of it; groupings, glossary rules and wording are our draft; counts read from akps.ts, Brand rows from the workbook summary.
- **Files:** new `src/admin/data/akpProposal2.ts` (+ test), `src/admin/pages/lab/AkpProposal2Page.tsx`; route in `src/App.tsx`, rail in `src/admin/AdminLayout.tsx`, flag `akpProposal2` in `src/versions/releases.ts`, module `adminAkpProposal2` in `src/demo/modules.ts`.
- **Before → after:** no 2.0 → /admin/akp-proposal-2 with four Before | After blocks (structure 3 → 4 levels; naming 140 layer names → 5 words + person context + signal; 11 flat families → 4 trees, 26 branches + Analysis; 1 → 2 functions making media), What changed (each tied to a quote), D1–D11, collapsed Details (glossary, filters, every tree, Brand workbook).
- **Revert:** `git revert --no-commit 78a51c0 && git checkout HEAD -- docs/`.

### U177 — AKP proposal, simpler (staging only)

- **Commit:** `cce64a7` · 2026-12-02.
- **Request (J235):** the page is too heavy; show BEFORE → AFTER at a glance for a non-technical business owner.
- **Files:** `src/admin/pages/lab/AkpProposalPage.tsx` only (data module and its tests unchanged).
- **Before → after:** nine panels + TOC + stat cards → header, three Before | After blocks (11 families → 4 functions + Analysis; 16 steps → 8 with "← 10–16"; WS-C1-01 in 13 fields → 8), one "What stays" line, D1–D7 checklist with the plan in one sentence, and one collapsed Details holding the rationale, family table, AKP shape, Analysis, knowledge bases, gain/risk and plan.
- **Revert:** `git revert --no-commit cce64a7 && git checkout HEAD -- docs/`.

### U176 — AKP proposal on production

- **Commit:** `b46ff8b` · 2026-12-02.
- **Request:** "push ke prod ya".
- **Revert:** `git revert --no-commit b46ff8b`.

### U175 — Landing v4 on production

- **Commit:** `f8bf2c7` · 2026-12-02.
- **Request:** "untuk yang landing 4 naikan saja ke prod".
- **Revert:** `git revert --no-commit f8bf2c7`.

### U174 — AKP proposal page (staging only)

- **Request (J232):** the business owner asked to simplify AKPs; the product owner asked for a proposal page first, existing system unchanged.
- **Files:** `src/admin/pages/lab/AkpProposalPage.tsx`, `src/admin/data/akpProposal.ts` (+ test), `src/admin/AdminLayout.tsx`, `src/demo/modules.ts`; route and flag in `src/App.tsx` / `src/versions/releases.ts` (committed in 3a45e1d via the shared tree).
- **Before → after:** no proposal → `/admin/akp-proposal` on staging.
- **Revert:** `git revert --no-commit b382007`, remove the `akpProposal` flag and route, then `git checkout HEAD -- docs/`.

### U173 — Retreat landing v4: Night to Dawn in the Aurelia brand, with Justine

- **Commit:** `3a45e1d` · 2026-12-02.
- **Request:** the business owner likes v1 best but the pages miss "the personal touch.. like Justine for example"; the product owner supplied Justine's real photo and asked for a v4 = v1 + a much stronger sense of Aurelia branding + Justine, staging first, v1 kept.
- **Interpretation / assumptions:** v4 renders with v1's classes (`.lp .l1 .l4`) so every v1 effect is the same code path; brand overrides live in `src/landing/landing4.css`, scoped under `.l4`. Brand from the repo only: Figma tokens (espresso, gold, #FF881B), Mulish, `AureliaLogo`, the app's mood faces, Home's "Generative Wellness Care" tag and "Create the … you imagine" line. The phone glimpse is HTML/CSS, illustrative. Justine's copy is `GUIDE` from `content.ts` only; no quote attributed to her. The photo is cropped by CSS (2:3 frame, scale 1.7 about her side) so the bar shelf on the left stays out. Ink flips at luminance 0.2 (v1: 0.3), where cream and espresso give equal contrast.
- **Files:** `src/landing/Landing4.tsx`, `src/landing/landing4.css`, `parts.tsx` (bar lists v4 when its flag is on; optional `note`), `photos.ts` (`justine` 704×1526), `src/versions/releases.ts` (`retreatLandingV4`), `App.tsx` (route), `public/landing/justine.webp`.
- **Before → after:** three wireframes, Justine a labelled stand-in → a fourth, branded version with her real photo; the bar shows "v4 · Aurelia" on staging only.
- **Checked:** `npm run check`, build; preview 1440 and 402, scroll 0/20/40/60/80/100 and reduced motion: no page errors, scrollWidth = viewport, all 25 images load; /landing1 before/after pixel diff 0.00% below the bar.
- **Revert:** `git revert --no-commit 3a45e1d` then `git checkout HEAD -- docs/`.

### U172 — Retreat landings: meditation-led photographs, own set per page

- **Commit:** `6580162` · 2026-12-01.
- **Request:** place 17 new AI-generated photos (meditation as lead theme per the business owner's reference) so each landing has its own photos, and fill the three Justine slots.
- **Interpretation / assumptions:** Justine is a real person, so the guide photos are stand-ins labelled on the image ("Illustrative · not Justine · real portrait to come"); alt text never names her. Mood kept per page: v1 night → dawn, v2 strict black and white, v3 warm Mediterranean.
- **Files:** `public/landing/*.webp` (+17), `src/landing/photos.ts`, `parts.tsx` (`GuidePhoto`), `Landing1–3.tsx`, `landing.css` (guide caption; `.l1-apply::before` wash).
- **Before → after:** v1 repeated first-light and shared photos with v3; Apply text sat on the brightest backdrop frame. Now v1/v3 share only the v1 backdrop frames first-light and sunrise-room (v3 day thumbnail, band 3); Apply has a sky-coloured wash. `bw-cushion` is unused (file kept).
- **Checked:** `npm run check`, build; preview 1440 and 402, scroll 0/25/50/75/100 and reduced motion 0/50: no page errors, scrollWidth = viewport, every image loaded, top bar note not truncated (its 402px short form shortened to "AI, illustrative", which was clipped before).
- **Revert:** `git revert --no-commit 6580162` then `git checkout HEAD -- docs/`.

### U171 — Retreat landings: AI-generated photographs

- **Commit:** `3da23af` · 2026-12-01.
- **Request:** the product owner gave a 20-image Higgsfield quota to enrich /landing1–3; act as head of creative, make the pages feel alive and premium without AI slop, keep structure, copy and signature effects.
- **Interpretation / assumptions:** images are illustrative and labelled so in the top bar; Justine is a real person, so she stays a placeholder ("PHOTO: Justine, real portrait to come"). Under reduced motion there is no Ken Burns, scale-in or clip reveal; the backdrop still follows the scroll position (colour, not movement, same as the sky).
- **Files:** `public/landing/*.webp` (20, ~1.9 MB, ≤1600px), `src/landing/photos.ts` (names + intrinsic sizes), `parts.tsx` (`Photo`, bar note, PHOTO placeholder kind), `Landing1.tsx`, `Landing2.tsx`, `Landing3.tsx`, `landing.css`, `vite.config.ts` (precache ignores `landing/**`; runtime CacheFirst `landing-photos`, 40 entries, 30 days).
- **Why not precached:** the precache installs for every visitor of the app; 1.9 MB of photos for three marketing pages would more than double what a consumer downloads on first visit. Seen photos are cached at runtime instead.
- **Checked:** `npm run check`, build; preview at 1440 and 402, scroll 0/25/50/75/100 and reduced motion 0/50: no page errors, scrollWidth = viewport, every image loads (naturalWidth > 0).
- **Revert:** `git revert --no-commit 3da23af` then `git checkout HEAD -- docs/`.

### U170 — Chapters: the one unit, in the admin

- **Commit:** `7634c4b` · 2026-12-01.
- **Request:** the product owner: implement the chapter system the business owner wants (briefs of 27 Nov, 29 Nov and 1 Dec), with strong visuals in the admin. A chapter is the one unit for progress to a StateFlip, for the AI learning which AKPs work (check-in after each chapter), for cost (per chapter, per StateFlip, per 1,000 won flips) and for habit; "work like StateFlips — cost per chapter etc".
- **Interpretation / assumptions:** no new model. Score path = `sleepChapterPlan()` (42 chapters from 25); price per media = `chapterCost()` with the model's Balanced preset at each chapter's own length; chance and chapters played = `sleepFlip()`. Minutes: chapter 1 = 3, mood 4, habit 6, skill 8 (assumption). Video = 0 (audio-first MVP). Only sleep has a per-chapter plan; `chaptersFor()` returns [] for the other 124 StateFlips and the page says so. Pacing (≤ 3 a day within the minutes, one on a busy day, none on a rest day) and re-plan rules (better: skip every 5th remaining; same: swap the next 3 leads; worse: a repeat after every 4 remaining) are labelled assumptions.
- **Files:** `src/admin/data/chapters.ts` (+ `chapters.test.ts`), `harmony.test.ts`, `src/admin/pages/lab/ChaptersPage.tsx`, `App.tsx`, `AdminLayout.tsx` (rail: AI brain, after StateFlips, Clapperboard icon), `src/demo/modules.ts` (`adminChapters`), `src/versions/releases.ts` (`chapters`), links in `StateFlipsPage.tsx`, `DictionaryPage.tsx`, `AiBrainPage.tsx`; `docs/FOR-BACKEND.md` §1.10.
- **Numbers shown:** 42 chapters, 273 minutes, $0.16–$0.38 a chapter (mean $0.313), $13.16 for one person's journey, $17.65 per StateFlip at these lengths (mean × 27.5 played ÷ 49%), $26.46 in the model at 10 minutes ($0.47 a chapter); per 1,000 starters $8,608, per 1,000 won flips $17,647. Voice is 52% of the cost.
- **Checked:** `npm run check`, build; preview at 1440 light/dark and 402 dark: no page errors, scrollWidth = viewport; `qa:contrast` 0/0 on chapters, stateflips, dictionary, ai-brain.
- **Switch on for production:** set `RELEASES.chapters` to `true` (on request only).
- **Revert:** `git revert --no-commit 7634c4b` then `git checkout HEAD -- docs/`.

### U169 — Recreate above the tab bar; challenges hidden for the MVP

- **Commit:** `7116117` · 2026-12-01.
- **Request:** the business owner: "Regenerate" (the Recreate button) hidden behind the bottom tab bar on session details (Android, staging, v5); and "Pls remove Challenge section from MVP.. we wait with this feature." Mobile freeze lifted by the product owner for these two items only.
- **Root cause:** SessionDetailPage portals its bottom bar to <body> (because `.u-page` is transformed), so the v4/v5 rule in `versions.css` (`:root[data-tabbar] .u-page .fixed.bottom-0`) never matched it; the bar stayed at bottom 0 under the 64px tab bar.
- **Change:** `data-above-tabbar` on the bar and `data-above-tabbar-page` on the page; `versions.css` lifts the bar by 64px + safe-area (152px with the floating player) and pads the page to match, below lg only. `RELEASES.challenges = false` in `src/versions/releases.ts` gates Explore's Monthly Challenge card (and its line in the page description) and the challenge notifications. /challenge/:slug and Admin → Challenges stay reachable by URL.
- **Before → after:** at 402×874 and 360×740 in v4/v5 the Recreate button sat under the tab bar (hit test landed on the tab bar) → fully above it and tappable. v1 and desktop 1440 unchanged (same coordinates). Explore shows no challenge in any version.
- **Switch back:** set `RELEASES.challenges` to `true`.
- **Revert:** `git revert --no-commit 7116117`.

### U168 — Retreat landing on production

- **Commit:** `eaeaf1f` · 2026-12-01.
- **Request:** "naikan saja ke production".
- **Revert:** `git revert --no-commit eaeaf1f`.

### U167 — Retreat landing wireframes (ideation round 1)

- **Commit:** `098f533` · 2026-12-01.
- **Request:** three low-fidelity landing pages for the free 8-week digital retreat ("Moving from Bad to Good"), at /landing1–3, with real copy, labelled placeholders and required scroll effects; no AI-slop patterns.
- **Interpretation:** one data file (`src/landing/content.ts`) carries the owner's wireframe so the three pages say the same thing in three voices; the sleep score and the places-left count are marked illustrative; stories are labelled placeholders, never invented quotes. Effects use IntersectionObserver, a passive scroll listener with requestAnimationFrame, CSS transitions and `position: sticky` (no new dependency). Pure helpers in `motion.ts` with tests.
- **Before → after:** no retreat page → three routes behind `RELEASES.retreatLanding` (staging only; off on production, where the routes do not exist and fall to 404).
- **Revert:** `git revert --no-commit 098f533`.

### U166 — Desktop alignment: Explore column, chat chips, play glyph

- **Commit:** `e98d81f` · 2026-12-01.
- **Request:** the business owner's three desktop screenshots: Explore "Different width", play button not centred on the session card, chips row not aligned with the composer; fix on staging and production.
- **Revert:** `git revert --no-commit e98d81f`.

### U165 — Every sleep chapter and its AKPs

- **Commit:** `10d6f51` · 2026-11-29.
- **Request:** the business owner: "how each chapter makes the user close to target, and what AKPs drive it".
- **Revert:** `git revert --no-commit 10d6f51`.

### U164 — Buyer test list and drawer

- **Commit:** `510de2c` · 2026-11-29.
- **Request:** always show the latest buyer tests; a drawer with the summary, the building blocks and what changed, then detail.
- **Revert:** `git revert --no-commit 510de2c`.

### U163 — Dictionary

- **Commit:** `62cc1c4` · 2026-11-29.
- **Request:** a dictionary page before Overview explaining confusing words (AKP, StateFlip…), with icons.
- **Revert:** `git revert --no-commit 62cc1c4`.

### U162 — Foundation P0 fixes

- **Commit:** `afaff45` · 2026-11-29.
- **Request:** make sure everything the business owner asked is really done; AI brain and reports in harmony; a clear foundation.
- **Open (P1):** weeks axis, per-StateFlip sparkline, AKP agent contract, page registry, API v2 enums, one vocabulary for sources; Cost what-if sliders still on the plan's flat sum (labelled); Foundation 1,000 holds 292 drafted chapter-kit AKPs.
- **Revert:** `git revert --no-commit afaff45`.

### U161 — Dark mode, page wording, visual AI brain

- **Commit:** `f119365` · 2026-11-28.
- **Request:** text unreadable (dark mode); "report" wording on non-report pages; AI brain too heavy, add icons and diagrams.
- **Caveats:** Figma text/secondary #7B7B7B fails AA in the consumer app (Figma decision); text over gradients not scored; sweep needs Chromium and ~10 min, not in npm run check.
- **Revert:** `git revert --no-commit f119365`.

### U160 — Operations sections in the rail

- **Commit:** `176c072` · 2026-11-28.
- **Request:** Back office as one entry is odd; make its four groups menus of their own.
- **Revert:** `git revert --no-commit 176c072`.

### U159 — AKPs page

- **Commit:** `70d7d7c` · 2026-11-28.
- **Request:** "where can I access the AKPs?" They were the third inner tab of StateFlips.
- **Revert:** `git revert --no-commit 70d7d7c`.

### U158 — Back office

- **Commit:** `9e1b507` · 2026-11-28.
- **Request:** too many menus under Operations; fix the menu structure.
- **Revert:** `git revert --no-commit 9e1b507`.

### U157 — Rail icons

- **Commit:** `d926282` · 2026-11-28 (U156, the dark-mode sweep, lands after).
- **Request:** icons in the sidebar to make it easier.
- **Revert:** `git revert --no-commit d926282`.

### U155 — Rail hierarchy

- **Commit:** `ab73651` · 2026-11-28.
- **Request:** parent and child menus look the same; AI brain appears twice.
- **Revert:** `git revert --no-commit ab73651`.

### U154 — Wellness Map rename and production release

- **Commit:** `5870a4b` · 2026-11-28.
- **Request:** "ya tolong update": yes to the rename and to updating production.
- **Revert:** `git revert --no-commit 5870a4b`.

### U153 — Remaining UX fixes

- **Commit:** `56ce5d7` · 2026-11-28.
- **Request:** the recheck's remaining issues (J209).
- **Revert:** `git revert --no-commit 56ce5d7`.

### U152 — UX recheck

- **Commit:** `0479ed9` · 2026-11-28.
- **Request:** make sure the UX is clear; recheck as head of product and design.
- **Revert:** `git revert --no-commit 0479ed9`.

### U151 — Every report readable

- **Commit:** `2512244` · 2026-11-28.
- **Request:** every report easy to read: what it is for, where it comes from, what it concludes.
- **Revert:** `git revert --no-commit 2512244`.

### U150 — AKP v2, export, buyer test 9

- **Commit:** `a82d5b2` · 2026-11-28.
- **Request:** give the AKP file, iterate and roast again against the business owner's needs, generate more AKPs, run the buyer report again; AKP export.
- **Caveats:** ~1,400 definitions templated; measurable signal per family; most StateFlip links assigned for coverage, not fit; brand is ours pending his sheet; test 9 effect sizes assumed.
- **Revert:** `git revert --no-commit a82d5b2`.

### U149 — Editable AKPs and the interactive graph map

- **Commit:** `feb5c4e` · 2026-11-28.
- **Request:** AKPs easy to understand, modifiable, with an interactive graph map.
- **Caveats:** synced mode not yet run against real KV; server copy wins on first load; /api/akp-edits is unauthenticated like the other endpoints.
- **Revert:** `git revert --no-commit feb5c4e`.

### U147 — Buyer test 8, AI brain, Your asks

- **Commit:** `fb6e490` · 2026-11-28 (landed after U148).
- **Request:** B4 and point C.
- **Caveats:** all figures simulated or assumed; a function's "chance" is closeness to target multiplied, not a measured probability (overall 0.9%, 4.5% if the top 3 features ship).
- **Revert:** `git revert --no-commit fb6e490`.

### U148 — Session builder, therapeutic funnel, delivery sheet, assumptions and claims

- **Commit:** `620e234` · 2026-11-28.
- **Request:** close the gaps from the head-of-product review.
- **Open:** rename "Healing Map" and "How Aurelia heals" before sharing outside the team; "stays good" 80% is a placeholder.
- **Revert:** `git revert --no-commit 620e234`.

### U145 — StateFlips tidy, one dimension list, AKP graph, cost per StateFlip

- **Commit:** `88996c9` · 2026-11-28 (landed after U146).
- **Request:** B1, B2, B3, B5 and "the AKP list must look good, with a graph of how they relate".
- **Caveats:** all StateFlip text drafted; voice AKPs and chapter links drafted; some family colours close (script/image green, music/video amber).
- **Revert:** `git revert --no-commit 88996c9`.

### U146 — Report sources, short buyer summary, API healing model, metric lines, thesis page

- **Commit:** `0d0683d` · 2026-11-27.
- **Request:** B6, B7, B8 and "every report's data source must be clear".
- **Not done:** A32, A33 (2025→2026 story), A34 (Digital Retreats rename), A35–A38.
- **Revert:** `git revert --no-commit 0d0683d`.

### U144 — Release to production

- **Commit:** `ba6c091` · 2026-11-27.
- **Request:** "push ke prod".
- **Interpretation:** release everything waiting on staging so the business owner sees it: the four staging-only flags on, then fast-forward web_prod.
- **Revert:** set the four flags back to `BUILD.environment !== 'production'`.

### U143 — Tidy admin sidebar

- **Commit:** `38a9a5e` · 2026-11-27.
- **Request:** the sidebar is messy and uncomfortable; tidy it so users understand it.
- **Revert:** `git revert --no-commit 38a9a5e`.

### U142 — Admin nav v2 and Summary | Detail

- **Commit:** `286d996` · 2026-11-27.
- **Request:** as head of design, check every menu for clarity; give pages a summary and a detail tab.
- **Review:** `docs/briefs/2026-11-27-menu-review.md`.
- **Open:** Buyer agent report summary still ~570 words; drawers outside the shell keep some 11px text.
- **Revert:** `git revert --no-commit 286d996`.

### U141 — 125 StateFlips, 1,046 draft AKPs, persona identity

- **Commit:** `7e6156e` · 2026-11-27.
- **Request:** point B.
- **Caveats:** StateFlips 11–25 borrow the people of their closest issue; steps and check-ins except sleep are one drafted template; links come from keyword matching; medical universal needs left out; all AKPs are draft for the business owner to review. The identity "dynamic risk" dimension (392 people) is not the safety risk flag (25).
- **Revert:** `git revert --no-commit 7e6156e`.

### U140 — StateFlips and How Aurelia heals

- **Commit:** `cef90fc` · 2026-11-27.
- **Request:** point A: shared vocabulary, the sleep StateFlip in full, how chance it works and chapters are calculated, graph over time (cohort).
- **Results:** median 34 chapters (10–58); chance 48.8% vs spec 54%; 33% flipped by chapter 42; about 31% stop; cost per flip $26.46 vs spec $36.55. All assumptions on synthetic people.
- **Revert:** `git revert --no-commit cef90fc`.

### U139 — Reading font for wiki and admin

- **Commit:** `4522f7c` · 2026-11-27.
- **Request:** the wiki and admin font is hard to read and tires the eyes.
- **Interpretation:** a reading face for internal surfaces only; the brand and the app stay on Mulish, so the Figma variables are unchanged.
- **Revert:** `git revert --no-commit 4522f7c`.

### U138 — Persona current condition

- **Commit:** `cdc5ef7` · 2026-11-26.
- **Request:** a current-condition variable (mental health now, and what else is needed) for the next buyer run and for cost.
- **Revert:** `git revert --no-commit cdc5ef7`.
- **Assumptions:** dimension weights, 0.5 spillover, sessions a week, readiness and time rules. Not yet wired into the Cost report page or a buyer run.

### U137 — What changed and why

- **Commit:** `d117a31` · 2026-11-26.
- **Request:** the business owner could not find why numbers fell between runs; every change needs its reasoning.
- **Revert:** `git revert --no-commit d117a31`.
- **Finding:** v6→v7 fair-price drop ($5.25→$4.75) is the panel mix through the country scaling, not lower stated willingness to pay; B in v6 and v7 are different offers.

### U136 — Retreat AI cost $3.12

- **Commit:** `45b42be` · 2026-11-26.
- **Request:** use 3.12 in Report metrics.
- **Revert:** `git revert --no-commit 45b42be`.

### U135 — Report metrics

- **Commit:** `689207d` · 2026-11-25.
- **Request:** a table of results and quality, improving or not; every number must have a formula and be breakable-down.
- **Revert:** `git revert --no-commit 689207d`.
- **Open:** retreat spec AI cost 3.02 vs its own note 24×$0.13 = $3.12 (and USD/EUR mixed); buyerPlay priceAnswers scales stated WTP by country/income so test 7 fair price $4.75 sits below every stated limit; cost per person helped $36.55/$11.71/$3.02 vs the plan's $4.98/$2.04/$0.58.

### U134 — Persona set v4

- **Commit:** `41455ab` · 2026-11-25.
- **Request:** more personas, mental-state scenarios, wellness condition, age; as real as possible.
- **Revert:** `git revert --no-commit 41455ab`.
- **To confirm:** source figures from model knowledge, URLs not opened; anxiety at 65+ comes out 4.8% against ~11%.

### U133 — B2B2C diagrams

- **Commit:** `3b5d530` · 2026-11-25.
- **Revert:** `git revert --no-commit 3b5d530`.

### U132 — B2B2C round 2

- **Commit:** `542ade2` · 2026-11-25.
- **Revert:** `git revert --no-commit 542ade2`.

### U131 — Therapeutic map and Healing Map

- **To confirm:** the five research citations (Zaccaro 2018, Balban 2023, Rusch 2019, Jespersen 2022, Zeng 2015) came from model knowledge; open the DOIs before showing outside. The wellness targets are the stage-3 scenario.

- **Commit:** `1634d0c` · 2026-11-25.
- **Revert:** `git revert --no-commit 1634d0c`.

### U130 — Buyer agent visual

- **Commit:** `9a6c520` · 2026-11-25.
- **Revert:** `git revert --no-commit 9a6c520`.

### U129 — Reports overview, goals, drawer

- **Commit:** `fc167de` · 2026-11-25.
- **Also:** `useDetail` is allowed in `.oxlintrc.json`, the same way `useAuth` is.
- **Revert:** `git revert --no-commit fc167de`.

### U128 — Reports in plain language

- **Commit:** `02af7e6` · 2026-11-25.
- **Barriers found:**
  - jargon: buyer agent, flip, stage, cap or upsell, Plus, pts;
  - internal ids: v1–v7, d1;
  - numbers without a base;
  - colour-only status;
  - headlines of 35–40 words.
- **Revert:** `git revert --no-commit 02af7e6`.

### U127 — Business funnel, lighter

- **Commit:** `68ac248` · 2026-11-25.
- **Revert:** `git revert --no-commit 68ac248`.

### U126 — Reports summary-first

- **Commit:** `fedab33` · 2026-11-25.
- **Headlines:**
  - **Buyer agent:** 44% would try and 17% would pay $10, against a fair band of $3–5.75.
  - **Combination:** 1 of 5 stages is on track, and staying is the biggest gap.
  - **Cost:** a 10-minute chapter costs $0.47, a flip $36.55 falling to $3.02, and the model pays from stage 2.
- **Fees:** shown as "not modelled".
- **Revert:** `git revert --no-commit fedab33`.

### U124 — Buyer agent v5–v7

- **Commit:** `ba6eff3` · 2026-11-25.
- **Findings (predictions):**
  - **v5:** 16 of 36 would try and 6 would pay; nobody who needs their own language tries.
  - **v6:** freemium beats the retreat in every channel. Expected Plus is 17.5 on freemium, 1 on the €19.99 retreat and 0.5 on the €39 retreat. Trust is the main objection, and 21 of 60 want their employer to pay.
  - **v7:** quick wins lift trying from 51 to 61 of 100, but paying stays flat. Only the free library moved anyone.
- **Revert:** `git revert --no-commit ba6eff3`.

### U125 — Insight Timer round 3

- **Commit:** `933b07e` · 2026-11-25.
- **Finding:** none of round 2's "Now" quick wins has been built; ranks 1–10 are frontend-only but change mobile screens, so building them needs an explicit mobile request.
- **Revert:** `git revert --no-commit 933b07e`.

### U123 — Admin sidebar search and groups

- **Commit:** `b99372f` · 2026-11-25.
- **Revert:** `git revert --no-commit b99372f`.

### U122 — Buyer agent report by inputs

- **Commit:** `5ffceb2` · 2026-11-25.
- **Patch:** [patches/U122-5ffceb2.patch](patches/U122-5ffceb2.patch)
- **Finding:** no run recorded reading the PRD, and v1–v2 read none of the business owner's documents (J133).
- **Revert:** `git revert --no-commit 5ffceb2`.

### U121 — The Combination report's levelled graph

- **Commit:** `7bfc4e4` · 2026-11-24 · all branches.
- **Request:** "untuk combination report saya mau graph nya diperjelas. misalnya report version 1 ada apa saja element penyusunya, report level 2 ada apa saja penyusunya"
- **Changed:** `CompositionGraph.tsx`, `reportColors.ts`, and `buildComposition` in `combinationReport.ts`, with a test that each level cites only the level before it.
- **Revert:** `git revert --no-commit 7bfc4e4`.

### U120 — The API contract in three pages

- **Commit:** `dfe36fb` · 2026-11-24 · all branches.
- **Request:** "API contract saya mau bagi menjadi 3 General , Apps, Admin agar lebih ringkas by default yang open adalah General"
- **Changed:** `docs/api/v2/{general,apps,admin}.md` replace `API-CONTRACT-V2.md`; `docPages.ts` adds `API_PAGES`; `GuidePage.tsx`. An old `?v=1` link now opens General, and v1 is at `/wiki/api/v1`.
- **Revert:** `git revert --no-commit dfe36fb`.

### U119 — API contract v2

- **Commit:** `76a2890` · 2026-11-24 · all three branches.
- **Patch:** [patches/U119-76a2890.patch](patches/U119-76a2890.patch)
- **Request:** "tolong buatkan API contract untuk wiki kita. taruh di prod dan staging"
- **Interpretation:** the wiki already had v1. v2 is the Pilot slice the Change Plan review asked for, written as a draft for the feature lock.
- **Placeholders to sign off:**
  - a minimum group of 10;
  - the creator's Plus share of 20%;
  - a flip = a post score of at least 75 on two chapters in a row;
  - a minimum age of 16;
  - 5 checkouts an hour.
- **Verified:**
  - `npm run check`;
  - `/wiki/api` (v2, with the mermaid chart) and `?v=1` at 1440px and 402px;
  - the YAML parses.
- **Revert:** `git revert --no-commit 76a2890`.

### U118 — Reports and everything since U112 on production

- **Commit:** `e77935a` · 2026-11-24 · `web_app` + `admin_cms` + `web_prod`.
- **Patch:** [patches/U118-e77935a.patch](patches/U118-e77935a.patch)
- **Request:** "update ke production. report juga update di production"
- **Changed:** `src/versions/releases.ts`: `reports: true`, and the unused `BUILD` import removed. `web_prod` fast-forwarded: U113–U118, the wiki sidebar, B2B2C and the Eugene docs.
- **Revert:** set `reports` back to `BUILD.environment !== 'production'`.

### U117 — Price tested, and the Cost report

- **Commit:** `bd2daaf` · 2026-11-24 · `web_app` + `admin_cms`. Staging only (`RELEASES.reports`).
- **Patch:** [patches/U117-bd2daaf.patch](patches/U117-bd2daaf.patch)
- **Request:** "pada buyer agent, harga menjadi hasil dari report nya juga kan … di buyer agent report saya mau kita perlu menandai harga yang digunakan … untuk task A … lebih cerdas … beberapa variable … pro dan cons setiap model … breakdown … cost dulu … beberapa variasi report … from bad to good … variable dari tingkat kondisi user … graph yang saling terkoneksi"
- **Cost per chapter by preset** (estimates):

  | Preset | 3 min | 5 min | 10 min |
  | --- | --- | --- | --- |
  | Lean | $0.011 | $0.015 | $0.026 |
  | Balanced | $0.16 | $0.25 | $0.47 |
  | Premium | $0.76 | $1.17 | $2.19 |

  Voice dominates; in Premium, generative music does.
- **Bad to good, Balanced defaults** (sleep 25 → 85, 10-minute chapters, fully personal, $19.99 per flip). The stages are the spec's assumptions, labelled scenario:

  | Stage | Chapters | Flip rate | Cost per flip | Profit per flip |
  | --- | --- | --- | --- | --- |
  | 1 | 42 | 54% | $36.55 | −$16.56 |
  | 2 | 32 | 75% | $11.71 | +$8.28 |
  | 3 | 22 | 89% | $3.02 | +$16.97 |

  The spec's own per-flip costs are lower ($4.98 → $0.58) because its chapters cost $0.06–0.18.
- **Estimates, not prices:** Google TTS and OpenAI image prices. The condition, adherence and personalisation adjustments are our assumptions, labelled.
- **Verified:** `npm run check` (205 tests), and both pages at 1440px and 402px with no sideways scroll and no errors.
- **Not checked:** a 402px screenshot, keyboard use of the graph, dark theme.
- **Revert:** `git revert --no-commit bd2daaf`.

### U116 — Reports

- **Commit:** `fa3c7f6` · 2026-11-24 · `web_app` + `admin_cms`. Staging only.
- **Patch:** [patches/U116-fa3c7f6.patch](patches/U116-fa3c7f6.patch)
- **Request:** "secara UX saya mau ketika eugene membaca dia mudah memahami dan mengetahui … resource apa saja yang digunakan … memberikan semacam graph … source … backend wiki, product feature (versi 3), user feedback, persona, business funnel, PRD"
- **Changed:** `reportSources.ts` (the registry, tested), `buyerAgentReport.ts`, `combinationReport.ts`, `pages/reports/*`, routes, nav, modules, and the `reports` release flag.
- **Conflicts it surfaces:**
  - three free-limit definitions;
  - three Plus prices;
  - activation: PRD 57% against re-run 89%;
  - back after a week: PRD 11.4% against re-run 6%;
  - active at week 8: retreat spec 76.5% against model 35%;
  - the stale line in PRD-OVERVIEW, "v5 = prod v2".
- **Verified:**
  - `npm run check` (195 tests);
  - 1440px and 402px: no sideways scroll, graph nodes clickable, nav visible.
  - Not checked: admin dark theme, keyboard focus on the graph.
- **Revert:** `git revert --no-commit fa3c7f6`.

### U115 — Wiki sidebar

- **Commit:** `3bcb6cf` · 2026-11-24 · `web_app` + `admin_cms`.
- **Patch:** [patches/U115-3bcb6cf.patch](patches/U115-3bcb6cf.patch)
- **Request:** "di menu wiki pastikan menggunakan sidebar instead of top bar. kerjakan itu di background"
- **Changed:** `src/guides/GuidePage.tsx` and `guides.css`. Desktop rules sit only in a 1024px-and-up media query.
- **Verified:**
  - `npm run check`;
  - six wiki pages at 1440px: navigation, scroll-spy, the mermaid chart and the viewer work, with no sideways scroll;
  - at 402px, the same pages match the previous build element for element.
- **Revert:** `git revert --no-commit 3bcb6cf`.

### U114 — No personal names on shared surfaces

- **Commit:** `4c89df1` · pushed 2026-11-24 UTC · `web_app` + `admin_cms` + `web_prod`.
- **Patch:** [patches/U114-4c89df1.patch](patches/U114-4c89df1.patch)
- **Request:** found while compiling `docs/briefs/EUGENE-CONTEXT.md` for J159. The owner's J078 rule: "harusnya kamu tidak perlu memasukan nama eugene di dokumen".
- **Changed:** "the business owner" or "the brief" replaces the name in:
  - the B2B2C wiki pages and the wiki card;
  - the Business funnel and the retreat view;
  - the buyer-agent v3 run text and the re-run panel;
  - the /__demo module description.

  The plan page also drops its O-number. Code comments and the internal logs keep the name, as J078 allows.
- **Verified:** `npm run check`; a search finds no visible "Eugene" in `src/` outside comments.
- **Revert:** `git revert --no-commit 4c89df1` then `git checkout HEAD -- docs/`.

### U113 — Creator retreat (B2B2C) funnel

- **Commit:** `d719cef` · pushed 2026-11-24 UTC · `web_app` + `admin_cms` + `web_prod`.
- **Patch:** [patches/U113-d719cef.patch](patches/U113-d719cef.patch)
- **Request:** "oke saya setuju untuk desain ulang, kemudian lakukan pembuatan untuk business funnel nya. harusnya itu akan ada tambahan di admin kan ? tolong simpan semua context eugene yang sudah ada. jangan sampai terlewatkan, taruh dalam md file atau apapun itu."
- **Interpretation:**
  - "Setuju untuk desain ulang" approves the redesigned Retreat-in-a-Box (J155):
    - 70/30, plus a share of Plus;
    - a pre-produced journey in the creator's voice;
    - a digital kit;
    - €39 tested against €19.99.
  - "Business funnel nya" is that redesign as a funnel in the admin, beside the app funnel (U108), rather than a new page: one hub.
  - Two parameters in the redesign are our proposals, labelled as such:
    - the creator's 20% share of year-1 Plus;
    - about €0.50 of AI per buyer.
- **Changed:**
  - `src/admin/data/retreatFunnel.ts` and its test, with the offers, outcomes, `perTicket`, `cohort` and `pilotGates`. The test pins the wiki's Model 1 and Model 2 figures.
  - `src/admin/pages/funnel/RetreatFunnel.tsx`, the view.
  - `BusinessFunnelPage.tsx`: tabs "App: freemium to Plus" / "Creator retreat (B2B2C)" (`?view=retreat`); the guide is shown only on the app view.
  - `businessFunnel.ts`: decision d8.
- **What it shows:**
  - At middle outcomes the redesign at €19.99 passes all five gates. Per cohort of 200 it gives Aurelia about €1,985 (ticket €795 + Plus €1,190) and the creator about €2,386.
  - On a course platform the creator would keep about €2,685. Aurelia must still beat that on value; it is the open risk for creator interviews.
  - The spec fails the cost gate, losing about €10.57 a ticket.
- **Verified:**
  - `npm run check` (189 tests);
  - a production build at 1440px and 402px: the tabs switch, the gates change with the offer (spec 4 of 5, redesign 5 of 5, low outcome with 80 seats 1 of 5), edits show Reset, the app view and log are intact (d8 present), there is no sideways scroll, and no console errors.
- **Revert:** `git revert --no-commit d719cef` then `git checkout HEAD -- docs/`.

### U112 — Headline in Motion on phones

- **Commit:** `8865802` · pushed 2026-11-24 UTC · `web_app` + `admin_cms` + `web_prod`.
- **Patch:** [patches/U112-8865802.patch](patches/U112-8865802.patch)
- **Request:** "sekalian di HP juga deh" then "untuk headline motion update juga di prod ya"
- **Interpretation:**
  - This is an explicit mobile change, so the frozen-mobile rule does not apply.
  - One headline at every width and in every version, which removes the two static mobile headlines.
- **Changed:** `src/pages/HomePage.tsx` now has one `h1` with `RotatingWord`.
- **Verified:**
  - `npm run check` (185 tests);
  - a production build at 402px (v4, v5) and 360px (v5): the word cycles with no sideways scroll, and "energy", the longest word, keeps the line whole at 402px;
  - at 1440px it is unchanged.
- **Revert:** `git revert --no-commit 8865802` then `git checkout HEAD -- docs/`.

### U111 — Headline in Motion

- **Commit:** `bde496b` · pushed 2026-11-24 UTC · `web_app` + `admin_cms` + `web_prod` (staging and production, as allowed in J153).
- **Patch:** [patches/U111-bde496b.patch](patches/U111-bde496b.patch)
- **Request:** (screenshot from Eugene: "Headline in Motion (Well-being Variations)", four frames of "Create the peace / mind / energy / state you imagine.", "Make this animated…", and his note: 500ms with a gentle ease-in-out) "kerjakan ini tolong"
- **Interpretation:**
  - It is the Home headline. The word after "Create the" changes in place: peace, mind, energy, state. Each word shows for 2.6 s, and the change takes 500ms ease-in-out, as Eugene's note asked.
  - **Desktop only.** The headline sits on the mobile layout too, which is frozen unless a mobile change is asked for. Mobile can follow on request.
  - **v5 too, on desktop.** v5 had dropped "Create the space you imagine" because an interviewed user read "space" as a co-working space (U053). The cycle has no "space", so it answers that reason; v5's mobile keeps "Sessions made for how you feel today."
  - The word keeps the app's Mulish italic in the brand gold. The mock's serif italic is not in the design system.
- **Changed:**
  - `src/components/ui/RotatingWord.tsx` (new):
    - one grid cell, so the words cross-fade with a small rise without moving the line;
    - the box's width follows the word over the same 500ms;
    - screen readers get "peace, mind, energy and state";
    - under reduced motion it stays on "peace".
  - `src/pages/HomePage.tsx`: the desktop headline, and the mobile headlines as `lg:hidden`.
  - `src/designsystem/catalogue.ts`: the component's entry.
- **Verified:**
  - `npm run check` (185 tests);
  - a production build at 1440px in versions 3, 4 and 5: the word cycles (frames captured: peace, energy), with no sideways scroll;
  - at 402px, v4 still reads "Create the space you imagine." and v5 "Sessions made for how you feel today.";
  - no console errors.
- **Follow-up:** a story for `RotatingWord` on the `storybook` branch.
- **Revert:** `git revert --no-commit bde496b` then `git checkout HEAD -- docs/`.

### U110 — B2B2C research in the wiki

- **Commit:** `37f0d7b` · pushed 2026-11-24 UTC · `web_app` + `admin_cms` + `web_prod` (the wiki is identical on both sites, J076).
- **Patch:** [patches/U110-37f0d7b.patch](patches/U110-37f0d7b.patch)
- **Request:** "setelah selesai, ada permintaan dari eugene untuk "B2B2C ideation, plan, research", hasil research kamu bisa tambahkan di wiki ya untuk itu.  lakukan deep research dan deep analysis. di wiki kamu taruh seluruh hasil research nya secara summary tapi sertakan juga link untuk menuju page yang berisikan detailnya, jadi user bisa tau apa yang menjadi coverage research nya. roast kembali agar hasilnya lebih sempurna"
- **Interpretation:**
  - "B2B2C" is read as every route where someone who already has the customer brings Aurelia to them: creators (Eugene's Retreat-in-a-Box), employers, insurers, partners.
  - The research covers five tracks: creators and cohorts; employers and insurers; partners; conversion and cost; claims and regulation.
  - "Summary with links to detail pages" became a new wiki tab whose summary has a coverage table (page, what it covers, source count) and links to nine pages, each with its own sources.
  - The roast reads the pages as Eugene, an investor, a creator and a regulator would, and is itself a page.
- **Changed:**
  - `docs/research/research_notes/Aurelia B2B2C models and plan/` (five sourced notes);
  - `docs/research/reports/Aurelia B2B2C models and plan.md`;
  - `docs/research/b2b2c/00–09` (the wiki pages);
  - `src/guides/docPages.ts` and its test;
  - `src/guides/GuidePage.tsx` (the B2B2C tab, `DocPages` strip, page routing, "nine documents");
  - `src/App.tsx` (route `/wiki/:doc/:page`);
  - `src/guides/guides.css`.
- **Roast fixes:**
  - the source count stated truthfully;
  - a "How sure we are" block;
  - box cost and creator figures made consistent across pages;
  - a 50-creator wave estimate;
  - the split tied to a Plus share;
  - the mobile strip (overlapping label, current page off screen).
- **Verified:**
  - `npm run check` (185 tests);
  - a production build at 1440px and 402px: the summary, ideation, economics, plan (chart renders), regulation and an unknown page (redirects to the summary) all load, with no sideways scroll;
  - links from the summary open detail pages; no console errors.
- **Revert:** `git revert --no-commit 37f0d7b` then `git checkout HEAD -- docs/`.

### U109 — Business funnel, after the roast

- **Commit:** `cdb7225` · pushed 2026-11-23 UTC · `web_app` + `admin_cms` + `web_prod`.
- **Patch:** [patches/U109-cdb7225.patch](patches/U109-cdb7225.patch)
- **Request:** the second half of J153: "setelah selesai roast ulang lagi dan lakukan improvement, saya tidak mau eugene ada complain."
- **Roast, read as Eugene:**
  1. The page named the biggest gap but not what to do about it. His loop is find, change, re-measure.
  2. The biggest gap (staying) had no proposed change in the log.
  3. Five of his ten approved metrics (J150) appeared nowhere.
  4. The feedback group's 87–100% bars sat beside the agents' 6% without saying they are sample data.
- **Changed:**
  - `BusinessFunnelPage.tsx`: `FixNext` panel (gap in one sentence; the run's top leave reasons; the stage's open decisions, or Propose one); the legend says "Feedback group (sample data)"; each stage lists its shortlist metrics still waiting on a backend.
  - `businessFunnel.ts`: `Stage.later`; decision d7 for staying, from the re-run's top leave reason ("Nothing brings them back", 8 of 36); `withNewDefaults` so a log saved earlier gains new defaults without losing its edits.
  - Tests: d7's figure is pinned to the re-run; the merge keeps edits.
- **Verified:** `npm run check` (183 tests); production build at 1440px and 402px: the panel renders, a decision can be added, no horizontal scroll, no console errors.
- **Revert:** `git revert --no-commit cdb7225` then `git checkout HEAD -- docs/`.

### U108 — Business funnel, the cap in the re-run, and everything released

- **Commit:** `3639fcf` · pushed 2026-11-23 UTC · `web_app` + `admin_cms` + `web_prod` (released on request).
- **Patch:** [patches/U108-3639fcf.patch](patches/U108-3639fcf.patch)
- **Request:** "1. oke dengan kesalahan tersebut berati kamu harus mengulang buyer agent ? 2. oke lanjutkan untuk business funnel. semua keputusan diatas termasuk yang sebelumnya animasi taruh langsung di staging production tidak ada masalah. setelah selesai roast ulang lagi dan lakukan improvement, saya tidak mau eugene ada complain."
- **Interpretation:**
  - Q1 needs no redo. The hand-played runs v1–v3 used $9.99 Plus, close to the app's real $10. The re-run never walked the free limit or the Upgrade screen, so that step was added; the pinned numbers stay the same.
  - "Semua keputusan diatas termasuk yang sebelumnya animasi" was read as every flag still staging-only: journey tags, the folding desktop sidebar rail (the animation), personas and buyer agent results, plus the new funnel. All are set to `true`, so they show on production. If "animasi" meant something narrower, turn the flag back off in `src/versions/releases.ts`.
- **Changed:**
  - `src/admin/data/buyerSim.ts`: steps `hits-cap` and `upgrade` between check-in and come-back; `capHit` and `capToPlus` in the report; metric 8 is now "Hits the free limit → chooses Plus". Agent v3 × production v3: 15% hit the limit, 9% of them choose Plus.
  - `src/admin/data/businessFunnel.ts` (new) and its test: the five stages, eight metrics with default targets, the stage status and biggest gap (from the agents only; the feedback group is recruited and supported, so it is a ceiling), and a decision log with six real entries.
  - `src/admin/pages/BusinessFunnelPage.tsx` (new): source selectors, stage cards, stage-by-stage bars with an editable target, moment chips, the decision log with a status per row and an Add form, sources, Export JSON and a six-step guide.
  - `src/versions/releases.ts`: every flag `true`, `businessFunnel` added. `src/App.tsx`, `src/admin/AdminLayout.tsx` (nav item; the header now says the real environment, it said "staging" on production), `src/demo/modules.ts`.
- **Verified:** `npm run check` (181 tests). A production build at 1440px (light and dark) and 402px: the funnel renders, the guide steps through, a decision can be added, no horizontal scroll, no console errors; user journey, personas, buyer agent and versions pages load on production.
- **Revert:** `git revert --no-commit 3639fcf` then `git checkout HEAD -- docs/`. To take only the release back, set the flags to `BUILD.environment !== 'production'` again.

### U107 — Buyer agent results as a dashboard

- **Commit:** `a23faa8` · pushed 2026-11-20 UTC · `web_app` + `admin_cms`. Staging only (`RELEASES.buyerAgent`).
- **Patch:** [patches/U107-a23faa8.patch](patches/U107-a23faa8.patch)
- **Request:** "secara buyer agent result nya tolong berikan semacam grafik dashboard agar mudah memahami. dari user bilang secara reading experience masih susah dan tidak nyaman dibaca. tolong diperbaiki"
- **What made it hard to read:**
  - The page opened on the method: four panels of criteria, panel mix, offer and sources before a single result.
  - Findings were long bullets with no hierarchy.
  - Segments were three dense tables of counts.
  - The re-run matrix was nine identical grey cards, and the ten metrics were a table.
- **Changed:**
  - `src/admin/pages/buyer/BuyerCharts.tsx`:
    - `VerdictChart`: yes / maybe / no as 100% bars, counts written in the segments, the share on hover;
    - `RankBars`;
    - `HeatTable` and `HeatLegend`;
    - `Finding`: the first sentence as a bold lead, the rest as detail, about 68 characters wide.
  - `src/admin/pages/buyer/shade.ts`: one hue, light to dark, with white text on the dark steps.
  - `BuyerResultsPage.tsx`, Runs view, in this order:
    1. the stats;
    2. the verdict chart (A against B for v3), beside why people hesitate;
    3. who says yes, by segment, as heat tables: try and pay, plus try A for v3;
    4. price, beside the changes that moved people (v3) or the test cases;
    5. what it tells us;
    6. every answer;
    7. persona problems;
    8. "About this run", folded: criteria, panel, offer, sources.

    The three segment tables were replaced.
  - `RerunView.tsx`:
    - the summaries as findings;
    - the nine-report matrix shaded by day 7;
    - the ten metrics as tiles with their predicted / estimate chip;
    - "How the re-run worked" folded at the bottom.
- **Chart rules followed:**
  - Yes / maybe / no is one ordered measure, so it takes one hue in three steps; the status colours stay reserved.
  - Every bar and cell writes its number; colour is never the only carrier.
  - A legend for each chart, one axis, hover on the verdict bars.
- **Verified:**
  - `npm run check` passes (176 tests).
  - Staging build at 1440px light and dark and at 402px: Runs (v1, v3) and By production version render, no overflow, no errors.
- **Revert:** `git revert --no-commit a23faa8 && git checkout HEAD -- docs/`.

### U106 — Recover from a stale build; show the error on staging

- **Commit:** `a9feb6a` · pushed 2026-11-19 UTC · `web_app` + `admin_cms`. Not flagged: it is a fix and reaches production with its next push.
- **Patch:** [patches/U106-a9feb6a.patch](patches/U106-a9feb6a.patch)
- **Request:** (screenshot: "Something went wrong" on staging, build ecbd3f6, Design v3) ada error
- **Found:**
  - The screenshot's build, `ecbd3f6`, was several deploys behind `web_app` at the time.
  - A crawl of every route on the current build, at Design v3 and v5 and at 1440px and 402px (67 consumer and admin routes), found no crash.
  - **Most likely cause:** a page loaded before a deploy asked for a lazy route's hashed chunk that the new deployment no longer has. The import fails, and the route's error boundary shows the fallback.
  - Many deploys landed in a row that evening.
  - The fallback showed no error text, so the exact route could not be read from the screenshot.
- **Changed:**
  - `src/lib/monitoring.ts`:
    - `isStaleChunkError`;
    - `reloadForNewBuild`, which reloads once, with a 30 s guard in sessionStorage so a real error cannot loop;
    - a `vite:preloadError` listener.
  - `src/components/ErrorBoundary.tsx`:
    - a failed dynamic import reloads once;
    - off production, the fallback prints the route and `name: message`, and says when it is an older build.
  - `src/lib/monitoring.test.ts`.
- **Verified:**
  - `npm run check` passes (176 tests).
  - A staging build with a page's chunk removed after load (the deploy case, with the service worker off): navigating to it reloads once. With the file still missing it shows the fallback, the route and "older build", with no loop. Restored, the page loads.
- **Revert:** `git revert --no-commit a9feb6a && git checkout HEAD -- docs/`.

### U105 — User journey that works, with a guide

- **Commit:** `6f24a04` · pushed 2026-11-19 UTC · `web_app` + `admin_cms`.
  - The surface link and the surfaces strip are on where `RELEASES.journeyTags` is on (staging).
  - The guide and the persona demand are not flagged: they reach production with its next push, like the rest of U092/U095.
- **Patch:** [patches/U105-6f24a04.patch](patches/U105-6f24a04.patch)
- **Request:** "oke saya rasa setuju tapi roast lagi as head of product, saya mau user journey yang ada sekarang benar benar bisa berfungsi. selain itu karena cukup kompleks ketika visit user journey saya mau ada semacam guide semacam kaya overlay dan ada guideline nya itu. untuk memberikan gambaran cara pakai nya."
- **The roast:**
  1. **Two facts said which screen serves a moment:** the Product surface tag and the screen's own checklist. They disagreed: r2 was tagged Conversation but linked to the check-in screen.
  2. **Screens sat under one stage,** though a screen serves moments in many. The player served four moments across stages.
  3. **Journal, Progress and Sharing were surfaces with no screenshot,** so three moments showed "no screen".
  4. **Nothing on the map said which moments matter.** Every card looked equally important, though the personas already record which moments they have.
  5. **Four tabs, eight tag groups and a side panel, with no explanation.** The owner and Eugene both found it confusing (J122–J127, J143).
  6. **Edits stay in one browser** (unchanged; it needs a backend, O36). The guide says so, and points to Export.
  - **Readiness stays on the moment** (reconsidered from O44): it rates the moment's suggested feature, not the screen.
- **Changed:**
  - `src/admin/data/userJourney.ts`:
    - a screen has a `surface` (a Product surface tag id);
    - three new screens: s4 Journal, s5 Progress, s6 Share sheet, with real screenshots taken from staging v5 at 402px;
    - `upgradeJourney` gives a saved map its surfaces and adds the new screens, keeping its edits;
    - `allScreens`, `screensOnSurfaces`, `surfacesOf`.
  - `public/admin/user-journey/screen-{journal,progress,share}.webp`.
  - `src/admin/components/GuideTour.tsx`: a generic overlay tour. It dims the page, lights a window around one element at a time (by `data-tour`) and shows a card with Back / Next; Escape and the arrow keys work. It is portaled `adm-root`.
  - `src/admin/pages/UserJourneyPage.tsx`:
    - with tags on, a moment's screens come from its surface tags;
    - each stage shows "Screens these moments use";
    - a Product surfaces strip shows each surface with its screen, how many moments it serves, and a red "Add its screen" card for a missing one;
    - the screen panel picks its surface and lists the moments it serves;
    - "N of 300 personas" on each card and in the panel;
    - a new description;
    - the Guide button;
    - the 9-step tour: what the map is for, stages, reading a moment, tags and coverage, surfaces, filters, saving, a five-step working session, and how to reopen it. It opens on the first visit (`aurelia.admin.journeyGuide`).
  - `userJourney.test.ts`: six screens, surfaces, and the upgrade keeping edits.
- **Verified:**
  - `npm run check` passes (174 tests).
  - Staging build, 1440px light and dark:
    - the guide opens on the first visit, walks 9 steps and stays closed after a reload;
    - the surfaces strip shows 6 screens;
    - r2 now shows Conversation;
    - the Journal screen serves c1, c2 and e3;
    - no errors.
  - At 402px, the guide fits and the page does not overflow.
- **Revert:** `git revert --no-commit 6f24a04 && git checkout HEAD -- docs/`.

### U104 — Buyer agent re-run on production v1–v3

- **Commit:** `d229d88` · pushed 2026-11-19 UTC · `web_app` + `admin_cms`. Staging only (`RELEASES.buyerAgent`).
- **Patch:** [patches/U104-d229d88.patch](patches/U104-d229d88.patch)
- **Request:** "oke klo begitu saya mau km re reun 3 version agent buyer kamu dengan menggunakan production v 1, v2, v3 goal akhirnya saya bisa mengetahui summary dari setiap agent buyer untuk setiap version. jangan lupa untuk setiap report berikan summary yang ada"
- **Interpretation:**
  - "Re-run the 3 agent versions on production v1, v2, v3" is a 3 × 3 matrix:
    - each agent version, with its panel (v1: 10 personas; v2 and v3: 36 each) and its rules;
    - walking each production design version's real screens.
  - Each of the nine cells is a report with a summary, plus one summary across all of them.
  - 246 walks cannot be played by hand consistently. So the agent's rules are written as code from the hand-played runs, and checked against them.
- **Changed:**
  - `src/admin/data/buyerSim.ts`:
    - `DESIGNS`: what differs on screen in each version, read from the code;
    - `ALL_VERSIONS`;
    - eight funnel steps;
    - `AGENT_RULES`;
    - `walk(persona, design, agent)`, which gives each step's pass / stall / leave with a reason, activation, completion, predicted day 1 / 7 / 30, week-one sessions, felt better, Sean Ellis, pays (asked as a question: no pricing screen exists), recommends, and the leave theme;
    - `report(agent, design)` with the ten metrics (J136);
    - `agreement()`.
  - `src/admin/data/buyerRerunSummaries.ts`: the overall summary and the nine report summaries, written from the computed tallies.
  - `src/admin/data/buyerSim.test.ts`:
    - every walk covers every step and gives the same answer every time;
    - agreement is above 50%, with no opposite answers;
    - the figures the summaries quote are pinned.
  - `src/admin/pages/buyer/RerunView.tsx`:
    - How the re-run worked;
    - Summary across the versions;
    - the matrix;
    - the selected report: summary, the ten metrics, the funnel, why they leave, every persona, and a drawer with their walk and who they are.
  - `BuyerResultsPage.tsx`: a Runs / By production version switch (`?view=versions&agent=&design=`).
- **Result:**
  - Production v1 is the weakest under every set of rules: 53–61% hear a session on the first visit against 81–89%, and about 3% come back on day 7 against 6–10%.
  - Production v2 and v3 roughly tie. v3's return features help: under the v2 rules, day 7 is 10% against 8%. Its extra wearable question costs 3 impatient people under the v3 rules, and completion drops from 63% to 53%.
  - Recommendation: v3, with the wearable question after the first session.
  - The same gaps appear in every version: an account first, the voice, English only.
- **Verified:**
  - `npm run check` passes (172 tests).
  - Staging build at 1440px, light and dark: the switch works, all 9 cells open their report, the walk drawer has 8 steps, Runs still works, no errors.
  - At 402px, no overflow.
- **Revert:** `git revert --no-commit d229d88 && git checkout HEAD -- docs/`.

### U103 — Persona generator 2; buyer agent v3 (A/B)

- **Commit:** `8a99797` · pushed 2026-11-19 UTC · `web_app` + `admin_cms`. Staging only (`RELEASES.personas`, `RELEASES.buyerAgent`).
- **Patch:** [patches/U103-8a99797.patch](patches/U103-8a99797.patch)
- **Request:** "oke sebelumnya saya sudah pernah memberikan kamu banyak dokmen dari eugene pakah kamu bisa melakukan simulasi buying agent dengan menggunakan itu dalam artian menjadikan itu sebagai referensi. lakukan untuk v3 . dan perbaiki sesuai yang kamu katakan"
- **Interpretation:**
  - **"Use Eugene's documents as reference"** means three things:
    1. The agent reads them first and treats them as evidence. They are the Insight Timer research done for Eugene, the 2025 backend documents and their Artefact lessons, and his briefs.
    2. The agent calibrates against their figures: day-30 use of 3–5%, trial conversion around 40%, the leave triggers.
    3. The thing tested, offer B, is built from what they recommend.
  - **"Fix what you said"** means the persona generator. The lighter fixes (local prices, no-account start, an outcome-first pitch) are tested as part of offer B, not built into the app.
- **Changed:**
  - `src/admin/data/personas.ts`:
    - `Generator` type, with `CURRENT_GENERATOR = 2`.
    - `generatePersonas(count, seed, gen)`.
    - Generator 2 rules:
      - struggles, triggers and stressors must fit the work and the household (`fitsStruggle`, `fitsTrigger`, `fitsStressor`);
      - students do not live with teenagers;
      - a caregiver's occupation follows the household;
      - income follows the occupation;
      - pregnancy, new parent, menopause and night-shift flags follow age and work;
      - willingness to pay and buy triggers do not contradict what the persona spends now.
    - `incoherence(p)`, the check.
    - Generator 1 stays byte-identical. Every gen-2 change keeps generator 1's random sequence, and that was verified by comparing the JSON output.
  - `src/admin/data/buyerRuns.ts`:
    - `generator` on a run;
    - `personasOf(run)`;
    - `control`, `references`;
    - `movedBy` on an answer;
    - `priceSeen(run, country)`;
    - `drawStratified(…, exclude)`.
  - `src/admin/data/buyerRunV3.ts`:
    - `V3_CHANGES`: ten changes, each with its source;
    - `V3_PRICES`: local prices in 17 countries, with the yearly price first;
    - instructions and calibration rules;
    - the 36 answers, each with A (short) and B (full).
  - `BuyerResultsPage.tsx`:
    - looks personas up by the run's generator, so v1 and v2 still show the people they were played on;
    - new panels: Compared with, What the agent read, Which changes moved people;
    - A beside B in the stats, the table, the segment tables and the drawer.
  - `PersonasPage.tsx`: names the generator.
  - Tests: generator 2 is coherent and generator 1 is unchanged; v3 is A/B on generator 2, every change in `movedBy` is known, any improvement names a change, day-30 "yes" stays under 1 in 8, and the tallies are pinned.
- **Result of v3:**
  - Trying: 13 (A) → 25 (B). Paying: 0 → 4 yes, and 12 → 22 maybe. Nobody answered B worse than A.
  - The changes that moved people:
    - the first session without an account: 16;
    - languages: 13;
    - the data line: 11;
    - voice choice, yearly-first and local prices: 10 each.
  - Not moved: the AI-distrustful (0 of 3 try either offer) and people over 65.
  - Day 30: 4 of 36 say yes, within the evidence.
- **Verified:**
  - `npm run check` passes (169 tests).
  - Staging build at 1440px, light and dark:
    - three version tabs;
    - v3's panels render;
    - the drawer shows A against B and "persona generator 2";
    - v2's Anna Weber is still the carer she was;
    - no errors.
  - At 402px, no overflow on Buyer agent results or Personas.
- **Revert:** `git revert --no-commit 8a99797 && git checkout HEAD -- docs/`.

### U102 — Buyer agent results: versions, criteria, v2

- **Commit:** `32cdc84` · pushed 2026-11-19 UTC · `web_app` + `admin_cms`. Staging only (`RELEASES.buyerAgent`).
- **Patch:** [patches/U102-32cdc84.patch](patches/U102-32cdc84.patch)
- **Request:** "di versi buyer test agent pertama tadi berikan kriteria yang diberikan sehingga eugene bisa memahami bagaimana dan keadaan user agent berjalan. tambahkan juga persona bisa diklik juga sehingga bisa lebih tahu. di versi ke 2 kali ini tambahkan lebih banyak parameter seperti daerah, kemudian kondisi wellness mereka, tambahkan juga range umur yang digunakan, tambahkan juga lebih banyak persona.  bekerja dan berpikirlah seperti mereka, berikan hasil yang lebih akurat di page buyer test agent saya bisa melihat setiap versi nya"
- **Interpretation:**
  - "Criteria" means: how the run was set up, written for Eugene. That covers the question, who was in the panel, what they saw, how the agent ran, what was not taken into account, and how to read it. Also what each answer means, and the agent's instructions.
  - "More accurate" means calibration rules applied before answering, against the agreeable-buyer bias. The agent looks for the no first, honours deal breakers, sets prices from income and the local price, and fails the first open where language and age make it unusable.
- **Changed:**
  - `src/admin/data/buyerRuns.ts`:
    - `version` and `criteria` on a run, and `DEFINITIONS`;
    - `week` and `day30` on an answer;
    - `drawStratified` (one persona per region × age band, leaving out `EXCLUDED`);
    - `localPlus` (Plus at each country's price from the pricing table, with a USD equivalent);
    - `wellnessOf`: struggling / strained / coping, from pain, sleep and conditions.
  - `src/admin/data/buyerRunV2.ts`: run v2, with its own instructions, criteria, findings and 36 answers.
  - `src/admin/components/PersonaProfile.tsx`: the persona profile, moved out of `PersonasPage.tsx` so both pages use it.
  - `src/admin/pages/BuyerResultsPage.tsx`:
    - version tabs (`?v=`);
    - How this run worked, with definitions and instructions;
    - Who was in the panel;
    - By segment (region, age band, wellness);
    - new table columns and filters;
    - the drawer has two tabs, Their answer and Who they are;
    - persona names, in the table and in the problems list, open the profile.
  - `buyerRuns.test.ts`:
    - v2 has every region and age band and leaves out the excluded;
    - week and day 30 are sane;
    - the tallies are pinned;
    - every run has criteria.
- **Result of v2:**
  - 15 of 36 try (16 maybe, 5 no); 1 pays (16 maybe, 19 no). The fair band is $2.75–5.25.
  - Struggling: 8 of 10 try. Coping: 0 of 5. 65+: 0 of 6.
  - Plus is too expensive for 1 of 10 where there is a local price, and for 10 of 14 where $9.99 is charged without one.
  - Trust and access lead the objections; price comes next.
  - 13 of 36 personas are incoherent.
- **Verified:**
  - `npm run check` passes (167 tests).
  - Staging build, 1440px light and dark: both versions render, the drawer tabs switch, no errors, no overflow.
  - At 402px, no page overflow.
- **Revert:** `git revert --no-commit 32cdc84 && git checkout HEAD -- docs/`.

### U101 — Buyer agent results (demo run)

- **Commit:** `2494223` · pushed 2026-11-19 UTC · `web_app` + `admin_cms`. Staging only behind `RELEASES.buyerAgent`.
- **Patch:** [patches/U101-2494223.patch](patches/U101-2494223.patch)
- **Request:** "oke saya mau melakukan beberapa percobaan dulu. nanti di admin di bagian product lab perlu ada namanya buyer agent result. goal buyer agent harusnya kamu sudah tau, mari buat jalankan buyer agent dengan menggunakan 10 persona yang ada dulu. kita jadikan demo, nanti pelan pelan kita akan mengerjakan dengan skema dan detail yang lebih rumit"
- **Interpretation:**
  - "Run the buyer agent" means: the agent played each persona in turn from the persona's export. It ran in this session, with no backend and no model call from the app.
  - The panel is `drawPanel(all, 10, 2026)`.
  - The stimulus is Aurelia's pitch and today's plans: Free with 5 sessions and no card, Plus at $9.99 a month or $79 a year, English only.
  - The result is stored as data and labelled **Demo · synthetic**.
- **Changed:**
  - `src/admin/data/buyerRuns.ts`:
    - the answer schema: tries, pays, plan, four price answers, objection theme, flip, confidence 1–5, reasoning, quote, a pass/risk/fail per test scenario, and a persona issue;
    - the agent instructions, so a run can be repeated;
    - the demo run, with six findings;
    - tallies: verdict counts, a median price band, theme counts, scenario counts.
  - `src/admin/data/buyerRuns.test.ts`: the run answers exactly the panel the seed draws, walks each persona's own scenarios, gives ordered prices, and pins the tallies.
  - `src/admin/pages/BuyerResultsPage.tsx`:
    - what was tested;
    - four stats;
    - findings;
    - a price band against the tested price;
    - objections grouped;
    - every answer in a table, with a drawer per persona;
    - persona problems found;
    - Copy agent instructions and download the run as JSON.
  - `releases.ts` (`buyerAgent`), `AdminLayout.tsx` (Product lab item), `App.tsx` (route `/admin/buyer-agent`), `demo/modules.ts` (`adminBuyerAgent`).
- **Result of the demo:**
  - 8 of 10 would try it; 1 would pay, 4 maybe.
  - The fair band is $3–$6 a month, so $9.99 sits above it. The yearly plan is what lands.
  - Notifications and privacy come before price.
  - Access fails for 1 persona and is a risk for 2 more.
  - The run found three incoherent personas, which go back to the generator.
- **Verified:**
  - `npm run check` passes (165 tests).
  - Staging build at 1440px, light and dark: the page renders, the drawer opens with its test cases, no overflow, no errors.
- **Revert:** `git revert --no-commit 2494223 && git checkout HEAD -- docs/`.

### U100 — Personas as test cases; admin selects

- **Commit:** `a6e6f83` · pushed 2026-11-18 UTC · `web_app` + `admin_cms`. Personas stay staging only; the select style is not flagged.
- **Patch:** [patches/U100-a6e6f83.patch](patches/U100-a6e6f83.patch)
- **Request:** "1. ada banyak dropdown issue disini. 2. kemudian secara persona harus ada bisa lihat detail pake drawer, dan coba lengkapi datanya yang lebih deep lagis ehingga bisa menjadi test case untuk kita nanti 3. kalau yang saya tangkap eugene itu ada mau kita buat buyer test agent. nah nanti bayangan saya buyer test agent akan emmbaca itu. bagaimana menurutmu ?" (screenshot of the persona filters).
- **Found (dropdowns):** every admin select used `px-10`, so the browser's own arrow sat against the right edge. Text, arrow and border crowded, differently in each browser. U099 had fixed only the dark option list.
- **Changed:**
  - `src/admin/admin.css`: all `.adm-root select` elements:
    - no native appearance;
    - 32px right padding;
    - a muted SVG chevron, 10px from the edge, readable in both themes;
    - an ellipsis for long values;
    - a pointer cursor.

    18 selects in the admin pick it up.
  - `src/admin/components/DataTable.tsx`: `onRowClick`, so the whole row is the target.
  - `src/admin/pages/PersonasPage.tsx`:
    - any row opens the profile drawer;
    - new sections **Buying** (pain bar, spend now, alternatives, buy triggers, connection, access needs, jobs to be done, objections in their words) and **Test cases** (the first sentence they would type, then three scenarios with When / Does / Expect);
    - names align left.
  - `src/admin/data/personas.ts`: `profile.testing`.
    - Jobs to be done, opened naturally by `whenPhrase()`.
    - Pain 1–10.
    - First sentence: casual for the young, fuller for 60+, simpler for second-language readers.
    - What they spend now; alternatives; two buy triggers; objections phrased from their barriers (plus price for low income).
    - Access needs from their flags and age; connectivity by country and commute.
    - Three scenarios: first open; their moment a week in; one edge case picked from who they are (grief, privacy, access, a lapse, the free limit, or a bad check-in).
    - "exam season" is a trigger only for students.
    - The role-play prompt includes all of it.
  - `src/admin/data/personas.test.ts`: tests for the test data and the phrasing.
- **Verified:**
  - `npm run check` passes (162 tests).
  - Staging build, light and dark at 1440px:
    - every select reports `appearance: none` with 32px right padding, and the filter bar looks even;
    - clicking a row opens the drawer with three test cases;
    - no errors.
- **Revert:** `git revert --no-commit a6e6f83 && git checkout HEAD -- docs/`.

### U099 — Personas as profiles; dark-mode dropdowns

- **Commit:** `61b4abf` · pushed 2026-11-18 UTC · `web_app` + `admin_cms`. Personas stay staging only. The dropdown fix is not flagged.
- **Patch:** [patches/U099-61b4abf.patch](patches/U099-61b4abf.patch)
- **Request:** "persona yang kamu buat masih belum kuat, masih terlalu lemah saya mau lebih kaut layaknya profile seseorang. kemudian kamu cek ya ada dropdown kadang yang bug seperti di ss 1 secara UI nya" (screenshot of the dark admin with the panel-size select).
- **Found (dropdown):** the admin follows the device's dark mode, but native controls were still rendered light. A `<select>`'s option list showed light text on white. The screenshot was in dark mode.
- **Changed:**
  - `src/admin/data/personas.ts`: a `Profile` per persona.
    - Who they are: pronouns; a bio (age, work, city, home, traits, values, what is going on and why, their wellness-app history).
    - Personality: Big Five levels, traits and values.
    - Daily life: a weekday in five timed lines; sleep (bed, wake, hours, quality 1–5); stressors; coping; phone, screen time and top apps.
    - Winning and losing them: how they decide; where they would hear about Aurelia; deal breakers; what success looks like; three quotes (goal, AI attitude, money).
    - New coherence rules:
      - exam stress only for students;
      - no school run without children;
      - carers have caring named as a stressor;
      - households rebalanced, with carers at 5%;
      - "HR" takes "an";
      - app names read naturally ("meditation videos on YouTube").
    - The role-play prompt includes the whole profile.
  - `src/admin/data/personas.test.ts`: a profile test, checking that every bio is long, names the city, and has no broken phrases.
  - `src/admin/pages/PersonasPage.tsx`: the side panel (600px) is now a profile:
    - a header with initials, pronouns and badges;
    - the bio and the lead quote;
    - A weekday;
    - How they are doing (sleep and screen-time tiles, stressors, coping, circumstances);
    - Personality and values (bars);
    - Life and tech;
    - Winning them, losing them;
    - In their words;
    - User journey moments;
    - Role-play prompt.
  - `src/admin/components/SidePanel.tsx`: a `width` prop.
  - `src/admin/admin.css`, `AdminLayout.tsx`, `Modal.tsx`, `SidePanel.tsx`: `.adm-root` sets `color-scheme` from the admin theme and styles options. Portaled dialogs carry it too. The consumer app stays light-only.
- **Verified:**
  - `npm run check` passes (160 tests).
  - Staging build:
    - Dark: the select's `color-scheme` is dark and its options are `rgb(28,27,25)` on `rgb(245,244,240)`. The panel is dark.
    - Light: the select and its options are unchanged.
    - The profile panel renders at 1440px and 402px with no overflow and no errors.
- **Revert:** `git revert --no-commit 61b4abf && git checkout HEAD -- docs/`.

### U098 — Research tab, round 2, with diagrams

- **Commit:** `f834b1e` · pushed 2026-11-18 UTC · `web_app` + `admin_cms`.
  - Not on `web_prod` yet. Under J076 the wiki should match production, but a push now would also carry the unflagged app work since U091 (the user journey rework, the "Product lab" name). It waits for the owner's word.
- **Patch:** [patches/U098-f834b1e.patch](patches/U098-f834b1e.patch) (code only; the report is in `docs/`).
- **Request:** "terkait ini "Insight Timer, and what it means for Aurelia" tolong saya mau lakukan lebih deep lagi soal research nya, dari user behaviour, user journey nya juga kemudian apa yang bisa kita adopsi. hasil research di roast lagi untuk mendapatkan hasil yang jauh lebih baik. jika kamu ada flow chart atau user journey dari mereka akan lebih baik." (J126). The research itself is J130.
- **Changed:**
  - `src/guides/GuidePage.tsx`:
    - The Research tab has versions:
      - **v2 Behaviour & journeys** (the default), from `docs/research/reports/Insight Timer behaviour and journeys.md`;
      - **v1 Features & business** (round 1).
    - `DocVersion.markdown` gives a Markdown version the Markdown styling.
    - The index card says what is inside.
    - A new effect renders `pre > code.language-mermaid` with Mermaid: `securityLevel: 'strict'`, the Aurelia palette, Mulish, and no HTML labels. A failure leaves the source text with a red edge.
  - `src/guides/guides.css`: `.gd-mermaid`, a bordered box that scrolls when wide.
  - `package.json`: `mermaid` 11.17.1, pinned.
  - `vite.config.ts`: Mermaid and its dependencies form one `mermaid-vendor` chunk (3.3 MB, loaded only by a document with a chart), excluded from the precache.
- **Verified:**
  - `npm run check` passes.
  - Production build: the precache has 181 entries (4.2 MB), the same as before Mermaid. Without the chunk group it had been 268 entries (7.5 MB).
  - `/wiki/research` at 1440px and 402px: title "Copy Insight Timer's quiet path, not its pop-ups"; 11 of 11 charts rendered, 0 failed; 21 contents entries; no overflow; no console errors. `?v=1` shows round 1.
- **Revert:** `git revert --no-commit f834b1e && git checkout HEAD -- docs/`.

### U097 — AI-KNOWLEDGE.md

- **Commit:** `9ee49e0` · pushed 2026-11-18 UTC · `web_app` + `admin_cms`.
- **Patch:** [patches/U097-9ee49e0.patch](patches/U097-9ee49e0.patch) (the test and the export script; the document is in `docs/`).
- **Request:** "dari semua yang sudah kita bahaas selalu tambahkan knowledge kamu dan simpan dalam file yang bisa dibaca oleh ai lain juga."
- **Interpretation:**
  - One short, current file another AI can act on, instead of reading the 1,000-line handoff and the journal.
  - "Always" needs enforcement, so a test fails when the file falls behind.
- **Changed:**
  - `docs/AI-KNOWLEDGE.md` (new), in eight sections:
    1. the product;
    2. people and working style;
    3. release rules, including the staging-only flags;
    4. recording;
    5. the current state;
    6. positions taken, newest first;
    7. traps;
    8. verifying.
  - `src/guides/records.test.ts`: the "Covers up to J###" line must equal the latest J in the journal.
  - `CLAUDE.md` (read it first, and the rule), `docs/HANDOFF.md` §2 rule 14, `docs/FOR-AI-AGENT.md` (pointer).
  - `scripts/knowledge/export.py`: the export includes it, and its README says to read it first.
- **Verified:** the test failed until this J129 entry existed, then passed; `npm run check` passes.
- **Revert:** `git revert --no-commit 9ee49e0 && git checkout HEAD -- docs/`.

### U096 — Product lab and Personas

- **Commit:** `f655605` · pushed 2026-11-18 UTC · `web_app` + `admin_cms`. Personas are staging only (`RELEASES.personas`). The group rename "Product lab" is not flagged and reaches production with the next push.
- **Patch:** [patches/U096-f655605.patch](patches/U096-f655605.patch)
- **Request:** "oke abaikan dulu yang dipikirkan oleh eugene. sekarang tolong buatkan menu namanya persona. dan user journey ini sebaiknya dimasukan ke menu yang lebih cocok deh, saya mungkin akan memasukan ke dalam menu baru bernamaa product lab instead of product saja. nah menu persona saya mau kamu isi dengan 300 data dengan persona yang berbeda beda, dengana segala variasi. saya mikirnya adalah ini akan digunakan untuk sebagai kandidat untuk menjalankan research via AI. bagaimana menurutmu ?"
- **Opinion given:**
  - A good use: a fixed, varied pool to test ideas, copy, onboarding and prices with AI before asking real people (like the J091 buyer panel).
  - Synthetic answers are hypotheses, not evidence. Validation stays with interviews and the feedback-group study.
- **Changed:**
  - `src/admin/data/personas.ts` (new):
    - `generatePersonas()` makes 300 personas from seed 2026 (mulberry32), identical on every build.
    - Coherence rules:
      - age fits work pattern and household (students under 40, retired from 51);
      - goal drives struggle, triggers, session length and sound, and the user-journey moments (`r1`…`h1`);
      - distrust of AI always appears as a barrier;
      - someone who never meditated uses no app.
    - Variety:
      - 6 goals, ages 18–82, 17 countries in 6 regions with local names and cities;
      - 9 work patterns, household and income;
      - meditation experience and apps used, wearable;
      - preferences, tech comfort, attitude to AI, willingness to pay, privacy;
      - barriers; 14 circumstances to test for (low vision, hard of hearing, ADHD, autism, chronic pain, pregnancy, bereavement, burnout, therapy, English as a second language, night shifts, new parent, menopause, long COVID);
      - a quote.
    - Mix: 74 sleep, 64 calm, 46 regulate, 44 energy, 38 focus, 34 clarity; 140 with a circumstance flag.
    - `personaPrompt()` writes a role-play system prompt that says the persona is synthetic.
    - `drawPanel()` returns a goal-balanced, reproducible panel.
    - `distribution()`.
    - Tests: `personas.test.ts` (6).
  - `src/admin/pages/PersonasPage.tsx` (new):
    - a "Synthetic" note;
    - Draw a research panel (size 6–100, Draw another, Export panel as JSON with a prompt per persona);
    - six distributions;
    - a searchable, filterable, sortable table with CSV export;
    - a side panel per persona with its details, journey moments and role-play prompt (Copy);
    - All as JSON.
  - `src/admin/AdminLayout.tsx`: group "Product" → "Product lab", with Personas when released. Also `src/App.tsx` (route), `src/versions/releases.ts` (`personas`, staging only) and `src/demo/modules.ts` (flag `adminPersonas`).
- **Verified:**
  - `npm run check` passes (158 tests).
  - Staging build at 1440px and 402px:
    - Product lab holds User journey and Personas;
    - 20 rows a page;
    - the side panel shows the prompt;
    - Draw another moves to panel 2;
    - no overflow and no console errors.
  - Production build: `/admin/personas` is not found, and no menu item shows.
- **Revert:** `git revert --no-commit f655605 && git checkout HEAD -- docs/`.

### U095 — User journey: screens serve moments

- **Commit:** `09868db` · pushed 2026-11-18 UTC · `web_app` + `admin_cms`. Not flag-gated: reaches production with the next push there.
- **Patch:** [patches/U095-09868db.patch](patches/U095-09868db.patch)
- **Request:** "ya coba tolong tambahkan. saja dan kerjakan dengan agent lain", answering J125's proposal: link a screen to the moments it serves, plus a link to where it lives.
- **How it was built:**
  - Delegated to a separate agent working in its own git worktree, as asked.
  - Brought in here by cherry-pick, re-checked and looked at once on a staging build.
- **Changed:**
  - `src/admin/data/userJourney.ts`:
    - `JourneyScreenSchema` adds optional `momentIds` and `link` to screens. Old saved data and old exports still parse; moments are unchanged.
    - Initial links: `s1` → `r1`, `r2`; `s2` → `c1`, `c2`; `s3` → `e1`, `e2`, `e4`, `e5`.
    - Helpers: `allMoments`, `servedMoments`, `screensFor`, `toggleMoment`, `unlinkMoment`, `linkHref`. `linkHref` only opens `/route` or `http(s)://`, never `javascript:`.
    - Six new tests.
  - `src/admin/pages/UserJourneyPage.tsx`:
    - Screen panel: "Serves these moments" (grouped by stage) and "Link", with Open.
    - Moment panel: its screens, which open on click, or "No screen yet".
    - Map: a phone icon and count on moments; "Serves N moments" or "No moment linked" under screens.
    - Deleting a moment unlinks it from every screen.
    - The map scroller is `relative`, which fixed a 231px page overflow at 402px caused by the badge's screen-reader label.
- **Verified:**
  - By the agent: `npm run check` (152 tests). Playwright on staging and production builds at 1440px and 402px, all 80 checks passed:
    - link, save, reload;
    - the moment panel lists the screen;
    - deleting a moment unlinks it;
    - old-shape saved data keeps its edits;
    - no overflow and no console errors.

    Not checked in a browser: Export → Import through the real file picker (covered by unit tests).
  - Here: `npm run check` again after the cherry-pick; one staging screenshot of the screen panel, with no errors.
- **Judgement calls (agent):**
  - `e3` "After an event" is left unlinked, so it shows "No screen yet".
  - A screen can serve moments in any stage.
  - Opening a screen from a moment's panel discards that moment's unsaved edits.
- **Revert:** `git revert --no-commit 09868db && git checkout HEAD -- docs/`.

### U094 — Desktop sidebar: consistent sizes

- **Commit:** `1c2e0f4` · pushed 2026-11-18 UTC · `web_app` + `admin_cms`. Staging only (`RELEASES.sidebarRail`).
- **Patch:** [patches/U094-1c2e0f4.patch](patches/U094-1c2e0f4.patch)
- **Request:** "ukuran sidebar nya masih terlalu besar itu antara icon icon dan text nya tidak terlalu konsisten. ingat ya ini khsuus desktop" (screenshot of the rail on staging).
- **Found:**
  - The rail mixed icon sizes: Sparkles and the panel icon at 22px, the Aurelia icons at 24px, the mark at 32px.
  - Destinations sat in auto-height tiles, while the bottom actions were 44px buttons.
  - So neighbours read at different sizes.
- **Changed (`src/layouts/AppLayout.tsx`, desktop only):**
  - The rail is 72px wide, down from 88px.
  - One `ICON = 20` for every rail icon. The mark is 28px; New session is a 40px circle.
  - Every destination is a 56px tile with an 11px medium label.
  - The bottom actions are 40px buttons.
  - Padding is even: 20 top, 16 bottom, 12 between blocks.
  - The expanded desktop sidebar uses 20px icons throughout.
  - The phone drawer keeps 24px, through the `compact` switch only the desktop aside passes.
- **Also:** `src/styles/versions.css` sets `--app-sidebar` to 72px for the rail.
- **Verified:** staging build, v1 and v5 at 1440px:
  - Rail: 72px; nine icons all 20px; four tiles all 56px.
  - Expanded: all icons 20px. The only exception is the 14px plus inside New session.
  - Phone drawer: icons still 24px.
- **Revert:** `git revert --no-commit 1c2e0f4 && git checkout HEAD -- docs/`.

### U093 — Sidebar folded by default, tighter when open

- **Commit:** `db0b3a0` · pushed 2026-11-18 UTC · `web_app` + `admin_cms`. Staging only (`RELEASES.sidebarRail`).
- **Patch:** [patches/U093-db0b3a0.patch](patches/U093-db0b3a0.patch)
- **Request:** "saya merasa ini masih terlalu besar dan by default harsunya terminimize" (screenshot of the expanded desktop sidebar on staging).
- **Interpretation:** two asks. Start folded, and make the open sidebar smaller. Desktop only; the phone drawer is frozen.
- **Changed:**
  - `src/layouts/AppLayout.tsx`:
    - The rail is the default on desktop; only a browser that chose Expand (`aurelia.sidebar.rail` = `0`) opens wide.
    - The expanded desktop sidebar is 232px wide instead of 260px.
    - Rows are 44px at 15px instead of the drawer's 56px at 16px.
    - Gaps, the logo row, the Latest/Recent block and New session (38px) are tighter.
    - Done with a `compact` prop on `SidebarContent` that only the desktop aside passes.
  - `src/components/ui/NavItem.tsx`: a `compact` prop for the same rows.
  - `src/styles/versions.css`: `--app-sidebar` is 232px with `data-sidebar='compact'`.
- **Verified:**
  - Staging build, designs v1 and v5 at 1440px:
    - a first visit shows the 88px rail;
    - Expand gives 232px and `--app-sidebar: 232px`, and survives a reload.
  - Phone drawer: rows still 56px.
  - Production build: sidebar 260px, unchanged.
  - No errors.
- **Revert:** `git revert --no-commit db0b3a0 && git checkout HEAD -- docs/`.

### U092 — User journey: one page, one panel

- **Commit:** `01e0e78` · pushed 2026-11-18 UTC · `web_app` + `admin_cms`.
- **Not on production yet.** The map and panel are not behind a flag (only the tags are), so they reach production with the next push to `web_prod`, documents push included. Ready for it; say if it should wait.
- **Patch:** [patches/U092-01e0e78.patch](patches/U092-01e0e78.patch)
- **Request:** "tolong terkait yang ada user journey itu secara flow masih ada feedback dari user agak membingungkan kemudian bekerjalah sebagai head of product coba perbaiki secara flow nya agar lebih nyaman dan mudah dipakai tapi tetap bisa mengakomodir kebutuhan eugene. perhatikan ss ini, jadi client / eugene mau untuk desktop version ada model sidebar yang bisa di squeeze atau di minimize seperti itu tapi nanti ada opsi expand nya. tolong update ya" (first half).
- **Diagnosis (head of product):** four things made it confusing.
  1. The same moments were managed in two menus: details in User journey, tags and review in Journey tags.
  2. Many controls had equal weight (layers, stages, zoom, import, export, manage), while the main task, adding or changing a moment, did not stand out.
  3. The board needed zoom and sideways scrolling, and Edit appeared only on hover.
  4. Editing opened a centred dialog that hid the map.
- **Eugene's needs kept:**
  - the four stages and their questions;
  - illustrated moments with a potential feature;
  - product screens;
  - editing with image upload;
  - adding and deleting;
  - export and import;
  - restoring the original;
  - the tagging and classification for review.
- **Changed:**
  - `src/admin/pages/UserJourneyPage.tsx` rewritten:
    - Tabs Map · Tags & review · Coverage · Tag setup (the last three only with `RELEASES.journeyTags`).
    - The map: four columns that fit without zoom; stage chips, a tag filter and a Show product screens switch.
    - Each card is one button; with tags on it shows readiness, review status and "Tags missing".
    - One side panel per moment: stage (moves it), title, what happens, feature, image, then tags, review and note, saved with one button. Screens use the same panel without tags.
    - "Add moment" as the one primary action; More holds Edit stage names (all four at once), Export, Import and Restore the original (last, in red).
    - The counts line shows moments, agreed, and still to tag.
  - `src/admin/components/SidePanel.tsx` (new).
  - `src/admin/pages/journey/TagViews.tsx` (new): the tag chips, table, coverage, tag setup and group editor, moved from the deleted `JourneyTagsPage.tsx`.
  - `src/admin/data/journeyBundle.ts` (new, tested): one export file holding map and tags; import reads it, the U088 and U089 single exports, and the original blueprint export.
  - `STATUS_TONE` moved to `journeyTags.ts`.
  - `src/App.tsx`: `/admin/journey-tags` redirects to `/admin/user-journey?view=tags`.
  - Sidebar and flag registry: the separate Journey tags item and flag are gone.
- **Verified:**
  - `npm run check` passes (146 tests).
  - Staging build at 1440px:
    - the redirect lands on the tags tab;
    - four tabs, and no sideways scroll on the map;
    - the panel edits a title and the review, and both survive a reload;
    - Add moment into Share appears on the map and as "Not tagged" in the table;
    - the More menu runs Edit stage names, Export, Import, Restore.
  - Production build: no tabs and no tag section, and the same edit and add flow works.
  - 402px: no page overflow.
  - No errors on either build.
- **Revert:** `git revert --no-commit 01e0e78 && git checkout HEAD -- docs/`.

### U091 — Desktop sidebar as an icon rail

- **Commit:** `cb7c21b` · pushed 2026-11-18 UTC · `web_app` + `admin_cms`. Staging only (`RELEASES.sidebarRail`).
- **Patch:** [patches/U091-cb7c21b.patch](patches/U091-cb7c21b.patch)
- **Request:** "tolong terkait yang ada user journey itu secara flow masih ada feedback dari user agak membingungkan kemudian bekerjalah sebagai head of product coba perbaiki secara flow nya agar lebih nyaman dan mudah dipakai tapi tetap bisa mengakomodir kebutuhan eugene. perhatikan ss ini, jadi client / eugene mau untuk desktop version ada model sidebar yang bisa di squeeze atau di minimize seperti itu tapi nanti ada opsi expand nya. tolong update ya" (second half), with a screenshot comparing a folded icon rail and the full sidebar.
- **Changed:**
  - `src/layouts/AppLayout.tsx`:
    - At lg and up the full sidebar has a Collapse button beside the bell.
    - The rail is 88px: the Aurelia mark, New session as a round gradient button, the destinations as icon + label (Create, Discover, Progress, Me in v4+; the v1–v3 set otherwise), then notifications, invite and help as icons, and Expand at the foot.
    - Recent sessions and the build badge stay in the full sidebar.
    - The choice is kept in `aurelia.sidebar.rail` (through `lib/storage`).
    - The phone drawer has no collapse.
  - `src/styles/versions.css`: `--app-sidebar` (260px, 88px with `data-sidebar='rail'` on the root).
  - The fixed bars in `StoryPage`, `SessionDetailPage` and `SessionSettingsPage` use `lg:left-(--app-sidebar)` instead of `260px`, so they follow the rail. Desktop only.
  - `src/versions/releases.ts`: `sidebarRail`, staging only.
- **Verified:**
  - Staging build at 1440px, design v5: 260px → 88px on Collapse; the choice survives a reload; links work from the rail; Expand returns to 260px.
  - 402px: no aside and no collapse control, as before.
  - No errors.
- **Revert:** `git revert --no-commit cb7c21b && git checkout HEAD -- docs/`.

### U090 — Admin sidebar

- **Commit:** `8440ca1` · pushed 2026-11-18 UTC · `web_app` + `admin_cms`. Not on `web_prod`: production moves only on an explicit request, and the request did not name it.
- **Patch:** [patches/U090-8440ca1.patch](patches/U090-8440ca1.patch)
- **Request:** "secara sidebar tolong diperbaiki ya karena sekarang terlalu panjang." (screenshot of the production admin sidebar).
- **Interpretation:** keep every module reachable, but show only what is in use. The groups fold instead of modules being removed or renamed, so nobody loses a link.
- **Changed (`src/admin/AdminLayout.tsx`):**
  - Each group folds behind its heading, with a chevron and, when folded, its item count.
  - The group holding the current page is always open. Groups someone opens stay open in this browser (`aurelia.admin.navOpen`, through `lib/storage`).
  - Dashboard stands alone, without a heading.
  - Links are tighter: 6px vertical padding, 15px icons.
  - The desktop sidebar is sticky, below the version bar.
  - At 1440px the menu is now 323px tall; before, all 22 links showed at once.
  - **Bug fixed:** on phones in design v4/v5 (production's default) the admin had no menu button. `versions.css` hides every `[aria-label='Open menu']` to retire the consumer hamburger, and the admin's button carried the same label. It is now "Open admin menu".
  - Tapping a group heading no longer closes the phone drawer; only a link does.
- **Verified:**
  - `npm run check` passes.
  - Production build at 1440px:
    - only Dashboard and the current group are open;
    - opening Revenue persists across a reload;
    - going to Pricing opens Revenue and folds Product;
    - the sidebar stays put when the page scrolls.
  - At 402px: the menu button shows, the drawer opens, and a group toggles without closing it.
  - No errors.
- **Revert:** `git revert --no-commit 8440ca1 && git checkout HEAD -- docs/`.

### U089 — Admin: Journey tags

- **Commit:** `f029a4f` · pushed 2026-11-18 UTC · `web_app` + `admin_cms`. On staging only: `RELEASES.journeyTags` is off for production until asked.
- **Patch:** [patches/U089-f029a4f.patch](patches/U089-f029a4f.patch)
- **Request:** "think as product manager senior. jadi kalau info dari user intinya dia mau ada semacam tagging untuk user journey nya dan klasifikasinya, coba buat menu baru untuk mengakomodir itu agar bisa direview"
- **Interpretation (as product):**
  - The user wants every journey moment classified the same way, so the team can filter, compare and prioritise them, and see where the journey is thin.
  - The same tags later label analytics and recommendations, so they must be one shared vocabulary.
  - "Agar bisa direview" = the classification is a proposal with a visible review state, not a decision.
- **Taxonomy proposed (8 groups):**
  - Time of day (one): Morning, Daytime, Evening, Night, Any time.
  - Context (several): Home, In bed, Commuting, At work, Anywhere.
  - Trigger (one): Routine, Transition, A feeling spikes, Something coming up, Something just happened, Progress noticed.
  - Need (several): Check in, Express or capture, Calm or regulate, Prepare or focus, Process or recover, Wind down for sleep, Celebrate or share.
  - State going in (several): Calm or neutral, Stressed or activated, Low or tired, Positive.
  - Time available (one): Under 2 minutes, 2 to 10 minutes, Over 10 minutes.
  - Product surface (several): Daily check-in, Conversation, Journal, Session player, Progress, Sharing.
  - Readiness (one): Live, Partly built, Concept, against what exists in the app today.
- **What the proposal shows:**
  - Nothing happens in the evening; one moment each at night and with a positive state.
  - Share has one moment.
  - Of the ten suggested features, three are Live, five Partly built and two Concept (micro-journaling at work, processing after an event).
- **Changed:**
  - `src/admin/data/journeyTags.ts` (new): schema, the groups and the first tagging, and pure helpers:
    - `taggedMoments` (reads the journey map, so new moments appear untagged);
    - `toggleTag` (single-choice groups keep one);
    - `coverage`;
    - `missingGroups`;
    - `saveGroup` and `removeGroup` (removed tags leave every moment);
    - `slug`.

    Test: `journeyTags.test.ts`.
  - `src/admin/pages/JourneyTagsPage.tsx` (new):
    - Counts: moments, groups, fully tagged, agreed, needing discussion.
    - Three views:
      - Tagged moments: a table with stage, tag and status filters; selecting a moment opens an editor with tag chips, review status and a note.
      - Coverage: per group, how many moments carry each tag; gaps flagged.
      - Taxonomy: edit, add and delete groups and tags.
    - Export, Import, Restore proposal.
  - `src/versions/releases.ts` (`journeyTags`, staging only); `src/App.tsx` (route only when released); `src/admin/AdminLayout.tsx` (Product → Journey tags, only when released); `src/demo/modules.ts` (flag `adminJourneyTags`).
- **Verified:**
  - `npm run check` passes (144 tests).
  - Staging build at 1440px and 402px: the menu is shown, ten rows, no overflow, no errors. A tag and status change survives a reload, and the coverage view flags gaps.
  - Production build: no menu, and the route is not registered.
- **Revert:** `git revert --no-commit f029a4f && git checkout HEAD -- docs/`.

### U088 — Admin: User journey

- **Commit:** `92fae15` · pushed 2026-11-18 UTC · `web_app` + `admin_cms` + `web_prod` (asked for staging and production).
- **Patch:** [patches/U088-92fae15.patch](patches/U088-92fae15.patch)
- **Request:** "oke di halaman admin ada penambahan namanya user journey map , nanti saya kirimkan disini zip file nya untuk kamu baca, kemudian tolong implementasi di halaman admin kita. jadi ada 1 menu lagi namanya user journey. coba lakukan dulu bisa di implement di stag dan prod", with `aurelia-blueprint-updated_1.zip`: a static HTML "journey blueprint" (4 stages, 10 moments, 3 screens; edit, add, delete, image upload, filters, zoom, JSON export/import, reset) and 15 images.
- **Interpretation:**
  - One new admin menu, "User journey", in a new sidebar group "Product".
  - The blueprint's features are rebuilt in React with the admin's own components and colours (light and dark), not embedded as a separate page.
  - Its "Journey blueprint / Manage content" sidebar becomes the page's stage filter and a "Manage stages" dialog.
  - Edits stay in the browser, like every other admin edit, until a backend exists.
- **Found:** the source's three screenshots were attached to the wrong stages. `screen-1` is the cockpit (Chapter 2 proposals), `screen-2` the player and `screen-3` the daily check-in. They are now matched to Create, Experience and Reflect respectively, with descriptions saying what each shows.
- **Changed:**
  - `src/admin/data/userJourney.ts` (new): types and Zod schema, the initial journey, pure helpers (counts, add, update, remove, rename stage) and `parseImport`, which also reads the original page's export. Test: `userJourney.test.ts`.
  - `src/admin/pages/UserJourneyPage.tsx` (new): the page.
    - Header actions: Import, Export, Manage stages.
    - Count chips.
    - Layer and stage filters; zoom from 60 to 130 %.
    - The board, scrolling sideways in its own container: stage headers, a moments row, a screens row in phone frames, and add buttons.
    - An edit dialog (title, description, potential feature, image upload resized to WebP in the browser, remove, delete).
    - A Manage stages dialog (rename and question, export/import, restore original).
    - Saves through `lib/storage` (`aurelia.admin.userJourney`) and reports when storage is full.
  - `public/admin/user-journey/` (new): the 15 images; the illustrations resized from about 2 MB to under 60 KB (400 KB in all).
  - `src/App.tsx` (route), `src/admin/AdminLayout.tsx` (Product → User journey), `src/demo/modules.ts` (flag `adminUserJourney`, on by default).
- **Verified:**
  - `npm run check` passes (138 tests).
  - Production build at 1440px and 402px: menu present, four stages, images load, no page overflow, no console errors.
  - An edit survives a reload; the layer and stage filters work; Restore original resets.
- **Not done:** the Admin guideline in the wiki does not describe this module yet.
- **Revert:** `git revert --no-commit 92fae15 && git checkout HEAD -- docs/`.

### U087 — Knowledge-base export of the wiki

- **Commit:** `d14298b` · pushed 2026-11-17 UTC · `web_app` + `admin_cms`.
- **Patch:** [patches/U087-d14298b.patch](patches/U087-d14298b.patch)
- **Request:** "coba push semua yang ada di wiki ke sini sebagai base knowledge yang bisa di consume AI lain atau dev lain, tapi ini hanya dilakukan ketika kedepan saya meminta kamu jika tidak maka biarkan saja https://github.com/danielaurelia26/aureliabase_knowledge"
- **Interpretation:** push the wiki now, as Markdown other agents and developers can read. Later updates of that repository happen only when the owner asks; nothing syncs automatically.
- **Changed:**
  - `scripts/knowledge/export.py` (new): writes `README.md` (what Aurelia is, the document list, reading order, notes for AI agents, the source commit) and `wiki/01…08-*.md` in the wiki's tab order. The HTML guides (playbook v1–v3, admin guideline v1–v3, research) are converted with `markdownify`, screenshots kept as images in `assets/`; the Markdown documents are copied; `openapi.yaml` included.
  - `scripts/knowledge/design-system.mjs` (new): the Design system tab as Markdown, from `figma-export.json`, `tokens.ts` and `catalogue.ts` (needs Node 22, `--experimental-strip-types`).
- **Verified:** the export produces 8 documents (about 37,000 words), 51 images and `openapi.yaml`, 4.9 MB; no site password in the output. `npm run check` passes.
- **Not done:** the push. This session's GitHub access covers only `sandmanz26/*`; `danielaurelia26/aureliabase_knowledge` returned "no access" (O33).
- **Run it:** `pip install markdownify`, then `python3 scripts/knowledge/export.py <clone-of-the-knowledge-repo>`, review, commit and push there.
- **Revert:** `git revert --no-commit d14298b && git checkout HEAD -- docs/`.

### U086 — API contract as a team document

- **Commit:** `2913b15` · pushed 2026-11-17 UTC · `web_app` + `admin_cms` + `web_prod` (J076).
- **Patch:** [patches/U086-2913b15.patch](patches/U086-2913b15.patch) (the CSS; the document changes are in `docs/`).
- **Request:** "part in saya rasa tidak perlu cukup cantumkan saja. saya mau dokumen ini ya memang dokumen bukan seperti dokumen yang ai generated, tapi lebih ke dokumen yang dikonsumsi oleh internal team" (on a screenshot of the contract's opening paragraph).
- **Interpretation:** "cukup cantumkan saja" = state the facts as fields, not prose. The whole document should read like something the team keeps and edits, so the clean-up went past the opening.
- **Changed:**
  - `docs/api/API-CONTRACT.md`:
    - The opening (owner, status, scope with a commit hash, companion paragraph, read order) is now an info table: Version, Status, Owners, Covers, Machine-readable form, Last updated.
    - The bold "Summary" is now a plain-prose Overview.
    - Every internal review reference (logic G1/G2/B3…, decision N, D2/D4/D6, S1, "the honesty rule", "the retention test") is removed; the statements stand on their own.
    - "prod v1/prod v2" become the design versions they are (v4, v5), since production's labels moved in U075.
    - §2's broken punctuation is fixed.
  - `docs/api/openapi.yaml`: the same version wording; still valid YAML.
  - `src/guides/guides.css`: an empty table header row is hidden, so key/value tables render without a blank strip.
- **Verified:** `npm run check` passes. Production build at 1280px and 402px: the info table renders without a header, contents start at Overview, no overflow.
- **Revert:** `git revert --no-commit 2913b15 && git checkout HEAD -- docs/` (that keeps the logs and the new document; to restore the old document, check out `docs/api/` from `2913b15~1`).

### U085 — Wiki: Backend (old) and Artefact

- **Commit:** `a718484` · pushed 2026-11-17 UTC · `web_app` + `admin_cms` + `web_prod` (J076: the wiki is identical on both sites).
- **Patch:** [patches/U085-a718484.patch](patches/U085-a718484.patch)
- **Request:** "oke dari 3 dokumen itu tolong summary dan buat 2 menu backend (old) berisikan hal hal dari 3 dokumen tersebut yang kita bisa pakai dan 1 lagi artefact yang merupakan hasil dari 3 dokuemn itu yang bisa menjadi pembelajaran."
- **Interpretation:** two wiki tabs. "Backend (old)" = a summary of the three documents focused on what can be used. "Artefact" = the lessons the documents teach, read side by side. Placed after Research, before Design system. The prompts are quoted (shortened where marked); the wiki sits behind the site password, and the source PDFs themselves stay out of the repository.
- **Changed:**
  - `docs/backend-old/BACKEND-OLD.md` (new): the three sources, how the 2025 system worked, the 16-entity taxonomy, data shapes as Zod, reusable prompts (modality rules, pause markup, attribution, judge rubric, seven edit modes, closed-list recommendations, media prompts), infrastructure principles against the API contract, where each piece goes, what not to reuse.
  - `docs/backend-old/ARTEFACT.md` (new): eleven lessons (claims vs build, the pace arithmetic, safety, tagging, model scores, one vocabulary, prompts as code, rules over personas, the changed loop, one source of truth, keep the code), a comparison table and a ten-step checklist.
  - `src/guides/GuidePage.tsx`: the two tabs (Archive and Lightbulb icons), index copy "eight documents"; `DocTabs` scrolls the open tab into view (eight tabs overflow 402px).
  - `CLAUDE.md`: layout line.
- **Verified:** `npm run check` passes (134 tests). Production build at 1280px and 402px: both tabs render (15 and 14 contents entries, tables and code blocks), the open tab is visible in the strip at both widths, eight index cards, no horizontal overflow, no page errors.
- **Revert:** `git revert --no-commit a718484 && git checkout HEAD -- docs/`.

### U084 — HANDOFF.md as the full record

- **Commit:** `e8ca69d` · pushed 2026-11-17 UTC · `web_app` + `admin_cms`.
- **Patch:** [patches/U084-e8ca69d.patch](patches/U084-e8ca69d.patch)
- **Request:** "kemudian pastikan semua permintaan, changes selalu disimpan dalam handoff md agar tidak ada yang terhilang".
- **Interpretation:** "always" needs enforcement, not a promise. HANDOFF.md gets a ledger (§17) with every J and U row, and a test makes a missing row fail `npm run check` and CI.
- **Changed:** `src/guides/records.test.ts` (new): reads the three files with `?raw` and checks every `| J### |` and `| U### |` id of the journal and the update log appears in HANDOFF.md. `CLAUDE.md`: the rule, under Work journal. Docs in the same push: HANDOFF §17 ledger (J001–J109, U001–U084), §2 rule 12, A2.9, §4 current state, §9 numbering, §14 open items, Appendix B.12.
- **Verified:** `npm run check` passes (134 tests).
- **Revert:** `git revert --no-commit e8ca69d && git checkout HEAD -- docs/`.

### U083 — Wiki: /guide → /wiki, design system as a tab

- **Commit:** `de65993` · pushed 2026-11-17 UTC · `web_app` + `admin_cms` + `web_prod` (J076: documents identical on both sites).
- **Patch:** [patches/U083-de65993.patch](patches/U083-de65993.patch)
- **Request:** "1. gabungkan ke playbook. 2. ganti docs dengan wiki". Clarified: (1) the /designsystem content goes into the guidebook; (2) label and address both change, old links redirect.
- **Interpretation:** "playbook" was read as the guidebook as a whole (the wiki), not the feedback-group playbook document, so the design system is its own tab beside the five documents.
- **Changed:**
  - `src/App.tsx`: routes `/wiki` and `/wiki/:doc`; `/guide`, `/guide/:doc` and `/designsystem` redirect, keeping `?v=` and `#section`.
  - `src/guides/GuidePage.tsx`: label "Docs" → "Wiki", index copy (six documents), a `design-system` tab that lazy-loads the design system outside `.gd-doc` (so the documents' typography does not restyle live components), contents from `src/designsystem/toc.ts`, section tracking waits for the lazy chunk.
  - `src/designsystem/DesignSystemPage.tsx`: the standalone page shell is gone; it exports `DesignSystemContent`.
  - Admin sidebar "Guideline & docs" → "Wiki" (`/wiki/admin`); experimentation links → `/wiki/playbook`; `DailyCheckInGate` holds on `/wiki`; PRD-OVERVIEW links; comments in generators, `vite.config.ts`, `releases.ts`; CLAUDE.md and HANDOFF.
- **Verified:** `npm run check` passes (132 tests). Production build at 1280px and 402px: `/guide/playbook?v=2#x` → `/wiki/playbook?v=2#x`, `/designsystem` → `/wiki/design-system`, six tabs, design system shows 9 contents entries and 9 sections, contents click scrolls and highlights, no horizontal overflow, no page errors.
- **Revert:** `git revert --no-commit de65993 && git checkout HEAD -- docs/`.

### U082 — /guide typography

- **Commit:** `68d7b21` · pushed 2026-11-16 UTC · `web_app` + `admin_cms` + `web_prod` (J076: documents identical on both sites).
- **Patch:** [patches/U082-68d7b21.patch](patches/U082-68d7b21.patch)
- **Request:** "secara guidebook tolong update format secara tipografi nya buat agar lebih mudah dibaca dan dipahami. perhatikan lebih detail dari tipografi, spacing dll".
- **Found first:** Mulish is self-hosted at weights 300–600 only (`src/index.css`), but `/guide` asked for 700 and 800 (16 rules, plus the generated documents). The browser was synthesising every heading and bold word, which makes them heavier and blurrier.
- **Changed:**
  - **`src/guides/guides.css`, one typography block for every document:**
    - weights 600 at most;
    - body 16.5px with a 1.7 line height (16px / 1.68 on phones), 68-character measure, `text-wrap: pretty`;
    - headings h1 clamp 30–42 / h2 26 / h3 19.5 / h4 13 caps, more space above than below;
    - paragraphs and lists end on 1em; list markers in the brand orange;
    - links underlined with an offset;
    - tables at 14.5px with 12–14px padding and a tinted header;
    - one h2 treatment (the two markdown h2 rules that fought are gone);
    - contents list slightly larger with calmer weights.
  - **Generators** (`research_insight_timer.py`, `pm_playbook_versions.py`, `admin_guideline_versions.py`, `pm_playbook.py`): 700/800 → 600, and small text one step up (14 → 15, 13 → 13.5…). Regenerated, which includes the playbook share HTML.
- **Verified:**
  - `npm run check` passes.
  - Production build: every document at 1280px and 402px measures body text 16.5/28px desktop and 16/27px phone, headings at weight 600, no overflow, no errors.
- **Revert:** `git revert --no-commit 68d7b21 && git checkout HEAD -- docs/`.

### U081 — /designsystem: every component, by pattern

- **Commit:** `d891491` · pushed 2026-11-16 UTC · `web_app` + `admin_cms` + `web_prod` (continuing U080's "update stag dan prod").
- **Patch:** [patches/U081-d891491.patch](patches/U081-d891491.patch)
- **Request:** "dari segi component masih belum lengkap, kelompokan pattern dan buat lebih detail."
- **Interpretation:** every component, not a sample, grouped into the patterns the product uses. Each one is detailed enough to use without opening the code.
- **Changed:**
  - **`src/designsystem/catalogue.ts`:** 10 patterns, each with guidance and rules, and 71 entries. Each entry has:
    - what it is for, when to use it, where it appears;
    - its states and its Figma node.
  - **`props.ts`:** reads props from each component's own source (`import.meta.glob` raw), including types, optionality, defaults, docs and `extends`.
  - **`ComponentCatalogue.tsx`:** 28 live demos, including the share sheet opening for real. Components that need app state to draw say where to see them.
  - **`catalogue.test.ts`:** fails if a component file has no entry, and checks the parser on interface, inline-type, `(props: P)` and `type X = Y & {…}` shapes.
- **Verified:**
  - `npm run check` passes (132 tests).
  - Production build at 1280px and 402px: 71 cards, 28 demos, no overflow, no errors.
  - The props tables are empty only for the 10 components that take no props.
- **Revert:** `git revert --no-commit d891491 && git checkout HEAD -- docs/`.

### U080 — /designsystem, and Insight Timer screenshots and competitors

- **Commit:** `0453426` · pushed 2026-11-16 UTC · `web_app` + `admin_cms` + `web_prod` ("update stag dan prod untuk semua itu").
- **Patch:** [patches/U080-0453426.patch](patches/U080-0453426.patch)
- **Request:**
  1. "untuk insight timer apakah kamu bisa memberikan screenshot juga… kemudian coba lakukan competitor research… taruh di bagian insight timer".
  2. "untuk design system… jangan masukkan ke dokumen ini melainkan ke dalam 1 url khusus bernama /designsystem… nanti saya cek dulu baru combine".
- **Interpretation:**
  - **Screenshots:** the app cannot be opened from our region, so the app screens are Insight Timer's own App Store screenshots. The website screens were captured from the public site. Both are labelled as internal reference.
  - **Competitor research:** two research agents (established apps; AI-native apps), summarised into section 8 of Research.
  - **Design system:** its own route, not in /guide, until the owner reviews it. It is built from the sources so it cannot drift. It is a new page, so no existing mobile layout changes.
- **Changed:**
  - `src/designsystem/DesignSystemPage.tsx` and `tokens.ts` (pure parsing of `figma-export.json?raw`), with a test.
  - The `/designsystem` route in `App.tsx`; the daily check-in holds on it.
  - `scripts/guides/research_insight_timer.py`: the "What it looks like" gallery and "8. The competition".
  - `public/guides/research/insight-timer/` (19 WebP images, about 590 KB).
  - `docs/research/research_notes/Insight Timer competitors/`.
  - CLAUDE.md layout.
- **Verified:**
  - `npm run check` passes (126 tests). The new test checks 251 variables in 5 collections, 16 text styles and the closed radius scale against the export.
  - Production build at 1280px and 402px: `/designsystem` and `/guide/research` have no overflow and no errors; 19 gallery images load; tapping one opens the viewer.
- **Revert:** `git revert --no-commit 0453426 && git checkout HEAD -- docs/`.

### U079 — Admin guideline versions

- **Commit:** `ccb84a3` · pushed 2026-11-16 UTC · `web_app` + `admin_cms` + `web_prod` (J076).
- **Patch:** [patches/U079-ccb84a3.patch](patches/U079-ccb84a3.patch)
- **Request:** "untuk admin group yang dibuat lebih sederhana bisa kamu bantu juga, buat tambahan 2 versi juga sama seperti feedback group".
- **Interpretation:** "admin group" is the Admin guideline document in /guide. It gets the same treatment as the playbook:
  - v1 stays as it is, and stays the default.
  - v2 and v3 are written for someone new, applying what the junior-PM roast found (J098).
- **What the two new versions are:**
  - **v2 Task guide (about 1,500 words):**
    - "New here?" and "Your first 15 minutes".
    - Who can do what, in plain words.
    - A 10-minute morning check.
    - "I want to…": 24 tasks in 7 groups, each with where, steps and one watch-out.
    - Rules that always apply, a glossary, and what's coming.
  - **v3 Quick start (about 230 words):** the admin in one line, three things to know, the morning check, the map of the 8 groups, and the "always" rules.
- **Changed:**
  - `scripts/guides/admin_guideline_versions.py` (new) writes `admin-guideline-v2.html`, `-v3.html` and `admin-guideline-versions.css`.
  - `GuidePage.tsx`: the `admin` entry in `DOC_VERSIONS`.
  - The index card mentions the three versions.
- **Verified:**
  - `npm run check` passes.
  - Production build at 1280px and 402px: contents have 47, 15 and 4 entries, with no overflow and no errors. Tapping v3 opens `/guide/admin?v=3`.
- **Revert:** `git revert --no-commit ccb84a3 && git checkout HEAD -- docs/`.

### U078 — Playbook v2/v3 for a junior PM

- **Commit:** `07a59e1` · pushed 2026-11-16 UTC · `web_app` + `admin_cms` + `web_prod` (J076).
- **Patch:** [patches/U078-07a59e1.patch](patches/U078-07a59e1.patch)
- **Request:** "coba roast lagi 2 versi baru itu, apakah jika kamu sebagai junior PM sudah bisa memahami. jika belum tolong update lagi."
- **Roast:** read as a new junior PM who has never used Aurelia or run a study. Ten gaps:
  1. Questionnaire abbreviations were never explained.
  2. What a participant actually does in the app was missing.
  3. Roles (study lead, product team, clinical advisor) had no explanation.
  4. "Real step forward" and "finish line" had no worked example.
  5. The safety trigger was written as "PHQ-9 item 9 above zero".
  6. There was no first-day guidance.
  7. The daily-message channel was not named.
  8. Nothing said what to answer when asked medical questions.
  9. Undefined words: staging, coaching log, admin, regular, finish lines.
  10. Week 9: who decides was not said.
- **Changed:** `scripts/guides/pm_playbook_versions.py`.
  - **v2 (about 2,900 words):**
    - "New here? Start with these three things": what Aurelia is, what the study is, try it yourself.
    - Who's who, a worked example (Maya, ISI 18 → 12 → 6), and the questionnaires in plain words.
    - The safety trigger in plain words.
    - "What to say when…", "Words you'll hear", and "Your first week on the job".
    - The checklist gains roles, contacts and the message channel.
  - **v3 (about 420 words):** Aurelia in one line, an example finish line, "not your job", "Start here", and who decides in week 9.
  - No number changed. "Regular" is defined as v1 defines adherence.
- **Verified:**
  - `npm run check` passes.
  - Production build at 1280px and 402px: v1/v2/v3 contents have 44, 25 and 6 entries, with no overflow and no errors.
- **Revert:** `git revert --no-commit 07a59e1 && git checkout HEAD -- docs/`.

### U077 — Playbook versions

- **Commit:** `a6619b4` · pushed 2026-11-15 UTC · `web_app` + `admin_cms` + `web_prod` (J076).
- **Patch:** [patches/U077-a6619b4.patch](patches/U077-a6619b4.patch)
- **Request:** "tolong berikan versioning dan tolong update… buatkan tambahan 2 versi dengan 2 style yang berbeda tapi tetap fokus pada goal… salah satunya harus jauh lebih pendek". It follows the owner's ask for a simpler, playful playbook (J096).
- **Interpretation:** the existing playbook stays as v1 so nothing is lost. Two new versions keep the same goal, milestones, pass lines and numbers, told differently:
  - **v2 Mission guide:** about 2,100 words. Plain, upbeat words, written as a mission; the milestones become "levels", each with its moves, "you've made it when" and "stuck?".
  - **v3 Quick start:** about 300 words, on one page.
  - v1 stays the default. `?v=2` and `?v=3` open the others, so a link can point at one version.
- **Changed:**
  - `scripts/guides/pm_playbook_versions.py` (new) generates `pm-playbook-v2.html`, `pm-playbook-v3.html` and `pm-playbook-versions.css`.
  - `src/guides/GuidePage.tsx`: `DOC_VERSIONS`, a `DocVersions` switcher above the document, and the version read from `?v=`.
  - `guides.css`: `.gd-versions`.
  - The playbook card on the index mentions the three versions.
- **Verified:**
  - `npm run check` passes (122 tests).
  - Production build at 1280px and 402px: each version renders with its own contents (44, 19 and 5 entries), with no overflow and no page errors. Tapping v3 goes to `/guide/playbook?v=3`.
- **Not changed:** the share HTML and PDF of the playbook are still v1 only.
- **Revert:** `git revert --no-commit a6619b4 && git checkout HEAD -- docs/`.

### U076 — Research tab in /guide

- **Commit:** `eeb7a8f` · pushed 2026-11-15 UTC · `web_app` + `admin_cms` + `web_prod` (documents stay identical on both sites, J076).
- **Patch:** [patches/U076-eeb7a8f.patch](patches/U076-eeb7a8f.patch)
- **Request:** "untuk insight timer deep research secara report pastikan harus rapi dan mudah dipahami. buatkan versi html taruh di link kemarin, masukan saja ke menu baru bernama research".
- **Interpretation:** "the link from yesterday" is /guide. "A new menu" is a fifth tab, **Research**, built to hold more studies later. The report is rewritten for readers, not pasted: a short version, key figures, numbered sections, tables and next steps, and every figure keeps its source link.
- **Changed:**
  - `scripts/guides/research_insight_timer.py` (new) generates `src/guides/content/research-insight-timer.html` and `research.css`, scoped under `.gd-doc .rs`.
  - `src/guides/GuidePage.tsx` gains the `research` entry (Telescope icon); the index reads "in five documents".
  - CLAUDE.md's layout line is updated.
- **Verified:**
  - `npm run check` passes (122 tests).
  - Production build: `/guide/research` renders with 19 contents entries, no page errors, and no horizontal overflow at 1280px or 402px.
- **Revert:** `git revert --no-commit eeb7a8f && git checkout HEAD -- docs/`.

### U075 — Production's three versions

- **Commit:** `593dc17` · pushed 2026-11-13 UTC · `web_app` + `admin_cms` + **`web_prod`** ("update prod"), carrying U073–U074 too.
- **Patch:** [patches/U075-593dc17.patch](patches/U075-593dc17.patch)
- **Request:** "update prod — staging v3 -> v1 prod (before iteration), v1 prod -> v2 prod, v2 prod -> v3 prod". Asked about two points, the owner chose:
  - the default is **prod v3 (staging v5)**;
  - prod v1 gets the recent changes like every version.
- **Changed:** `src/versions/versions.ts`
  - `PRODUCTION_VERSIONS` is now `[{id:1, ui:3}, {id:2, ui:4}, {id:3, ui:5}]`, with new names and summaries.
  - `PRODUCTION_VERSION` is 5.
  - Staging v5's note reads "On production as Version 3, the default".
  - `versions.test.ts` checks the mapping and the default.
- **Note:** the stored choice keeps its staging id.
  - A browser that had picked the old "prod v2" (staging 5) is now on prod v3.
  - One that never picked now opens on v3 instead of staging v4.
  - Click insights still record the staging id.
- **Verified:**
  - `npm run check` passes (122 tests).
  - Production build: a new visitor opens on `data-ui-version=5`, and the picker lists v1 | v2 | v3.
- **Revert:** restore the two constants (U055 values: `[{1,4},{2,5}]` and 4), or `git revert --no-commit 593dc17 && git checkout HEAD -- docs/`.

### U074 — Wrapping fallback

- **Commit:** `168c32d` · pushed 2026-11-13 UTC · `web_app` + `admin_cms`. `web_prod` is waiting on the owner's go (with U073).
- **Patch:** [patches/U074-168c32d.patch](patches/U074-168c32d.patch)
- **Request:** "ada bug di UI ya". The same overflow as J085, seen again, most likely on production, which does not have U073 yet, or on a cached build.
- **Changed:** `JournalView` card values also get `break-words` and `word-break: break-word`, so the note wraps where `overflow-wrap: anywhere` is unsupported (Safari before 15.4).
- **Verified:** `npm run check` passes (122 tests). Staging build, v3 at 402px: the note wraps (text ends at 330, card at 382).
- **Revert:** `git revert --no-commit 168c32d && git checkout HEAD -- docs/`.

### U073 — Long notes wrap in the Journal

- **Commit:** `5e73eaf` · pushed 2026-11-13 UTC · `web_app` + `admin_cms`. `web_prod`: the push was refused by the session's permission check, and is waiting on the owner's go.
- **Patch:** [patches/U073-5e73eaf.patch](patches/U073-5e73eaf.patch)
- **Request:** "ini saya pake v3 kok masih seperti ini tolong cek untuk gate untuk melihat hasilnya ya. pastikan dengan yang kaya di figma". The screenshot showed a Journal tab on My Wellness, with a 40-digit note running out of its card.
- **Cause:** two things.
  - The screenshot's badge read `eec6860`, a build from before U072, so the browser was on a cached version. On the current build the Journal is on About, as in Figma.
  - The overflow is a real bug: one long word did not wrap.
- **Changed:** `JournalView` card values get `overflow-wrap: anywhere`.
- **Verified:**
  - `npm run check` passes (122 tests).
  - Staging build, v3 at 402px:
    - check in, then Open Journal, lands on `/progress/inner-frequency?tab=journal`, titled About;
    - the long note wraps (text ends at 330, card at 382);
    - My Wellness shows only Analytics and Connect;
    - no overflow, no page errors.
- **Revert:** `git revert --no-commit 5e73eaf && git checkout HEAD -- docs/`.

### U072 — Journal on About; every release on for production

- **Commit:** `811a444` · pushed 2026-11-13 UTC · `web_app` + `admin_cms` + **`web_prod`** (on request).
- **Patch:** [patches/U072-811a444.patch](patches/U072-811a444.patch)
- **Request:** "kenapa malah masuk ke progress. di figma kan tertulisnya about. nyalakan semua dong ke production kan saya sudah minta. v5 / v2 prod biarkan saja".
- **Interpretation:**
  - The Journal belongs where Figma draws it: a tab of the session's About page. That page was retired in v4+ (D5), so it comes back in every version, all four tabs.
  - "Nyalakan semua": every release in `RELEASES` is on for production.
  - "v5 biarkan saja": v5's analytics, and its own journal on Your goals, stay as they were before U070.
- **Changed:**
  - `releases.ts`: `chapterCard` and `personalJourneys` are now `true`. New `aboutPage: true`. A future release that should wait uses `BUILD.environment !== 'production'` again.
  - `ProgressPage`: no v4 redirect while `aboutPage`, and the title is "About".
  - `ChatPage`: the menu item opens `/progress/:slug` in every version, labelled "About" in v4+.
  - `DailyCheckInGate`: Open Journal goes to `/progress/<journey session, or inner-frequency>?tab=journal`. The sheet's text points to "your session's About → Journal".
  - `WellnessPage`: the Journal tab and `?tab=journal` are removed.
  - `FeelingProgress`: U070's daily merge is reverted.
- **Verified:**
  - `npm run check` passes (122 tests).
  - **Production build**, v4 and v1 at 402px:
    - check in, then Open Journal, lands on About with the Journal tab and the entry;
    - Progress has no Journal tab;
    - Explore shows Personal Journeys;
    - no overflow, no page errors.
- **Revert:** `git revert --no-commit 811a444 && git checkout HEAD -- docs/`. To hide one thing, set its `RELEASES` flag.

### U071 — The analysis page, redesigned

- **Commit:** `6303583` · pushed 2026-11-13 UTC · `web_app` + `admin_cms` + **`web_prod`** (on request: "update prod stag untuk all version"). This push also took U070 to production.
- **Patch:** [patches/U071-6303583.patch](patches/U071-6303583.patch)
- **Request:** "ada perubahan UI di bagian My wellness > analytics tolong bantu implementasi" (Figma 16906:5168), on staging and production, every version.
- **Interpretation:**
  - The frame is the analysis page that an Analytics card opens.
  - It changes the chart's axis to mood faces and greys the projections.
  - "What helped me?" becomes a vertical list with chevrons and Show more.
  - It ends there: no Next chapter or Create Chapter 2.
  - "Since last week" replaces "Since yesterday".
  - The metric labels and summary in the frame are its own sample text ("Alignement", "Heart-rate"…). The page keeps each analysis's own data.
  - **v5 is not changed:** since U053 it shows no sample analyses anywhere (the interviews' finding), and the analysis route redirects. Raised with the owner.
- **Changed:** behind `RELEASES.analysisV2` (true on both sites).
  - `AnalysisParts`:
    - the y axis shows the five mood faces (worst at the foot) instead of 0–100%;
    - projections are #D6D6D6 dashes;
    - the status reads "Since last week".
  - `WellnessAnalysisPage`:
    - `HelpedList`: rows with orb, title, line and chevron; opening a row shows "Improved your score by ▲N%"; Show more / Show less past three;
    - the Next chapter section is not rendered.
  - `WellnessPage`: v1's Analytics tab lists the analysis cards (it showed the old objective cards), so every version below v5 reaches the page.
- **Verified:**
  - `npm run check` passes (122 tests).
  - Staging build, v1 and v4 at 402px:
    - 2 cards, which open the page;
    - 3 helped rows that open;
    - no Next chapter;
    - the faces on the axis;
    - no overflow, no page errors.
- **Revert:** set `RELEASES.analysisV2` to `false`, or `git revert --no-commit 6303583 && git checkout HEAD -- docs/`.

### U070 — Daily check-ins findable in the Journal

- **Commit:** `eee28bc` · pushed 2026-11-13 UTC · `web_app` + `admin_cms`. `web_prod`: the push was refused by the session's permission check, and is waiting on the owner's confirmation.
- **Patch:** [patches/U070-eee28bc.patch](patches/U070-eee28bc.patch)
- **Request:** "saya sudah coba kok tidak muncul di jurnal ya yang daily check in".
- **Cause:** the check-ins were saved and the Journal tab showed them, but they were easy to miss.
  - Progress opens on Your goals.
  - In v5 that tab has an older "Journal" box (journey notes) that did not include them, and before a first build it shows no journal at all.
  - In v1–v3 the Journal tab was only on the session "About" page.
- **Changed:**
  - `DailyCheckInSheet` has a saved state when opened at sign-in: "Saved to your Journal", **Open Journal** (`/wellness?tab=journal`) and **Done**.
  - `WellnessPage`: the Journal tab is shown in every version, and `?tab=journal` opens it.
  - `FeelingProgress` (v5) merges the daily check-ins into its journal, tagged "daily check-in". Before a first build it lists them under "Your daily check-ins".
  - `lib/dailyCheckIn`: `dailyLine` and `entryTime` (+ test).
- **Verified:**
  - `npm run check` passes (122 tests).
  - Staging build, v1, v4 and v5 at 402px:
    - after a check-in the entry is on Progress → Journal;
    - in v5 it is also on Your goals;
    - Open Journal lands on the tab with the entry;
    - no page errors.
- **Revert:** `git revert --no-commit eee28bc && git checkout HEAD -- docs/`.

### U069 — The simplified player

- **Commit:** `c535dd5` · pushed 2026-11-13 UTC · `web_app` + `admin_cms` + **`web_prod`** (on request).
- **Patch:** [patches/U069-c535dd5.patch](patches/U069-c535dd5.patch)
- **Request:** "untuk player akan ada simplifikasi menjadi seperti ini, sama juga terapkan di semua versi baik staging dan production" (Figma 16906:5328).
- **Interpretation:**
  - The frame has only back, share, play/pause, the cue line and the scrubber with its times. Everything else on the player goes:
    - the coin pill;
    - the two 15-second skips;
    - the details sheet, with its session info, Recreate, the v2 analysis drawer, and v4's chapter check-in and reminder.
  - How the session went is now asked by the daily check-in (U068), and the details stay on Session details.
- **Changed:** `PlayerPage.tsx` behind `RELEASES.simplePlayer` (true on both sites):
  - the parts above are hidden and the sheet is not rendered;
  - the player pads only for the safe area;
  - the cue sits 72px below the centre, under the play button;
  - Share works in every version (it was v2+) and is a 12-radius square with a shadow, like Back.

  The scrubber already matched the frame.
- **Verified:**
  - `npm run check` passes (121 tests).
  - Staging build, v1 and v5 at 402px and v5 at 1400px:
    - the only buttons are Back, Share and Play;
    - no sheet, no skips, no coin;
    - Share opens the share sheet;
    - no overflow, no page errors.
- **Revert:** set `RELEASES.simplePlayer` to `false`, or `git revert --no-commit c535dd5 && git checkout HEAD -- docs/`.

### U068 — Daily check-in and Journal

- **Commit:** `ae2c156` · pushed 2026-11-13 UTC · `web_app` + `admin_cms` + **`web_prod`** (on request: "terapkan ini di semua versi baik staging ataupun production").
- **Patch:** [patches/U068-ae2c156.patch](patches/U068-ae2c156.patch)
- **Request:** Figma Daily (16906:5362) and Session/Insights/Journal (16906:5450). "Karena ini masih dummy … setiap user login maka akan muncul seperti itu walaupun hari ini dia sudah login log out login lagi."
- **Interpretation:**
  - The sheet opens on every sign-in, even when today is already answered. In that case it opens with today's answers, so a second check-in is an edit, not a duplicate.
  - It waits out the sign-in screens and v4's onboarding, then opens on the first ordinary screen. It never opens on `/admin`, `/guide` or `/__demo`.
  - The Journal sits where Figma puts it (the session's "About" tabs) in v1–v3. v4+ retired that page (D5), so there it is a third tab on Progress.
- **Changed:**
  - `lib/dailyCheckIn.ts` (+ test):
    - one entry per local day (`mood` 1–5, `helped` yes/no, `note`) in `aurelia.daily`, through `lib/storage`;
    - `weekOf`: Monday first, with today and the future marked;
    - `saveEntry` replaces a day's entry.
  - `components/daily/`:
    - `WeekStrip`: the selected day in a white tile with the brand hairline; future days greyed and not selectable;
    - `DailyCheckInSheet`: five faces (the same artwork as the player feedback), Yes/No, notes, and Check-in, which is disabled until something is answered;
    - `JournalView`: the week; for the chosen day, three cards with edit, or "Check in now / Add a check-in";
    - `DailyCheckInGate`: mounted in `App`. It notices `signedIn` turning true by adjusting state during render, with no effect.
  - `ProgressPage`: a Journal tab between Social Impact and Insights.
  - `WellnessPage` (v4+): a Journal tab.
  - `RELEASES.dailyCheckIn = true`.
- **Verified:**
  - `npm run check` passes (121 tests).
  - Staging build at 402px:
    - v1 and v5 show no sheet before sign-in, and the sheet after sign-in;
    - answers are saved;
    - after sign-out and sign-in the sheet is back with the note filled in;
    - the Journal shows "Feeling great!", "Yes." and the note (v1 on the session page, v5 on Progress);
    - no overflow, no page errors.
- **Revert:** `git revert --no-commit ae2c156 && git checkout HEAD -- docs/`, or set `RELEASES.dailyCheckIn` to `false` to hide it.

### U067 — Personal journeys

- **Commit:** `6085b63` · pushed 2026-11-12 UTC · `web_app` + `admin_cms`. On `web_prod` the code is present but switched off (`RELEASES.personalJourneys`).
- **Patch:** [patches/U067-6085b63.patch](patches/U067-6085b63.patch)
- **Request:** "ada tambahan personal journey, [Figma 16906:8333] ini isinya". Asked about content: "kamu bisa cek yang saya kirim screenshot nya dan sudah ada di figma contohnya".
- **Interpretation:**
  - Build the Figma examples as they are: Olivia Bennett's story and its photos from the Explore and Session Detail frames.
  - The Explore frame also shows Lucas Walsh's card but has no story page for it, so his story is written to the same pattern.
  - Every version gets it.
- **Changed:**
  - `src/lib/journeys.ts` (+ test): two stories made of blocks (paragraph, section, quote, session, gallery). The test checks that every story's session exists.
  - `src/assets/journeys/`: 8 images exported from Figma (220 kB).
  - `components/journeys/JourneyCard.tsx`, 236 x 320.
  - `pages/StoryPage.tsx` (`/journeys/:slug`):
    - the hero with back and share (Web Share, or copy the link);
    - the author (linked only where a profile exists), the title, the date and read time;
    - blocks, the pull quote with its orange rule, and the session embed;
    - a carousel that opens on the middle photo;
    - "Try the Session" fixed at the bottom, above the v4/v5 tab bar.
  - `pages/JourneysPage.tsx` (`/journeys`).
  - The Explore shelf sits after the hero or Quick Start.
  - The TabBar marks `/journeys` as Discover.
- **Verified:**
  - `npm run check` passes (118 tests).
  - Staging build: v1 and v5 at 402px, and v5 at 1400px, show the shelf, the story renders, there is no overflow and no page errors.
  - Production build: no shelf, and `/journeys/*` redirects to Explore.
- **Revert:** `git revert --no-commit 6085b63 && git checkout HEAD -- docs/`.

### U066 — The Chapter card and the Review sheet

- **Commit:** `0c52d70` · pushed 2026-11-12 UTC · `web_app` + `admin_cms`. Off on production (`RELEASES.chapterCard`).
- **Patch:** [patches/U066-0c52d70.patch](patches/U066-0c52d70.patch)
- **Request:** "ss 1 adalah pengganti 3 card yang sebelum nya ada, ss 2 adalah yang lama", for every version on staging and production. Then:
  - "untuk software kita akan tetap sama biarkan di prod tetap ada 2 version";
  - the owner agreed to take only the card and the sheet, not that frame's header or sample greeting.
- **Interpretation:**
  - The owner also wants `/guide` identical on both sites. Since `web_prod` only fast-forwards, new app work is switched on for staging and off for production in `src/versions/releases.ts`. Shipping it is a one-line change, on request.
- **Changed:**
  - `src/versions/releases.ts` (new): `RELEASES` holds `chapterCard` and `personalJourneys`. Each is `BUILD.environment !== 'production'`.
  - `components/chat/ChapterCard.tsx` (Figma 16906:4995):
    - up to three orbs overlapping by 34, with a count;
    - "Chapter N" and a one-line summary;
    - Review changes / Apply changes (N);
    - white, radius 20, padding 16, gap 24, and the deck's shadows.
  - `components/chat/ReviewSheet.tsx` (16906:5067):
    - the title and a close button;
    - New changes, ticked, with a dark checkbox, plus v5's "Why";
    - Experiment cards with Add;
    - a full-width Apply changes (N).
  - `chat/chapter.ts` (+ test):
    - `chapterSummary`;
    - `chapterTitle`: with a journey (v4+) it is the next chapter after the check-ins; otherwise the builds in the thread + 1.
  - `ChatMessageItem` renders the card when `chapter` is passed. `ChatPage` wires it into the same `applyChanges` path as the chip and the "+" sheet. The composer's "+" still opens AddSheet.
- **Verified:**
  - `npm run check` passes (116 tests).
  - Staging build:
    - v1: the card shows "Chapter 2"; the sheet opens, and Add moves the count to 4;
    - v5: after the first sentence, the card shows "Chapter 1", in v5's own header;
    - 402px, no overflow.
  - Production build: no card.
- **Revert:** `git revert --no-commit 0c52d70 && git checkout HEAD -- docs/`.

### U065 — Branded documents, and a plainer /guide front page

- **Commit:** `8002466` · pushed 2026-11-11 UTC · `web_app` + `admin_cms` + **`web_prod`** (on request).
- **Patch:** [patches/U065-8002466.patch](patches/U065-8002466.patch)
- **Request:**
  - "masa tulisan depanya begini ada kata eugene nya, pastikan tulisan mudah dipahami dan cukup detail ya". The `/guide` card said "Eugene's request: …".
  - "ada permintaan juga untuk semua dokumen tersebut ada unsur branding dari aurelia, mungkin logo, warna atau ada element… terutama di playbook".
- **Interpretation:**
  - Use the brand the consumer app already has, not a new one: the logo lockup (`src/assets/aurelia-sidebar-logo.svg`) and the mark (`logo-homepage.svg`); the #FF8514 → #FFE270 gradient of the mark; the #FFE682 glow from Home's hero; and `aurelia-network.png`.
  - No person is named in product copy.
- **Changed:**
  - `src/guides/GuidePage.tsx`:
    - the top bar shows `AureliaLogo` and "Docs";
    - the front page has a new headline and lede, explaining what Aurelia is and what the four documents are;
    - each card gives a plain summary, what is inside, and who it is for.
  - `src/guides/guides.css`:
    - the shell is now light: warm white, a gradient rule under the top bar, and a cream contents column;
    - a glow at the top of every document, and gradient section rules;
    - the hero, the cards and the gradient icon tiles.

    `--gd-side` stays espresso for content blocks; the new `--gd-chrome*` tokens are the shell.
  - `scripts/guides/brand.py` (new) reads the logo, the mark and the artwork from `src/assets`. SVG gradient ids are made unique per copy.
  - `scripts/guides/pm_playbook.py`:
    - the cover has the logo and a "Feedback group playbook" label, the glow, the network artwork, and a gradient phrase in the headline;
    - section rules and milestone tiles use the gradient;
    - it closes with the mark.

    The app copy is wrapped in `.pb` so its styles cannot reach other documents.
  - `scripts/guides/admin_guideline.py`: the logo in the standalone sidebar, the glow, and gradient group rules.
  - The artifacts, the share file and the archive PDF were regenerated.
- **Verified:**
  - `npm run check` passes (114 tests).
  - Staging build: `/guide`, `/guide/playbook` and `/guide/prd` at 1400px and 402px have no overflow and no page errors.
  - The share file renders the cover correctly.
- **Revert:** `git revert --no-commit 8002466 && git checkout HEAD -- docs/`.

### U064 — Playbook first in /guide; production promoted

- **Commit:** `a876ab5` · pushed 2026-11-11 UTC · `web_app` + `admin_cms` + **`web_prod`**.
- **Patch:** [patches/U064-a876ab5.patch](patches/U064-a876ab5.patch)
- **Request:** "urlnya bagaimana saya mau bisa diakses via url… kalau saya buka isinya kok guidance soal admin page, terus abis itu api… saya tidak ketemu jawaban untuk permintaan eugene".
  - The owner had opened production `/guide`, which only had the admin guideline, the PRD and the API contract.
  - Asked to choose, they answered "Yes, ship to production".
- **Changed:** `src/guides/GuidePage.tsx`. The playbook is now first in the documents, titled "Feedback group playbook", with a blurb that names Eugene's request.
- **Production:** fast-forwarded. It now has:
  - U062: the playbook, Milestones and the coaching log;
  - U063: the protocol appendix;
  - J070: the share file;
  - this commit.
- **Revert:** `git revert --no-commit a876ab5 && git checkout HEAD -- docs/`.

### U063 — The study protocol inside the playbook

- **Commit:** `ed5e2b7` · pushed 2026-11-11 UTC · `web_app` + `admin_cms`. **Not `web_prod`.**
- **Patch:** [patches/U063-ed5e2b7.patch](patches/U063-ed5e2b7.patch)
- **Request:** "saya mau itu taruh dalam html saja didalam playbook untuk no 3 itu". Item 3 of the previous answer was the J062 study protocol.
- **Interpretation:** one document for Eugene and the PM. The protocol becomes the playbook's appendix, not a separate PDF.
- **Changed:**
  - `scripts/guides/pm_playbook.py` reads `docs/reviews/feedback-group-study-2026-11-10.html` and makes it the appendix:
    - it takes everything from the key figures to the decisions;
    - it renumbers the sections P1–P11 (ids `p1`…`p11`) and the references between them;
    - it updates the one sentence that predated version 2 and production;
    - it points the images at the protocol's folder (standalone) or `/guide/study/` (app).
  - The protocol's own classes are styled under `.pb-proto`.
  - The screenshots are copied to `public/guides/study/`.
  - The PDF is now 26 pages: the playbook, then the appendix on a new page.
  - The artifact was republished with the six screenshots.
- **Verified:**
  - `npm run check` passes (114 tests).
  - Staging build, `/guide/playbook#p9` at 1400px and 402px: 44 contents entries, all 6 images load, no page errors and no horizontal overflow.
- **Revert:** `git revert --no-commit ed5e2b7 && git checkout HEAD -- docs/`.

### U062 — PM playbook, Milestones and the coaching log

- **Commit:** `1ff0d04` · pushed 2026-11-11 UTC · `web_app` + `admin_cms`. **Not `web_prod`.**
- **Patch:** [patches/U062-1ff0d04.patch](patches/U062-1ff0d04.patch)
- **Request (Eugene, forwarded):**
  - "Design the PDF so it tries to explain the part of admin that is experimental… the process for how to succeed over the course of 2 months testing and iteration… clear what each milestone of the project is about to the project manager who will start… she will find up to 30 users… guiding them daily… using our MVP".
  - "Let the AI be creative… this market fit validation MVP process."
  - "Link it to the new section in admin because the new project manager… will use this admin section as source of truth to validation of users' therapeutic goals."
  - The owner: "oke ya bisa silahkan".
- **Interpretation:**
  - A playbook for the person running the study, as a companion to the J062 protocol (which is written for the researcher).
  - "Source of truth" needs two things the admin lacked: the milestones with their gates, and a place for the daily guidance. Hence a Milestones tab and a coaching log.
- **Changed:**
  - `src/admin/data/study.ts`:
    - `milestones()` covers M0–M5, each with a goal, what the PM does, and gates computed from the data (pass / below the line / not yet / confirm by a person). Outcome gates wait for week 8.
    - `TaskKind` gains `contact`.
  - `src/admin/data/coachingLog.ts` (+ test) and `useCoachingLog.ts`:
    - entries hold a day, a channel, a feeling (1–5), a note, a next step and an escalate flag;
    - stored in `aurelia.admin.study.log` through `lib/storage`;
    - deterministic sample entries are marked sample and never stored;
    - `overdueContacts()` covers anyone not reached for 2+ days.
  - `components/CoachingLogPanel.tsx`: the form and the list. Delete asks for confirmation.
  - Participant page (shared by v1 and v2): the coaching log, plus "Last contact" in the header.
  - `ExperimentationV2Page.tsx`: the Milestones tab (now first) and the "Not reached for 2+ days" group in This week. "What is different" is updated.
  - `scripts/guides/pm_playbook.py` generates three outputs:
    - `docs/reviews/feedback-group-playbook-2026-11-11.html`;
    - its PDF, `docs/reviews/Aurelia-Feedback-Group-Playbook-2026-11-11.pdf` (13 pages, A4);
    - `src/guides/content/pm-playbook.{html,css}`, shown at `/guide/playbook`.

    In the PDF, links point to production admin URLs; in the app they are relative.
  - `prepareDoc` keeps every `/…` link and routes it in the app. The admin guideline describes the new parts.
- **Verified:**
  - `npm run check` passes (114 tests).
  - Staging build, 1400px and 402px:
    - Milestones shows 6 panels and "Midpoint read, first iteration" is current at week 4;
    - This week lists the contact group;
    - a log entry survives a reload, and the header says "Contacted today";
    - `/guide/playbook` shows 32 contents entries, and its admin link routes;
    - no page errors and no horizontal overflow.
- **Revert:** `git revert --no-commit 1ff0d04 && git checkout HEAD -- docs/`.

### U061 — Team documents at /guide, and production promoted

- **Commits:** `66207a7` (code) and `869aa71` (wording: the admin modules are now on production too) · pushed 2026-11-11 UTC · `web_app` + `admin_cms` + **`web_prod`** (on request).
- **Patch:** [patches/U061-66207a7.patch](patches/U061-66207a7.patch) (includes the 25 screenshots as binary).
- **Request:** "mksd saya saya mau di prod saya bisa akses juga untuk guideline nya. kemudian lanjutkan buat PRD secara keseluruhan terkait apa itu aurelia, serta juga api contract bisa ditaruh juga di html nya". Asked how production should move, the owner answered "ship di production dan staging saja gpp".
- **Interpretation:**
  - "On production" means a URL on the production site, behind the same site password as the app. A private artifact only reaches people it is shared with.
  - Not static files in `public/`: those bypass the lock. Not an iframe either: `vercel.json` forbids framing, and the CSP forbids inline scripts.
  - The documents are a React route. Markdown is rendered at runtime from the files in `docs/`, so the page can never drift from them.
  - "PRD secara keseluruhan" is a new overview document (`docs/PRD-OVERVIEW.md`), not a rewrite of `docs/PRD.md`, which stays the detailed requirements.
  - Fast-forwarding `web_prod` carries U056–U060 as well. The owner confirmed shipping everything.
- **Changed:**
  - `src/guides/GuidePage.tsx`: `/guide` (index) and `/guide/:doc` (`admin`, `prd`, `api`).
    - Document tabs in a top bar, a contents list from the headings with search, and the current section highlighted.
    - Click-to-enlarge screenshots; in-page links scroll; `/guide/...` links route inside the app.
    - Below `lg`, the contents list folds away.
  - `src/guides/prepareDoc.ts` (+ test): heading ids, the contents list with section text for search, table wrappers, repository paths turned into plain text.
  - `src/guides/guides.css`, scoped under `.gd`.
  - `src/guides/content/admin-guideline.html` and `docs/guidelines/admin-guideline.html` are both GENERATED by `scripts/guides/admin_guideline.py`, the one source.
  - The screenshots are in `public/guides/admin/`.
  - `src/App.tsx`: the two routes, inside `SiteLock`, outside sign-in.
  - `src/admin/AdminLayout.tsx`: Platform → "Guideline & docs".
  - `vite.config.ts`: the GuidePage chunk is kept out of the precache (180 kB, loaded on first open). The JPEGs were never precached.
  - `package.json`: `marked` 18.2.0.
  - `docs/PRD-OVERVIEW.md` (new): summary, problem, users, principles, environments and versions, the core loop, feature status by version, admin, AI, privacy and safety, business model, metrics, out of scope, roadmap, risks, open decisions.
  - `CLAUDE.md`: `guides/` in the layout.
- **Verified:**
  - `npm run check` passes (107 tests).
  - Production build, locked visitor: `/guide/prd` shows the password screen.
  - Unlocked, at 1400px and 402px: all four pages render with no page errors and no horizontal overflow.
  - `#study-v2` opens on its card. Search "coins" leaves 3 module cards.
  - The viewer opens a 1200px screenshot, `/guide/api` routes in the app, and the admin sidebar has the link.
  - The precache is 131 entries, unchanged.
- **Revert:** `git revert --no-commit 869aa71 66207a7 && git checkout HEAD -- docs/`. Production would need a request to move again.

### U060 — Experimentation reopened, with a version 2 for review

- **Commit:** `ac6f07d` · pushed 2026-11-11 UTC · `web_app` + `admin_cms`. **Not `web_prod`.**
- **Patch:** [patches/U060-ac6f07d.patch](patches/U060-ac6f07d.patch)
- **Request:** "untuk menu kemarin bisa dibuka kembali ya, tapi coba lakukan iterate lagi dan buat menu lagi untuk version 2. jadi nanti di menu itu ada 2 version untuk bisa di review sama user."
- **Interpretation:**
  - Undo U059's hiding: the section is visible again on staging.
  - Keep version 1 exactly as reviewed. Add version 2 as its own menu item and route, so a reviewer can compare the two side by side.
  - Version 2 iterates on Eugene's own framing ("solve and win them") and on the study team's week, instead of adding more charts.
- **Changed:**
  - `src/demo/modules.ts`: `unreleased` removed from `adminExperimentation`.
  - `src/admin/AdminLayout.tsx`: the Experimentation section has two items, "Feedback group · v1" and "Feedback group · v2".
  - `src/App.tsx`: new route `/admin/experimentation/v2` (behind the same ModuleGuard).
  - `src/admin/pages/ExperimentationV2Page.tsx` (new). A v1/v2 switch in both page headers, and three tabs:
    - **Wins:** each person's own questionnaire scored in its clinical bands. A win means a meaningful change *and* reaching the healthy band. Shown per cohort as start-vs-now band bars and a badge for every participant. "Started healthy" is kept apart.
    - **This week:** the team's checklist: follow-up calls first, then missed questionnaires, due questionnaires, low use (<2 sessions last week) and interviews at weeks 0/4/8. Answered items are hidden by default.
    - **Engagement:** sessions per week for each participant as a heat strip; WHO-5 change by dose (under 2, 2–3, 4+ a week), labelled as association, not proof.
  - `src/admin/data/study.ts`: `bandOf`, `bandsFor`, `winStatus`, `bandShift`, `doseBuckets`, `weekTasks`. The test file has 5 more tests.
  - `ExperimentationPage.tsx` (v1): only the header gained the version switch.
- **Verified:**
  - `npm run check` passes (102 tests).
  - Staging build: all 23 admin routes render with no page errors. v2 has no horizontal overflow at 402px.
- **Revert:** `git revert --no-commit ac6f07d && git checkout HEAD -- docs/`. To hide it again without reverting, re-add `unreleased: true` as in U059.

### U059 — Experimentation section hidden for now

- **Commit:** `5bb9580` · pushed 2026-11-10 UTC · `web_app` + `admin_cms`. **Not `web_prod`** (it never had the section).
- **Patch:** [patches/U059-5bb9580.patch](patches/U059-5bb9580.patch)
- **Request:** "sementara saya mau kamu hide untuk update yang tadi sampai saya memberikan update ya, karena saya masih menunggu client memberikan pricing ke saya"
- **Interpretation:**
  - Hide U058's admin section until the owner says so. Keep the work, and make it one switch to bring back.
  - The protocol PDF and the API contract §5.12 stay in `docs/` (internal documents, not shown in the app). Tell the owner they exist, in case they should not be shared yet either.
- **Changed:** `src/demo/modules.ts`: `adminExperimentation` gets `unreleased: true`, so it is off by default.
  - The nav item and the empty "Experimentation" heading disappear.
  - `/admin/experimentation` shows the ModuleGuard page ("Not part of this walkthrough").
  - Growth → Experiments (A/B) is unaffected.
- **Verified:**
  - `npm run check` passes (97 tests).
  - Staging build: the admin nav has no Experimentation section; the route shows the guard.
- **Caveat:** a browser that switched the flag on in `/__demo` keeps it on locally. A published flag set that includes it would override the default. Neither had happened when this shipped, since the section was hours old.
- **To bring it back:** remove `unreleased: true` (a new U-entry), or switch it on in `/__demo` and Publish for one deployment.
- **Revert:** `git revert --no-commit 5bb9580 && git checkout HEAD -- docs/`.

### U058 — Admin Experimentation: the feedback-group study

- **Commit:** `57e192d` · pushed 2026-11-10 UTC · `web_app` + `admin_cms`. **Not `web_prod`.**
- **Patch:** [patches/U058-57e192d.patch](patches/U058-57e192d.patch)
- **Request** (Eugene, via the session owner):
  - "a group of 30 people with different issues/illnesses that will try aurelia for a certain period of time to see if they can solve and win them (bad sleep to good sleep, mental fog to mental clarity etc)"
  - "make a section in admin for this project where we can track and measure the feedback group in validation of therapeutic outcomes to our MVP"
  - "Develop a section called experimentation here of metric data we need to collect in order to validate therapeutic outcomes from the feedback group over 2 months period — and make the PDF that explains the project in close design and reason to the other PDFs"
- **Interpretation:**
  - A single-arm, pre-registered 8-week pilot: 30 people in six cohorts that match the onboarding goals. Design and reasons are in the protocol PDF (J062).
  - Admin gets its own nav section "Experimentation". The existing Growth → Experiments (A/B tests) is a different thing and is unchanged.
  - Pseudonymous ids only.
  - Sample data until the backend exists.
  - Outcome criteria are not judged before week 8.
- **Changed:**
  - `admin/data/study.ts`: the study, the cohorts and their measures (ISI, GAD-7, PROMIS Cognitive Function, PROMIS Fatigue, PSS-10), the schedule (WHO-5 at weeks 0/2/4/6/8; cohort measure and PHQ-9 at 0/4/8) and the measure list. It also holds the rules (study week, responders, direction-aware meaningful change, adherence, completeness, follow-ups, success criteria, trajectory) and a seeded 30-person sample. Tests in `study.test.ts`.
  - `admin/pages/ExperimentationPage.tsx`: the Overview / Participants / What we collect / Data & safety tabs, and `ExperimentationParticipantPage`.
  - `AdminLayout`: a new nav section. `App.tsx`: the routes `/admin/experimentation` and `/admin/experimentation/:pid`. `modules.ts`: the flag `adminExperimentation`.
- **Verified:**
  - `npm run check` passes (97 tests).
  - In a staging build, all four tabs and a participant page were checked at 1440 and 402 px: no horizontal page overflow and no page errors. Tables scroll inside their panels on a phone.
- **Revert:** `git revert --no-commit 57e192d && git checkout HEAD -- docs/`.

### U057 — v5 Why? sentence fix, and the What's New PDF for users

- **Commit:** `f390b95` · pushed 2026-10-30 UTC · `web_app` + `admin_cms`. **Not `web_prod`.**
- **Patch:** [patches/U057-f390b95.patch](patches/U057-f390b95.patch)
- **Request:** "untuk aurelia v5 staging atau v2 tolong buatkan pdf berisikan screenshot yang mana saja dan tandai, saya mau kirim ke user"
- **Interpretation:**
  - A user-facing PDF in English: the eight changes from J056, each with a fresh v5 screenshot and the change marked in orange.
  - It explains how to switch (Design → v2 on production, v5 on staging).
- **Found while capturing:** with only a goal as its basis, the v5 Why? panel read "Based on: your goal and “Sleep better”". The code rewrote the last comma as "and", and that comma was inside the goal phrase.
  - Fixed in `ChatPage`: the parts are joined as a list, and the goal now reads "your goal (“Sleep better”)".
  - This is v5 only.
- **Delivered:**
  - `docs/user-updates/Aurelia-Whats-New-v5.pdf` (4 pages, A4).
  - Its source `docs/user-updates/aurelia-v5-whats-new.html`.
  - Nine marked screenshots in `docs/user-updates/v5-whats-new/`, captured at 402 px from a staging build of this commit, with markers drawn from each element's measured position.
- **Verified:** `npm run check` passes (88 tests). The Why? panel now reads "Based on: your goal (“Sleep better”) and your wearable."
- **Revert:** `git revert --no-commit f390b95 && git checkout HEAD -- docs/`.

### U056 — Taller chat box, sticky Explore header, admin well-being outcomes

- **Commit:** `b469f86` · pushed 2026-10-30 UTC · `web_app` + `admin_cms`. **Not `web_prod`.**
- **Patch:** [patches/U056-b469f86.patch](patches/U056-b469f86.patch)
- **Request:** three screenshots.
  1. "untuk semua versi staging, user mau bagian area chat box nya itu agak dibesarkan sedikit mungkin kita bisa tambah sekitar 8px atas bawah"
  2. Eugene: "This header has to follow as you scroll down.." (Explore).
  3. Eugene, on admin: "Whats missing is a section on the outputs from user analytics 'how well have each user improved their well-being theraputicly'".
- **Interpretation:**
  - These are explicit mobile changes, so they are allowed past the frozen-mobile rule.
  - Both consumer changes apply to every version, v1–v5.
  - "Therapeutically" needs a measure that means something. The proposal is WHO-5 (0–100) every two weeks, matching v5's two-week report:
    - a 10-point change counts as meaningful;
    - a latest score of 28 or below is flagged for a human follow-up.
  - Labelled as self-reported and observational, not causal or clinical, with claims routed to Compliance.
  - Sample data until a backend exists.
- **Changed:**
  - `ChatComposer`: `h-[59px] py-12` → `h-[75px] py-20`.
  - `ExplorePage`:
    - the gradient band is now an absolute layer behind the page, and the header row is `.u-sticky-top`;
    - the header is transparent until an IntersectionObserver sentinel leaves the viewport;
    - a measured spacer keeps the hero 92px (lg: 122px) down, whatever the header's height (the menu button is hidden on lg and in v4+);
    - the band uses `lg:top-[0px]`, because versions.css moves every `.lg:top-0` under the staging bar.
  - Admin:
    - `data/outcomes.ts`: model, rules and seeded sample, with tests;
    - `pages/OutcomesPage.tsx`: four stat cards, outcome and per-goal bars, a filterable/sortable/CSV table, and "How to read this";
    - a Well-being outcome panel on `UserDetailPage`;
    - a nav item under People, module flag `adminOutcomes`, and the route `/admin/outcomes`.
  - `Charts.tsx` `BarChart`: a negative value draws an empty bar (it drew a full one).
- **Verified:**
  - `npm run check` passes (88 tests); staging build.
  - Explore at rest, before vs after, v1–v5 × 402/1280: the same positions and colours. The only pixel differences are text anti-aliasing in the header row and one section title, because the header is now its own layer.
  - Scrolled 900px: the header is pinned at the top (under the staging bar) with the frosted background.
  - Chat at 402 (v1/v4/v5): the box is 75px.
  - `/admin/outcomes` at 1280 and 402, and a user's page, have no page errors.
- **Revert:** `git revert --no-commit b469f86 && git checkout HEAD -- docs/`.

### U055 — Production has its own two versions

- **Commit:** `e4c8e8e` · pushed 2026-10-29 UTC · `web_app` + `admin_cms`, then **`web_prod` fast-forwarded**
- **Patch:** [patches/U055-e4c8e8e.patch](patches/U055-e4c8e8e.patch)
- **Request:** "aurelia prod saya mau cukup 2 versi saja / jadi nanti bisa jadi ada case versi 1 aurelia prod =. versi 3 aurelia staging gt kira kira nya"
- **Interpretation:**
  - Production lists two versions, numbered from 1, each mapped to a staging version. Staging keeps v1–v5.
  - Assumed mapping, since none was named: prod v1 = staging v4 (what is live now, still the default) and prod v2 = staging v5.
  - Changing the mapping is one edit to `PRODUCTION_VERSIONS`.
- **Changed:**
  - `versions.ts`:
    - added `PRODUCTION_VERSIONS` (own names and summaries; v2 reuses v5's change groups);
    - added `OFFERED_VERSIONS`, the list this site shows;
    - `readVersion` accepts only an offered version. A browser that picked v1–v3 on production under U054 falls back to the default.
  - `VersionSwitcher`:
    - the options are labelled with this site's numbers, while their values stay the staging ids;
    - the dialog says "Switch from v1 to v2", "Same as staging v5" and "Everyone else still sees v1".
  - New `versions.test.ts`: every production version maps to a real staging version, and the default is offered.
  - `CLAUDE.md`: the mapping, and the warning that the data carries staging ids.
- **Verified:**
  - `npm run check` passes (83 tests).
  - Production-mode build at 402 px:
    - options `v1` (=4) and `v2` (=5);
    - a stale stored `2` falls back to v4;
    - switching to v2 gives the v5 Home and survives a reload;
    - no page errors.
  - Staging-mode build: v1–v5, default v1.
- **Revert:**
  - `git revert --no-commit e4c8e8e && git checkout HEAD -- docs/` on `web_app`, then fast-forward `web_prod`.
  - Never reset `web_prod` backwards.

### U054 — Version picker on production

- **Commit:** `e661073` · pushed 2026-10-28 UTC · `web_app` + `admin_cms`, then **`web_prod` fast-forwarded** from `c58a67a`
- **Patch:** [patches/U054-e661073.patch](patches/U054-e661073.patch)
- **Request:** "saya mau di prod juga ada version ya. jadi memang agak sedikit rumit tapi nanti kita clean up deh"
- **Interpretation:**
  - Production gets the same top bar and picker as staging.
  - Visitors who never pick keep seeing v4, so the public default does not change.
  - It is a request for production, so `web_prod` is fast-forwarded. That also brings U053 (v5, the proposal report) to production, as an option in the picker only.
  - The owner called it temporary ("nanti kita clean up").
- **Changed:**
  - `versions.ts`: `VERSIONS_ENABLED` is replaced by `IS_PRODUCTION` and `DEFAULT_VERSION` (v4 on production, v1 elsewhere). `readVersion` honours a stored choice everywhere.
  - `StagingBar`: renders on production with a grey chip.
  - `VersionSwitcher`: the dialog on production says "Saved in this browser only. Everyone else still sees v4."
  - `DemoAnnotator`: production pins still ignore the version, as before.
  - `CLAUDE.md`: the Design versions section.
- **Verified:**
  - `npm run check` passes (81 tests).
  - Production-mode build (`VERCEL_ENV=production`) at 402 px:
    - default `data-ui-version="4"`, with the bar and tabs;
    - picking v5 shows the dialog, then the v5 Home;
    - the choice survives a reload;
    - no page errors.
  - Staging's default is unchanged (v1).
- **Revert:**
  - `git revert --no-commit e661073 && git checkout HEAD -- docs/` on `web_app`, then fast-forward `web_prod` again.
  - Never reset `web_prod` backwards.

### U053 — Design v5 on staging, from three user interviews

- **Commit:** `b030823` · pushed 2026-10-27 UTC · `web_app` + `admin_cms`. **Not `web_prod`**: production stays on v4.
- **Patch:** [patches/U053-b030823.patch](patches/U053-b030823.patch)
- **Request:** "buatkan staging v5 / v5 adalah perubahan dari v4 / ini adalah feedback dari user, nah sekarang kamu gunakan itu untuk melakukan iterasi lagi dari sisi research yang sudah kamu pakai untuk mengimprove. kemudian buatkan proposal feature nya dari v4 yang sudah ada sekarang. formatnya sama kaya report ya"
- **Interpretation:**
  - Three interview notes (Ishmeet, Olivia, Bryan) are compared with the J039 simulation; where they disagree, the interviews win (J049).
  - v5 is a new staging version on top of v4. v1–v4 and production must not change.
  - Things that need a backend or assets (real wearable data, voice choice, friends/groups, push) are proposed in the report, not faked beyond clearly labelled example data.
- **Changed (all behind `useUiVersion() >= 5`):**
  - `versions.ts`: v5 entry. `versions.css`: the v4 tab-bar rules now match `:is([data-ui-version='4'],[data-ui-version='5'])`.
  - `lib/journey.ts`: check-in `note`, journal `notes`, `noteLastCheckIn`, `addJournalNote`, `feelingSummary` (trend in words, no numbers). Tests added.
  - `lib/onboarding.ts`: `wearable` answer and `WEARABLES`. `lib/signals.ts`: Whoop source, `connectionsForWearable` (only the chosen source on). New `signals.test.ts`.
  - `FeelingProgress` (new): Progress → Your goals in words, two-week report date, "See what's behind this", journal. Sample analyses hidden; `/wellness/analysis/*` redirects to `/wellness`.
  - Player: no analytics; `ChapterCheckIn` adds a wearable reading (example data, labelled), a journal line and what the next chapter changes. `ChapterTrack` in words.
  - `AddSheet`: a Why? per suggestion (what it does, what it is based on); untested ideas say so; the experiments count excludes goal-deck items (v5 only — v4 keeps its known miscount, see J049).
  - `OnboardingPage`: "Do you wear one of these?" on Ready.
  - Cards show the session summary instead of the "reduced stress by 43%" claim; tags lose the `#`; the challenge lists contributors without podium or ranks; Publish says what stays private; visitor Home: new headline, no live map.
- **Verified:**
  - `npm run check` clean (81 tests), build clean.
  - Pixel regression HEAD vs working tree: v2/v3/v4 × 25 routes × 402/1280 = 150 pairs identical.
  - v5 smoke: 53 routes at 402 and 1280, no page errors.
  - v5 flow at 402: visitor Home → typed ask → sign in → Ready with wearable → build → Why sheet → check-in with note → Home → Progress (detail + journal) → Data sources (Apple Watch only) → challenge → Discover → player.
- **Revert:** `git revert --no-commit b030823 && git checkout HEAD -- docs/`. v1–v4 are unaffected either way.

### U001 — Add a design-version switcher on staging and create Version 2 (more motion).

- **Commit:** `d456e53` · pushed 2026-10-09 04:53:26 UTC · `web_app` + `admin_cms`
- **Request:** Request: "buatkan version switcher… pop up what changes… buatkan versi 2 dengan lebih banyak transition animation".
- **Files:** `CLAUDE.md`, `src/components/ui/BuildBadge.tsx`, `src/index.css`, `src/main.tsx`, `src/styles/versions.css`, `src/versions/VersionSwitcher.tsx`, `src/versions/versions.ts`
- **Before → after:** see [patch](patches/U001-d456e53.patch); summary in `docs/CHANGE-LOG.md` under the same date.
- **Revert:** `git revert --no-commit d456e53 && git checkout HEAD -- docs/`

### U002 — v2: micro-animations on Home feature-card icons.

- **Commit:** `2d7e96d` · pushed 2026-10-09 04:55:15 UTC · `web_app` + `admin_cms`
- **Request:** Request: "create microanimation on icon in here". Later reverted in U004 on request.
- **Files:** `src/components/ui/FeatureCard.tsx`, `src/pages/HomePage.tsx`, `src/styles/versions.css`, `src/versions/versions.ts`
- **Before → after:** see [patch](patches/U002-2d7e96d.patch); summary in `docs/CHANGE-LOG.md` under the same date.
- **Revert:** `git revert --no-commit 2d7e96d && git checkout HEAD -- docs/`

### U003 — Move the switcher into a 28px StagingBar fixed at the top of every page.

- **Commit:** `f4710e2` · pushed 2026-10-09 05:00:18 UTC · `web_app` + `admin_cms`
- **Request:** Request: "version switcher tersedia di semua pages… most top bar fixed".
- **Files:** `CLAUDE.md`, `src/App.tsx`, `src/components/ui/BuildBadge.tsx`, `src/styles/versions.css`, `src/versions/StagingBar.tsx`
- **Before → after:** see [patch](patches/U003-f4710e2.patch); summary in `docs/CHANGE-LOG.md` under the same date.
- **Revert:** `git revert --no-commit f4710e2 && git checkout HEAD -- docs/`

### U004 — v2 round 2: remove icon micro-animation; Pause/Play voice icon; floating player; directional page transitions; draggable sheets; pull to refresh; coin counter; tablet layout.

- **Commit:** `a8470a3` · pushed 2026-10-09 07:08:48 UTC · `web_app` + `admin_cms`
- **Request:** Request: 8-point list (undo icons, pause icon, music on every screen, page transition, sheet drag UX, pull to refresh, coin counter, tablet).
- **Files:** `src/components/chat/VoiceRecorder.tsx`, `src/components/ui/CoinPill.tsx`, `src/components/ui/FeatureCard.tsx`, `src/layouts/AppLayout.tsx`, `src/pages/ExplorePage.tsx`, `src/pages/HomePage.tsx`, `src/pages/SessionsPage.tsx`, `src/pages/auth/SignInPage.tsx`, `src/styles/versions.css`, `src/versions/V2Shell.tsx`, `src/versions/useUiVersion.ts`, `src/versions/versions.ts`
- **Before → after:** see [patch](patches/U004-a8470a3.patch); summary in `docs/CHANGE-LOG.md` under the same date.
- **Revert:** `git revert --no-commit a8470a3 && git checkout HEAD -- docs/`

### U005 — Rewrite the v2 "What changes" dialog as grouped sections.

- **Commit:** `9ba8ab5` · pushed 2026-10-09 07:17:55 UTC · `web_app` + `admin_cms`
- **Request:** Request: "summary changes di v2 dan update content untuk pop up v2".
- **Files:** `src/versions/VersionSwitcher.tsx`, `src/versions/versions.ts`
- **Before → after:** see [patch](patches/U005-9ba8ab5.patch); summary in `docs/CHANGE-LOG.md` under the same date.
- **Revert:** `git revert --no-commit 9ba8ab5 && git checkout HEAD -- docs/`

### U006 — v2: Total Credits counts up on /credits.

- **Commit:** `19043b2` · pushed 2026-10-09 07:24:20 UTC · `web_app` + `admin_cms`
- **Request:** Request: counter animation on the Credits total.
- **Files:** `src/pages/CreditsPage.tsx`, `src/versions/versions.ts`
- **Before → after:** see [patch](patches/U006-19043b2.patch); summary in `docs/CHANGE-LOG.md` under the same date.
- **Revert:** `git revert --no-commit 19043b2 && git checkout HEAD -- docs/`

### U007 — v2: drifting soft background behind the new-chat orb.

- **Commit:** `9dd0d7d` · pushed 2026-10-09 07:27:44 UTC · `web_app` + `admin_cms`
- **Request:** Request: "animasi soft background yang bergerak" on the chat empty state.
- **Files:** `src/components/chat/EmptyThread.tsx`, `src/styles/versions.css`, `src/versions/versions.ts`
- **Before → after:** see [patch](patches/U007-9dd0d7d.patch); summary in `docs/CHANGE-LOG.md` under the same date.
- **Revert:** `git revert --no-commit 9dd0d7d && git checkout HEAD -- docs/`

### U008 — v2: typing example prompts in Home Ask field; pulsing live-map dots.

- **Commit:** `f71c219` · pushed 2026-10-09 07:40:42 UTC · `web_app` + `admin_cms`
- **Request:** Request: roast items 12 and 13.
- **Files:** `src/pages/HomePage.tsx`, `src/styles/versions.css`, `src/versions/useTypewriterPlaceholder.ts`, `src/versions/versions.ts`
- **Before → after:** see [patch](patches/U008-f71c219.patch); summary in `docs/CHANGE-LOG.md` under the same date.
- **Revert:** `git revert --no-commit f71c219 && git checkout HEAD -- docs/`

### U009 — v2: stronger promo glow; coin-flip profile picture.

- **Commit:** `c72297e` · pushed 2026-10-09 07:58:09 UTC · `web_app` + `admin_cms`
- **Request:** Request: promo background more visible; "flipping coin effect" on profile pic.
- **Files:** `src/pages/ProfilePage.tsx`, `src/styles/versions.css`, `src/versions/CoinFlip.tsx`, `src/versions/versions.ts`
- **Before → after:** see [patch](patches/U009-c72297e.patch); summary in `docs/CHANGE-LOG.md` under the same date.
- **Revert:** `git revert --no-commit c72297e && git checkout HEAD -- docs/`

### U010 — v2: promo banner light follows the cursor.

- **Commit:** `d6052a0` · pushed 2026-10-09 08:10:24 UTC · `web_app` + `admin_cms`
- **Request:** Request: background moves with the cursor like a hover effect.
- **Files:** `src/pages/HomePage.tsx`, `src/styles/versions.css`, `src/versions/versions.ts`
- **Before → after:** see [patch](patches/U010-d6052a0.patch); summary in `docs/CHANGE-LOG.md` under the same date.
- **Revert:** `git revert --no-commit d6052a0 && git checkout HEAD -- docs/`

### U011 — Annotations: pins scoped to the design version.

- **Commit:** `37db91f` · pushed 2026-10-09 14:59:18 UTC · `web_app` + `admin_cms`
- **Request:** Request: comment system must know v1 vs v2.
- **Files:** `CLAUDE.md`, `api/annotations.ts`, `src/demo/annotations/DemoAnnotator.tsx`, `src/demo/annotations/format.ts`
- **Before → after:** see [patch](patches/U011-37db91f.patch); summary in `docs/CHANGE-LOG.md` under the same date.
- **Revert:** `git revert --no-commit 37db91f && git checkout HEAD -- docs/`

### U012 — v2: centre sign-in heading; Home order (Quick Start up, Live Sessions above Community); working Share on player.

- **Commit:** `9b63ad8` · pushed 2026-10-09 15:25:42 UTC · `web_app` + `admin_cms`
- **Request:** Request: 4 review pins.
- **Files:** `src/pages/HomePage.tsx`, `src/pages/PlayerPage.tsx`, `src/pages/auth/SignInPage.tsx`, `src/styles/versions.css`, `src/versions/versions.ts`
- **Before → after:** see [patch](patches/U012-9b63ad8.patch); summary in `docs/CHANGE-LOG.md` under the same date.
- **Revert:** `git revert --no-commit 9b63ad8 && git checkout HEAD -- docs/`

### U013 — Staging password AURELIA3.0 (production stays AURELIA2.0).

- **Commit:** `b929beb` · pushed 2026-10-11 15:19:41 UTC · `web_app` + `admin_cms`
- **Request:** Request: "untuk staging ganti passwordnya menjadi AURELIA3.0".
- **Files:** `src/demo/siteLock.ts`
- **Before → after:** see [patch](patches/U013-b929beb.patch); summary in `docs/CHANGE-LOG.md` under the same date.
- **Revert:** `git revert --no-commit b929beb && git checkout HEAD -- docs/`

### U014 — v2: player sheet shows the description; recommendation filter

- **Commit:** `051d1a2` · pushed 2026-10-11 16:41:41 UTC · `web_app` + `admin_cms` · not `web_prod`
- **Scope:** Version 2 only. v1 `/play/dolphins-frequency` and `/chat` (deck opened) verified pixel-identical at 402px.
- **Patch:** [patches/U014-051d1a2.patch](patches/U014-051d1a2.patch)

**Update 1 (ss1, player).**
- *Request:* "bottom sheet lebih pendek lagi jadi tulisan dibawah h1 itu terlihat ketika bottom sheet dibuka".
- *Interpretation:* the details sheet at rest showed author and title but cut the description. "Shorter" read as the cover area getting shorter, so the sheet's resting height grows until the description under the h1 (4 lines + Read More) is readable without dragging.
- *Change:* `src/pages/PlayerPage.tsx`
  - before: `const SHEET_PEEK = 169` used for the sheet rest and the cover's bottom padding.
  - after: new `const SHEET_PEEK_V2 = 268`; `const peek = v2 ? SHEET_PEEK_V2 : SHEET_PEEK` replaces `SHEET_PEEK` in the rest calculation (`innerHeight - SHEET_TOP - peek`), the measure effect's dependencies (`[peek]`), and the cover's `paddingBottom`.
- *Tune:* change `SHEET_PEEK_V2`. *Undo just this part:* set it back to `169`, or replace `peek` with `SHEET_PEEK`.

**Update 2 (ss2, chat recommendations).**
- *Request:* "user minta ada filter, saya juga bingung tapi kamu bisa asumsikan dulu".
- *Assumption:* the useful cut is what each change acts on, plus the set you are about to apply. Chips: **All · Visual · Sound · Movement · Selected**, each with a count; empty kinds are hidden (All and Selected always show). Selected shows the changes currently added, so the user can review before "Apply new changes". Mapping: `yellow → Visual`, `movement → Movement`, `frequency (432Hz) → Sound`.
- *Change:*
  - new `src/components/chat/RecommendationFilter.tsx` (chips + filtered row of the existing `RecommendationCard`; empty state for Selected).
  - `src/components/chat/ChatMessageItem.tsx` — before: `deckOpen && canApply ? <row of RecommendationCard>` · after: `deckOpen && canApply && v2 ? <RecommendationFilter …/> : deckOpen && canApply ? <row> …` (+ `useUiVersion` import and `const v2`).
  - `src/versions/versions.ts` — two lines added to the v2 "What changes" list.
- *Undo just this part:* delete the `v2 ?` branch in `ChatMessageItem.tsx` and the file `RecommendationFilter.tsx`.
- *Open question for review:* categories are assumed; if the intended filter is something else (e.g. by score impact or by goal), only `KIND_OF` and `FILTERS` in `RecommendationFilter.tsx` need to change.

### U015 — v2: player sheet rests at the title (corrects U014 update 1)

- **Commit:** `6e5ae91` · pushed 2026-10-12 15:16:52 UTC · `web_app` + `admin_cms` · not `web_prod`
- **Patch:** [patches/U015-6e5ae91.patch](patches/U015-6e5ae91.patch)
- **Request (clarified by the user):** "bottom sheet nya hanya mencapai title saja, content dibawahnya harus di open full baru keliatan" — at rest the sheet shows only up to the title; the description and everything below appear only when the sheet is opened fully.
- **What went wrong in U014:** "lebih pendek" was read as "the cover gets shorter", so the rest height grew to 268px and showed the description. The intent was the opposite: a *shorter sheet*.
- **Change:** `src/pages/PlayerPage.tsx`
  - before: `const SHEET_PEEK_V2 = 268`; the description block always visible.
  - after: `const SHEET_PEEK_V2 = 112` (grabber 21 + author 24 + gap 20 + title ending at 93px, plus breathing room); the description wrapper gets `opacity: up ? 1 : 0` with a 240ms fade in v2, so the few pixels of description that would sit under the title at rest are hidden and it fades in when the sheet is up.
  - `src/versions/versions.ts`: the v2 dialog line rewritten to match.
- **Verified:** v2 at 402×874 — sheet top at 762px, only author and "Dolphins frequency" visible; v1 player pixel-identical.
- **Tune:** `SHEET_PEEK_V2`. **Undo to U014 behaviour:** `git revert --no-commit 6e5ae91 && git checkout HEAD -- docs/`. **Undo both:** revert `6e5ae91`, then the PlayerPage part of `051d1a2` (see U014).

### U016 — v2: share sheet on the player

- **Commit:** `c39e1e6` · pushed 2026-10-12 15:29:01 UTC · `web_app` + `admin_cms` · not `web_prod`
- **Patch:** [patches/U016-c39e1e6.patch](patches/U016-c39e1e6.patch)
- **Request:** "tombol share gunakan saja bottom sheet layaknya di mobile, jadi ada bottom sheet untuk share di socmed dan copy link".
- **Interpretation / assumptions:** a phone-style share sheet replaces the U012 behaviour (system share or silent copy + toast). Targets chosen as the common set for a wellness audience: WhatsApp, X, Facebook, Telegram, LinkedIn, Email; plus **More** (the system share sheet) only where the browser has one. Each target opens that service's own web share link in a new tab with the title and link prefilled; nothing posts automatically. Lucide no longer ships brand logos, so X, Facebook and LinkedIn use lettermarks on their brand colours.
- **Change:**
  - new `src/components/ui/ShareSheet.tsx` — portaled bottom sheet (`.u-sheet`, so v2 drag-to-close applies), Escape closes, read-only link field + **Copy link** (turns green "Copied" for 2s; selects the field if the clipboard is refused).
  - `src/pages/PlayerPage.tsx` — before: `share()` with `navigator.share`/clipboard and a `shareToast` pill under the header · after: `shareOpen` state; the Share button (v2 only) opens `<ShareSheet>`; the U012 toast code is removed.
  - `src/versions/versions.ts` — v2 dialog line updated.
- **Verified:** v2 402×874 — sheet opens with the six targets and correct URLs, Copy link writes `…/play/dolphins-frequency` and shows Copied, Escape closes; v1 player pixel-identical (Share still inert there, as before).
- **Revert:** `git revert --no-commit c39e1e6 && git checkout HEAD -- docs/` (returns to the U012 share behaviour).

### U017 — v2: richer recommendation filter (builds on U014 update 2)

- **Commit:** `d12528f` · pushed 2026-10-12 15:32:30 UTC · `web_app` + `admin_cms` · not `web_prod`
- **Patch:** [patches/U017-d12528f.patch](patches/U017-d12528f.patch)
- **Request:** "pada bagian ini user ingin ada filternya, coba kreasikan" (on the opened recommendation cards in chat).
- **Note:** U014 already added plain chips here in v2. A screenshot without them means the viewer was on v1 or an older build; this update makes the filter more visible and more useful rather than adding a second one.
- **Assumptions / ideas:**
  - Keep the cut by what each change acts on (Visual / Sound / Movement) plus All and Selected; each chip gets an icon (grid, eye, note, wind, check) and a count badge.
  - The active highlight **slides** between chips (measured from the chip, 300ms ease-out) instead of jumping.
  - A live summary under the chips: **"2 of 3 selected · ↑ 24% combined"**, summing `improveScore` of the selected cards, so Remove/Add immediately shows its effect before Apply.
  - Switching filter re-deals the cards with a short staggered pop.
  - Empty result (e.g. Selected with nothing chosen) shows a dashed card with **Show all N**.
- **Change:** `src/components/chat/RecommendationFilter.tsx` rewritten (same props, same place in `ChatMessageItem.tsx`); `src/versions/versions.ts` dialog line updated. No other files.
- **Verified (v2, 402×874):** summary reads "3 of 3 selected · ↑ 36% combined", after one Remove "2 of 3 · ↑ 24%"; Sound shows 1 card; v1 untouched (v1 never renders this component).
- **Revert to U014's plain chips:** `git revert --no-commit d12528f && git checkout HEAD -- docs/`. **Remove the filter entirely:** also revert the `ChatMessageItem.tsx` part of `051d1a2` (U014) and delete `RecommendationFilter.tsx`.

### U018 — v2 "What changes" dialog: full recap

- **Commit:** `f3cf7cd` · pushed 2026-10-12 15:37:36 UTC · `web_app` + `admin_cms`
- **Patch:** [patches/U018-f3cf7cd.patch](patches/U018-f3cf7cd.patch)
- **Request:** "recap semua changes dan jadikan content pop up di v2".
- **Change:** `src/versions/versions.ts` only. v2's summary and list regrouped by screen — Everywhere, Home, Chat, Player, Profile/Credits/Sign-in, Tablet, Good to know — covering U001–U017. The old "Unchanged: phone and desktop layouts stay as they are" line was dropped: since U012 v2 does change Home's order on phones. Replaced by "Switching back to v1 restores the app exactly as before", plus per-version pins and reduced motion.
- **Revert:** `git revert --no-commit f3cf7cd && git checkout HEAD -- docs/`.

### U019 — Production promoted to staging

- **Request:** "push lalu naikan dari staging ke production".
- **What moved:** `web_prod` fast-forwarded from `f738209` to the head of `web_app` (this log commit), carrying U001–U018 and the desktop work before them.
- **What production users actually see:** production is pinned to **v1** and renders no StagingBar or version picker (`VERSIONS_ENABLED` is false when the build is production), so none of the v2 experiments are visible there. What does reach production users: everything shipped to v1 since `f738209` — the review-annotation version scoping (tool only, behind its flag), the staging/production label and KV-key fix, and the `docs/` additions. The production password stays `AURELIA2.0` (U013).
- **Version:** `package.json` stays `0.1.0` (not asked to bump).
- **Undo:** production can only move forward by fast-forward; to roll it back, `git push --force-with-lease origin f738209:web_prod` — only on explicit request, since it rewrites the production branch.

### U020 — Production shows v2, not v1

- **Commit:** `0381705` · pushed 2026-10-12 16:03:44 UTC · `web_app` + `admin_cms`, then `web_prod` fast-forwarded from `d5c9747` to the log commit after it.
- **Patch:** [patches/U020-0381705.patch](patches/U020-0381705.patch)
- **Request:** "untuk production gunakan v2 saja, jangan gunakan v1 lagi".
- **Change:**
  - `src/versions/versions.ts` — new `PRODUCTION_VERSION = 2`; before: `if (!VERSIONS_ENABLED) return 1` · after: `return PRODUCTION_VERSION`. Production still has no StagingBar and no picker, and ignores any stored choice (a browser that had picked v1 still gets v2).
  - `src/demo/annotations/DemoAnnotator.tsx` — on production every pin is shown regardless of its stored version, so pins saved there as v1 before this change don't vanish. Staging keeps per-version pins (U011).
  - `CLAUDE.md` — design-versions note updated.
- **Staging is unchanged:** still defaults to v1 with the switcher, so v1 remains available there for comparison.
- **Verified:** a production-mode build (`VERCEL_ENV=production`, `VERCEL_GIT_COMMIT_REF=web_prod`) served locally with `aurelia.ui.version = 1` stored: `<html data-ui-version="2">`, no staging bar, no picker, unlocks with `AURELIA2.0`, Home in v2 order (Quick Start first).
- **Undo (production back to v1):** set `PRODUCTION_VERSION = 1` (or `git revert --no-commit 0381705 && git checkout HEAD -- docs/ CLAUDE.md`), push, then fast-forward `web_prod` again.

### U021 — Favicon

- **Commit:** `4def866` · pushed 2026-10-12 17:17:30 UTC · `web_app` + `admin_cms` · not `web_prod` (reaches production on the next promotion)
- **Patch:** [patches/U021-4def866.patch](patches/U021-4def866.patch) (binary, includes the PNGs)
- **Request:** "kembali ke staging, buatkan favicon nya ya".
- **Finding:** `public/favicon.svg` existed but was a hand-traced approximation (an orange stroked swirl on transparent) that didn't match the in-app logo (`src/assets/aurelia-mark.png`: gold-to-orange rounded tile, white sweep, white dot). Only an SVG was linked; no PNG fallback, no Apple icon, no manifest.
- **Change:**
  - `public/favicon.svg` — redrawn to match the mark (64×64, radius 14, gradient #FFDA70→#FF8A1F, white sweep path + dot at 41.5,41 r 11.5). before: stroked arc, gradient #FFD86B→#F2801A. Old file kept in the patch for reference.
  - new `public/favicon-32.png`, `public/icon-192.png`, `public/icon-512.png` (rendered from the SVG), `public/apple-touch-icon.png` (180×180, full-bleed square because iOS rounds it itself), `public/site.webmanifest` (name, icons, theme #FFF1DB, start `/home`).
  - `index.html` — adds the PNG icon, apple-touch-icon and manifest links under the existing SVG link.
- **Verified:** dev server serves all six files with the right content types; `npm run build` copies them to `dist/`; 32px and 180px renders checked by eye against the mark.
- **Revert:** `git revert --no-commit 4def866 && git checkout HEAD -- docs/` (restores the old SVG and removes the new files and links).

### U022 — Icons: PNG → supplied SVGs

- **Commit:** `83fd46d` · pushed 2026-10-13 00:29:40 UTC · `web_app` + `admin_cms` · not `web_prod`
- **Patch:** [patches/U022-83fd46d.patch](patches/U022-83fd46d.patch) (binary; contains the removed PNGs for rollback)
- **Request:** five SVGs uploaded (chart-increase, chart-medium, close-circle, note, play) — "update yang sebelumnya PNG menjadi SVG ini, ini untuk icon-icon nya". Not version-gated: applies to v1 and v2.
- **Mapping (assumed from where PNG/lookalike icons were):**
  | SVG | Replaces | Where |
  | --- | --- | --- |
  | `chart-increase` | `icon-menu-insights.png` | Chat ⋯ menu → Insights |
  | `chart-medium` | `icon-insight.png` | Progress tabs → Insights |
  | `note` | `icon-chapters.png` | Progress tabs → Chapters |
  | `close-circle` | lucide `CircleX` | Chat ⋯ menu → Unpublish |
  | `play` | lucide `Play` | Chat header Play button |
  `icon-menu-settings.png` (Settings) stays a PNG — no SVG supplied for it.
- **Change:**
  - originals saved untouched in `src/assets/icons/*.svg`.
  - new `src/components/ui/AureliaIcons.tsx` — `ChartIncreaseIcon`, `ChartMediumIcon`, `CloseCircleIcon`, `NoteIcon`, `PlayIcon`; same paths, fills/strokes switched to `currentColor`, `size` prop like lucide.
  - `src/components/chat/ChatHeader.tsx`, `src/pages/ProgressPage.tsx` — use them; PNG imports removed.
  - deleted `src/assets/icon-chapters.png`, `icon-insight.png`, `icon-menu-insights.png` (no other references).
- **Visible difference:** icons now follow text colour, so the active (dark) Progress chip shows a light icon instead of a dark PNG on dark.
- **Verified:** typecheck/lint clean; chat menu and Progress tabs screenshotted at 2× — all five render.
- **Revert:** `git revert --no-commit 83fd46d && git checkout HEAD -- docs/` (restores the PNGs and lucide icons).

### U023 — Nav icons: PNG → supplied SVGs

- **Commit:** `ea37c00` · pushed 2026-10-13 00:52:49 UTC · `web_app` + `admin_cms` · not `web_prod`
- **Patch:** [patches/U023-ea37c00.patch](patches/U023-ea37c00.patch) (binary; contains the removed PNGs)
- **Request:** screenshot of the drawer's four main rows + four SVGs (chart-medium, playlist-02, note, user): "update disitu … dengan icon yang saya sudah berikan". Not version-gated.
- **Mapping:** Sign In → `user`, Explore → `note`, Sessions → `playlist-02`, My wellness → `chart-medium`. `note` and `chart-medium` are byte-identical to the U022 uploads, so the existing `NoteIcon`/`ChartMediumIcon` are reused.
- **Change:**
  - originals added: `src/assets/icons/playlist-02.svg`, `src/assets/icons/user.svg`.
  - `src/components/ui/AureliaIcons.tsx` — adds `PlaylistIcon`, `UserIcon` (currentColor).
  - `src/layouts/AppLayout.tsx` — the four rows use the SVG components at 24px; they now take NavItem's `text-icon-default` (#3C2405 token; the files used #331B04, visually the same). Invite and Help keep their PNGs (no SVG supplied).
  - deleted `src/assets/icon-nav-signin.png`, `icon-nav-explore.png`, `icon-nav-sessions.png`, `icon-nav-wellness.png`.
- **Verified:** mobile drawer (402, 2×) and desktop sidebar (1440) screenshotted — all four render; typecheck/lint clean.
- **Revert:** `git revert --no-commit ea37c00 && git checkout HEAD -- docs/`.

### U024 — Sidebar logo and notification bell

- **Commit:** `2758524` · pushed 2026-10-13 01:01:36 UTC · `web_app` + `admin_cms` · **staging only** (as instructed: "ingat semua changes ini ada di staging dulu"); `web_prod` untouched at `803d15f`.
- **Patch:** [patches/U024-2758524.patch](patches/U024-2758524.patch)
- **Request:** (1) replace the drawer logo with the supplied `Aurelia-sidebar-logo.svg`; (2) replace the bell with the supplied `notification.svg` / `notification_active.svg` — one for when there are notifications, one for when there are none. Not version-gated.
- **Assumption (unread state):** the app had no read/unread model — the red dot was hard-coded on. Now: unread = the feed has `today` items **and** this browser hasn't opened `/notifications` yet. Opening Notifications marks it seen (localStorage `aurelia.notifications.seen`), switching the bell to the plain icon. A real backend should replace this with the feed's read state (`src/lib/notificationsSeen.ts`).
- **Change:**
  - originals: `src/assets/aurelia-sidebar-logo.svg`, `src/assets/icons/notification.svg`, `src/assets/icons/notification-active.svg`.
  - `src/layouts/AppLayout.tsx` — before: `<AureliaLogo iconSize=30 />` and lucide `Bell` + an always-on red span · after: `<img src={sidebarLogo}>` (114×32, h-32), `NotificationActiveIcon`/`NotificationIcon` by `useHasUnreadNotifications()`; the button's label reads "Notifications, unread" when active.
  - `src/components/ui/AureliaIcons.tsx` — adds `NotificationIcon`, `NotificationActiveIcon` (bell in currentColor; the dot keeps its red gradient with a per-instance `useId` gradient id, because drawer and hidden desktop sidebar render the icon twice and a shared id left the visible dot unpainted).
  - new `src/lib/notificationsSeen.ts`; `src/pages/NotificationsPage.tsx` calls `markNotificationsSeen()` on mount.
  - `AureliaLogo` is still used elsewhere (hero, auth screens) — unchanged there.
- **Verified:** signed-in drawer at 402 (2×): active bell with red dot before visiting Notifications, plain bell after; new logo renders; typecheck/lint clean.
- **Revert:** `git revert --no-commit 2758524 && git checkout HEAD -- docs/`.

### U025 — v2: player sheet touch handling, Google Maps style

- **Commit:** `553c77f` · pushed 2026-10-14 11:42:27 UTC · `web_app` + `admin_cms` · staging only (not `web_prod`, still `803d15f`)
- **Patch:** [patches/U025-553c77f.patch](patches/U025-553c77f.patch)
- **Feedback (screenshots from a phone on production, relayed):** "The touchpoints is weak when you scroll up to see more data" — swiping up on the sheet's title did nothing; only the ~21px grabber strip moved it. Plus: "Pls explore Google Maps … for this part we have to [stay] below media player … try to come close here" (Google Maps place sheet: peek / half / full, map still visible at half).
- **Interpretation:** make the whole sheet the touch target and copy Google Maps' three-stop behaviour, keeping the player usable at the middle stop.
- **Change (`src/pages/PlayerPage.tsx`, v2 only — v1 code paths unchanged):**
  - **Three rests:** peek (title, `SHEET_PEEK_V2` 112 → **124** to fit the taller grabber), **half** (`halfY = collapsedY × 0.45`: title, description, tags, actions), full.
  - **Drag from anywhere** on the sheet while it isn't fully open (pointer handlers on the `<aside>`, 6px threshold, pointer capture, `touch-action: none` while not full). Fully open, the content scrolls natively and the grabber drags it down.
  - **Flick:** release velocity > 0.5 px/ms carries to the next rest in that direction; otherwise snaps to the nearest rest. `pointercancel` (phones sometimes claim a fast flick) settles from the last finger position instead of stranding the sheet.
  - **Tap** on the peeking sheet (not on a link/button) opens to half; the grabber's tap cycles peek → half → full → peek. Grabber hit area taller (`py-8` → `py-14`).
  - The click that ends a drag is swallowed, so a drag that starts on the author link doesn't open the profile.
  - **Player stays visible at half:** the player section's `padding-bottom` follows the sheet up to the half rest, so play, the cue line and the scrubber re-centre above the sheet (animated with the sheet).
  - `src/versions/versions.ts`: dialog line updated.
- **Verified (touch emulation, 402×874, v2):** peek top 750 → slow 300px drag up from the title → half (367) → flick up → full (54) → grabber drag down → peek (750) → tap title → half (367); at half the play button, cue and scrubber are fully visible above the sheet. v1 player pixel-identical.
- **Tune:** `halfY` factor (0.45), flick threshold (0.5), `SHEET_PEEK_V2`.
- **Revert:** `git revert --no-commit 553c77f && git checkout HEAD -- docs/` (back to U015 behaviour: two rests, grabber-only drag).

### U026 — Animated generating card by default

- **Commit:** `cc85aab` · pushed 2026-10-14 16:17:57 UTC · `web_app` + `admin_cms` · staging only (not `web_prod`)
- **Patch:** [patches/U026-cc85aab.patch](patches/U026-cc85aab.patch)
- **Report:** on a phone the "generating your session" state still showed the old static card. Cause: the animated card (`SessionProgressCardV2`) sat behind the `/__demo` flag `chat.generatingV2`, off by default and `unreleased`; it had been switched on locally on one device and never published, so every other device got the old card.
- **Request:** "pastikan itu jadi yang utama saja, jadi sudah by default memakai itu".
- **Change:**
  - `src/pages/ChatPage.tsx` — before: `isEnabled('chat.generatingV2') ? <SessionProgressCardV2/> : <SessionProgressCard status="Creating your new session.." progress={progress}/>` · after: always `<SessionProgressCardV2 title={draft.title} />`; the `SessionProgressCard` import removed.
  - `src/demo/modules.ts` — the `generatingV2` feature entry removed from the chat module, so no published/local flag can bring the old card back.
  - `src/components/chat/SessionProgressCardV2.tsx` — doc comment updated. `SessionProgressCard.tsx` itself is kept (unused) for reference/Storybook.
  - Not version-gated: v1 and v2 both get the animated card.
- **Verified:** fresh browser (no flags in storage), 402px, signed in → new chat → send → Apply new changes: the card shows the animated mark with the rotating status ("Layering in white noise…"); the old "Creating your new session.." line never appears. Typecheck/lint clean (one pre-existing ChatPage warning).
- **Revert:** `git revert --no-commit cc85aab && git checkout HEAD -- docs/` (brings back the flag, off by default).

### U027 — Home logo: SVG instead of blurry PNG

- **Commit:** `955d004` · pushed 2026-10-14 16:22:04 UTC · `web_app` + `admin_cms` · staging only (not `web_prod`)
- **Patch:** [patches/U027-955d004.patch](patches/U027-955d004.patch)
- **Request:** `logo_homepage.svg` uploaded — "update logo di homepage karena yang sekarang blur". Not version-gated.
- **Cause:** Home drew `AureliaLogo markOnly` at 64px, but `aurelia-mark.png` is a 48×48 bitmap, so it was scaled up 1.33×.
- **Change:**
  - new `src/assets/logo-homepage.svg` (original, untouched).
  - `src/pages/HomePage.tsx` — before: `<AureliaLogo iconSize={64} markOnly className="relative" />` · after: `<img src={logoHomepage} width/height 64 className="relative mx-auto block size-64">`; `AureliaLogo` import removed from this file. The h1 below goes `mt-20` → `mt-26`: the old inline-flex wrapper added 6px of line-box space under the mark, and the block image doesn't, so this keeps the layout identical.
  - `AureliaLogo` itself is unchanged; the other uses (site lock, admin sidebar, auth screens) still use the PNG — only the Home hero was asked for. Note for later: the sign-in/site-lock marks at 56px have the same upscaling.
- **Verified:** 402 and 1440 — logo box and title position identical to before (logo 169,158 64×64; title y 248 / 218); screenshot at 2× shows crisp edges. Typecheck/lint clean.
- **Revert:** `git revert --no-commit 955d004 && git checkout HEAD -- docs/`.

### U028 — Invite a Friend and Help icons

- **Commit:** `75f3664` · pushed 2026-10-14 16:23:26 UTC · `web_app` + `admin_cms` · staging only (not `web_prod`)
- **Patch:** [patches/U028-75f3664.patch](patches/U028-75f3664.patch) (binary; includes the removed PNGs)
- **Request:** screenshot of the drawer's bottom rows + `user-add.svg`, `message-question.svg` — "update part ini juga" (follow-up to U023). Not version-gated.
- **Change:**
  - originals: `src/assets/icons/user-add.svg`, `message-question.svg`.
  - `src/components/ui/AureliaIcons.tsx` — adds `UserAddIcon`, `MessageQuestionIcon` (currentColor).
  - `src/layouts/AppLayout.tsx` — Invite a Friend → `UserAddIcon`, Help → `MessageQuestionIcon`, 24px with `text-icon-default` like the other rows; the `NavIcon` PNG helper and its imports removed (no PNG nav icons remain).
  - deleted `src/assets/icon-nav-invite.png`, `icon-nav-help.png`.
- **Verified:** desktop sidebar 1440 (2×) shows both icons at the same size and colour as the rows above; typecheck/lint clean.
- **Revert:** `git revert --no-commit 75f3664 && git checkout HEAD -- docs/`.

### U029 — Promote staging to production

- **Request:** "naikan semua yang ada di staging v2 ke production". Production has been pinned to v2 since U020, so everything on `web_app` goes as-is.
- **What moved:** `web_prod` `803d15f` → this log commit (16 commits): U021 favicon, U022/U023/U028 SVG icons, U024 sidebar logo + notification bell (with local unread state), U025 Google-Maps-style player sheet, U026 animated generating card as default (flag removed), U027 Home vector logo, plus the logs.
- **Production specifics:** v2 behaviour with no picker/staging bar; password stays `AURELIA2.0` (U013); version `0.1.0`. A production-mode build (`VERCEL_ENV=production`, branch `web_prod`) compiled before the push.
- **Staging differs from production only by:** the StagingBar + picker (default v1 there) and the `AURELIA3.0` password.
- **Undo:** `git push --force-with-lease origin 803d15f:web_prod` — only on explicit request (rewrites the production branch). Individual changes are reverted via their own U-entries, then re-promoted.

### U030 — Fix: Quick Start cards broken on desktop (v2)

- **Commit:** `9b61806` · pushed 2026-10-15 10:46:09 UTC · `web_app` + `admin_cms` · **not yet on `web_prod`** (production still at `4140e59`, which has this bug)
- **Patch:** [patches/U030-9b61806.patch](patches/U030-9b61806.patch)
- **Report:** screenshot of desktop Home — the Quick Start cards were squashed; the play button, "Create" pill and the title/subtitle overlapped each other.
- **Cause:** the card is `lg:h-auto`: on desktop it was designed to stretch to the height of the Ongoing Live Sessions map beside it (v1 grid; card ≈ 388px). In v2 (U012) Quick Start sits alone under the Ask field, so nothing stretches it and it collapsed to its content height — **56px** measured at 1440 and 1024 — while the title is absolutely positioned at the bottom, so it landed on top of the play/Create row. Production is pinned to v2, so production showed it too.
- **Change:** `src/pages/HomePage.tsx` — card class `lg:h-auto` → `lg:h-auto lg:min-h-[160px]` (the mobile height). Where a sibling stretches the row taller (v1 desktop) the min is inert.
- **Verified:** card height at 1440 v2 / 1024 v2: 56 → 160; 1440 v1 still 388; 820 and 402 (v1 and v2) unchanged. Screenshots of the Quick Start section identical before/after for v1 1440, 402 v1/v2 and 820 v2. Typecheck clean.
- **Revert:** `git revert --no-commit 9b61806 && git checkout HEAD -- docs/`.

### U031 — Desktop: Live Sessions as a full-width banner (v2)

- **Commit:** `cb37df5` · pushed 2026-10-15 10:48:38 UTC · `web_app` + `admin_cms` · not on `web_prod` yet
- **Patch:** [patches/U031-cb37df5.patch](patches/U031-cb37df5.patch)
- **Report:** "di desktop rasanya aneh ada kotak kecil begitu di tengah-tengah dengan kanan kiri kosong".
- **Cause:** U012 moved Live Sessions below the promo banner in v2 and I capped it at 600px, centred (`lg:mx-auto lg:max-w-[600px]`), while the heading stayed left-aligned — so a small, near-square map card floated in the middle of a 912px column.
- **Change:**
  - `src/pages/HomePage.tsx` — v2 wrapper loses `lg:mx-auto lg:max-w-[600px]` (now `lg:mt-48 [&>section]:lg:mt-0`); the map card gets a `data-live-card` hook (inert in v1).
  - `src/styles/versions.css` — `@media (min-width: 1024px)` + v2: `[data-live-card]` → `aspect-ratio: auto; height: 600px; max-width: none; background-size: cover; background-position: center 0%`. The map art is near-square, so `cover` fills the width and the dots sit centred with the three stats in a row along the foot.
- **Limit:** the map PNG is 543px wide, drawn at ~912px on desktop, so the dots are slightly soft; a larger export of `live-sessions-map.png` would fix it.
- **Verified:** 1440 v2 screenshot — full-width banner, no empty sides, stats clear of the map; 1440 v1, 820 v2, 402 v1/v2 pixel-identical before/after. Typecheck clean.
- **Tune:** `height` (600), `background-position`. **Revert:** `git revert --no-commit cb37df5 && git checkout HEAD -- docs/` (back to the 600px centred box).

### U032 — Click insights: see how people use the app, and come back to it later

- **Commit:** `6c2d911` · pushed 2026-10-15 10:54:33 UTC · `web_app` + `admin_cms` · not on `web_prod` yet
- **Patch:** [patches/U032-6c2d911.patch](patches/U032-6c2d911.patch) + follow-up `15a4254` [patches/U032b-15a4254.patch](patches/U032b-15a4254.patch) (`src/demo/FeatureFlags.tsx`: `CLICKS_FLAG` added to `NOT_A_MODULE`, so Enable/Disable all on `/__demo` leaves the tracker alone)
- **Request:** "buatlah semacam alat click detection agar saya bisa memahami bagaimana user bekerja dengan sistem kita, saya mau sebuah metode agar nantinya saya bisa melihat hasilnya lagi".
- **Assumptions (the ask was open):**
  - "Understand how users work" = which screens they open, in what order (paths), what they tap, and *where* on a screen they tap (heatmap). Not scroll depth, not session replay — those cost more and record far more than needed.
  - "See the results again later" = stored on the server (Upstash KV, same store as flags/annotations), scoped per deployment exactly like `/api/config` — staging data never mixes with production. Exportable as CSV/JSON so a copy can live outside the store.
  - Privacy: records the *label* of what was tapped (aria-label, placeholder, or the control's visible text) and coordinates — **never what anyone typed** into a field. No user id; one random id per browser tab (`sessionStorage`). Taps on the annotations tool and anything marked `data-insights-ignore` are skipped. `/__demo` itself is never recorded.
  - On by default (flag `clickInsights`, toggle on `/__demo`), because data that starts collecting only after someone remembers to switch it on is data you do not have.
- **Change:**
  - `api/clicks.ts` (new) — `GET` returns the events; `POST {events}` appends (validated, max 200 per batch); `POST {clear:true}` deletes. Key `aurelia:insights:clicks` (+`:<branch>` off production); keeps the newest 20,000 events. `configured:false` without KV env vars.
  - `src/demo/insights/tracker.ts` (new) — one capture-phase click listener + a `view` event per route change; batched every 8s and on tab hide (`sendBeacon`). Without a server it keeps the newest 3,000 events in `localStorage` (`aurelia.insights.clicks`). Taps that hit no control are labelled `(not a control) …` — useful for spotting things that look tappable and are not.
  - `src/demo/insights/ClickTracker.tsx` (new) — installs the tracker; with `?heatmap` on any URL draws that screen's recorded taps as dots (same layout bucket only: mobile/tablet/desktop, because coordinates do not translate between them).
  - `src/pages/InsightsPage.tsx` (new) at `/__demo/insights` — filters (today/7 days/all, device, design version), totals (sessions, screens, taps, taps per session), Screens (with a Heatmap link per screen), Top taps (per screen), Paths (screen → screen), Recent sessions (step by step), Refresh / CSV / JSON / Clear.
  - `src/demo/modules.ts` — `CLICKS_FLAG = 'clickInsights'`, default on. `src/pages/DemoControlPage.tsx` — "Click insights" card (toggle + link). `src/App.tsx` — route + `<ClickTracker />`.
- **No visual change** to any screen (the overlay renders only with `?heatmap`). Mobile untouched.
- **Verified:** local (no KV) — taps on /home and /explore, 10 events stored locally, insights page shows sessions/screens/paths/top taps, `/explore?heatmap` draws the dots at the tapped spot. Typecheck clean; lint warnings only, of the kind already present elsewhere.
- **Revert:** `git revert --no-commit 15a4254 6c2d911 && git checkout HEAD -- docs/`. Collected data stays in KV until cleared from the page (or `DEL aurelia:insights:clicks[:branch]`).

### U033 — Explore: Monthly Challenge smaller on desktop

- **Commit:** `1df0c28` · pushed 2026-10-15 10:54:33 UTC · `web_app` + `admin_cms` · not on `web_prod` yet
- **Patch:** [patches/U033-1df0c28.patch](patches/U033-1df0c28.patch)
- **Request:** "monthly challenge di desktop juga terlalu besar".
- **Cause:** the card keeps the mobile frame's `aspect-[362/240]` at every width, so in the ~912px desktop column it was ~605px tall.
- **Change:** `src/pages/ExplorePage.tsx` — card adds `lg:aspect-auto lg:h-[320px] lg:p-24` (a banner; inner padding grows to match). Applies in v1 and v2.
- **Verified:** 402px 362×240 (unchanged), 820px unchanged (below `lg:`), 1440px 912×320 v1 / 898×315 v2 (v2's page scale). Typecheck clean.
- **Tune:** `lg:h-[320px]`. **Revert:** `git revert --no-commit 1df0c28 && git checkout HEAD -- docs/`.

### U034 — Click insights: per-element detail, not just per-page

- **Commit:** `bc433a4` · pushed 2026-10-15 11:18:58 UTC · `web_app` + `admin_cms` · not on `web_prod` yet
- **Patch:** [patches/U034-bc433a4.patch](patches/U034-bc433a4.patch)
- **Request:** "menarik tapi saya mau lebih detail element nya agar saya bisa tau tidak sekedar membaca page saja sih".
- **Interpretation:** the report should answer questions about *one element* — which control, in which part of the screen, how many of the screen's visitors use it, how quickly, where on it they press, and whether it worked — and point at it on the real screen.
- **Change:**
  - `src/demo/insights/tracker.ts` — every click now also records `kind` (button, link, card, chip, tab, toggle, field, menu item, not a control), `section` (nearest dialog / nav / sidebar / section heading), `sel` (a selector that finds the element again: id, aria-label or href when it resolves back to that exact element, else its tree path), `ex/ey` (where on the element, %), `ew/eh` (its size), `state` (aria-pressed/expanded/checked/selected/current, disabled — before the tap), `ms` (time since the screen opened), `sy` (scroll depth %), `rage` (3+ taps within 1s inside 40px), `dead` (no control hit), and after 700ms `fx` = `navigated` (with `to`), `changed` (DOM changed) or `nothing`. Clicks are now pushed 700ms after the tap to know `fx`. `findVisible()` moved here and is shared.
  - `api/clicks.ts` — validates the new optional fields (old events stay valid).
  - `src/demo/insights/ElementsTable.tsx` (new) — `elementStats()` groups taps by screen + selector; **Elements** table (label, kind, rage pill, section, taps, reach = sessions that tapped ÷ sessions that opened the screen, median time to tap, what it did) with a kind filter; a row expands into: tap positions drawn on the element at its real shape (flags < 44px targets), devices, design version, state before tap, where it led, label variants, timing/scroll depth/rage, the selector and **Show on screen**. **Problem taps** lists elements with no-response, rage or not-a-control taps.
  - `src/pages/InsightsPage.tsx` — "Top taps" replaced by Problem taps + full-width Elements (screen select); Recent sessions show section, destination (→), no response (✕), rage (!!); CSV carries every new column.
  - `src/demo/insights/ClickTracker.tsx` — heatmap gains a Taps/Elements switch; `?heatmap=elements` outlines each tapped element with its count (colour = share of the busiest), `&el=<selector>` scrolls to one element and rings it.
- **Limits:** `fx: changed` counts *any* DOM change in the 700ms, so a tap during a page's entrance or next to something animating reads as "changed" — trust "no response", treat "changed" as generous. Tree-path selectors (elements without aria-label/href) can stop resolving after a layout change; the heatmap then says "N not on screen now". Events from before U034 show "—" for the new columns.
- **Verified:** local, 1440 v2 — taps on Sign in (`changed`, dialog), Continue with Google (`navigated → /home`), 4 fast taps on the Explore header (`not a control`, `nothing`, 2 flagged rage), Join (`link`, section "Monthly Challenge!", hit at 12% across a 64×32 pill, `navigated → /challenge/…`). Show on screen outlined the Join pill (not the card link that shares its href — the selector check caught that). Typecheck clean; lint warnings only.
- **Revert:** `git revert --no-commit bc433a4 && git checkout HEAD -- docs/` (back to U032 page-level insights; recorded events keep their extra fields harmlessly).

### U035 — Home network artwork as a Three.js scene (hidden, switch in /__demo)

- **Commits:** `b540605` (scene, flags, card) + `d208547` (measurement scripts) · pushed 2026-10-15 16:41 UTC · `web_app` + `admin_cms` · not on `web_prod`
- **Patches:** [patches/U035-b540605.patch](patches/U035-b540605.patch) (binary — includes the two figure PNGs) + [patches/U035b-d208547.patch](patches/U035b-d208547.patch)
- **Request:** (screenshot of Home's closing artwork) "buatkan 3d object dengan three js dengan konsep sama persis ini… nanti bisa ada animasinya. tapi hide dulu, show off control nya dari __demo. warna dll pastikan harus sama persis".
- **Interpretation:** "sama persis" = at rest it must be indistinguishable from `aurelia-network.png`, so everything is *measured* from that file rather than redrawn by eye; "3D" = real depth (things at different distances, a figure with volume) that only shows when the camera moves; "hide dulu" = the PNG stays the default and nothing changes for anyone until the switch is on.
- **How it matches:**
  - 31 nodes (5 hubs, 4 out-of-focus "bokeh", 22 dots): positions, radii and edge softness from blob analysis of the PNG's alpha; dot colours sampled per node. Hub colour = per-pixel median of the five hubs, rebuilt in the shader as a warm base + cream highlight + coral bruise (hub means within 1–4/255); halo ring r 8.6, alpha 0.27, `#FDC59E`.
  - 49 lines: traced from each node + a Hough pass, each scored against the PNG. 11 dashed (`#FEB377`, ~0.45 opacity, 1.9/1.7 dash) and 38 solid hairlines (`#FFCBA8`, opacity measured per line).
  - The figure is the PNG's own pixels (`head.png`) on a relief inflated from its silhouette (`head-depth.png`) — its gradient is the artwork's by construction.
  - Colour management off for this chunk; values written untouched (no sRGB↔linear).
  - Depth: bokeh +46 (near), hubs 0, figure −8 (+26 relief), dots −18…−70 by paleness — each scaled so it projects onto its PNG pixel from the rest pose.
  - **Check:** rest-pose render at 778×333 vs the PNG in the same box: mean |Δ| 0.92/255; remaining differences are edge sharpness (the PNG is a 362px raster upscaled, the scene is drawn at full resolution).
- **Motion** (sub-switch, on by default once the scene is on): slow orbit that leans toward the pointer, dashes flowing, hub halos breathing, bokeh drifting. Pauses when off-screen (IntersectionObserver) and for `prefers-reduced-motion`; Motion off = held at the rest pose.
- **Change:**
  - `src/components/network3d/networkScene.ts` (scene), `Network3D.tsx` (React wrapper: lazy-imports the scene, shows the PNG until the first frame or if WebGL fails, same 362:155 box), `networkData.ts` (generated), `head.png`, `head-depth.png`.
  - `src/demo/modules.ts` — `NETWORK3D_FLAG = 'network3d'` (default **off**), `NETWORK3D_MOTION_FLAG = 'network3d.motion'` (default on); `src/demo/FeatureFlags.tsx` — both kept out of Enable/Disable all.
  - `src/pages/DemoControlPage.tsx` — "3D network" card (toggle + Motion sub-toggle + link to Home).
  - `src/pages/HomePage.tsx` — the `<img>` becomes `<Network3D>` only when the flag is on.
  - `package.json` — `three@^0.180.0` (+ `@types/three` dev). Three is a separate lazy chunk (~134 KB gzip) fetched only when the flag is on; the main bundle is unchanged.
  - `scripts/network3d/` — the measuring scripts + README (regenerate `networkData.ts` and the figure PNGs if the artwork changes).
- **Mobile:** with the flag off (default) the DOM is exactly the old `<img>`. With it on, the box keeps the PNG's size at every width (checked 402 and 1086).
- **Verified:** rest-pose pixel diff above; motion frames at 1086 and 402 differ (it moves) with no page errors; `/__demo` card renders; typecheck, lint and build clean.
- **Revert:** `git revert --no-commit d208547 b540605 && git checkout HEAD -- docs/` (then `npm install` to drop three).

### U036 — Product pass: feelings, reply, Play, limit copy, sign-in at 540

- **Commit:** `4bc9c2e` · pushed 2026-10-15 16:51:34 UTC · `web_app` + `admin_cms` · not on `web_prod`
- **Patch:** [patches/U036-4bc9c2e.patch](patches/U036-4bc9c2e.patch)
- **Request (six points, "think + work as senior product manager and designer"):** (1) conditions like "hard to sleep" because users sometimes don't know what they feel; (2) sign-in cut off at w 540; (3) New Session is never limited — the point is to explore; (4) reply, so editing is sharper; (5) the Play icon only once the user has generated something; (6) an idea for removing the sticky active music — *inform only*.
- **Mobile:** points 1, 2, 4 change the mobile layout. Done on explicit request (the standing freeze yields to an explicit mobile ask); nothing else below `lg:` was touched.
- **1 — Feeling chips (Home, under the Ask field):** "Not sure how to put it? Start from how you feel." + Hard to sleep · Stressed · Anxious · Overthinking · Can't focus · Low energy · Feeling low · Not sure. *Assumptions:* a tap writes an editable sentence into the field (nothing sends on a tap, so the user sees and owns what is said); multi-select up to 3; "Not sure" is exclusive and asks Aurelia to help name it. If the user has typed their own words, those are kept and the feeling sentence is put in front on send. Each sentence is phrased to hit an existing reply rule (verified: sleep → cannot-sleep, stressed/anxious/overthinking → stress, focus → focus, energy/low → tired). New rule `unsure-feeling` in `src/lib/replies.ts` answers "Not sure" with five nameable states, each of which lands on an existing rule when tapped. Home's hand-off to chat now answers with `replyTo(ask)` instead of one fixed line, so the feeling actually gets answered. Files: `src/pages/HomePage.tsx`, `src/lib/replies.ts`, `src/pages/ChatPage.tsx`.
- **2 — Sign-in at 540:** the screen was capped at `max-w-[402px]` below `lg`, leaving a blank band right of the photo/form on any window 403–639px wide. Now full-width below 640 and a centred 480 column from 640 (v2's tablet card styles it further). 402 is identical. File: `src/pages/auth/SignInPage.tsx`.
- **3 — Limit copy:** the count was already per thread; the copy implied the whole account. Title "Edits on this session paused until …", body says a new session is always free and uncounted, New Session carries a "Free" tag. Verified: limit trips on the 3rd send, New Session gives an enabled composer. File: `src/components/chat/FreeLimitNotice.tsx`; PRD updated.
- **4 — Reply:** `Message.replyTo` (a copy of id/from/text). Swipe right (touch, follows to 64px, commits at 48), hover → Reply (mouse), or tap a line to show Reply. Composer shows a "Replying to Aurelia" tab (cancel ×, caret focused, placeholder "Say what to change about this"); the sent bubble quotes it; tapping the quote scrolls to and flashes the original. Aurelia answers a reply to her own line as "Just that part — …". Hidden while paused or recording. Files: `src/chat/ChatSessionContext.tsx`, `src/components/chat/ChatMessageItem.tsx`, `src/components/chat/ChatComposer.tsx`, `src/pages/ChatPage.tsx`.
- **5 — Play in the chat header:** `canPlay = !track && (sessionSlug !== null || sessionState === 'ready')` — an existing session opened here, or a finished build. Was `!empty && !track`. Verified: hidden on a new thread and after a send, shown after the build. File: `src/pages/ChatPage.tsx`.
- **6 — Sticky player:** proposal only, no code (see the reply in the session; summarised in CHANGE-LOG).
- **Not yet in mobile_app:** the feeling chips, `unsure-feeling` rule, reply, and the Play rule — the Flutter client shares the reply rule set, so it now lags by one rule.
- **Verified:** Playwright at 402 (chips → field text → Not sure → sign-in → chat answers with the five states), 540 (sign-in fills), 1280 (reply via hover, quote, scoped answer, Play hidden→shown, limit notice, New Session re-enables). Typecheck clean; lint warnings only, same kinds as before.
- **Revert:** `git revert --no-commit 4bc9c2e && git checkout HEAD -- docs/`.

### U037 — Card heights, See All, player Close, version history, publish date + logic review

- **Commit:** `7328ab6` · pushed 2026-10-18 16:39:27 UTC · `web_app` + `admin_cms` · not on `web_prod`
- **Patch:** [patches/U037-7328ab6.patch](patches/U037-7328ab6.patch)
- **Request:** (1) recommendation cards should be the same height; (2) enable See All on the Lineage Tree; (3) a close button on the parked player in chat; (4) a version history in the player sheet so a creator knows where they are, and lineage rows saying which version was used; (5) Details should say when it was published. Then a PDF (English) of odd or missing logic. Standing instruction from now on: think as a senior PM and flag what is missing.
- **Mobile:** all five touch layouts below `lg:`. Done on explicit request.
- **Changes:**
  1. `RecommendationFilter.tsx` — card wrapper is `flex` so cards stretch to the tallest; `RecommendationCard.tsx` — Add/Remove gets `mt-auto` so the buttons line up (v1 row too).
  2. `LineageTreeCard.tsx` — rewritten: header shows "Recreated N×"; each step says "Built on <parent> v1.x" (or "Original template"); "This session" tag; rows link only to steps that are real catalogue sessions (before, every row opened the current session's player); **See All** opens a sheet (`LineageSheet`, exported) with the whole ancestry plus "Rebuilt from this session" (count + three illustrative recent rebuilds with the version each used). Progress's dead "See All (10)" opens the same sheet.
  3. `MiniPlayer.tsx` — × Close stops and clears playback (cockpit header and v2 floating player).
  4–5. New `src/lib/sessionHistory.ts` (versions derived from Progress's ids + v1.0, publish info, lineage steps with versions, illustrative recreations, `isOwnSession`); new `src/components/ui/SessionDetails.tsx` used by `PlayerPage` and `SessionDetailPage`: **Publishing** card (Published / Last updated / Live version, or "Not published" for drafts), **Version history** timeline on your own sessions (Live badge, "You are here" = the `?v=` being played, tap to switch, "Manage versions" → Progress), then the Lineage Tree.
  - `src/lib/sessions/queries.ts` — `lineageDate` no longer returns 2026.12.10 (a future date); dates are now all in the past and ascending.
- **Assumptions:** "the version used" = the parent's version a fork was built from; publish date = first publish, plus last update = when the live cut was published; version history is shown to the creator only. Descendant data does not exist in the catalogue — the rebuild rows are illustrative and labelled so in code (logic review C3).
- **Logic review:** `docs/reviews/Aurelia-Logic-Review-2026-10-18.pdf` (source: `logic-review-2026-10-18.html`) — 43 findings (6 critical, 16 high, 14 medium, 4 low, 4 fixed here) and 15 decisions with recommended defaults.
- **Verified:** 402 v2 (equal cards, Close removes the player, See All sheet), session detail for own published (Soft Reset) and own draft (Monday Reset). Typecheck clean, lint warnings only.
- **Revert:** `git revert --no-commit 7328ab6 && git checkout HEAD -- docs/`.

### U038 — Connect per Figma, full-width sheets, design Version 3

- **Commit:** `a7dbf32` · pushed 2026-10-20 00:40:00 UTC · `web_app` + `admin_cms` · not on `web_prod`
- **Patch:** [patches/U038-a7dbf32.patch](patches/U038-a7dbf32.patch)
- **Request:** (1) check whether Publish has its loading/success states; (2) Figma 16883:18480 (My Wellness – Connect) — build if missing; (3) the "+" bottom sheet is not full width, and improve it with a summary of what you get before applying — in v3; (4) in v3, each Apply should keep its own result (apply 3× → 3 results), like an AI chat.
- **(1)** Already built: `PublishSheet` has Publishing (spinner + Cancel) → Session Published! (View Session), plus Unpublished. No change. (Logic review B3 still applies: Publish can be pressed mid-build.)
- **(2)** Connect already existed (toggles, Active Signals, request entry). Brought to the frame: request sheet input 44px / radius 16 / #D6D6D6 and Send 51px / radius 16 / #331B04 (was pill-shaped); after Send the sheet closes and the Figma toast appears — centred 362 card, radius 24, green send-2 glyph (SVG from the file), "Your recommendation has been sent!", Done outlined. Replaced "Thanks — that’s logged." The sheet is now portalled. File: `src/pages/WellnessPage.tsx`.
- **(3) width:** every bottom sheet (`AddSheet`, `ShareSheet`, `CategorySheet`, `ObjectiveSheet`, `RewardsSheet`, `PublishSheet`, `LineageSheet`, Wellness request) was capped at `max-w-[402px]`, leaving gaps on 403–639px phones. Now full width below 640, `sm:max-w-[480px]`, desktop caps unchanged. 402 identical. All versions.
- **Design Version 3** added to `src/versions/versions.ts` (staging picker). Versions are now cumulative: the 43 `:root[data-ui-version='2']` selectors in `versions.css` became `:root[data-ui-version]` so v3 inherits v2; TS checks were already `>= 2`.
- **(3) v3 sheet:** `AddSheetV3` — "Change this session", list rows (orb, title, description, "↑3% expected" or channel), sticky summary: "You’ll get N changes as <next version>", removable chips, "Expected: up to +6%" (largest, never summed — review D4), "N experiments — effect unknown until you listen", full-width "Apply N changes". v1/v2 keep the old sheet.
- **(4) v3 thread:** `Message.build` records the version each build made (`addVersion` now returns it). In v3 every build message renders its own result card: the newest shows building/ready/playing, earlier ones "Earlier version — tap to play" (`/play/<slug>?v=<id>`); the single bottom card is kept for v1/v2 and for states no message announced (a revert). The announcement says what went in: "Built Sleep meditation v1.3 with Increase yellow and Less movement." Files: `ChatSessionContext.tsx`, `ChatPage.tsx`, `ChatMessageItem.tsx` (`after` slot), `AddSheet.tsx`.
- **Limit:** the earlier-version cards play `?v=` with cockpit ids, which the player does not resolve (logic review B1), so they play the session's current recording.
- **Verified:** 430px v3 — sheet 430 wide with summary; deck apply + two sheet applies → v1.2, v1.3 (earlier) and v1.4 (ready) all in the thread; Connect request sheet and sent dialog. Typecheck clean; lint warnings only.
- **Revert:** `git revert --no-commit a7dbf32 && git checkout HEAD -- docs/`.

### U039 — Wellness Analytics: session analysis cards and Analysis page (v2 + v3)

- **Commit:** `98691ba` · pushed 2026-10-21 08:55:56 UTC · `web_app` + `admin_cms` · not on `web_prod`
- **Patch:** [patches/U039-98691ba.patch](patches/U039-98691ba.patch)
- **Request:** "Figma 16885:1622 ada update disini, tolong update v2 + v3 ya, pastikan terimplementasi dengan detail dan logic yang benar." The section holds "My Wellness/Analytics" (16883:14834) and "Analysis" (16883:15959). Its Connect frames were already done in U038.
- **Interpretation:** v2 and above (v3 inherits through `useUiVersion() >= 2`). v1 keeps the old objective cards. Production is pinned to v2, so it gets this once promoted (O3). "Logic yang benar" was read to mean every number comes from one record, and every button goes somewhere real.
- **Analytics tab (v2+):** one `AnalyticsSessionCard` per session. Specs: radius 20; gradient hairline #FF8514→#FFE270; shadow 0 5 24 4 /5%. The 49px session art, "Session N: …" (12 light #525252), the objective (16 medium) and an arrow. Below that, a 23px ring with track #FFF1DB, "60%, Great Progress!" and the delta pill (green #70C973 up / red #F02B2B down). The cards form one column on mobile and two on `lg:`. Files: `WellnessPage.tsx`, `components/wellness/AnalyticsSessionCard.tsx`, `components/wellness/ProgressRing.tsx`.
- **Analysis page** `/wellness/analysis/:id` (lazy, RequireAuth + wellness guard):
  - A 348px hero: the session cover with a 60% black fade, Back, a 120px white ring over a 12% disc, the %, the objective and the session.
  - A sheet with radius 32 holds, in order:
    - the status heading and "N% ↑ Since yesterday";
    - the summary sentence;
    - the metrics list (objective + three shifts, coloured dots #FFB746 / #5FC52C / #D862FF / #4DCAFF);
    - the 3-chapter chart: solid history, dashed projection, objective line thick with the brand gradient;
    - "What helped me?" cards;
    - "Next chapter" prediction;
    - the proposals deck (or list);
    - "Create Chapter N" and "Go to Session".
  - File: `pages/WellnessAnalysisPage.tsx`.
- **Logic (`lib/wellnessAnalysis.ts`):** one `Analysis` record per session, and every display value is derived from it:
  - The ring, the card % and the first metric are all `progressOf()`.
  - `statusOf()` sets the heading for both the card and the page: ≥50 Great Progress!, ≥35 Good Progress, else Needs Improvement.
  - `summaryOf()` writes the sentence from the strongest shift. When progress fell since yesterday, it says so instead.
  - `predictionOf()` builds "Based on analysis of chapter one…" from `chaptersDone`.
  - The art is the session's own cover (`artOf()`).
- **Figma inconsistencies resolved in code (not copied):**
  - The 24% card's ring was drawn at about 31%. Rings are now drawn from the value.
  - "What helped me?" listed Less movement twice. Now each helper appears once.
  - The chart's axis ran 0–400 under percentage metrics. It is now 0–100%.
  - The paragraph's grammar was broken and it quoted a number the list did not show. The sentence is now generated.
  - "Go to Session" was prototyped to the Connect frame, a placeholder. It now opens `/play/<session>`.
  - "Create Chapter 2" had no prototype. It now opens `/chat/<session>` with the proposals as the style change ("Create Chapter 2 with 435 Hz, Longer exhale and Warmer light"), so the cockpit builds the next version.
- **Race fix (`ChatPage.tsx`):** a route `styleChanges` was applied before the cockpit had opened the requested session. The user line was lost and the build was named after the previous session ("Sleep meditation v1.3"). The sentence is now held in `pendingStyleChanges` and applied only once `opened.slug` matches. This affects every entry with styleChanges, not just this one.
- **Limits:** all of it is mock data and illustrative, like the rest of `lib/`. The 435 Hz proposal orb is hotlinked from Unsplash and shows only the gradient offline. What the metrics measure, and where "predicted +12%" would come from, is undefined (O8).
- **Verified:** at 402px in v2, both cards; the Analysis page for 60% (Great Progress) and 24% (Needs Improvement, red 2%); Create Chapter 2 → cockpit with the user line and a "Dolphins frequency v2" build; Go to Session → `/play/ocean-breath`; v1 Analytics unchanged. Typecheck clean; lint shows no errors and one warning fewer than before.
- **Revert:** `git revert --no-commit 98691ba && git checkout HEAD -- docs/`.

### U040 — Analysis: balance the type in the metric list and chart

- **Commit:** `b5ea379` · pushed 2026-10-21 09:51:12 UTC · `web_app` + `admin_cms` · not on `web_prod`
- **Patch:** [patches/U040-b5ea379.patch](patches/U040-b5ea379.patch)
- **Request:** (screenshot of the metric list and chart) "perhatikan area ini masih belum balance secara text font size nya".
- **Cause:** the chart was an SVG with a fixed 370-wide viewBox, scaled to fill its box. On anything wider than the phone frame the labels grew with it: "Chapter 1" reached about 25px on desktop, next to the 14px list. Its labels also mixed 11px grey and 13px dark.
- **Change (all widths, `WellnessAnalysisPage.tsx`):**
  - The chart now draws at its container's real width (a ResizeObserver feeds the width; the minimum is 280), so its text never scales.
  - Axis and chapter labels are both 12px in Mulish. The axis uses `text-secondary` and the chapters use `text-primary`.
  - Each metric row now uses one weight for its label and its value (medium for the objective, light for the shifts). Before, the objective was medium + semibold and the shifts were light + regular.
  - All rows are 14/21 with tabular figures so the % column lines up. The Next chapter row matches.
- **Mobile:** at 402px the list was already 14px and the chart was close to 1:1. What changes there is the chart labels (11/13 → 12/12) and the row weights. This is a fix to a screen added yesterday (U039), not a change to the frozen mobile layout.
- **Verified:** screenshots at 402 and 1440 (2× DPR). The labels measure the same height at both widths. Typecheck clean; lint shows no new warnings.
- **Revert:** `git revert --no-commit b5ea379 && git checkout HEAD -- docs/`.

### U041 — Player analysis drawer, session Feedback, Settings script + rename

- **Commit:** `8d6c79d` · pushed 2026-10-21 10:03:15 UTC · `web_app` + `admin_cms` · not on `web_prod`
- **Patch:** [patches/U041-8d6c79d.patch](patches/U041-8d6c79d.patch)
- **Request:** "Figma 16886:1623 ada update di area ini juga, apply di v2 dan v3" + "16883:13096 tolong di update". The first is the section "Session: Chat - Player" (player peek, open drawer, answered Feedback). The second is "Session/Settings/Script".
- **Interpretation:** v2 and above, as with U039. The new drawer is for a session that **has an analysis** (`analysisForSession(slug)`: today dolphins-frequency, which is the cockpit's default draft, and ocean-breath). The frame shows a session you are working on with an objective. A session with no analysis has nothing to show there, so it keeps the drawer it had. v1 is unchanged.
- **Player drawer** (`PlayerPage.tsx` → `AnalysisDrawer`):
  - At the peek: "Great Progress!", "3% ↑ Since yesterday", and a small ring with 60%.
  - Pulled up, in the frame's order:
    1. the summary sentence and the metrics;
    2. the 3-chapter chart;
    3. **Go to Analytics** (`/wellness/analysis/:id`) and **Ask Aurelia** (`/chat/<slug>` asking "How can I get closer to "<objective>" in my next chapter?");
    4. **Feedback**;
    5. **About this session**: the title (the name the cockpit handed over, else the version, else the catalogue title), a chevron to `/session/<slug>`, a 3-line description with Read More, and tags;
    6. **Next chapter**, with the proposals, **Create Chapter N** (the same cockpit build as the Analysis page) and **Ask Aurelia**.
  - Session **Details** (versions, publishing; U037) stay at the foot. They are not in the frame, but they are what U037 asked for.
  - What the old drawer carried and the frame drops is gone from this drawer only: the author row, the Played/Recreated figures, the Elaborate / Morning boost chips (Ask Aurelia replaces them) and the Recreate cards (you don't recreate your own session).
- **Shared parts:** `components/wellness/AnalysisParts.tsx` (`AnalysisStatus`, `AnalysisShifts`, `MetricRow`, `ProgressChart`, `NextChapter`) is now used by both the Analysis page and the drawer, so their numbers and type cannot drift apart. `chapterBrief()` and `analysisForSession()` are in `lib/wellnessAnalysis.ts`.
- **Feedback** (`components/wellness/SessionFeedback.tsx`):
  - Two #F5EEE8 cards per the frame.
  - **"How is the experience?"** is a pill input; Send stays disabled until something is typed. After sending, the card reads "Thank you for your feedback / It helps Aurelia fine-tune your next chapter."
  - **"How does listening to this make you feel?"** is five faces, using the frame's own vectors split into `src/assets/moods/mood-1…5.svg`.
  - The two cards answer independently.
  - The frame only draws the happy answer, so the reply follows the face:
    - 4–5: "Glad to hear it!" plus the frame's line.
    - 3: "Thanks for telling us."
    - 1–2: "Sorry it didn't land."
  - The pick stays changeable: it is outlined 2px #331B04 and the others fade to 50%.
  - Answers are kept per session/version for the visit, so reopening the player does not ask again. Nothing is sent, because there is no backend. In this drawer, Feedback replaces the end-of-play check-in, so nothing is asked twice.
- **Settings / Script** (`SessionSettingsPage.tsx`, v2+):
  - The title reads "Settings".
  - The chips match the frame: 35 tall, radius 12, 12px text, Lucide equivalents of cursor-text / canvas / music-note. **No General gear**, because none of the three Settings frames has one; v1 keeps it.
  - On the Script tab:
    - a **Session Title** card (gradient edge, radius 20, a 36px #FFF1DB icon disc, "Session Title" 12 light #525252, the name at 14, and a pencil);
    - "Session Script" (14 light #9A9A9A);
    - the script in a white radius-20 card at 14px.
- **Rename** (`RenameSessionSheet.tsx`, plus `renameSession` / `sessionNameOf` in `ChatSessionContext`):
  - The frame's pencil is prototyped to the Objective sheet, a copied link. This sheet uses that layout but asks for the session name.
  - Only the **name** is editable. The version ("v1.3") is shown beside the field and every cut keeps its own number, so "Sleep meditation v1.3" → "Evening calm v1.3" and the next build is "Evening calm v1.4".
  - Save waits for a non-empty name that differs from the current one.
  - The name is the cockpit's, so the progress card, player and Sessions follow it.
- **Race fix (`ChatPage.tsx`):** an `ask` arriving with `/chat/:slug` was written into the thread that was already open, and openSession then replaced it. The question vanished and a stray reply was left. It is now held in a ref until the thread is on that session, the same fix as U039's style changes. Home's ask (`/chat`) is unaffected.
- **Known limits:**
  - Ask Aurelia's reply is the generic answer rule ("Got it — noted…"). There is no rule yet for questions about progress.
  - Session settings has no session in its URL and edits whatever session the cockpit is on (true before this change too).
- **Verified (402px, v2):**
  - Player: the peek, half and full rests; Send disabled when empty; both Feedback answers, the sad-face copy, and answers remembered after leaving and coming back.
  - Go to Analytics → `/wellness/analysis/mental-clarity`; Ask Aurelia → `/chat/dolphins-frequency` with the question shown.
  - `golden-hour` keeps the old drawer.
  - Settings: Save disabled until the name changes; the rename was applied.
  - v1 player and v1 Session settings are unchanged.
  - Typecheck clean. Lint shows two new warnings, both of patterns already in the codebase (a helper exported from the context file; setState inside the deferred ask effect).
- **Revert:** `git revert --no-commit 8d6c79d && git checkout HEAD -- docs/`.

### U042 — Session settings: current styles cannot be removed (v2+)

- **Commit:** `a4c9092` · pushed 2026-10-21 10:55:13 UTC · `web_app` + `admin_cms` · not on `web_prod`
- **Patch:** [patches/U042-a4c9092.patch](patches/U042-a4c9092.patch)
- **Request:** (screenshot of Settings › Current style with the red minus) "ini harusnya tidak bisa di remove ya".
- **Interpretation:** the request is a rule rather than a one-off. It matches the Figma Visual and Sound frames (16883:13158 / 16883:13270): their file still has a minus node on the second card, but it does not render in either frame, and none shows on screen. It applies in v2 and above, following the version convention; v1 keeps the minus.
- **Change (`SessionSettingsPage.tsx`):** `AppliedChip`'s `onRemove` is now optional and v2 doesn't pass it, so no Remove button renders. Changing what a session is made of still goes through a new build (Explore new styles → Apply changes, or the cockpit).
- **Verified:** at 402px, v2 Visual and Sound show 0 Remove buttons; v1 shows 2 on each. Typecheck clean; lint unchanged.
- **Revert:** `git revert --no-commit a4c9092 && git checkout HEAD -- docs/`.

### U043 — Session settings: full width below lg, Add buttons aligned

- **Commit:** `c7a9243` · pushed 2026-10-21 10:58:26 UTC · `web_app` + `admin_cms` · not on `web_prod`
- **Patch:** [patches/U043-c7a9243.patch](patches/U043-c7a9243.patch)
- **Request:** (screenshot at 480px, Settings › Sound) "untuk ukuran 470 saya merasa aneh harusnya sih stretched ya".
- **Cause:** the content column was `mx-auto max-w-[402px]`. On anything between 403 and 1023px it sat as a centred 402 strip, while the header above it spans the width. At 480 the chips started at x=58 and the back button at x=20.
- **Change (`SessionSettingsPage.tsx`, all versions):**
  - The container is `w-full lg:mx-auto lg:max-w-[960px]`, so the content spans the width below `lg:` and keeps the 960 cap on desktop.
  - Each style card's Add button is `mt-auto` (and More has `mb-10`), so Add sits at the foot of every card. Before, a one-line description lifted it out of line with the card beside it ("Aulos" next to "Tibetan singing bowls"). This shows at 402 too.
- **Mobile rule:** the owner explicitly asked for a change below `lg:`. At 402 the layout is identical in position and size (chips x=20, cards 175 wide); only the Add alignment differs.
- **Same cap elsewhere (not changed, flagged):** 17 other screens use the same `max-w-[402px]` column below `lg:`: Help, Progress, Recreate (×2), Wellness, Chat (thread and composer), Invite, Upgrade, See all, Credits, Session detail (×2), Challenge detail (×2), the player hero, and the auth screens. Offered as a follow-up rather than changed unasked.
- **Verified:** 402 / 480 / 1280, with no horizontal scroll at any of them. At 480 the chips align with the back button (x=20) and cards are 214 wide; desktop is unchanged (cards 450). Typecheck clean; lint unchanged.
- **Revert:** `git revert --no-commit c7a9243 && git checkout HEAD -- docs/`.

### U044 — Promote staging v2 to production

- **Request:** "naikan v2 ke prod ya" (2026-10-21).
- **What moved:** `web_prod` `4140e59` → this log commit (33 commits): U030–U043.
  - Desktop fixes: U030, U031, U033.
  - Click insights: U032, U034.
  - Three.js network, off by default: U035.
  - Feelings / reply / Play rule / limit copy: U036.
  - Lineage, version history, publish date, player Close: U037.
  - Connect per Figma and full-width sheets: U038.
  - Wellness Analytics + Analysis page: U039, U040.
  - Player progress drawer, Feedback, Settings rename: U041.
  - Current style read-only: U042.
  - Settings full width: U043.
  - Plus the logs, the work journal and the logic-review PDF.
- **Production specifics:**
  - Production is pinned to **v2** (`PRODUCTION_VERSION = 2`), so the v3-only parts stay on staging: the change-sheet summary and every build kept in the thread.
  - No picker or staging bar. Version stays `0.1.0`, because no bump was asked for.
  - A production-mode build (`VERCEL_ENV=production`, branch `web_prod`) compiled before the push.
- **Flagged at promotion:**
  - **Click insights (U032/U034) is on by default, so production visitors' screens and taps are now recorded.** It stores labels and positions, never field values, but the consent decision (O1 #15) is still open. To turn it off on production: `/__demo` on the production site → Click insights off → Publish. Production keeps its own flag set.
  - O3 is closed by this promotion.
- **Undo:** `git push --force-with-lease origin 4140e59:web_prod`, only on explicit request (it rewrites the production branch). Individual changes are reverted through their own U-entries and then re-promoted.

### U045 — Change filter moved from the thread into the "+" sheet

- **Commit:** `8286ffb` · pushed 2026-10-21 17:48:52 UTC · `web_app` + `admin_cms` · `web_prod` since U046
- **Patch:** [patches/U045-8286ffb.patch](patches/U045-8286ffb.patch)
- **Request:** "saya dapat feedback ini tolong update di v2 dan v3". The feedback was a WhatsApp screenshot from Eugene: the filter row (All 3 / Visual 1 / Sound 1 / …) and "3 of 3 selected · ↑36% combined" were crossed out above the opened recommendation cards in the thread, with the note "This filter system.. should go here below instead..". A red line marked the "+" sheet just above "Improve based on diagnosis".
- **Interpretation:** move the filter, don't duplicate it. It now lives at the top of the "+" sheet, between the close button and "Improve based on diagnosis". The opened row in the thread goes back to the plain cards in every version.
- **Change:**
  - New `components/chat/FilterChips.tsx`: the chip rail with sliding highlight, icons and counts, extracted from the old `RecommendationFilter.tsx`, which is deleted.
  - `AddSheet.tsx`:
    - Every option has a `kind` (Increase yellow → visual, Less movement → movement, Aulos → sound, Art Deco → visual).
    - `useSheetFilter` narrows both sections at once and hides a section that ends up empty.
    - An empty result says "Nothing selected yet." / "No changes of this kind here." and offers "Show all 4".
    - **v2:** the chips plus "N of 4 selected · ↑ up to X% expected" under them.
    - **v3:** the chips only, because its summary panel at the foot already says what Apply will do.
  - `ChatMessageItem.tsx`: the opened deck renders the plain row for v2 too.
- **Logic fix carried with it:** the old line summed predictions ("36% combined" = 12+12+12). Two changes' expected gains do not stack (logic review D4), so the sheet shows the **largest** expected gain ("up to 6%"), the same rule as v3's summary.
- **Flagged, not changed:** the thread's cards and the sheet keep **separate selections**. The thread's "Apply new changes (3)" counts the deck's picks, while the sheet starts at "0 of 4 selected". The scores also differ: the deck says 12% for Increase yellow and the sheet says 3%. Both come from different mock lists (O12).
- **Verified (402px):**
  - The thread has no filter in v2 or v3 (0 toolbars after opening the deck).
  - The sheet shows All 4 / Visual 2 / Sound 1 / Movement 1 / Selected 0. Visual shows Increase yellow and Art Deco. Selected is empty and offers Show all.
  - After two Adds, v2 shows "2 of 4 selected · ↑ up to 6% expected" and v3's summary says "You'll get 2 changes".
  - Typecheck clean; lint unchanged.
- **Revert:** `git revert --no-commit 8286ffb && git checkout HEAD -- docs/`.

### U046 — Promote U045 to production

- **Request:** "oke naikan ke prod ya" (2026-10-21).
- **What moved:** `web_prod` went from `2a2a376` (U044) to this log commit: U045 (the change filter moved into the "+" sheet, with the largest gain shown instead of a sum) plus its logs.
- **Production specifics:** pinned to v2, so production gets the v2 sheet with the chips and the "N of 4 selected · up to X% expected" line. A production-mode build compiled before the push. Version stays `0.1.0`.
- **Undo:** `git push --force-with-lease origin 2a2a376:web_prod`, only on explicit request.

### U047 — Design v4: first-run onboarding

- **Commit:** `720e50a` · pushed 2026-10-22 06:14:32 UTC · `web_app` + `admin_cms` · not on `web_prod` (production is pinned to v2, so v4 cannot show there until it is promoted as the production version, a separate decision)
- **Patch:** [patches/U047-720e50a.patch](patches/U047-720e50a.patch)
- **Request:** "buatkan v4 yang didasarkan dari v3. saya mau ketika user pertama kali login maka ada proses onboarding, tolong coba improvisasi UX dan UI nya untuk proses onboarding user nya. pastikan fitur itu cocok untuk kondisi yang kita punya sekarang."
- **Interpretation, read against "the conditions we have now":**
  - **First login means first sign-in on this browser.** There are no accounts, and sign-in deliberately does not persist (AuthContext), so "first" is recorded in localStorage (`aurelia.onboarding`). Once accounts exist this moves to the account (O13).
  - **Ask only what the app can use today.**
    - The goal becomes the first session's objective (`writeObjective`), so Progress and Insights measure against it.
    - The feeling, length, voice and sound become the first message to the cockpit, through the same `ask` path Home uses.
  - **Don't ask for what the app can't do yet:** no wearable pairing (Connect is mock, and the summary points to it for later), no notification permission, no profile photo.
  - **Never block intent.** Every step has Skip, and Skip saves what was answered. Someone who signed in to do something specific, such as sending Home's Ask, lands there after Skip. The last step offers "Continue where I was" whenever there was a destination.
- **Flow** (`pages/OnboardingPage.tsx`, route `/welcome`, full screen, RequireAuth, v4+ only):
  1. **Welcome:** "Welcome, Adam.", "three quick questions — about a minute", and how Aurelia works as three numbered steps (tell → it composes → every chapter adapts; numbered because it is a real sequence). "Let's begin".
  2. **Goal:** a single choice from six cards with icon, label and hint (Sleep better, Feel calmer, Clear my mind, Focus, Regulate my body, More energy). "This becomes your objective". Continue is disabled until one is picked.
  3. **Feeling today:** optional, up to 3, the same chips and sentences as Home (moved to `lib/feelings.ts`). "Not sure" is left out because it asks a question, which does not belong in a brief. With nothing picked the button reads "Skip this one".
  4. **Session style:** pre-filled with the demo's own defaults, so Continue is always valid.
     - Length 5 / 10 / 20 min, Voice Female / Male / No, Sound (multi).
     - "Mostly silence" is exclusive of the other sounds.
     - "Change later in Session settings".
  5. **Ready:** an editable summary (Goal / Today / Sessions; each row jumps back to its step) and **the first message, word for word** ("Create my first session: 20 minutes to help me sleep better. I'm stressed. Male voice, with nature sounds and healing frequencies."). It says the answers stay on this device and that a wearable can be connected later.
     - **Create my first session:** a fresh thread (no demo history), the draft named after the goal ("Sleep better v1.0"), and the goal written as its objective.
     - **Explore Aurelia first** / **Continue where I was:** go to the destination or Home.
- **UI:** a warm radial #FFF1DB wash, a progress bar of 4 segments (welcome has none), Back and Skip, one question per screen, and a fixed bottom primary (#331B04, h-52, radius 16). On desktop it is a centred 520 card.
- **Supporting changes:**
  - `lib/onboarding.ts`: goals, options, storage, the brief.
  - `lib/replies.ts`: a new first rule, `first-session`, which acknowledges the setup and proposes. Without it, the brief's "20 minutes" would have been answered by the duration rule.
  - `ChatPage.tsx`: `firstTitle` route state, applied after the fresh reset.
  - Sign-in and sign-up route a first v4 sign-in through `/welcome` with the destination.
  - Settings: **Replay onboarding** (v4).
  - `versions.ts`: the v4 entry. The v2 change list now describes the filter where U045 put it.
  - `CLAUDE.md`: a note on v4.
- **Verified:**
  - **402:**
    - First sign-in → `/welcome`; Continue is disabled until a goal is picked.
    - The full flow ends in `/chat` with an empty history: the brief as the user line, the `first-session` reply, then "Here is what I would put in it:" and the deck.
    - The answers are stored. A second sign-in goes straight to `/home`.
  - **Gated path:** Home Ask "I feel tense" while signed out → login → `/welcome` → Skip → `/chat` with the ask.
  - **Settings:** Replay → `/welcome`.
  - **1280:** the centred card.
  - **v3:** sign-in still goes to `/home`, with no onboarding.
  - Typecheck clean; lint unchanged.
- **Known limits:**
  - The answers do not yet change what the build contains, because the build is mock and always the same stand-in.
  - The `first-session` rule is web-only, so `mobile_app`'s shared rule set now differs by one (O7).
- **Revert:** `git revert --no-commit 720e50a && git checkout HEAD -- docs/`.

### U048 — Production-grade foundation (code quality, caching, tests, CI)

- **Commit:** `8bb282f` · pushed 2026-10-23 15:35:03 UTC · `web_app` + `admin_cms` · not on `web_prod`
- **Patch:** [patches/U048-8bb282f.patch](patches/U048-8bb282f.patch). It excludes `package-lock.json`; after reverting, run `npm install`.
- **Request:** "lakukan pengecekan ulang di staging… perbaiki secara code qualitynya, pastikan punya production grade, dan kalau ada library tolong di install karena kita mau jadikan ini AI product… cache management atau lainnya."
- **Interpretation:**
  - Keep the mock data. Make the plumbing the AI backend will use production-grade, and change nothing a user sees. The mobile layout is frozen, so pixel-identical screenshots are the acceptance bar.
  - "Re-check staging" means a full route-by-route check of a staging-mode build. The live staging site is not reachable from this environment.
- **Audit found:**
  - 41 lint warnings.
  - Raw `fetch` with no timeout or response validation (4 places).
  - Direct `localStorage` access in 19 places.
  - No server-state cache, no test runner, no CI.
  - Duplicated KV/scoping code in the three endpoints, where a malformed JSON body produced a 500.
  - Refs and the clock read during render.
  - Three screenshots committed to the repo root.
  - `/__demo/insights` overflowing to 914px at 402.
- **Installed:**
  - `@tanstack/react-query` (cache, de-duplication, retries, cancellation, polling, mutations).
  - `zod` v4 (runtime validation of every API response and stored value).
  - Dev: `vitest`, `@testing-library/react` + `dom`, `jsdom`, `@tanstack/react-query-devtools`.
  - Existing dependencies updated within range (React 19.3, lucide 1.61, oxlint 1.89, Vite 8.3). `npm audit`: 0 vulnerabilities.
- **New foundation (described in `CLAUDE.md` → "Engineering foundation"):**
  - `lib/queryClient.ts`: defaults, plus central error reporting with a `meta.reportErrors` opt-out.
  - `lib/http.ts` `requestJson`:
    - 10s timeout and caller cancellation, with old-Safari fallbacks.
    - Zod validation of the response.
    - `HttpError` with `status` (0 = network) and `.retryable`.
  - `lib/storage.ts`: nothing throws; JSON is validated with a fallback.
  - `lib/monitoring.ts`:
    - `reportError`, the seam for Sentry.
    - Global `error` / `unhandledrejection` listeners.
  - Error boundaries: root, plus a route-level one keyed on the pathname.
  - `src/api/config.ts`, `clicks.ts`, `annotations.ts`: schemas, fetchers, query keys.
- **Migrated:**
  - **Feature flags** run on `useQuery` (15s poll) and `useMutation` (Publish writes back into the cache). Same semantics: a viewer follows the server, a presenter keeps edits until Publish or Revert.
  - **Click insights** page and heatmap read through the cache.
  - The **tracker** posts through `requestJson`, and a burst of more than 200 events now drains every batch instead of waiting for the next tap.
  - **Annotations** validate what the unauthenticated endpoint returns and what is in storage.
  - All direct storage access goes through `lib/storage` (site lock, mute, notifications seen, design version, onboarding with a schema).
- **Serverless:** `api/_lib/kv.ts` shares the Upstash client (now with an 8s timeout), `scopedKey`, `parseBody` (malformed JSON → 400) and `noStore`. The three endpoints lost their copies. Verified by compiling to Node ESM and running the handlers; the `.js` import extension resolves.
- **Lint:** 41 → 0, and the lint script now has `--deny-warnings`.
  - Pure data moved out of component files: `chat/thread.ts` (messages, deck, drafts, version labels), `chat/addOptions.ts`, `demo/insights/stats.ts`.
  - Render-time `Date.now()` and ref reads moved to lazy state or effects.
  - The Player's check-in reset uses the adjust-state-on-prop-change pattern.
  - `useEffectEvent` for the ask reply.
  - The remaining route-state "door" effects are annotated with why they are effects.
  - Provider hooks are allowed in `.oxlintrc.json`.
- **Tests:** Vitest, 55 tests in 12 files covering:
  - feelings, onboarding (brief, its reply rule, storage), replies;
  - wellness analysis (derivations, thresholds, no duplicate helpers), version labels and rename;
  - the annotation .txt round trip (escaping, CRLF), storage, HTTP;
  - insights stats;
  - the KV scoping and `parseBody`, and the three endpoints (configured:false, 400 on malformed JSON, booleans-only config, invalid clicks dropped, 405);
  - the `SessionFeedback` component.
  - Test files sit next to their code. Endpoint tests are under `api/_lib/` because every file directly in `api/` becomes a Vercel route.
- **CI:** `.github/workflows/ci.yml` runs typecheck, lint, test and build on pushes to `web_app`/`admin_cms`/`web_prod` and on pull requests. Scripts `test`, `test:watch` and `check` were added, and `engines.node >=20.19`.
- **Bundle and repo:**
  - Vendor chunks `react-vendor` and `query-vendor` are long-cached across deploys.
  - Chunk warning limit raised to 600 because the only large chunk is the lazy three.js one.
  - Stray `drawer.png` / `notif.png` / `sessions-live.png` removed.
  - `/__demo/insights` grid fixed (`grid-cols-1`, `min-w-0`).
- **Staging re-check (staging-mode production build, served locally):**
  - **Routes:** 53 routes (consumer, auth, onboarding, wellness, player, admin, `/__demo`, a 404) at 402 and 1280, v2 and v4. Result: no page errors, no console errors, no error boundary, no empty screens, no horizontal scroll, after the insights fix.
  - **Before/after visuals:** 16 key screens at 402 and 1280 are **pixel-identical** (32/32).
  - **Flows:**
    - onboarding (first sign-in, skip with intent, replay);
    - the "+" sheet filter in v2/v3;
    - the player drawer, Feedback, Ask Aurelia and Settings rename;
    - the site lock and toggling a flag from `/__demo`.
  - `npm run check` and `npm run build` are clean.
- **Not done (flagged):**
  - No end-to-end suite yet (O14).
  - No error-reporting service chosen (O14).
  - The live staging URL could not be opened from here. Check that `/__demo` → This build shows `8bb282f` or later after the deploy.
  - Initial JS grew by about 35 kB gzip for TanStack Query + Zod; `zod/mini` is an option if that matters later.
  - `Permissions-Policy: microphone=()` in `vercel.json` will block real voice input when it arrives (O14).
- **Revert:** `git revert --no-commit 8bb282f && git checkout HEAD -- docs/ && npm install`.

### U049 — Offline support, and 404 for forced signed-out access

- **Commit:** `8a6f011` · pushed 2026-10-25 09:42:14 UTC · `web_app` + `admin_cms` · not on `web_prod`
- **Patch:** [patches/U049-8a6f011.patch](patches/U049-8a6f011.patch). It excludes `package-lock.json`; after reverting, run `npm install`.
- **Request:** "saya mau memastikan ketika tidak ada internet masih ada beberapa yang bisa dibuka, kemudian perlu ada halaman 404 jika user force akses page yang butuh login."
- **Interpretation:**
  - **Offline:** everything is bundled mock data, so the whole app can work offline after one visit, not just "some" pages. That makes it a service-worker job: cache the app, not only the data.
  - **404:** "force access" means opening a signed-in address directly (typed, pasted, bookmarked, reloaded) while signed out. A link tapped inside the app is normal use and keeps going to sign-in, otherwise every in-app link would dead-end on a 404. All versions, because this is a requirement, not a design experiment.
- **Offline (`vite-plugin-pwa` 2.0 + `workbox-window`, config in `vite.config.ts`):**
  - **Precache:** 122 files, about 2.6 MB. That is the shell, every route's code, CSS, fonts, bundled images and the manifest. The existing `public/site.webmanifest` is kept (`manifest: false`).
  - **Fallbacks and exclusions:** `navigateFallback` serves `/index.html`; `/api/*` and `/__*` are excluded. three.js (the off-by-default 3D network) is not precached; it is cached on first use.
  - **Runtime caches:**
    - Unsplash covers: CacheFirst, 300 items, 30 days. Covers not yet seen show the token gradient, as designed.
    - Lazy assets: CacheFirst.
    - **Session audio:** CacheFirst with range requests, because Safari will only play a 206. `UpdatePrompt` warms it with one full download once the worker controls the page.
  - **`OfflineBanner`:** a pill under the staging bar reading "You're offline — saved screens still work", then "Back online" for 2.5s. It is not tappable, renders nothing while online, and is ignored by click insights.
  - **`UpdatePrompt`:** registers the worker, checks for a new build hourly, and shows "A new version of Aurelia is ready · Reload · ×". It is `registerType: 'prompt'`, not auto-reload, so a deploy never cuts off a session someone is listening to.
  - **`vercel.json` CSP:** `connect-src` adds `https://images.unsplash.com` (the worker fetches covers) and adds `worker-src 'self'`.
  - The Vite option `advancedChunks` was renamed `codeSplitting`, which clears its deprecation warning.
- **404 (`auth/RequireAuth.tsx`, `pages/NotFoundPage.tsx`):**
  - A signed-out visitor on a protected route whose location key is `"default"` (the router's first entry, i.e. a forced address) sees the 404 page: "404 · Page not found · This page isn't available right now. If it's yours, sign in to open it." It has a **Sign in** button and **Back to Home**.
  - It neither confirms nor denies what is at the address.
  - Sign in returns to the address. Sign-in, sign-up and onboarding now keep the query string (`?v=…`).
  - Unknown URLs keep the plain 404.
  - Because sign-in does not persist, reloading a signed-in page also lands on this 404, and Sign in brings the user back.
- **Not covered:** `/admin` still has no authentication (P0, unchanged), so it is not behind this 404.
- **Tests:** `RequireAuth` (forced address → 404 with Sign in; an in-app link → `/login`) and `OfflineBanner` (silent online; offline → back online → gone). 59 tests total.
- **Verified in a browser (staging-mode build, real service worker, network switched off):**
  - The worker controls the page after the first visit.
  - Offline, reloading `/home` works with the banner, and a hard load of `/explore` works.
  - Signing in offline works.
  - 13 routes in-app offline (explore, chat, sessions, session detail, player, wellness, analysis, progress, settings, session settings, notifications, help, admin) render without errors.
  - The Mulish font loads offline. Session audio plays offline and answers range requests with 206.
  - "Back online" appears.
  - **404:**
    - 4 protected addresses at 402 and 1280 show the 404 with Sign in; an unknown URL shows the plain 404.
    - Sign in returns to `/play/dolphins-frequency?v=v2`.
    - A Home card link while signed out goes to `/login`.
  - **Update:** a rebuild triggered the toast; Reload moved the page onto the new build.
  - Full 53-route smoke test (v2/v4, 402/1280): no problems.
  - `npm run check` is clean.
- **Noted:** `npm audit` shows 3 high findings in dev-only `@figma/code-connect` (bundled zod 3). They are not in the app bundle; `npm audit --omit=dev` = 0.
- **Revert:** `git revert --no-commit 8a6f011 && git checkout HEAD -- docs/ && npm install`. Note that a reverted deploy still leaves the old worker in browsers until it updates. A self-unregistering `sw.js` would be needed to remove it immediately.

### U050 — v4: first-time fixes from the retention simulation

- **Commit:** `ae75233` · pushed 2026-10-26 00:05 UTC · `web_app` + `admin_cms` · not on `web_prod`
- **Patch:** [patches/U050-ae75233.patch](patches/U050-ae75233.patch)
- **Request:** after J039 ("fitur apa yang harus kita refine?" → five features, "itu sudah ada di v4?" → no), "oke update saja di v4 deh".
- **Interpretation:**
  - The J039 recommendations go into **v4**, not a new v5, as the owner chose.
  - v1–v3 and production (pinned to v2) are unchanged. The v4 screens are mobile screens, so this is an explicit mobile change for v4 only.
  - Scope is the five features from the summary (R1, R2, R3, R5, R6, R7, plus a minimal R8) and the small ones (R4, and R9's Connect).
  - The Sessions and Notifications empty states (rest of R9) and the second-goal invite (R10) are partial or left for later.
  - Sign-in persistence (decision D2) is **not** changed. The journey lives in `localStorage` like onboarding, which is what lets tomorrow's visit find yesterday's chapter after signing in again.
- **What changed (all `useUiVersion() >= 4`):**
  - **R1 Their words** (`OnboardingPage`, `lib/onboarding.ts`, `chat/firstSession.ts`):
    - A sentence typed on Home before sign-in pre-fills the goal and feelings (`inferFromWords`).
    - Welcome goes straight to the summary ("Got it, Adam. Read from what you wrote"), and the brief carries "In my words: “…”".
    - There is one button, **Build my first session**; "Continue where I was" is hidden when they arrived with words.
    - Skip sends their words to a fresh thread.
  - **R2 Own thread** (`ChatPage`):
    - Bare `/chat` on the untouched demo thread resets to an empty thread of their own, whichever door they used. A fresh thread is named after the goal ("Sleep better v1.0"), "My first session v1.0" without one, and "New session v1.0" after the first.
    - A first message no rule recognises gets the first-session reply instead of "noted for the next revision".
  - **Free limit:** only sends after the first build count.
  - **R3 Goal deck** (`chat/firstSession.ts`, `ChatSessionContext` `deck`/`replaceDeck`, `ChatMessageItem` `recommendations` prop):
    - Three changes per goal (sleep, calm, clarity, focus, regulate, energy), with voice items dropped for "no voice" and sound items for "mostly silence". A "no spiritual/frequencies" request filters frequency items.
    - No invented "Improve Score" (`Recommendation.improveScore` is now optional). Titles are kept within 13 characters so the folded deck does not clip them.
    - The composer chips follow their choices (`suggestionsFor`): no "Make it longer" after 20 min.
  - **Auto-build:** onboarding's button builds as soon as Aurelia has proposed (`firstSession` route flag).
  - **Journey** (`lib/journey.ts`): the first build of an own thread starts a 5-chapter journey: goal, name, slug and check-ins, plus a reminder time once one is set.
  - **R5 + R6 + R8 Player** (`ChapterCheckIn`, `PlayerPage`):
    - The journey's session played as a build opens on "Chapter N · your starting point — How do you feel now?" (five faces) instead of the demo analysis.
    - After answering: "Chapter N+1 is ready tomorrow (night)", then **Remind me at 22:30** (default per goal, editable). This downloads an `.ics` that repeats daily for the chapters left, with an alert.
    - A 5-dot track. From two check-ins on, each answer is drawn as given.
    - After five chapters: "Start on another goal".
  - **R7 Home** (`NextChapterCard`, `HomePage`): signed in with a journey, Home leads with "Tonight · Sleep better — Chapter N". It says why ("last time you felt pleasant, this chapter keeps what worked"), shows Play, the reminder line and the track. The promo banner, the Adaptive Wellness grid and the closing CTA are hidden for signed-in users.
  - **R4 Quick Start:** Play plays a catalogue session of that kind in place, before sign-in (the floating player shows it), and the icon turns to Pause.
  - **R9 Connect:** all six sources start off (`defaultConnections(allOff)`).
  - **Settings:** Replay onboarding also resets the journey.
- **Tests:** `chat/firstSession.test.ts` (deck per goal, preference filters, no scores, title length, chips never undo a choice and reach a reply rule, inference) and `lib/journey.test.ts` (persistence, reset, schema rejects an edited record, reminder default, ICS start/repeat). The onboarding brief is now tested with their words. 74 tests total.
- **Verified in the browser** (production build, 402 px), re-running the J039 personas:

  | Persona | Before | After |
  |---|---|---|
  | Maya | 14 taps to the player | 5 taps. Summary pre-filled from her words; built "Sleep better v1.0" (Slow breath, Warm dim, Voice fades); check-in; `.ics` downloaded; Home shows "Sleep better — Chapter 2". |
  | Sari | 13 taps | 6 taps |
  | Tom | 15 taps | 6 taps |
  | Raka (explore first) | lands in the demo thread | own "Feel calmer v1.0" thread with the calm deck; Connect shows 0/6; check-in on the player |
  | Dewi (skipped onboarding) | "Sleep meditation v1.3" and the limit after one message | "Regulate my body v1.0" from "body scan"; first-session reply; no limit |
  | Leo | — | Quick Start Play plays Clear Skies on Home |

  - 53-route smoke test (v2/v4, 402/1280): no problems.
  - v3 `/chat` still opens the demo conversation.
  - Desktop 1280: Home card and player check-in checked.
  - `npm run check` and the build are clean.
- **Not done / follow-ups:**
  - Stories for `ChapterCheckIn` and `NextChapterCard` on `storybook`.
  - Sessions and Notifications empty states for a new user.
  - Analytics and My Wellness are still mock.
  - Replies after the first message are still keyword rules (mock AI).
- **Revert:** `git revert --no-commit ae75233 && git checkout HEAD -- docs/`

### U051 — v4: simplification D1–D7 (J038)

- **Commit:** `e826b7b` · pushed 2026-10-26 01:40 UTC · `web_app` + `admin_cms` · not on `web_prod`
- **Patch:** [patches/U051-e826b7b.patch](patches/U051-e826b7b.patch)
- **Request:** "Phase D1 - D7 lakukan saja dan apply di v4 ya. jangan sampai mengotori v2 (saya rasa yang terakhir)".
- **Interpretation:**
  - Every decision is taken as proposed in the J038 plan, and applied to v4 rather than a new v5, as asked. That includes Phase 0, which the plan had for all versions: it is v4-only here so v2 stays untouched.
  - D3: Data sources go under Progress (the plan's recommendation).
  - D6 scores: one score per change, the per-change figure from the "+" sheet (Increase yellow 3%, Less movement 6%) rather than the deck's flat 12%; a proposal the sheet does not list keeps its own.
  - D7, the Figma pass, cannot be done from code: the screens are built from the plan's drafts with existing tokens, and a designer's pass is still open (O16).
  - "Saya rasa yang terakhir" is read as "v2 is the production one", which is right: production is pinned to v2.
  - Changes below `lg` are an explicit mobile change for v4.
- **What changed (all `useUiVersion() >= 4` unless noted):**
  - **D1 Four tabs** (`components/ui/TabBar.tsx`, `AppLayout`, `versions.css`):
    - A bottom bar below `lg` with Create, Discover, Progress and Me. Me has an unread dot.
    - It is hidden in the cockpit. The player is outside the layout.
    - Every `aria-label="Open menu"` button is hidden in v4 (CSS scoped to `data-ui-version='4'`). The chat's menu button becomes **Back** to Create (`ChatHeader` `onBack`).
    - Bottom bars and the floating player sit above the bar (`data-tabbar`, `data-floating-card`).
    - The desktop sidebar lists Create, Discover, Progress and Me (Profile renamed Me, moved last); "Latest" becomes "Recent".
  - **Create** (`HomePage`, signed in): no header row. NextChapterCard, Ask with feeling chips, **Recent** (mobile; the sidebar has it on desktop), and one shelf, "For you, from the community". Quick Start and the live map are gone for signed-in users; visitors keep Quick Start, which plays per U050.
  - **Discover** (`ExplorePage`): titled Discover. Quick Start and Recently played are removed. Live sessions, community, creators and the challenge stay.
  - **D3 Progress** (`WellnessPage`): titled Progress, with tabs **Your goals** / **Data sources**.
  - **Me** (`ProfilePage`, own profile): titled Me. The My Sessions / Recreated grid and the gear are replaced by rows: Library, Credits & plan (1,323), Notifications, Invite a friend, Settings, Help. Other people's profiles are unchanged.
  - **Library** (`SessionsPage`): titled Library, with **Created** / **Played**. Edit and Delete only on your own sessions (Phase 0 bug).
  - **D4 Coins:** `CoinPill` renders nothing in v4 unless `always`, which only Invite and the challenge pass. The balance otherwise lives in Me → Credits & plan.
  - **D5 Insights retired:**
    - `/progress/:slug` redirects to `/session/:slug`, or to `/wellness/analysis/:id` for `?tab=insights` when the session has an analysis.
    - The chat menu reads **Session details** / **Edit session**.
    - Others' player sheet is author, title, summary, tags, then **Recreate this session** and **Session details**. The two chat chips, the stats, three cards forking other sessions and the Details card are gone. Your own sessions keep the U050 check-in.
  - **D6 One list** (`chat/addOptions.ts` `asOptions`, `AddSheet` `suggestions`, `ChatPage`):
    - The folded deck opens the "+" sheet, whose first section, **Aurelia suggests**, holds the thread's proposals already picked.
    - One selection: deck items toggle `applied`, others `addPicks`, and Apply builds both.
    - One score per change. The deck never lays out its scored cards in v4. Chips stay as quick replies.
  - **Phase 0:** notification date filters removed (the list keeps its headings); Session settings is titled **Edit session**; D2 was already in U050.
  - **Picker:** the v4 "what changes" text in `versions.ts` now lists U050 and U051.
- **Tests:** `asOptions`, two tests: the sheet entry wins, and a goal deck gets kinds with no invented score. 76 tests total.
- **Verified:**
  - **v2 and v3 unchanged:** 22 routes × 402/1280 × v2/v3 = 88 screenshot pairs, pixel-identical between the build before (`e9d0dca`) and after.
  - **v4 at 402:** every new screen captured.
    - Create, Discover, Progress, Me, Library, Notifications and Edit session all show the tab bar.
    - `/progress/dolphins-frequency` lands on Session details.
    - Others' player sheet shows one Recreate.
    - A catalogue chat folds its deck, which opens the sheet with the three suggestions picked (3%, 6%, 12%).
  - **v4 at 1280:** the sidebar reads Create, Discover, Progress, Me.
  - **Regression:** the U050 Maya flow is unchanged (5 taps to the player, check-in, `.ics`, next-chapter Home).
  - The 53-route smoke test (v2/v4, 402/1280) found no problems. `npm run check` and the build are clean.
- **Not done / follow-ups:**
  - D7, the Figma pass, for the tab bar, Me rows, Recent and the Library chips.
  - Storybook stories for `TabBar`, `ChapterCheckIn` and `NextChapterCard`.
  - The Flutter client follows once agreed.
  - Me's avatar is the photo placeholder offline (Unsplash).
- **Revert:** `git revert --no-commit e826b7b && git checkout HEAD -- docs/`

### U052 — Production shows v4

- **Commit:** `399d87a` · pushed 2026-10-27 UTC · `web_app` + `admin_cms`, then **`web_prod` fast-forwarded** to the same commit
- **Patch:** [patches/U052-399d87a.patch](patches/U052-399d87a.patch)
- **Request:** "oke sekarang yang v4 naikan ke production ya."
- **Interpretation:**
  - Production moves from design v2 to v4 (`PRODUCTION_VERSION` 2 → 4).
  - `web_prod` is fast-forwarded to `web_app`, so everything staging had beyond `1fa7d83` reaches production too: U047–U051 and the J038/J039 documents.
  - `package.json` stays 0.1.0, because nobody asked for a new release name. The commit is the identifier, as CLAUDE.md says.
- **Changed:**
  - `src/versions/versions.ts`: `PRODUCTION_VERSION = 4`, with comments updated.
  - `CLAUDE.md`: "pinned to v4 since U052".
  - `ProfilePage`: `BuildBadge` at the foot of Me in v4, below `lg`. The drawer that carried it on mobile is gone in v4, so production on a phone had no way to say which build it was.
- **Verified** with a production-mode build (`VERCEL_ENV=production`, `VERCEL_GIT_COMMIT_REF=web_prod`) at 402 px:
  - `data-ui-version="4"` even with a stale stored choice of `2`.
  - No staging bar.
  - The production password is the gate; the staging one is rejected.
  - Tab bar shown, menu buttons hidden.
  - Typed on Home → sign in → `/welcome` → "Got it" summary → Build my first session → player check-in → `.ics` downloaded → Home "Sleep better — Chapter 2".
  - The Me badge reads "Production · 0.1.0 · <sha>".
  - No page errors. `npm run check` is clean (76 tests).
- **Revert:**
  - Production only: set `PRODUCTION_VERSION = 2` on `web_app`, then fast-forward `web_prod` again.
  - Or revert this commit: `git revert --no-commit 399d87a && git checkout HEAD -- docs/`.
  - `web_prod` must never be reset backwards with a force push.

