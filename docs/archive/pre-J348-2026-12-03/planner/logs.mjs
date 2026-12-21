import fs from 'node:fs'
const R = process.argv[2]
const SHA = process.argv[3]
const f = (p) => `${R}/${p}`
function edit(p, fn) {
  const s = fs.readFileSync(f(p), 'utf8')
  const t = fn(s)
  if (t === s) throw new Error(`no change in ${p}`)
  fs.writeFileSync(f(p), t)
}
const after = (s, anchor, add) => {
  const i = s.indexOf(anchor)
  if (i < 0) throw new Error(`anchor missing: ${anchor.slice(0, 50)}`)
  const e = s.indexOf('\n', i) + 1
  return s.slice(0, e) + add + s.slice(e)
}
const before = (s, anchor, add) => {
  const i = s.indexOf(anchor)
  if (i < 0) throw new Error(`anchor missing: ${anchor.slice(0, 50)}`)
  return s.slice(0, i) + add + s.slice(i)
}

const uRow = `| U182 | \`${SHA}\` | 2026-12-03 | Chapter time model (AI-made minutes, listens per chapter, listening minutes, days to flip; sleep in full, all 125 as model estimates) on Admin → Chapters (Time) and the StateFlips list; design v7 = v6 + the Coach Planner (Progress → Plan: up to 3 StateFlips in parallel, game plans from the model, two-week calendar, daily check-in, re-plan from predicted vs actual); Admin → v7 before / after. Staging only. | [patch](update-log/patches/U182-${SHA}.patch) |\n`
const jRow = `| J241 | 2026-12-03 | Code | Business owner: chapter model with time (minutes, listens, days per StateFlip) and the Coach Planner in the app (3 StateFlips in parallel, dynamic game plans from predictions vs check-ins); built as U182, design v7 staging only | U182 |\n`

edit('docs/UPDATE-LOG.md', (s) => {
  s = after(s, '| U180 | `2e5dba1`', uRow.replace('update-log/patches', 'patches'))
  return before(s, '### U180 — AKP proposal 2.0 on production', `### U182 — Chapter time model and the Coach Planner (design v7, staging only)

- **Commit:** \`${SHA}\` · 2026-12-03.
- **Request (J241):** business owner (docs/briefs/2026-12-03-pathatlas-coach-planner.md, 2026-12-01 part 3): "chapter model.. need time included.. minutes of content made via AI across chapters.. how many times listen to each chapter.. and days to make state-flips"; "user chooses 3 Universal needs (3 state flips).. 3 sessions in parallel.. I need to see these predicts made by our AKP analysis AI brain"; "Gameplan is dynamic, as we iterate on it via predictions vs actuals (users feedback)".
- **Interpretation:** one model, extended in \`chapters.ts\`: minutes by layer (existing 3/4/6/8 rule); listens mood 1, habit 2 (the next night), skill 2 and 3 from a score of 75 (assumption); listening minutes = Σ minutes × listens; days from a schedule at 15 listening minutes a day (the mock-up's 150 min / 10 days), at most 3 sittings, re-listens on a later day. Sleep in full (42 chapters); any other StateFlip from its chapters to flip (the model path of that length via \`startForChapters\`), labelled model estimates. Re-plan (\`livePlan\`): actual uplift = model uplift × face (0.3/0.65/1/1.2/1.4) × 0.5 if not helped; pace = actual ÷ predicted progress, shrunk towards 1 by done ÷ (done + 6), 0.6–1.5; behind (<0.9) re-plans the rest with the model's trajectory at that speed + one more listen of the next chapter, ahead (>1.1) re-plans shorter. In the app, design v7 (cumulative, \`RELEASES.uiV7\`), Progress gets a first tab "Plan"; plans and check-ins in \`aurelia.planner\` (lib/storage). Its check-in is separate from the existing Daily check-in (to merge later).
- **Files:** \`src/admin/data/chapters.ts\` (time model + \`livePlan\`) + \`chapterTime.test.ts\`; \`src/admin/pages/lab/ChaptersPage.tsx\` (Time section), \`src/admin/pages/lab/StateFlipsCatalogue.tsx\` (list columns only); new \`src/lib/coachPlanner.ts\`, \`src/components/wellness/CoachPlannerV7.tsx\`, \`src/admin/pages/V7BeforeAfterPage.tsx\`, \`public/admin/versions/v7/*.webp\`; edits in \`src/pages/WellnessPage.tsx\`, \`src/versions/{versions,releases}.ts\`, \`src/styles/versions.css\` (tab-bar rule widened to 7), \`src/App.tsx\`, \`src/admin/AdminLayout.tsx\`, \`src/designsystem/catalogue.ts\`.
- **Before → after:** chapters had minutes and cost only → minutes, listens, listening minutes and days (sleep 42 ch · 273 AI min · 85 listens · 591 min · 65 days at 15 min/day); StateFlips list had chapters/chance/cost → + Minutes · Listens · Days for all 125; v6 Progress → v7 Progress → Plan with up to 3 Game Plan cards, calendar, check-in and re-plan.
- **Revert:** \`git revert --no-commit ${SHA} && git checkout HEAD -- docs/\`.

`)
})

