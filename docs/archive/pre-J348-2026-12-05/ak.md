# Aurelia — what an AI working here should know

**Covers up to J292** · updated 5 Dec 2026

The short, current working knowledge for any AI (or developer) picking this up.
Read this, then `docs/HANDOFF.md` ("Start here for a new agent", then §4 for
the state now). History lives in HANDOFF §17, `WORK-JOURNAL.md`,
`UPDATE-LOG.md`; engineering conventions in `CLAUDE.md`.

## 0 · Standing rules (deduplicated, current)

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
| Open questions for him | 58 + 7 | `docs/OPEN-QUESTIONS.md` |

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

