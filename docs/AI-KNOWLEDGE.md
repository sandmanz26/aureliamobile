# Aurelia — what an AI working here should know

**Covers up to J324** · updated 9 Dec 2026

The short, current working knowledge for any AI (or developer) picking this up.
Read this, then `docs/HANDOFF.md` ("Start here for a new agent", then §4 for
the state now). History lives in HANDOFF §17, `WORK-JOURNAL.md`,
`UPDATE-LOG.md`; engineering conventions in `CLAUDE.md`.

## 0 · Standing rules (deduplicated, current)
- Readiness has two headlines (U235, J324): model thinking readiness (`r.thinking`, `READINESS_CONFIG.thinking` weights: AKP base, StateFlips, personas, AI Judge, recommendation, simulator, brain design) and production readiness (`r.real`, the real side without the knowledge base, re-weighted). Never let a part count in both; `brainReadiness.test.ts` checks it. Config v3: thinking 65, production 2, design 49.
- Admin density (U235): use READ (sections 24/32, card p-16, heading over `READ.rule`); admin.css caps page gaps at 24/32 inside admin `<main>`. Admin menu is two levels only, every item has an icon in ITEM_ICONS; no dividers.
- Roadmap proposal (U232, J321, staging only, `RELEASES.roadmap`; asked for by the product owner for the business owner): /admin/roadmap, data in `src/admin/data/roadmap.ts`, markdown `docs/research/aurelia-roadmap-proposal.md` (keep both in step). Phases 0–3: 8–12 / 8–12 / 12–20 / 26–52 weeks from 14 Dec 2026; gates at wk 8–12, 16–24, 28–44, 54+; seven worst-case branches (backend late → hosted stack; suppliers → generated-audio fallback; safety → pause, sleep only; retention → extend pilot; CAC → B2B; funding → hold at pilot scale; no pay → free tier + employer seats). `FUNNEL_TARGETS` must equal the Business funnel's (test). Timeline bars must fit their label (test: 7 px a char, 20 px a week). Decisions D1–D7 wait on the business owner.
- Remind the product owner about the lead's Figma design patterns (deferred, J311).
- Design v8 (U222, J311, staging only, `RELEASES.uiV8`; A93/A95): the business owner's Wrapped concept. `src/lib/journeyStory.ts` is the one source of the story and deck figures (whole numbers, shares to 5%, never a decimal on a consumer screen). `CoachPlannerV7` and `DataSourcesV6` take `simple` for v8 rather than forking. Every version from now carries `src/versions/v8Features.ts`-style wiring: feature → Product metric → assumed uplift → brain target (from `brainMetrics()`), with the targets checked by a test; check-in rate and share rate have no brain target yet. v8 CSS is `:root[data-ui-version='8']` only; a v9 that keeps it must widen those selectors.
- Update brainReadiness config (judgements, weights, history) whenever the AI brain changes (v3 since U235); the product owner will ask. AI brain → Dashboard (U226, J315, staging only, `RELEASES.brainDashboard`) reads `src/admin/data/brainReadiness.ts`: facts from the modules + `REAL_WORLD` (real users, connected suppliers, backend hours: all 0), `READINESS_CONFIG` v1, `READINESS_HISTORY` (the test fails until its last entry matches the computed scores). v1: real 4, design 49, Prototype.
- AKP readiness (U233, J322) means readiness for the backend team to consume the AKP base, never human validation: the business owner will not do reviews, so review status and evidence level must never be scored, nor be a blocker or a lever. `src/admin/data/akp3/backendReadiness.ts` computes ten checks from the AKP 3.0 rows (84 today: JSON contract 0, chapter data 51, orphans 91, the rest 100); it is the Knowledge base dimension's real side (`akpBackendScore` fact). When a JSON export or schema of the AKP rows is added, flip `AKP_CONTRACT` and append a `READINESS_HISTORY` entry. Review, evidence, safety list and chapter content are a collapsed "Validation checklist" on the Dashboard, information only. Readiness model v2: real 14, design 49.
- Admin type scale (U231, J320): Source Sans 3 stays (decided over Mulish for density and tabular figures). Use `READ` (type.ts): h1 32/40, h2 22–24, h3 18, body 16/1.6, caption 14, eyebrow 12px small caps (the only 12px text). In `.adm-root`, text-11/12 render 13px; write explicit px (`text-[14px]`) in new admin code so sizes read as rendered. Drawers take `icon` (40px) and `meta`; give every drawer an icon. AKP readiness on the Dashboard is `akpReadiness()`: it shares the Knowledge base dimension's score, so never add it to the total.
- v8 "For you" stack (U230, J319): `RecommendDeckV8` renders the top card and up to three real cards in one list keyed by item (depth = position behind the top), so a swipe animates the next card forward; offsets/tilts in `stackTransform`, shadows in `.v8-stack-layer`. The stack is shifted 16px left to fit 402px; keep the controls on screen when changing heights.
- v8 Aurelia story style (U229, J318; replaced U228's Wrapped look after "replicates Spotify too much"): keep the Wrapped *interaction* (story cards, big numbers, collectible flip cards, swipe/tap, share), never its *look*. `CollectibleCardV8` is the one collectible flip card: espresso `.v8-card-body` with a gold hairline, gold-foil `.v8-foil` top ribbon (Aurelia mark, label, phase chip with token dot: Mood red-300, Habit amber-400, Skill green-300, power). Backgrounds are `.v8-aur` + a sky (`.v8-sky-dawn|amber|rose|dusk|night|gold`); the `::after` is the constellation motif (tiled gold SVG, masked away from the centre). Type: `.v8-num` (wght 850 via font-variation-settings, since faces stop at 600 in `index.css`; -0.01em), `.v8-soft` (300), `.v8-caps` (gold small caps). Pills: `.v8-cta` (brand gradient, espresso ink), `.v8-pill-quiet` (cream, gold hairline). Do not bring back iridescent bands, vertical band text, rainbow rings, violet/mint neon, grain or -0.045em poster type; the do/don't list is in `docs/research/v8-wrapped-roast.md`.
- API Hub v5 (U225, J314) is the bar for "breathing" admin pages: title + one line (≤ 12 words), a visual summary (tiles with icon, one accent per item, a 40px number, one small line), every other detail in one drawer whose views nest (Back button, `data-drawer-back`) or in an "i" pop-over; at most 2 lines per element; target < 60 words above the fold at 402px (measured on `main`). Task accents: script s1, voice s5, music s6, image s4, video s2, analysis s3, embeddings ink-2; function dots: wellness s3, brand s6, product s1, business s4, analysis s5. `readPass.test.tsx` opens every door.
- API Hub v6 (U227, J316) supersedes v5 as the bar for admin overview pages: the product owner found v5 "too simple" with boxes "too big, especially on web". Middle ground: compact tiles (~200–240px wide, 32px icon, 16px title, 24px count, 2–3 short informative lines), then a readable grouped table shown by default whose rows open the drawer, sections ~32px apart. Text is fine; oversized boxes are not.
- API Hub v5 (U225, J314) was the bar for "breathing" admin pages: title + one line (≤ 12 words), a visual summary (tiles with icon, one accent per item, a 40px number, one small line), every other detail in one drawer whose views nest (Back button, `data-drawer-back`) or in an "i" pop-over; at most 2 lines per element; target < 60 words above the fold at 402px (measured on `main`). Task accents: script s1, voice s5, music s6, image s4, video s2, analysis s3, embeddings ink-2; function dots: wellness s3, brand s6, product s1, business s4, analysis s5. `readPass.test.tsx` opens every door.
- Admin reading pass (U224, J313): new or reworked admin pages use `src/admin/components/read/` (`READ` scale, `ReadPage`, `Section`, `KeyFacts`, `ScanList` → `DetailDrawer`, `Disclosure`): summary first (3–4 key facts, one plain sentence), then scannable rows; long text goes into a drawer or disclosure, never deleted, and a test proves every old field is reachable (`readPass.test.tsx`). Done: API Hub, Dictionary, Personas. Next, by words on the page: AKPs, Big picture, Chapters, Buyer agent, AKP proposal 2.1, Command Center, AKP Insights, Cockpit rules (`docs/research/admin-reading-roast.md`). The admin renders in Source Sans 3 (index.css), not Mulish: `text-15` is 16px there.
- StateFlip depth (U217, J304, staging only, `RELEASES.stateFlipDepth`; A3/A52/A31 on staging): `src/admin/data/stateFlipDepth.ts` is views over the one model, never a second model: `trajectoryView` (any StateFlip, sliders start/minutes a day/days a week/tier), `chapterEconomics` (cost per chapter at its own minutes, uplift, phase cost per point), `versionCompare` (today vs the repetitions proposal: same chapters/cost/lift, only days move), `metricLinesOverTime` (chapters or calendar weeks). `stateFlipDepth.live.test.ts` snapshots the live outputs: if it fails, a live number moved, so find out why before updating the snapshot. UI in `pages/lab/FlipDepth.tsx`; StateFlips tabs are URL-driven (`?tab=detail&view=any&flip=`). Non-sleep StateFlips start at their group's middle person and are labelled "no AKP plan per chapter". Two cost-per-StateFlip figures exist on purpose: at 3–8 min chapters (sleep $17.65) and the model's 10 min (sleep $26.46); always say which. Two "within 8 weeks" shares too: 23% at 15 min a day vs 31% at each person's own pace.
- AKP 3.0 (U223, J312, staging only, `RELEASES.akp3`) is the final AKP structure and the one AKP view on staging: `src/admin/data/akp3/akp3.ts` (view, never mutates `akps.ts`; test proves it), `display.ts` (`shownId`/`shownName`: 3.0 under the flag, 2.1 off). Tiers: core 1,549 (chapter 20, route 625, workbook-wired 599, chapter kit 285, function floor 20) / extended 1,415 / dormant 1,094 (superseded 34, orphan 383, unused media 677). Evidence 0 / 1,589 / 2,469: 0 AKPs cite a study; the `signal` field is a measure plan (253 distinct texts), never call it evidence. Ids frozen by `akp3Fingerprint` (pinned): a change to the AKP data that moves ids must update the pin deliberately. Red team: `docs/research/akp-red-team.md` + `akp3/redTeam.ts`. Old proposal pages stay in code for production.
- AKP Explorer (U218, J305, staging only, `RELEASES.akpExplorer`; A37): /admin/akp-explorer, data in `src/admin/data/akpExplorer.ts` (reads only, never mutates AKPs). Graph explorer reuses `AkpGraph` (new optional props `followPath`, `caption`, `minimap`, `listLimit`; defaults keep /admin/akps as it was) and draws a connected slice of ≤ 60 AKPs (`graphSlice`, fan-out 6, so hubs like Wellness Outcomes do not make a star). Usage = StateFlips an AKP serves (`flips`); underused = media AKP serving ≤ 1 StateFlip and in no planned sleep chapter; evidence = the `signal` field. Health levels: good at 0, warning ≤ 5%, critical above; review stays critical while 0 are reviewed. History: 1,046 (first draft, from the log, not recomputable) + 2,060 + 737 + 215 = 4,058; `catalogueDiff` compares coreAkps (28 Nov) / baseAkps (4 Dec) / akps (today). Headline health: 2 good, 1 warning, 5 critical; orphans 383, media AKPs unused 1,042 (all 737 PathAtlas rows serve no StateFlip), names over four words 1,022, duplicates 4, no evidence 1,779, reviewed 0. Colours: media as AKP Insights, layers as proposal 2.1; shape = layer in the graph.
- Next steps toward market fit (U216, J301; A89, O58): `docs/research/next-steps-ai-brain-admin.md` is our position: the model has gone as far as a model can; freeze new simulation versions; build the thinnest real loop (admin auth P0, minimum backend with consent/check-ins/exposure log/payments, real session production with human spot-check, safety layer, ISI + PHQ-4) in weeks 1–4; pilot 60–100 people on sleep + one employer cohort (30–50) in weeks 5–10; decide in weeks 11–12 on preset rules (Sean Ellis ≥ 40%, week-4 retention ≥ 25%, ISI −6 in ≥ 50% of completers, ≥ 15% pay, zero safety misses). Wellness-only claims, never medical. A simulated "very disappointed" (43%) is not evidence. The AI Judge learns the slot-selection policy, not the LLM; AKP-level credit needs several cohorts. Maturity scores and targets live in the report JSON's `nextSteps` (assessment, labelled ours).
- AKP 2.1 report (U214, J299; rebuilt U216, J301): `docs/reports/2026-12-05-akp-2-1-report.pdf` (24 pages since U216: + AI suppliers per function, re-plan planned path, closing "What comes next" section) + `.html`. Music default is the same everywhere: generated music with a commercial licence (MED-3, HUB-1, HUB-3, the report, the API Hub default Stable Audio), built by `scripts/report/build-akp-2-1-report.mjs` from `scripts/report/akp-2-1-data.json`. The JSON is computed from the data modules by a temporary vitest extractor (it must sit inside `src/`; delete it after) and a slimming step; the generator never types a figure in. A PDF for the business owner addresses him as "you", carries no U/J ids, file paths or the site-lock password, compares like for like (buyer v2 975 vs v3 1,000 shown as shares) and is checked page by page as PNG (`--png DIR`). Playwright: `import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'`; Mulish embedded from `public/fonts/mulish-variable.woff2`. Persona set v4 has 15 life situations (the code and every doc say 15; an early brief said 16).
- AKP Insights (U213, J298, staging only, `RELEASES.akpInsights`; A84–A86 draft on staging): /admin/akp-insights, data in `src/admin/data/akpInsights.ts`. It adds no model: outcome = `sleepTime()`/`chapterTotals()`/`sleepFlip()`, chapter uplifts = `sleepChapterPlan()`. The only new thing is the attribution rule `ROLE_SHARE` (lead > support > voice/music/image, by phase; video 0), labelled Modelled until check-ins; tests pin that it sums to each chapter's uplift and to the 60.7-point lift (25 → 85.7). Euros use `EUR_PER_USD` 0.86 (assumption, labelled). The business owner's example (150 min, 24 days, 33 chapters, €25) is shown beside ours, never tuned to. Network layout is computed (column = phase of the AKP's mean chapter), not simulated; synergy pairs = co-used pairs where the plan keeps one AKP into the next phase and drops the other. Only sleep has AKPs per chapter: add a StateFlip picker only when another StateFlip gets a chapter AKP plan. The AI Judge is a future backend component; say so.
- /simulator (U210, J294, both sites, `RELEASES.simulator`): the pitch page for clients and investors. Secret by not being linked: never add it to a menu, sidebar, drawer, wiki, search or the admin nav; it stays behind the site lock and noindex. Data in `src/simulator/cases.ts` (cases, steps) and `system.ts` (nodes, edges, computed layout); every number must come from the model modules (chapters, stateFlips, costModel, livePlan, audienceCnn, b2b2cReport), tested. Non-sleep StateFlips have no per-chapter AKP plan, so their cases name the method (the StateFlip need), not lead AKPs. If the model changes, the page follows; never type a figure in.
- Standing rule (product owner, J284): when acting on the business owner's feedback, do not just place things: reconsider each element as head of product, design, wellness, marketing, analysis and AI engineering. Every element must earn its place, comparisons must be like-for-like, and numbers must match their labels.
- Persona set v5 (U206, J289, staging, `RELEASES.personasV5`): `personasV5.ts` makes 1,000 people FROM his 195 Audience CNN clusters (assumption, AUD-1 open: clusters are the targeting layer above). Each borrows a v4 person as its body; never fork the v4 identity model, condition it. Allocation and the onboarding placement rule (three-answer profile per type + `TYPE_PRIORITY`) are ours: if his placement logic arrives, replace `TYPE_PROFILES`/`placeType` and keep the round-trip test. Drafted states and fallback StateFlips are "ours"; keep the his/ours/computed tags. Buyer agent v2 still draws cluster × v4; switching to v5 is a buyer agent v3. "What changed from v4" must keep the same measures on both sides (v4 shows "not carried" where it has none).
- AKP proposal 2.1 since U207 (J290): the section titles ARE the answers to the business owner's five questions (no Q&A cards), every number in a title read from the data; one colour per concept (GROUP_FILL for functions, LAYER_COLOR per universal layer, diff pills, phase colours in the example script) and a Lucide icon per section, function, media type and build step; long text goes behind More. Keep that when editing it.
- AKP proposal 2.1 since U205 (J284): no Q&A block; before → after is drawn from `structure21()` in 2.0's own frame (26 → 39 dimensions = 26 − Business 5 + 18; + Sub-branch level; Person context stays under Analysis as in 2.0). Build and Defaults are reference sections below, not part of the diff.
- Admin audit (U204, J283, `docs/research/admin-audit-2026-12-04.md`): reader text carries no U/J/O ids or file names (the asks tracker strips them with `withoutIds`; the brief keeps them); "reviewed" means status reviewed/approved, never a superseded draft; Wellness counts include Identity (2,338) wherever the universal naming is meant; operations pages say sample data in Help (`SAMPLE_PAGES`); a new report goes in NAV2, not only the old NAV. Open: O57.
- AKP proposal 2.1 (U199, J275, staging, `RELEASES.akpProposal21`): /admin/akp-proposal-2-1, data in `akpProposal21.ts`. Version pages stay side by side (1.0, 2.0, 2.1); 2.1's BEFORE is 2.0's AFTER via `Proposal2Structure` in `akpProposalParts.tsx`, so never fork it. The 18 Business dimensions are OUR draft (his prototype's 18 are Product's); replace them when he sends his list. Defaults on the page must come from OPEN-QUESTIONS.md and drop out once decided.
- Buyer agent versions (U197, J270, staging, `RELEASES.buyerAgentV2`): v1 = tests 1–9 (`buyerRunV9.ts` and earlier), frozen and pinned in `buyerAgentV2.test.ts`; v2 = `buyerAgentV2.ts`, cluster × persona buyers on the one StateFlip model, chapter time, Buyer StateFlip states (AE rows), competitor anchors. A new model is v3: add a row to `BUYER_AGENT_VERSIONS`, a new module, keep v1/v2 runnable, and label every constant ours or source. Simulated v2: 30% buy, $70/yr best, B2B2C best offer; "not in my language" is the top objection (the app is English only).
- Shared branch ref trap (J270): several agent worktrees and the main checkout share the `web_app` ref, so a commit made from an index based on an older HEAD silently reverts others' commits. Work on your own branch and merge origin before pushing.
- Command Center (U198, J271, staging, `RELEASES.commandCenter`; A49): /admin/command-center, logic in `commandCenter.ts`. Exact subset search over the AI brain's 13 features (not greedy, so it is monotonic in budget from 2 up; the safety floor is taken first). AKP link = PR- screen AKPs (8 screens, suffix -ONB/-CRT/-PLY/-LIB/-PRG/-ME/-PAY/-CHK) + the sheet AKP each applies + chapter or goal AKPs per StateFlip. Always say "simulated"; state his 10,087 beside our 4,058. Review is the bottleneck.
- The `web_app` branch ref can move under a worktree (another agent commits to it): work on your own branch name and check `git show --stat` before logging.
- API Hub (U196, J269, staging, `RELEASES.apiHub`): /admin/api-hub reads the Cost report's `SUPPLIERS` (never copy them) plus analysis/embeddings in `apiHub.ts`. "In use" = the Balanced preset's default; no supplier API is integrated anywhere. The AI-model tournament (A47) there is a simulation: quality scores are assumptions, cost score uses a 1¢ floor so a free arm does not zero paid ones; a real tournament needs the backend and users. Label every figure list price / assumption / computed.
- Competitors (U195, J265, staging, `RELEASES.competitorsReport`): /admin/reports/competitors reads `competitorsReport.ts`, which must match `docs/research/competitors-calm-headspace-wakingup.md`; competitor figures are their claims or analyst estimates, label them so. Headline: they sell a library, we sell a StateFlip; they are ahead on content, evidence and B2B.
- Google Analytics (A14, J265): none in the app. Recommendation is GA4 only on landing pages for acquisition, behind consent; therapeutic data never goes to Google. The CSP is in static `vercel.json` shared by both sites, so a GA tag cannot be "enabled only when set" without splitting it: do not add a loader until the business owner decides property, consent and pages.
- Open questions for the business owner (J268): one file, `docs/OPEN-QUESTIONS.md` (58 questions, top 5, WhatsApp block, coverage of his workbooks). Add new questions there and drop answered ones; do not scatter them. His 1 Dec naming answers reserve "Stage" for compute stages 1–3 and put Marketing in its own function, which conflicts with later asks: ask, do not assume.
- Two agents can share one working tree: the other agent's `git add` may sweep your files into its commit (U194 took most of U195). Commit your files promptly and check `git show --stat` before logging.
- Audience CNN (U194, staging, `RELEASES.audienceCnn`): the business owner's persona hierarchy (segment → type → cluster → behavioural states → onboarding/scripts) sits on top of /admin/personas. His rows come only from `scripts/audience/extract.py` (re-run it, never hand-edit `generated/audienceSource.ts`); every mapping we add lives in `audienceCnn.ts` and must stay labelled "ours, to review". His sheet repeats 20 cluster names and its onboarding ids do not match its Segments tab: asked, not fixed.
- VersionTag (U194, staging, `RELEASES.elementVersions`): PageHeader shows the route's version chip from `src/admin/data/elementVersions.ts` automatically (`version={false}` hides it, `version="key"` picks a section). When an update changes a listed page, add a line at the top of its history in the same commit.
- /admin/big-picture (U191, staging, `RELEASES.bigPicture`) is the visual answer to the business owner's vocabulary; keep its concept colours (Definition s4, AKP s1, Chapter s3, StateFlip s5, Tournament s2, Score s6) if you extend it. Its node trees (U192) share one `Tree` component (U193: pass `levels` for depth names, `group`/`tag` on nodes; desktop columns are a fixed 196px so the heads align). DOJO = the business owner's knowledge workbook (`docs/briefs/2026-11-26-dojo-objective-learning.xlsx`: VES body areas, DOJO_C/DOJO_M concepts by frame, duals, causal layering, skills); its sleep rows are `DOJO_LINKS` and they pick each layer's lead AKPs in `sleepChapterPlan.ts`. The tree component: left → right from `lg:`, indented below it.
- Never read a gesture ref inside a React state updater: it runs later, after pointerup may clear it. That crashed /admin/akps on pan (U190); capture values at the event (`akpGraphView.ts`). Admin rail active state matches the query too (`navMatch.ts`): Brand AKPs vs AKPs.
- "Layer" means two things (AKP depth vs chapter stage Mood/Habit/Skill) and confuses the product owner; renaming the chapter one to "Stage" is proposed (J254, open).
- Proposal 2.1 phone pass (U201, J278): the business owner reads the admin on his phone; 2.1 has its own Compare21 (shared Compare untouched), AFTER shows content inline. The example script (`src/admin/data/exampleScript.ts`) is ours, labelled; its phases/timings come from exampleBrief(), its AKPs from sleepChapterPlan(); markup `[pause Ns]` and `{cue}`.
- Vercel deploy limit (J287): too many pushes in 24 h get "Deployment rate limited"; the site silently stays on the old build. Batch commits, push once per request, check commit statuses (`gh api repos/.../commits/<sha>/statuses`) after a release.
- Production (U200, J276): every admin page is now on production; only the mobile app versions v6/v7 stay staging.
- v6 source logos (U209, J293): brand marks live in `src/lib/brandLogos.ts` (Simple Icons v16.39.0, CC0, copied paths, no dependency), drawn by `SourceTile` white on the brand colour. Oura and Whoop are not in Simple Icons: glyph on black until an official SVG is supplied. /admin/versions/v6 uses screenshots, so it shows the old marks until re-shot.
- Prepared packages on 2.1 (J296, U212): `/admin/next/features` (featuresV21.ts: Business slots per feature, buyer v2 evidence lifts labelled evidence/assumption, MVP set unchanged at budget 10) and `/admin/next/buyers` (buyerAgentV3.ts: v2's engine reused on persona v5, version v3 · prepared; BUYER_AGENT_VERSIONS in buyerAgentV2.ts stays 1–2 until approval).
- Prepared-for-approval work (J295, U211) lives under /admin/next, URL only, never in a menu; register a package in `src/admin/next/registry.ts`, start its page with `PreparedHeader` ("Prepared · not live"), and compute a shadow beside the live data, never mutate it (naming v2 has a byte-identical test on `baseAkps()`). Naming v2 numbers: 2,642 ids change, 2,601 names fixed.
- Standing rule (product owner, J291): the admin is read by the business owner, so every page is production-level. Never put internal memos, notes to us, draft messages, copy-to-WhatsApp blocks or working comments on a page. Messages for him go in chat, not on the site.
- Standing rule (product owner, J267): if something already done is asked for again, defer it and say so; do not redo it.
- The business owner values depth over surface: simulated buyer findings (e.g. language) are commercial signals, not insights; never show false precision (fractional people); lead with therapeutic/causal drivers (J302).
- Every new app version must carry a metric model: features → assumed uplift → Product MVP targets and Wellness (StateFlips, chapter uplifts). Consumer screens must feel like a consumer product (Apple / Insight Timer simplicity), not admin (J310).
- People: the product owner has a lead who is, not always hands-on; the product owner runs vibe coding and wellness logic (J266).
- Admin Help drawer (U189, staging, `RELEASES.adminHelp`): per-page text in `src/admin/data/pageHelp.ts`; keep it current when a page changes.
- The business owner decides in chat, not by ticking boxes: approval/decision sections are hidden (U188, `RELEASES.approvalSections`); put decisions in the chat message instead.
- Admin header "Updated <date>" chip (U187, J248) = build time of the deployment; the business owner checks it on a phone.
- Media production frameworks (J246, U185; on production since U186/J247, `RELEASES.mediaFrameworks`): `mediaFrameworks.ts` frames Voice/Music/Image/Video like Script's cascade and the Assembly; AKP counts per step come from the catalogue (never typed in), statuses partly/missing only (nothing generates media yet). The "one big prompt" = `productionBrief(chapter)` built from chapters.ts: its cost must equal the chapter's (tested). Suppliers stay generic (vendors are examples only). Backend mirrors the exported types (FOR-BACKEND §1.11).
- AKP release split (J244, U184): `RELEASES.akpImportData` (true everywhere) = imported AKP data (4,058 total); `RELEASES.akpUpdate` (staging) = Tree / Media pipeline UI only. Product owner's rule: "AKP matters must go to production, but anything UI stays as is". Proposal 1.0 reads `coreAkps()` (frozen 3,106); proposal 2.0's BEFORE draws 1.0's AFTER from `akpProposalParts.tsx`, never its own copy. The 2.0 knowledge tree is canonical ("I like this structure"): `uDimension` = its branch on every AKP, `uSub` the second level; inside each Business branch sit B2C / B2B / B2B2C / Shared (`businessModel()`): "Business is business". Approval audit: `APPROVAL` in akpProposal2.ts = docs/briefs/2026-12-04-akp-approval-checklist.md; keep both honest. Chapter repetitions research is next (draft note, not applied). Business owner wants an AI engineering and AI research expert stance: one model, composed, cited.
- Chapter time + Coach Planner (J243, U182, staging only, `RELEASES.uiV7`, not in PRODUCTION_VERSIONS): time lives in `chapters.ts` (`listensFor`, `timeOfPath`, `sleepTime`, `flipTime`, `livePlan`); one model, never a second. Listens (mood 1, habit 2, skill 2–3), the 15 min/day pace and the check-in → score factors are labelled assumptions. The app's v7 Progress → Plan reads them through `lib/coachPlanner.ts`; label numbers "Predicted by Aurelia's model". Our days (sleep 65) are far above the owner's mock-up (10): say so, do not tune to match. Sign-off at /admin/versions/v7.
- `docs/HANDOFF.md`: the full handover, including §17, every request (J) and change (U).
- `docs/WORK-JOURNAL.md`: what was asked and answered; the Open items table (O1–O56).
- `docs/UPDATE-LOG.md`: every code change, with how to revert it.
- `CLAUDE.md`: engineering conventions.
- Landing v4 (J231, U173, staging only, `RELEASES.retreatLandingV4`): /landing4 = v1 + Aurelia brand + Justine's REAL photo (`justine.webp`, supplied by the product owner; no "illustrative" label on it). The business owner prefers v1; keep v1 unchanged. Never invent quotes for Justine; her copy is `GUIDE` in `content.ts`.
- Design v6 (J237, U178, staging only, `RELEASES.uiV6`, not in PRODUCTION_VERSIONS): Data sources list + connect flow (example readings, brand-neutral marks) and Progress analytics whose numbers come only from `lib/progressModel.ts` (sleep chapter plan); always label model numbers "Example"/"Projected". v1–v5 must stay pixel-identical; sign-off at /admin/versions/v6.
- AKP update (J242, U183, staging only, `RELEASES.akpUpdate`): `akpImport.ts` appends PathAtlas (Wellness, "Path · <category>", frameworks as Method) and the Brand workbook's 215 rows (legacyId = his ids, MK-MEC for Marketing mechanics, Audience Emotions = Buyer StateFlip states) via `withImport` in baseAkps; off = production's 3,106 untouched. Imported rows carry `uFixed` so withUniversal keeps their fields. Tests that describe production mock the flag off. /admin/akps ?view=tree|pipeline. Path steps via `cascade()`.
- Universal AKP naming (J240, U181, no flag, goes to production): the universal fields `uId`/`uFunction`/`uDimension`/`uLayer`/`legacyId` (+ `media`) are the language now; say WL-MET-012 (was WS-C1-12), Function → Dimension → Layer. One source: `src/admin/data/akpUniversal.ts` (proposal 2.0 re-exports it). Old fields stay; never rename AKPs without the business owner (994 names over four words, report only). Edited AKPs keep their uId; added ones get the next number.
- AKP proposal 2.0 (J238, U179, staging only; web_prod at ee734c5): `/admin/akp-proposal-2` = 1.0 before → 2.0 after; the business owner's rule is now standing: every version update gets a simple before/after sign-off page. 2.0's universal levels are Function → Dimension → Layer → AKP; glossary, trees and Brand grouping are our draft, counts from akps.ts. Leave 1.0 untouched.
- AKP proposal simpler (J235, U177, staging only; web_prod at b23b48a): the page is Before → After at a glance for the business owner (structure, steps, one AKP), What stays, D1–D7; detail lives in one collapsed Details. Keep it short.
- AKP proposal (J232, U174, now also on production via U176): `/admin/akp-proposal` is a proposal, not a change: 4 functions + Analysis, one 8-field AKP shape, media as a tag, Identity as context, 16 steps → 8. Do not touch the AKP system until the business owner answers D1–D7 (Marketing inside Brand is D2).
- Landing photos round 2 (J229, U172, staging only): each landing has its own set; guide slots use `GuidePhoto` stand-ins captioned "not Justine": never present one as her.
- Landing photographs (J227, U171): /landing1–3 use 20 AI-generated images in `public/landing/` (illustrative, labelled in the top bar; runtime-cached, not precached). Justine is a real person: keep her a placeholder, never a generated face. The Higgsfield connector "Higssfield 2.0" is connected and every generation spends the owner's credits: ask before generating.
- Chapters (J226, U170): `src/admin/data/chapters.ts` is the Chapter contract for admin, app and backend (FOR-BACKEND §1.10): five layers with AKPs and cost, draft prompt, check-in, plus the Coach Planner (`gamePlan`, `replan`). It reads the one model; never add a second. One journey's chapter sum ($13.16) is not cost per StateFlip ($17.65 at 3–8 min; $26.46 in the model at 10 min). `/admin/chapters` is staging only (`RELEASES.chapters`).
- Challenges are out of the MVP (J225): `RELEASES.challenges = false` hides every consumer entry point; a bottom bar portalled to <body> must carry `data-above-tabbar` or the v4/v5 tab bar covers it (U169).
- `docs/briefs/EUGENE-CONTEXT.md`: everything about Eugene (the business owner): timeline, models, decisions, open items. Add a row for every new input (J159). When the owner feels lost, answer from it in three parts: what he wants, what is built, what waits on whom (J160). Proposed next (J161, O52): a Reports menu where the buyer agents act as the iteration engine. It has a Buyer agent report (every iteration: hypothesis → change → run → delta → decision) and a Combination report (offer × version × agent × segment); people get a column later. Every report must end with a Sources block saying what it was built on (J166): the data, the rules version, the app version, the research, the documents, the estimates and the limits. Built in U116: `/admin/reports/buyer-agent` and `/admin/reports/combination` (registry `reportSources.ts`). The Cost report waits for the owner's chat. Part 1 arrived (J168, `docs/briefs/2026-11-24-cost-causal-ai-chat-part1.md`). The ask:
- compute cost across five media, per chapter, session and flip;
- three metric lines: compute cost, Causal AI (velocity and density), therapeutic;
- a therapeutic map in Product lab: the Product/Business/Wellness triangle.

| Rule | Source |
| --- | --- |
| **Every page is production-level: no internal memos**, notes to us, draft messages, copy-to-WhatsApp blocks or working comments on any page. Messages for the business owner go in chat. | product owner, J291 |
| Think as head of product, design, wellness, marketing, analysis and AI engineering: every element earns its place; comparisons like-for-like; **numbers match their labels** (read them from data, never type them in). | J284 |
| If something already done is asked again, **defer** and say so; do not redo it. | J267 |
| Every version update gets a simple **before/after page** for sign-off. | business owner, J238 (A70) |
| **Approval boxes are hidden**: he decides in chat (`RELEASES.approvalSections = false`). | J249 |
| **Batch pushes**: one push per request (`git push origin web_app web_app:admin_cms`), then check deploy statuses. Vercel rate-limits deploys. | J287 |
| **Mobile app below `lg:` is frozen**; design v6/v7 stay staging only. | owner standing rule; J276 |
| **Production (`web_prod`) only on an explicit request** in this request. A screenshot from production is not a request. | owner |
| Write **"the business owner"** (and "the product owner", "the product owner's lead"), never a personal name, in docs and pages; tests check page text. | J266, J272 |
| **Answer the product owner in Indonesian**; deliverables for others in English. | owner |
| **Save every business-owner chat/brief** to `docs/briefs/` (dated) and add a row to EUGENE-CONTEXT §0 (asks) and §3 (timeline). New questions for him go in `docs/OPEN-QUESTIONS.md` only. | J159, J268 |
| Hidden prep work stays hidden: `/simulator` and `/admin/next` (prepared before approval) are reachable only by URL, in no menu, until he approves. | J292 window |
| Check the admin in **dark mode** too; `npm run qa:contrast` must report 0. | J211 |
| Never print or write the site-lock password. | owner |

### Logging duties (every request, same commit)

**HANDOFF §4 and this file are updated with EVERY request**, code or not (product owner, J214, J129; asked again J292: "record everything, always, so another agent is not confused and does not reset knowledge"). Rewrite stale lines, do not append contradictions.

| Always | Where |
| --- | --- |
| J row | `WORK-JOURNAL.md` index (+ Open items if something waits) |
| Copy of the J row | `HANDOFF.md` §17.1 |
| §4 rewritten, "State as of J### / U###" moved | `HANDOFF.md` |
| This file updated, "Covers up to" moved | `AI-KNOWLEDGE.md` |
| CHANGE-LOG entry with a true "Branches:" line (update it when a later push reaches `web_prod`) | `CHANGE-LOG.md` |
| Ask status changed | EUGENE-CONTEXT §0 |
| **Code also:** U entry + patch `docs/update-log/patches/U###-<sha>.patch` + §17.2 row | `UPDATE-LOG.md` |

`src/guides/records.test.ts` fails when §17, §4's "State as of" or "Covers up to" is behind. Commits end with the session's attribution trailer.

## 1 · People and roles

- **The product owner** runs these sessions, writes in Indonesian, does the vibe coding and wellness logic, and is the only one who asks for production pushes. Short answers, tables, decisions still theirs at the end. Uses the admin in dark mode.
- **The business owner** (founder) sends briefs as WhatsApp screenshots and workbooks, thinks in big systems ("AI that builds the AI"), reads the admin on his phone, decides in chat. Everything he asked: `docs/briefs/EUGENE-CONTEXT.md` §0. Turn his asks into concrete, phased steps; state assumptions.
- **The product owner's lead**: above the product owner, not always hands-on (J266).
- Posture: head of product and head of engineering; when vague, pick the most reasonable reading, act, state the assumption.

## 2 · Vocabulary (which word means what)

| Word | Means here | Watch out |
| --- | --- | --- |
| **AKP** | One building block of knowledge (his "lego piece"); universal id `FUNCTION-LAYER-NNN` e.g. WL-MET-012 | `akpUniversal.ts` |
| **Layer** (AKP) | Universal AKP depth: Outcome, Mechanism, Method, Technique, Skill, Person context, Signal | Two other "layers" exist ↓ |
| **Causal layer** (chapter stage) | Mood / Habit / Skill (DOJO's speeds: days, weeks, months) | Rename proposed: **Phase** (VOC-1, O57) |
| **Chapter's five layers** | The five media of a chapter: script, voice, music, image, video | `chapters.ts` `layers` |
| **Phase** | Proposed name for the chapter stage; also the phases of an example script; also B2B2C "Phase 0" | Context decides |
| **Stage** | His word reserved for compute / Causal AI stages 1–3 (1 Dec answer); also Business funnel stages | Do not use for chapter stages |
| **Dimension** (4 meanings) | (1) the 5 wellness areas; (2) a branch of the AKP knowledge tree (`uDimension`, 26 → 39 in proposal 2.1); (3) the 12 Wellness Identity traits of a persona; (4) the UI/UX sheet's Product dimensions (his "18") | Proposed labels Area / Branch / Identity trait / Product dimension (VOC-2) |
| **Function** | Wellness, Product, Business, Brand (+ Analysis) | Marketing sits inside Brand for now (AKP-1) |
| **Chapter** | One AI-made audio sitting for one person (the app calls it a session); the one unit of progress, learning, cost and habit | |
| **StateFlip** | One concrete bad → good change (sleep 25 → 85) | 125 of them |
| **DOJO** | His knowledge workbook (body areas, concepts, skills, causal layering) | `2026-11-26-dojo-objective-learning.xlsx` |
| **Tournament** | AKPs compete for a slot in a session; separately, the AI-model tournament between suppliers (A47) | Both simulated only |
| **Champion** | An AKP that wins its tournament slot; 0 until real data (his "127 champions" is prototype) | O57 (4) |
| **Foundation 1,000** | The first 1,000 AKPs as foundation (workbook rows, every function ≥ 20, chapter kits, most-linked) | `akps.ts` `FOUNDATION_SIZE` |
| **Audience CNN** | His persona hierarchy: segment → type → cluster → behavioural states → onboarding/scripts | |

## 3 · Key numbers (one source of truth each)

| Number | Value | Source |
| --- | --- | --- |
| AKPs in the catalogue | **4,058** (3,106 before the imports; 952 imported = PathAtlas 737 + Brand 215) | `akps.ts` + `akpImport.ts` (`RELEASES.akpImportData`) |
| Wellness AKPs (incl. Identity) | **2,338** | universal naming, `akpUniversal.ts` |
| AKPs reviewed | **0** | AKP status field |
| His claimed AKPs | 10,087 (prototype; ~120,000 talked of) | shown beside ours, never as ours |
| StateFlips | **125** (25 × 5 areas) | `stateFlips.ts` |
| Sleep plan | **42 chapters** (journey 1–42), 54%, $4.98 (the plan, an assumption) | `sleepChapterPlan.ts` |
| Sleep in the one model | 49% / 34 chapters / $26.46 per StateFlip; 125-average $16.33 | `flipModel.ts`, guarded by `harmony.test.ts` |
| Sleep days to flip | ours 65 vs his mock-up 10 (do not tune) | `chapters.ts` |
| Audience CNN | **195 clusters**, 139 behavioural states, 33 types | `generated/audienceSource.ts` |
| Personas | 1,000 in set v4 (both sites), 1,000 in set v5 (staging) | `personasV4`, `personasV5.ts` |
| Buyer agent v2 | 975 buyers, 30% buy, $70/yr best price (simulated) | `buyerAgentV2.ts` |
| API Hub | 22 suppliers across 7 tasks, none connected | `apiHub.ts` |
| Command Center | 339 AKPs behind the MVP set, 104 in Foundation, 0 reviewed | `commandCenter.ts` |
| AKP Insights (sleep) | 591 listening min, 65 days, 42 chapters, $17.65 ≈ €15.18, 49%; 5 AKPs a chapter (2 script, 1 voice, 1 music, 1 image, 0 video), 20 distinct; top driver Relaxation Routines 7.15 of 60.7 points (modelled) | `akpInsights.ts` |
| StateFlip depth (sleep) | cost per point mood $0.096, habit $0.188, skill $0.365 ($0.217 overall); repetitions proposal 79 days vs 65, same $13.16; 23% flipped within 8 weeks at 15 min a day (31% at own pace) | `stateFlipDepth.ts` |
| AKP health (AKP Explorer) | 8 checks: 2 good, 1 warning, 5 critical; orphans 383, media AKPs in no StateFlip or chapter 1,042 of 1,985, names over four words 1,022, duplicates in a dimension 4, no evidence 1,779, reviewed 0 of 4,024; cross-modality links 116 of 3,938 | `akpExplorer.ts` |
| Open questions for him | 58 + 7 (+ 8 pilot decisions in the next-steps research) | `docs/OPEN-QUESTIONS.md`, `docs/research/next-steps-ai-brain-admin.md` §11 |

All figures are simulated or assumed unless labelled Measured.

## 4 · Traps we actually hit

- **Parallel agents share the `web_app` ref**: a commit from an index on an older HEAD silently reverts others; another agent's `git add` can sweep your files. Use your own worktree and branch, merge `origin/web_app` before pushing, `git show --stat HEAD` before logging.
- **Merge conflicts in the logs** (WORK-JOURNAL, UPDATE-LOG, HANDOFF §17, CHANGE-LOG): keep both rows; then fix §4's "State as of" and "Covers up to" to the highest ids.
- **Memory limit on `npm run check`**: run typecheck, lint, then `npx vitest run --maxWorkers=2` (subset first: `src/guides src/admin/data/aiBrain.test.ts src/admin/data/ownerAsks.test.ts`).
- **Vercel deploy rate limit (J287)**: too many pushes in 24 h → "Deployment rate limited"; the site silently stays on the old build (production served 4a26cab while `web_prod` was 1a2d424). Check `gh api repos/sandmanz26/aureliamobile/commits/<sha>/statuses`; redeploy once it resets.
- **"I still see the old build"** can also be the Reload toast (`UpdatePrompt`) not tapped; compare the admin header's build chip with the commit.
- **A personal name in docs or pages fails tests** (e.g. EUGENE-CONTEXT §0 ask text is parsed into the admin). Write roles.
- **Same-named repositories cannot both be attached to one session**: ask for the right one or work in another session.
- A cloud session can open on the near-empty scaffold branch: check out `web_app` first.

## The product in one paragraph

Aurelia turns one sentence about how someone feels into a personal guided
wellness session: voice, sound, visuals and script, made by AI and delivered as
chapters with a daily check-in. Today it is a **frontend only**: React web app
(reference) plus a Flutter app, with realistic **sample data** and no backend,
no real AI, and no persisted sign-in. The admin CMS lives in the same app at
`/admin` and has **no authentication** (P0). The team wiki lives at `/wiki`.

## 5 · Release model in brief

Staging = `web_app` = `admin_cms`; production = `web_prod`, fast-forward only, on request. New app work lands behind `RELEASES` (`src/versions/releases.ts`); the full flag table and what is live is HANDOFF §4.2. Since U200 (J276) every admin page is on production; staging only: `uiV6`, `uiV7`, `personasV5`, `akpInsights`, `stateFlipDepth`, `akpExplorer`. `challenges` and `approvalSections` are off everywhere.

## 6 · Positions taken (and why), newest first

- **HANDOFF §4 (J214):** rewrite it with every request and update its "State as of J### / U###" line; `records.test.ts` fails otherwise.
- **Rail rule (U160, replaces U158):** Start here, AI brain, Reports, Research; then an "Operations · sample data" divider with four folded sections (People and safety, Content, Money, AI and platform). The product owner chose this over one Back office entry.
- **The product owner views the admin in DARK mode (J211).** Run `npm run qa:contrast` (U161; scripts/qa/README.md) in light and dark; it must report 0. Never give admin text a fixed colour; use adm-* ink tokens.
- **Names (U154):** say Wellness Map and How Aurelia works; routes keep healing-map and heals so old links work.
- **Report standard (U151):** a new report or analysis page needs an entry in `reportBriefs.ts` (purpose, conclusion, sources); tests fail without it.
- **AKP v2 (U150):** rebuild with `python3 -I scripts/akp/extract.py`, then `AKP_EXPORT=1 npx vitest run src/admin/data/akpExport.test.ts`, then `python3 -I scripts/akp/export.py`. Roast in `docs/akp/AKP-ROAST.md`.
- **AKP edits (U149):** never edit `generated/akpSource.ts`; admin changes live in the overlay (`akpEdits.ts`, `/api/akp-edits`), read through `akps()`.
- **AI brain (U147, `aiBrain.ts`)** and Your asks (`ownerAsks.ts` parses EUGENE-CONTEXT §0 at build time: keep §0 rows in the same table format).
- **One dimension list (U145, `dimensions.ts`)**; StateFlip text lives in `stateFlipDetails.ts` (drafted); sleep chapter AKPs in `akpChapterGraph.ts`.
- **Every report registers its sources (U146, `dataSources.ts`)**; a test fails a report route without one.
- **Production (U144, 27 Nov):** everything through U143 is live; no flag is staging-only now. Admin design phase 2 was dropped by the product owner.
- **Admin nav v2 (U142, flag adminNav2):** new pages use `PageTabs` (Summary default, `?tab=detail`). Production keeps the old nav until the flag is shipped.
- **StateFlips and AKPs (U141):** `stateFlips.ts` (125), `akps.ts` + `generated/akpSource.ts` from `scripts/akp/extract.py` (1,046, all draft). Regenerate from the workbooks, never hand-edit the generated file.
- **One model (U162):** read chance, chapters and cost per StateFlip only through `flipModel.ts`; `harmony.test.ts` fails if any page disagrees. Sleep 49% / 34 / $26.46; plan's 42 / 54% / $4.98 shown beside as an assumption.
- **StateFlip formulas (U140, `stateFlipFormulas.ts`)** calibrate layer speeds so the average case reproduces the spec's 42 chapters; never change costModel outputs.
- **Deadline (J200): Monday 30 Nov** — first 1,000 AKPs + graph over time, sleep detail, calculation, AKPs in the agent, persona. The product owner invoices after.
- **AI brain = 5 functions (J199):** Wellness, Brand, Product, Business, Analysis (Maxwell, TheraGPS), each its own AKP universe, interconnected, all into our admin. His Figma Make prototype has no logic; its AKP counts are not data.
- **Purpose of the StateFlips (J195):** they are the product: sessions and chapters are made from them via AKPs, then tested on real people. Start: 125 (25 per dimension). Plan in `docs/briefs/2026-11-27-plan-objective-learning.md`.
- **Objective Learning (J194):** goal AKPs = 5 dimensions → universal needs → bad-to-good StateFlips; strategy/tactic AKPs = Grand 4 layers sheet; scripts are assembled per BAR / ELEMENTS. Sources in `docs/briefs/2026-11-27-*`.
- **AKPs (J192):** about 120,000 Atomic Knowledge Points (entities are their gateways) build chapters; AKPs compete in tournaments for therapeutic impact, AI models for quality and cost. Deck figures (10B insights, 1.5M links) are his claims.
- **Wiki and admin read in Source Sans 3 (U139); the app stays Mulish.** Do not move the app or the Figma variable; the scope is `:root:has(.adm-root, .gd)`.
- **Persona condition (U138, `personaConditionV4.ts`)** is the one shared input for buyer runs and cost: five dimensions 0–100, bands at 28/50/73, separate seed so v4 facts never shift. Risk-flagged people are excluded from both.
- **Every buyer run must declare what changed (U137, `runChanges.ts`)**; the check fails otherwise. Never present A/B of different runs as a trend unless the offer is the same. Cost report never reads buyer or persona answers.
- **Every business-owner ask lives in `docs/briefs/EUGENE-CONTEXT.md` §0 (J188)**: add each new chat there and as a brief file the same day; the owner gets confused by long chats and wants nothing lost.
- **"AI retreat" is a physical event (J187).** All retreat/B2B2C economics so far modelled a digital cohort; event costs are not in them. DOJO workbook (`docs/briefs/2026-11-26-dojo-objective-learning.xlsx`) is the therapeutic KB: VES chakras/meridians, ~170 DOJO concepts, ~620 duals, causal layers skill/habit/mood.
- **Report metrics (U135) recomputes every headline number from raw data; a new report number must be added there with its formula.** Known open: retreat AI cost 3.02 vs $3.12, priceAnswers WTP scaling.
- **Persona set v4 (U134) is the default; gen 1/2 stay byte-identical** so buyer runs 1–7 reproduce. v4 risk-flagged people (2.5%) are never marketed to. Source figures are from model knowledge and need a link check.

**User journey (J122–J127).** An internal opportunity map: moment → feature →
evidence → decision. It is not a user feature.
- the business owner confirmed it: driven by the product team, it should evolve like
  Trello or Asana, and be data Claude can reason over.
- The blocker is per-browser storage.
- Phases were proposed in O36 and put on hold by the owner.

**Personas (J128, J131).** Good for forming hypotheses before real research, never as evidence. Since U099 each is a full profile (bio, weekday, sleep, stressors, coping, Big Five, tech, decision style, deal breakers, success, quotes). Coherence rules live in `personas.ts` and its test. Since U100 each also has `profile.testing`: jobs, pain, first sentence, spend, alternatives, buy triggers, objections, access, connectivity, and three When/Does/Expect scenarios. Every prompt states that the persona is synthetic.

**Buyer test agent (J132, O38).** the business owner's idea. It reads a persona panel export plus a stimulus and answers per persona in a fixed schema: try, pay, price thresholds, objection, what flips it, confidence. Use it to compare A vs B, never as absolute conversion, and validate the winner with real people. First step proposed: an export pack plus a results import, before any backend.

**Buyer agent results (J133, U101).** Admin → Product lab → Buyer agent results. Runs live as data in `src/admin/data/buyerRuns.ts` (schema, instructions, findings). A test pins each run to the panel its seed draws, so a change to the persona generator that reshuffles the panel fails the check: then re-run, or pin the run to its ids. The demo (ten personas, $9.99 Plus) gave 8/10 try, 1 pay + 4 maybe, a fair band of $3–6, and found three incoherent personas (O39). To add a run: give it the next `version`, criteria in plain words, and append it to `BUYER_RUNS`. The page shows one tab per version.

**Buyer agent v2 (J134, U102).** 36 personas, one per region × age band (`drawStratified`, seed 2027), leaving out `EXCLUDED`. It adds local prices (`localPlus`), wellness (`wellnessOf`: struggling, strained or coping), week-one use and day 30, and calibration rules in `BUYER_INSTRUCTIONS_V2`.
- **Lessons:**
  - v1's 8/10 "would try" was bias. Under the rules it is 15/36.
  - Wellness predicts trying best.
  - Nobody 65+ tries, because of English only, text size and the account wall.
  - Countries without a local price see $9.99 as too expensive.
  - Distrust of AI and language cost more than price.
- **Persona generator 2 (J135, U103)** fixed the weak link: `incoherence(p)` finds 0 of 300 broken (generator 1: 144). Generator 1 is kept byte-identical for v1 and v2.
  - **To change the generator:** add a gen ≥ 3 branch that consumes the random sequence in the same places, compare generator 1's JSON before and after, and pin new runs to the new generator.
  - **Pages** look personas up with `personasOf(run)`, never with `generatePersonas()` directly.
**Buyer agent v3 (J135, U103).** An A/B run on generator 2 (36 personas, seed 2028).
- **Offer B** is built from the business owner's documents: the Insight Timer research, Backend (old), Artefact and his briefs. Each of its 10 changes carries its source (`V3_CHANGES`).
- **Calibration:** day-30 use near 3–5%, and the AI disclosure stays honest.
- **Result:** trying 13 → 25. The changes that moved people: no account first (16), languages (13), the data line (11). The AI-distrustful and people over 65 do not move. Which changes to build is O40.
- **Write A answers by the same standard as the earlier run of A.** The first draft was too strict (5 tries, against v2's 15) and had to be recalibrated.
**Market-fit metrics (J136, O41).** the business owner wants retention, funnel and bounce, "what holds back more AI plays", and the top 10 MVP market-fit metrics used in buyer agent testing, close to the real feedback group.
- **The distinction:** the agent predicts stated intent and where people stall. Retention and bounce are measured on people, through click insights in the feedback group. Mark every metric as predicted or measured, and compare the two after the sessions.
- **Proposed next:** v4, where personas walk the feedback group's real screens along the user journey.
**Version used (J137).** Runs v1–v3 were not pinned to a design version: the stimulus was text, and the test cases were judged against staging's default behaviour, closest to v5 (production v3).
- **Their price and limit came from the admin's mock `PLANS`**, not from the app. The app's real free limit is 3 sends, then a 30-minute wait (`ChatPage.tsx`). **Correction (J152):** an upgrade screen does exist. `/upgrade`, "Aurelia AI Plus", asks $10 a month or $100 a year, and the free-limit notice links to it. J137 wrongly said there was none.
- **From v4 on:** pin a run to a version, and use that version's real screens.
**Versions to test (J138).** Recommended A/B: production v3 (staging v5) against production v2 (staging v4). Both are live, they share the core path, and they differ in what drives coming back. Watch v5's extra wearable step in onboarding.
**Re-run by production version (J139, U104).** `buyerSim.ts` turns the agent's rules into code (`walk`, `report`). It walks every persona through 8 steps of each version's real screens, and `agreement()` checks the result against the hand-played runs.
- **Result:** production v1 is weakest; v2 and v3 roughly tie, because v3's wearable question costs in onboarding. Move it after the first session (O42).
- **The summaries** are in `buyerRerunSummaries.ts`, and their figures are pinned in `buyerSim.test.ts`. A rule change that moves a figure fails the check: then rewrite the sentence.
- **Version facts** live in `DESIGNS`. Update them when a version's screens change.
**the business owner's business funnel (J140, O43).** By "business logic" he means business analytics: a business funnel map like the user journey map. The lighthouse's 4 stages (Frictionless entry → AI aha → Usage cap → Upsell to Plus), over journey moments, with market-fit metrics and features. Buyer agents follow it and return fixes; the same model runs with humans (dual track); the wiki feedback playbook follows it.
- **Its purpose (J141):** the MVP validation scoreboard. Per stage: a target, the agent's prediction and the human result. The biggest miss is what to build next. Recommended as a small tab of User journey, not a second CMS.
- **How they connect (J142):** the journey is the map of real steps; the funnel groups them into 4 stages with targets; the agent walks the map. Each iteration is a new run with its report; fixes attach to journey steps as proposals. Proposed: re-base the journey on the 8 real steps.
- **The journey map, exactly (J143):** 10 moments (when and why someone opens the app) in 4 stages, classified by 8 tag groups (state is one). The 3 screens link to moments separately, and already contradict the Product surface tag (r2, e3, h1). Proposed (O44): the screen is the surface tag's value. This refines J142: moments stay the when-and-why map, the funnel is the how-far map, and screens join them.
- **Mapping to Aurelia:** entry = Quick Start + daily check-in; aha = a first session that connects their check-ins; cap = 3 sends / 30 min; upsell = `/upgrade` exists ($10/mo, $100/yr, from the free-limit notice), with nothing to buy and no personal progress in the offer (corrected in J152).
- **Caution:** never block mid-session or at night; place the cap after the aha.
**Reading experience (J146, U107).** The owner's users found the results hard to read.
- **Order:** results first, method last and folded. Findings are a bold first sentence plus detail.
- **Charts** live in `pages/buyer/BuyerCharts.tsx`. Yes / maybe / no uses one hue in three steps (`shade.ts`), never the status colours. Numbers are always written on bars and cells.
- **A new finding** should open with a short sentence that stands alone, because that sentence becomes the lead.
**"Retreat in a box" (J147).** Mentioned by the owner as an earlier the business owner request, but it is in no record. If it comes up, ask for the brief; do not reconstruct it from memory.
**the business owner's briefs are kept in `docs/briefs/` (J148).** The 23 Nov brief (freemium psychology, state-transition model, AI metering paywall, lighthouse, dual track) is context for buyer agent v5 and the business funnel (O43).
- **Do not act on it** until the owner sends the rest.
- **Read its notes first:** do not block mid-crisis; no invented "+14%"; streaks contradict the research.
**Retreat-in-a-Box (J149, O45).** the business owner's main commercial idea: a paid, creator-led, 8-week "Moving from Bad to Good" retreat at €19.99 (cohorts of 200, 50 creators, a 60/40 split) that converts graduates into Aurelia Plus. It comes with a physical welcome box, and an admin cockpit to run it.
- **Specs and a reading** are in `docs/briefs/`.
- **Treat its KPIs as targets, not facts:** they are invented, and they contradict each other.
- **Build only the spec's Sprint 1 (sample data) until the owner decides.** Use our admin design system, not the spec's fonts and colours.
**Measurement (J150, O46).** The 2025 sheet (`docs/briefs/2025-measurement-system.xlsx`) is mostly obsolete.
- **The 10 metrics that matter** and that the admin lacks are listed in `2026-11-23-measurement-system-review.md`:
  - time to first play, drop-off inside a session;
  - measured D1/7/30, 7-day consistency;
  - before → after, time to flip;
  - building-block effect, supply against demand;
  - cap → Plus, CAC and LTV:CAC by channel.
- **the business owner wants it simple:** add no more than these.
- **His frame:** an "AI that builds the AI", dual-track validation looped daily, and the user journey as the product team's board.
**the business owner in one line (J151):** prove market fit fast, through a daily dual-track loop (paid digital retreats with people, plus buyer agents), measured the same way. The admin's user journey, business funnel and buyer agent results are the tools that run that loop.
**Business funnel (J153, U108), built:** `/admin/business-funnel`, data in `src/admin/data/businessFunnel.ts`. Stages entry → aha → cap → Plus → staying; eight metrics with editable targets (stored per browser); status and biggest gap come from the **agents only**, because the feedback group is recruited and supported and sits far above an open funnel (show it as a ceiling). The decision log's seven entries are real; d1–d4 and d7 are proposed (d7, staying, from the re-run's top leave reason). The Fix next panel (U109) states the gap, the leave reasons and the open change; the business owner's loop is find → change → re-measure, so never show a gap without a next move. Targets are the agent's defaults until the business owner confirms (O48). Check the app before claiming something does not exist: `/upgrade` was missed in J137.
**The re-run walks the cap (J153):** steps `hits-cap` and `upgrade` in `buyerSim.ts`; metric 8 = hit the limit → choose Plus. The hand-played runs did not need redoing.
**Release state (J153):** every `RELEASES` flag is `true`; staging and production show the same features. New app work that should wait still goes behind a flag set to `BUILD.environment !== 'production'`. "Animasi" in the owner's message was read as the folding sidebar rail; in J156 the owner asked for an "animated text" that was never requested or built in this repository (O50); it turned out to be the business owner's "Headline in Motion", built in J157/U111: Home's desktop headline cycles peace, mind, energy and state (`ui/RotatingWord`, 500ms ease-in-out), in every version and, since J158/U112 (asked), on phones too. Before acting on a reference to earlier work, search the journal, the update log and git; if it is not there, say so and ask.
**B2B2C research (J154, U110):** `/wiki/b2b2c` summary + nine pages from `docs/research/b2b2c/` (`src/guides/docPages.ts`; a test checks files and links). The position: redesign Retreat-in-a-Box (70/30 plus a Plus share, a pre-produced creator journey, a digital kit, test €39), measure Plus per ticket buyer, run a $50–70/seat team tier and trial codes beside it, leave insurers and clinical claims out. Never use the spec's invented outcome percentages. Partners last when the user owns the card. "Redesign" in that research means the offer's terms (split, how sessions are made, box, price, targets), never the UI; say so when using the word (J155). A wiki document can now have detail pages: add a `DocPage` list to `DOC_PAGES` in `GuidePage.tsx`.
**Redesign approved (J159):** Retreat-in-a-Box runs on the redesigned terms. The admin's Business funnel → Creator retreat view (`retreatFunnel.ts`, tested against the wiki's figures) shows the offers, outcomes, pilot gates and money. Open risk: a creator keeps about €300 more per cohort on a course platform. **Never name the business owner on a shared surface** (wiki, admin texts, documents): write "the business owner" or "the brief" (J078; U114 cleaned up the misses).
**Backend Change Plan (J162):** the backend team's 18 Nov gap analysis (`docs/api/2026-11-18-backend-change-plan.pdf`). It was approved as an inventory, not as a build plan (`docs/api/CHANGE-PLAN-REVIEW.md`; as a PDF to send: `docs/api/2026-11-24-change-plan-feedback.pdf`, J163). The old FastAPI/Mongo code has unauthenticated payment routes. Our position:
- build the 2026 backend new, and use the 2025 code as a box of parts;
- **lock the features before the final API** (O54): the business owner keeps adding requests and does not separate the frontend, the API and the backend, so explain that in plain words;
- PostgreSQL;
- a `/v1` strangler migration;
- a Pilot slice first;
- keep one-off payments and Stripe Connect for the creator retreat;
- safety in P1.
- **Keep the agent honest:** look for the no first, honour deal breakers, set price from income and place. Write findings from computed tallies, never from memory.

**The 2025 backend documents (J099, J109–J112).**
- They contain **no code**: they hold prompts, Pydantic shapes, a rubric and principles.
- What is reusable:
  - the script prompt's modality rules;
  - entity tags on script elements;
  - the attribution prompt (`utility_index` −1…1);
  - the LLM-as-judge rubric;
  - seven edit modes;
  - pause markup;
  - media prompts.
- What is not:
  - the word table: about 310 words a minute is reading pace;
  - the "expert" persona;
  - model scores treated as truth;
  - the Deep Dive figures.
- A 2025 Python codebase exists somewhere; asking for it is O31.

**Insight Timer, round 2 (J130).** The report is the wiki Research tab, v2.
- **Usage:** three jobs (sleep, getting through a crisis, the plain timer). People choose by voice, pacing and how much the guide talks.
- **Retention:** people stay for their history and leave over anything between open and play. Onboarding is about 25 steps, with the paywall before sign-up. The category baseline is 3–5% at day 30.
- **Adopt now:**
  - the sentence goes straight to play;
  - the check-in after the chapter, once a day, skippable;
  - a low check-in gets care and a "Need help now?" link;
  - guidance controls (less talking, longer pauses, skip the intro, end with a bell);
  - "Same as last night";
  - forgiving consistency ("4 of 7");
  - one reminder;
  - a fair-paywall rule.
- **Avoid:** the quiz, an early paywall, streak alarms, invented co-presence numbers, live events and a teacher marketplace.
- **Known own-goal:** the demo opens the daily check-in on every sign-in (`src/lib/dailyCheckIn.ts`). Change it before real users (O37).

**Aurelia Pro (J110, O32).** A corporate wellness edition (B2B2C), to be explored
with employee and HR personas. Not built.

## 7 · Traps this agent hit (so you do not)

- **Tailwind v4.**
  - A component's baked-in `w-full` beats a caller's `w-auto`; use `w-auto!`.
  - The radius scale is closed (`rounded-10` renders square).
  - `--spacing: 1px`.
- **`versions.css` hides every `[aria-label='Open menu']` in v4/v5.** It once hid the
  admin's menu button on phones. Give admin controls their own labels.
- **oxlint.**
  - Passing a function that reads a ref, during render, fails `react(refs)`.
  - Exporting a constant from a component file fails `only-export-components`. Put data in `src/admin/data/`.
- **Saving the user journey writes two keys**: the map and the tags.
  Moving a moment keeps its tags and its screen links.
- **"I can't see it" is usually one of three things:**
  - a cached build: check the badge's commit, then tap Reload on the update toast;
  - production rather than staging;
  - a feature that is staging-only by design.
- **Playwright.**
  - `goto` reloads and loses sign-in; navigate with pushState.
  - Scope selectors to the dialog: `getByLabel('Stage')` matches many elements.
- **Agent worktrees** live in `.claude/worktrees/`. They are excluded locally
  through `.git/info/exclude`; never commit them. Bring an agent's work in by
  cherry-picking, then re-run `npm run check`.
- **A new admin tour:** mark targets with `data-tour` and reuse `GuideTour`. A `setState` directly inside an effect fails lint (`set-state-in-effect`); measure inside the timeout instead.
- **"Something went wrong" after many deploys** is usually a stale build: an old page loading a chunk that is gone. Since U106 it reloads once by itself, and staging's error screen prints the route and the message. Read those before debugging.
- **Admin selects:** one style in `admin.css` (`.adm-root select`: no native appearance, 32px right padding, an SVG chevron). Do not add per-page select padding.
- **Admin dark mode and native controls:** without `color-scheme`, a select's option list stays light. `.adm-root` (shell, Modal, SidePanel) handles it. Any new admin portal must carry `adm-root`.
- **Mermaid creates ~100 chunks.** It is grouped into `mermaid-vendor` (vite `codeSplitting.groups`) and kept out of the precache. Without that, the service worker grew from 181 to 268 entries.
- **Mulish ships weights 300–600 only.** 700 and 800 render as faked bold.

## 8 · Verifying, the short recipe

1. `npm run check`, which runs typecheck, oxlint (`--deny-warnings`) and vitest.
2. Build. Staging: `VERCEL_ENV=preview VERCEL_GIT_COMMIT_REF=web_app`. Production: `VERCEL_ENV=production VERCEL_GIT_COMMIT_REF=web_prod`. Use `npx vite build --outDir <tmp>`.
3. Serve the build with `npx vite preview --outDir <tmp> --port N`.
4. Drive it with Playwright (`/opt/pw-browsers/chromium`), with the site unlocked through localStorage (key `aurelia.site.unlocked`; the value is the site password, which lives only in `src/demo/siteLock.ts`).
5. Check 1440px and 402px, no overflow and no console errors, and look at a screenshot once.

## 9 · Feature notes (newest first)

- Roadmap v2 (U234, J323, staging, `RELEASES.roadmap`): `/admin/roadmap?view=` timeline|phases|marketing|risks|milestones|metrics. Data in `roadmap.ts` (BARS have ids and `critical`; DEPENDENCIES, PHASE_PLANS, RACI, GTM, PHASE_METRICS, milestones()). The Gantt is lg-only; below lg the VerticalTimeline carries the same phases, gates and branches, and the test fails on an unprefixed width over 402px or text under 13px. Budgets are ranges at $5k–9k per FTE-month; the Backend API Plan v2 PDF is NOT read (said on the page). Every branch needs trigger, early warning, owner role, cost and a next fork.
- Hidden prep (J292 window, other agents, U209–U212 / J293–J296): `/simulator` and `/admin/next` (universal naming v2 with name fixes, clearer chapter model, feature analysis, buyer agent on AKP 2.1), URL only, no menu, until the business owner approves.
- Persona set v5 (U206, J289, staging, `RELEASES.personasV5`): `personasV5.ts` makes 1,000 people FROM his 195 Audience CNN clusters (assumption, AUD-1 open: clusters are the targeting layer above). Each borrows a v4 person as its body; never fork the v4 identity model, condition it. Allocation and the onboarding placement rule (three-answer profile per type + `TYPE_PRIORITY`) are ours: if his placement logic arrives, replace `TYPE_PROFILES`/`placeType` and keep the round-trip test. Drafted states and fallback StateFlips are "ours"; keep the his/ours/computed tags. Buyer agent v2 still draws cluster × v4; switching to v5 is a buyer agent v3. "What changed from v4" must keep the same measures on both sides (v4 shows "not carried" where it has none).
- AKP proposal 2.1 since U207 (J290): the section titles ARE the answers to the business owner's five questions (no Q&A cards), every number in a title read from the data; one colour per concept (GROUP_FILL for functions, LAYER_COLOR per universal layer, diff pills, phase colours in the example script) and a Lucide icon per section, function, media type and build step; long text goes behind More. Keep that when editing it.
- AKP proposal 2.1 since U205 (J284): no Q&A block; before → after is drawn from `structure21()` in 2.0's own frame (26 → 39 dimensions = 26 − Business 5 + 18; + Sub-branch level; Person context stays under Analysis as in 2.0). Build and Defaults are reference sections below, not part of the diff.
- Admin audit (U204, J283, `docs/research/admin-audit-2026-12-04.md`): reader text carries no U/J/O ids or file names (the asks tracker strips them with `withoutIds`; the brief keeps them); "reviewed" means status reviewed/approved, never a superseded draft; Wellness counts include Identity (2,338) wherever the universal naming is meant; operations pages say sample data in Help (`SAMPLE_PAGES`); a new report goes in NAV2, not only the old NAV. Open: O57.
- AKP proposal 2.1 (U199, J275, staging, `RELEASES.akpProposal21`): /admin/akp-proposal-2-1, data in `akpProposal21.ts`. Version pages stay side by side (1.0, 2.0, 2.1); 2.1's BEFORE is 2.0's AFTER via `Proposal2Structure` in `akpProposalParts.tsx`, so never fork it. The 18 Business dimensions are OUR draft (his prototype's 18 are Product's); replace them when he sends his list. Defaults on the page must come from OPEN-QUESTIONS.md and drop out once decided.
- Buyer agent versions (U197, J270, staging, `RELEASES.buyerAgentV2`): v1 = tests 1–9 (`buyerRunV9.ts` and earlier), frozen and pinned in `buyerAgentV2.test.ts`; v2 = `buyerAgentV2.ts`, cluster × persona buyers on the one StateFlip model, chapter time, Buyer StateFlip states (AE rows), competitor anchors. A new model is v3: add a row to `BUYER_AGENT_VERSIONS`, a new module, keep v1/v2 runnable, and label every constant ours or source. Simulated v2: 30% buy, $70/yr best, B2B2C best offer; "not in my language" is the top objection (the app is English only).
- Command Center (U198, J271, staging, `RELEASES.commandCenter`; A49): /admin/command-center, logic in `commandCenter.ts`. Exact subset search over the AI brain's 13 features (not greedy, so it is monotonic in budget from 2 up; the safety floor is taken first). AKP link = PR- screen AKPs (8 screens, suffix -ONB/-CRT/-PLY/-LIB/-PRG/-ME/-PAY/-CHK) + the sheet AKP each applies + chapter or goal AKPs per StateFlip. Always say "simulated"; state his 10,087 beside our 4,058. Review is the bottleneck.
- API Hub (U196, J269, staging, `RELEASES.apiHub`): /admin/api-hub reads the Cost report's `SUPPLIERS` (never copy them) plus analysis/embeddings in `apiHub.ts`. "In use" = the Balanced preset's default; no supplier API is integrated anywhere. The AI-model tournament (A47) there is a simulation: quality scores are assumptions, cost score uses a 1¢ floor so a free arm does not zero paid ones; a real tournament needs the backend and users. Label every figure list price / assumption / computed.
- Competitors (U195, J265, staging, `RELEASES.competitorsReport`): /admin/reports/competitors reads `competitorsReport.ts`, which must match `docs/research/competitors-calm-headspace-wakingup.md`; competitor figures are their claims or analyst estimates, label them so. Headline: they sell a library, we sell a StateFlip; they are ahead on content, evidence and B2B.
- Google Analytics (A14, J265): none in the app. Recommendation is GA4 only on landing pages for acquisition, behind consent; therapeutic data never goes to Google. The CSP is in static `vercel.json` shared by both sites, so a GA tag cannot be "enabled only when set" without splitting it: do not add a loader until the business owner decides property, consent and pages.
- Open questions for the business owner (J268): one file, `docs/OPEN-QUESTIONS.md` (58 questions, top 5, WhatsApp block, coverage of his workbooks). Add new questions there and drop answered ones; do not scatter them. His 1 Dec naming answers reserve "Stage" for compute stages 1–3 and put Marketing in its own function, which conflicts with later asks: ask, do not assume.
- Audience CNN (U194, staging, `RELEASES.audienceCnn`): the business owner's persona hierarchy (segment → type → cluster → behavioural states → onboarding/scripts) sits on top of /admin/personas. His rows come only from `scripts/audience/extract.py` (re-run it, never hand-edit `generated/audienceSource.ts`); every mapping we add lives in `audienceCnn.ts` and must stay labelled "ours, to review". His sheet repeats 20 cluster names and its onboarding ids do not match its Segments tab: asked, not fixed.
- VersionTag (U194, staging, `RELEASES.elementVersions`): PageHeader shows the route's version chip from `src/admin/data/elementVersions.ts` automatically (`version={false}` hides it, `version="key"` picks a section). When an update changes a listed page, add a line at the top of its history in the same commit.
- /admin/big-picture (U191, staging, `RELEASES.bigPicture`) is the visual answer to the business owner's vocabulary; keep its concept colours (Definition s4, AKP s1, Chapter s3, StateFlip s5, Tournament s2, Score s6) if you extend it. Its node trees (U192) share one `Tree` component (U193: pass `levels` for depth names, `group`/`tag` on nodes; desktop columns are a fixed 196px so the heads align). DOJO = the business owner's knowledge workbook (`docs/briefs/2026-11-26-dojo-objective-learning.xlsx`: VES body areas, DOJO_C/DOJO_M concepts by frame, duals, causal layering, skills); its sleep rows are `DOJO_LINKS` and they pick each layer's lead AKPs in `sleepChapterPlan.ts`. The tree component: left → right from `lg:`, indented below it.
- Never read a gesture ref inside a React state updater: it runs later, after pointerup may clear it. That crashed /admin/akps on pan (U190); capture values at the event (`akpGraphView.ts`). Admin rail active state matches the query too (`navMatch.ts`): Brand AKPs vs AKPs.
- "Layer" means two things (AKP depth vs chapter stage Mood/Habit/Skill) and confuses the product owner; renaming the chapter one to "Stage" is proposed (J254, open).
- Proposal 2.1 phone pass (U201, J278): the business owner reads the admin on his phone; 2.1 has its own Compare21 (shared Compare untouched), AFTER shows content inline. The example script (`src/admin/data/exampleScript.ts`) is ours, labelled; its phases/timings come from exampleBrief(), its AKPs from sleepChapterPlan(); markup `[pause Ns]` and `{cue}`.
- Production (U200, J276): every admin page is now on production; only the mobile app versions v6/v7 stay staging.
- Admin Help drawer (U189, staging, `RELEASES.adminHelp`): per-page text in `src/admin/data/pageHelp.ts`; keep it current when a page changes.
- Admin header "Updated <date>" chip (U187, J248) = build time of the deployment; the business owner checks it on a phone.
- Media production frameworks (J246, U185; on production since U186/J247, `RELEASES.mediaFrameworks`): `mediaFrameworks.ts` frames Voice/Music/Image/Video like Script's cascade and the Assembly; AKP counts per step come from the catalogue (never typed in), statuses partly/missing only (nothing generates media yet). The "one big prompt" = `productionBrief(chapter)` built from chapters.ts: its cost must equal the chapter's (tested). Suppliers stay generic (vendors are examples only). Backend mirrors the exported types (FOR-BACKEND §1.11).
- AKP release split (J244, U184): `RELEASES.akpImportData` (true everywhere) = imported AKP data (4,058 total); `RELEASES.akpUpdate` (staging) = Tree / Media pipeline UI only. Product owner's rule: "AKP matters must go to production, but anything UI stays as is". Proposal 1.0 reads `coreAkps()` (frozen 3,106); proposal 2.0's BEFORE draws 1.0's AFTER from `akpProposalParts.tsx`, never its own copy. The 2.0 knowledge tree is canonical ("I like this structure"): `uDimension` = its branch on every AKP, `uSub` the second level; inside each Business branch sit B2C / B2B / B2B2C / Shared (`businessModel()`): "Business is business". Approval audit: `APPROVAL` in akpProposal2.ts = docs/briefs/2026-12-04-akp-approval-checklist.md; keep both honest. Chapter repetitions research is next (draft note, not applied). Business owner wants an AI engineering and AI research expert stance: one model, composed, cited.
- Chapter time + Coach Planner (J243, U182, staging only, `RELEASES.uiV7`, not in PRODUCTION_VERSIONS): time lives in `chapters.ts` (`listensFor`, `timeOfPath`, `sleepTime`, `flipTime`, `livePlan`); one model, never a second. Listens (mood 1, habit 2, skill 2–3), the 15 min/day pace and the check-in → score factors are labelled assumptions. The app's v7 Progress → Plan reads them through `lib/coachPlanner.ts`; label numbers "Predicted by Aurelia's model". Our days (sleep 65) are far above the owner's mock-up (10): say so, do not tune to match. Sign-off at /admin/versions/v7.
- Landing v4 (J231, U173, staging only, `RELEASES.retreatLandingV4`): /landing4 = v1 + Aurelia brand + Justine's REAL photo (`justine.webp`, supplied by the product owner; no "illustrative" label on it). The business owner prefers v1; keep v1 unchanged. Never invent quotes for Justine; her copy is `GUIDE` in `content.ts`.
- Design v6 (J237, U178, staging only, `RELEASES.uiV6`, not in PRODUCTION_VERSIONS): Data sources list + connect flow (example readings, brand-neutral marks) and Progress analytics whose numbers come only from `lib/progressModel.ts` (sleep chapter plan); always label model numbers "Example"/"Projected". v1–v5 must stay pixel-identical; sign-off at /admin/versions/v6.
- AKP update (J242, U183, staging only, `RELEASES.akpUpdate`): `akpImport.ts` appends PathAtlas (Wellness, "Path · <category>", frameworks as Method) and the Brand workbook's 215 rows (legacyId = his ids, MK-MEC for Marketing mechanics, Audience Emotions = Buyer StateFlip states) via `withImport` in baseAkps; off = production's 3,106 untouched. Imported rows carry `uFixed` so withUniversal keeps their fields. Tests that describe production mock the flag off. /admin/akps ?view=tree|pipeline. Path steps via `cascade()`.
- Universal AKP naming (J240, U181, no flag, goes to production): the universal fields `uId`/`uFunction`/`uDimension`/`uLayer`/`legacyId` (+ `media`) are the language now; say WL-MET-012 (was WS-C1-12), Function → Dimension → Layer. One source: `src/admin/data/akpUniversal.ts` (proposal 2.0 re-exports it). Old fields stay; never rename AKPs without the business owner (994 names over four words, report only). Edited AKPs keep their uId; added ones get the next number.
- AKP proposal 2.0 (J238, U179, staging only; web_prod at ee734c5): `/admin/akp-proposal-2` = 1.0 before → 2.0 after; the business owner's rule is now standing: every version update gets a simple before/after sign-off page. 2.0's universal levels are Function → Dimension → Layer → AKP; glossary, trees and Brand grouping are our draft, counts from akps.ts. Leave 1.0 untouched.
- AKP proposal simpler (J235, U177, staging only; web_prod at b23b48a): the page is Before → After at a glance for the business owner (structure, steps, one AKP), What stays, D1–D7; detail lives in one collapsed Details. Keep it short.
- AKP proposal (J232, U174, now also on production via U176): `/admin/akp-proposal` is a proposal, not a change: 4 functions + Analysis, one 8-field AKP shape, media as a tag, Identity as context, 16 steps → 8. Do not touch the AKP system until the business owner answers D1–D7 (Marketing inside Brand is D2).
- Landing photos round 2 (J229, U172, staging only): each landing has its own set; guide slots use `GuidePhoto` stand-ins captioned "not Justine": never present one as her.
- Landing photographs (J227, U171): /landing1–3 use 20 AI-generated images in `public/landing/` (illustrative, labelled in the top bar; runtime-cached, not precached). Justine is a real person: keep her a placeholder, never a generated face. The Higgsfield connector "Higssfield 2.0" is connected and every generation spends the owner's credits: ask before generating.
- Chapters (J226, U170): `src/admin/data/chapters.ts` is the Chapter contract for admin, app and backend (FOR-BACKEND §1.10): five layers with AKPs and cost, draft prompt, check-in, plus the Coach Planner (`gamePlan`, `replan`). It reads the one model; never add a second. One journey's chapter sum ($13.16) is not cost per StateFlip ($17.65 at 3–8 min; $26.46 in the model at 10 min). `/admin/chapters` is staging only (`RELEASES.chapters`).
- Challenges are out of the MVP (J225): `RELEASES.challenges = false` hides every consumer entry point; a bottom bar portalled to <body> must carry `data-above-tabbar` or the v4/v5 tab bar covers it (U169).
- `docs/briefs/EUGENE-CONTEXT.md`: everything about the business owner: timeline, models, decisions, open items. Add a row for every new input (J159). When the owner feels lost, answer from it in three parts: what he wants, what is built, what waits on whom (J160). Proposed next (J161, O52): a Reports menu where the buyer agents act as the iteration engine. It has a Buyer agent report (every iteration: hypothesis → change → run → delta → decision) and a Combination report (offer × version × agent × segment); people get a column later. Every report must end with a Sources block saying what it was built on (J166): the data, the rules version, the app version, the research, the documents, the estimates and the limits. Built in U116: `/admin/reports/buyer-agent` and `/admin/reports/combination` (registry `reportSources.ts`). The Cost report waits for the owner's chat. Part 1 arrived (J168, `docs/briefs/2026-11-24-cost-causal-ai-chat-part1.md`). The ask:
- compute cost across five media, per chapter, session and flip;
- three metric lines: compute cost, Causal AI (velocity and density), therapeutic;
- a therapeutic map in Product lab: the Product/Business/Wellness triangle.

The spec's progression numbers are simulated; show them as targets. The only measured costs are the 2025 old-admin figures (€40.27, voice 41%, video 37%). Part 0 (J169, `docs/briefs/2026-11-24-chat-part0-healing-map.md`): the retreat is a reach engine (influencers → app → paid), plus a dynamic Healing Map like Insight Timer's but on our learning state graph. Label any non-measured link honestly. **The combined 24 Nov task list is `docs/briefs/2026-11-24-chat-combined.md` (A–K, J170).** It starts with the cost report: compute cost per chapter for 3, 5 and 10 minutes, chapters per flip, the flip likelihood, and cost over time. Ask before building. The Gemini chat is the spec PDF; the Vimeo videos are skipped (J171).
- **Retreat landing wireframes (U167, J223):** `/landing1–3` in `src/landing/` (content in `content.ts`, pure helpers in `motion.ts`), staging only via `RELEASES.retreatLanding`. Lo-fi on purpose: placeholders, never invented quotes or names, illustrative numbers labelled; reduced motion must show the resting state. Ideation round 1, nothing chosen yet.
- **Retreat landing (U167/U168):** /landing1–3 are live on staging and production (flag `retreatLanding` true); lo-fi, placeholders only.
- **Per-chapter view (U165, J221):** `sleepChapterPlan.ts` derives chapters 1–42 from `trajectory(25)` (the one model) and assigns five AKPs per chapter (our draft). If the model changes, the table follows; keep the AKP ids in the catalogue (the test checks). When answering the business owner: more AKPs is not automatically better; reviewed, linked and measured AKPs are. He compares Aurelia to Insight Timer: library vs. path, content vs. outcome. A61 (brand design system, Kayak/Momondo + app, for Claude at scale) is open.
- **Desktop alignment (U166, J222):** a page header outside the `max-w-[960px]` content wrapper must pad to that column (`lg:px-[max(24px,calc((100%-960px)/2+24px))]`) or the title drifts from the sections; Lucide `Play` sits 1/24 of its size right of centre (bbox 6–20), so a geometrically centred glyph needs that shift.