edit('docs/CHANGE-LOG.md', (s) => before(s, '### 2026-12-03 — AKP proposal 2.0 on production (U180, J239)', `### 2026-12-03 — Chapter time model and the Coach Planner, design v7 (U182, J241)

Chapters get time: AI-made minutes, listens per chapter (mood 1, habit 2, skill 2–3), listening minutes and days to flip, on Admin → Chapters (Time) and as Minutes · Listens · Days on the StateFlips list (all 125, model estimates). New staging-only design v7 (= v6 +): Progress → Plan, the Coach Planner with up to 3 StateFlips in parallel, game plans from the model, a two-week calendar, a daily check-in and a re-plan from predicted vs actual. Admin → v7 before / after. v1–v6 unchanged; v7 not offered on production. Mobile (Flutter) not changed.

Branches: \`chapters-planner\` (local, for the parent session to merge into \`web_app\` + \`admin_cms\`; not \`web_prod\`).

`))

edit('docs/WORK-JOURNAL.md', (s) => {
  s = after(s, '| J239 | 2026-12-03 | Ops + code', jRow)
  return before(s, '### J239 — AKP proposal 2.0 on production', `### J241 — Chapter time model and the Coach Planner (design v7)
- **Asked:** time in the chapter model (AI-made minutes, listens per chapter, days to flip, per StateFlip); the Coach Planner in the app with 3 StateFlips in parallel whose game plans come from the AI brain and change with check-ins (predictions vs actuals).
- **Done (U182).** Rules and numbers: sleep in full 42 chapters, 273 AI-made minutes, 85 listens, 591 listening minutes, 65 days at 15 min a day; for the middle person sleep 34 ch / 519 min / 58 days, anxiety → calm 20 / 362 / 42, feeling stuck → adaptability 14 / 278 / 34. These are far above the mock-up's "28 chapters · 150 min · 10 days" because of the listens; say so to the business owner. v7 on staging only; v6 proven unchanged by pixel diff (only the build SHA differs).
- **Open:** listens and the check-in → score factors are assumptions; merge the planner check-in with the Daily check-in; calendar context (busy days) needs calendar access; production on request after sign-off on /admin/versions/v7.

`)
})

edit('docs/HANDOFF.md', (s) => {
  s = s.replace('**State as of J239 / U180** (3 Dec 2026).', '**State as of J241 / U182** (3 Dec 2026).')
  s = before(s, '**Landing v4** (U173, J231, staging only)', `**Coach Planner, design v7** (U182, J241, staging only, \`RELEASES.uiV7\`): v6 + Progress → Plan: up to 3 StateFlips in parallel, Game Plan cards (chapters · listening minutes · days) from \`chapters.ts\` (\`livePlan\`, \`flipTime\`, \`sleepTime\`) via \`lib/coachPlanner.ts\`, a two-week calendar, a daily check-in and a re-plan from predicted vs actual. The chapter time model (minutes, listens, days) is on Admin → Chapters (Time) and the StateFlips list. Sign-off: /admin/versions/v7. Built on branch \`chapters-planner\` for the parent session to merge (U181/J240 are another agent's).

`)
  s = s.replace('**Numbering as of 2 Dec 2026:** last U = **U180**, last J = **J239** (U178/J237: the v6 work)', '**Numbering as of 3 Dec 2026:** last U = **U182**, last J = **J241** (U182/J241: chapter time + Coach Planner, design v7; U181/J240 taken by a parallel agent)')
  s = s.replace('**v6** (U178, staging only behind `RELEASES.uiV6`) = v5 + the Data sources list and connect flow and Progress analytics from the AI brain.', '**v6** (U178, staging only behind `RELEASES.uiV6`) = v5 + the Data sources list and connect flow and Progress analytics from the AI brain. **v7** (U182, staging only behind `RELEASES.uiV7`) = v6 + the Coach Planner (Progress → Plan).')
  s = after(s, '| U180 | `2e5dba1`', uRow)
  return after(s, '| J239 | 2026-12-03 | Ops + code', jRow)
})

edit('docs/AI-KNOWLEDGE.md', (s) => {
  s = s.replace('**Covers up to J239**', '**Covers up to J241**')
  return before(s, '- Design v6 (J237, U178', `- Chapter time + Coach Planner (J241, U182, staging only, \`RELEASES.uiV7\`, not in PRODUCTION_VERSIONS): time lives in \`chapters.ts\` (\`listensFor\`, \`timeOfPath\`, \`sleepTime\`, \`flipTime\`, \`livePlan\`); one model, never a second. Listens (mood 1, habit 2, skill 2–3), the 15 min/day pace and the check-in → score factors are labelled assumptions. The app's v7 Progress → Plan reads them through \`lib/coachPlanner.ts\`; label numbers "Predicted by Aurelia's model". Our days (sleep 65) are far above the owner's mock-up (10): say so, do not tune to match. Sign-off at /admin/versions/v7.
`)
})

edit('CLAUDE.md', (s) => after(s, '**v6 = v5 + Data sources as one list', `**v7 = v6 + the Coach Planner (U182), staging only** (\`RELEASES.uiV7\`; not in \`PRODUCTION_VERSIONS\`): Progress → Plan, up to 3 StateFlips with game plans from the chapter time model, re-planned after each check-in.
`))

edit('docs/briefs/EUGENE-CONTEXT.md', (s) => after(s, '| A72 | Progress analytics like the reference', `| A73 | Chapter model with time: AI-made minutes, listens per chapter, days to flip, per StateFlip | 2026-12-03 brief | draft on staging (U182) |
| A74 | Coach Planner: 3 StateFlips in parallel with dynamic game plans (predictions vs check-ins) | 2026-12-03 brief | draft on staging (U182) |
`))
console.log('ok')
