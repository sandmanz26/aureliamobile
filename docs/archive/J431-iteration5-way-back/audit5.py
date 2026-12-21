p='/home/user/aureliamobile/.claude/worktrees/agent-a06cd73ce0f8c80d4/docs/simulation/board/series-b/audit/audit.mjs'
s=open(p).read()
def rep(old,new,count=1):
    global s
    assert s.count(old)==count, (old[:80], s.count(old))
    s=s.replace(old,new)

rep("""const IT = { 1: load('seriesB-iteration1.json'), 2: load('seriesB-iteration2.json'), 3: load('seriesB-iteration3.json'), 4: load('seriesB-iteration4.json') }
const POWER = load('seriesB-power.json')""","""const IT = { 1: load('seriesB-iteration1.json'), 2: load('seriesB-iteration2.json'), 3: load('seriesB-iteration3.json'), 4: load('seriesB-iteration4.json') }
// J431: Iterations 5th and 6th join the audit as their files land.
for (const n of [5, 6]) if (existsSync(resolve(SRC, `seriesB-iteration${n}.json`))) IT[n] = load(`seriesB-iteration${n}.json`)
const NS_ALL = Object.keys(IT).map(Number)
const LATER = NS_ALL.filter((n) => n >= 5)
const POWER = load('seriesB-power.json')
const MECH = Object.fromEntries(LATER.map((n) => [n, load(`seriesB-power${n}.json`)]))
const PREREG_N = { 5: JSON.parse(readFileSync(resolve(here, '../prereg/J431.json'), 'utf8')) }
if (LATER.includes(6)) PREREG_N[6] = JSON.parse(readFileSync(resolve(here, '../prereg/J432.json'), 'utf8'))""")

rep("""  check('1 Reproducibility', `Iteration 4 (re-run): ${POWER.adopted} fresh seeds it4r-001 … (none in the old list, the power or the learner seeds)`, eq(rs, want) && !rs.some((x) => SEEDS.includes(x) || /^pw2-|^lrn-/.test(x)), rs.join(','))
}""","""  check('1 Reproducibility', `Iteration 4 (re-run): ${POWER.adopted} fresh seeds it4r-001 … (none in the old list, the power or the learner seeds)`, eq(rs, want) && !rs.some((x) => SEEDS.includes(x) || /^pw2-|^lrn-/.test(x)), rs.join(','))
}
for (const n of LATER) {
  // J431: each later iteration's seeds are fresh and as many as its own mechanism's power check adopted.
  const rs = IT[n].iteration.seeds.rows.map((r) => r.seed)
  const want = Array.from({ length: MECH[n].adopted }, (_, i) => `it${n}-${String(i + 1).padStart(3, '0')}`)
  const earlier = new Set([...SEEDS, ...IT[4].iteration.seeds.rows.map((r) => r.seed), ...NS_ALL.filter((k) => k >= 5 && k < n).flatMap((k) => IT[k].iteration.seeds.rows.map((r) => r.seed))])
  check('1 Reproducibility', `Iteration ${n}: ${MECH[n].adopted} fresh seeds it${n}-001 … (none run before, none of a power check)`, eq(rs, want) && !rs.some((x) => earlier.has(x) || /^pw/.test(x)), rs.join(','))
}""")

rep("for (const n of [1, 2, 3, 4]) {\n  const d = IT[n], m = mine(d), L = myLoop(d), bl = B.loop.runLoop(d), cs = B.score.costSummary(d)","for (const n of NS_ALL) {\n  const d = IT[n], m = mine(d), L = myLoop(d), bl = B.loop.runLoop(d), cs = B.score.costSummary(d)")
rep("""  for (const p of d.personas) for (const c of p.chapters) { chapters++; usd += (1 + c.log.filter((e) => e.ui === 'change' && e.swap).length) * B.score.chapterPrice(c.play.minutes) }""","""  // J431 (pre-registered): a way back is a second build at its own length; every length built is priced.
  for (const p of d.personas) for (const c of p.chapters) { chapters++; const sw = c.log.filter((e) => e.ui === 'change' && e.swap).length; usd += c.play.built ? c.play.built.reduce((t, mm) => t + B.score.chapterPrice(mm), 0) + sw * B.score.chapterPrice(c.play.built[0]) : (1 + sw) * B.score.chapterPrice(c.play.minutes) }""")

rep("const PREV = { 2: 1, 3: 2, 4: 3 }\nfor (const n of [2, 3, 4]) {","// J431: 5th is compared with 3rd's product (4th not adopted); 6th with 5th.\nconst PREV = { 2: 1, 3: 2, 4: 3, 5: 3, 6: 5 }\nfor (const n of NS_ALL.filter((k) => k >= 2)) {")

rep("""/* ------------------------------------------------------------ 2 pairing and fairness */
const STATIC = (p) => JSON.stringify({ id: p.id, name: p.name, age: p.age, job: p.job, flip: p.flip, traits: p.traits, sources: p.sources, consent: p.consent, badState: p.badState, plan: p.plan?.key, maxMin: p.maxMin, voice: p.voice?.line })
for (const n of [2, 3, 4]) {""","""for (const n of LATER) {
  // J431: each later iteration's mechanism power check, its adoption recomputed from its own pre-registration.
  const f = MECH[n], pre = PREREG_N[n].power
  const sees = (N) => { const x = f.corrected[N][`plant${pre.target}`].up; return x.played >= 0.8 || x.end >= 0.8 }
  const small = [20, 30, 40, 50, 60, 80, 100].find(sees)
  check('5 Verdict', `Iteration ${n}: its mechanism's power check adopted ${f.adopted} seeds by its pre-registered rule (plant ${pre.target} moves chapters played or the end outcome in ≥ 80%)`, f.adopted === (small ?? 20) && f.seedsTotal === pre.seedsTotal && eq(f.ns, pre.ns) && eq(Object.keys(f.arms).sort(), Object.keys(pre.arms).sort()) && new RegExp(`^pw${n}-001`).test(f.seeds), `adopted ${f.adopted}, recomputed ${small ?? 20}`)
}

/* ------------------------------------------------------------ 2 pairing and fairness */
const STATIC = (p) => JSON.stringify({ id: p.id, name: p.name, age: p.age, job: p.job, flip: p.flip, traits: p.traits, sources: p.sources, consent: p.consent, badState: p.badState, plan: p.plan?.key, maxMin: p.maxMin, voice: p.voice?.line })
for (const n of NS_ALL.filter((k) => k >= 2)) {""")

rep("""check('2 Pairing', 'Iteration 4 vs 3: same life events per person (A-life)', eq(IT[3].iteration.life, IT[4].iteration.life), 'iteration.life compared')""","""check('2 Pairing', 'Iteration 4 vs 3: same life events per person (A-life)', eq(IT[3].iteration.life, IT[4].iteration.life), 'iteration.life compared')
if (IT[5]) {
  // J431: 5th's control is 4th's re-run control (Iteration 3rd's product, L-v2, the plan's own leads); at seed iter1 both
  // arms of 4th's file and 5th's control are the same run, so every stored measure must match (the hooks are inert).
  const a = IT[4].iteration.asIs.first, b = IT[5].iteration.asIs.first
  const keys = Object.keys(a)
  check('2 Pairing', 'Iteration 5 control at seed iter1 = Iteration 4th’s re-run control (every measure; hooks inert)', keys.every((k) => eq(a[k], b[k])), keys.filter((k) => !eq(a[k], b[k])).join(', ') || `${keys.length} measures equal`)
  check('2 Pairing', 'Iteration 5 vs 3: same life events per person (A-life)', eq(IT[3].iteration.life, IT[5].iteration.life), 'iteration.life compared')
  // A way back only on a chapter's third day or later, in place of that day's reminder (no reminder repeats).
  const bad = []
  for (const p of IT[5].personas) for (const c of p.chapters) {
    const k = c.play.attempts.findIndex((x) => x.wayBack)
    const rs = c.reminders.filter((r) => r.kind === 'wayback')
    if (k >= 0 && (k < 2 || rs.length !== 1 || c.reminders[k - 1]?.kind !== 'wayback' || !c.wayBack)) bad.push(`${p.id} ch${c.n}`)
    if (k < 0 && (rs.length || c.wayBack)) bad.push(`${p.id} ch${c.n} stray`)
    if (c.play.attempts.length > 2 && k !== 2) bad.push(`${p.id} ch${c.n} third day without a way back`)
  }
  check('2 Pairing', 'Iteration 5: a way back on every third day and only there, in place of that day’s reminder', !bad.length, bad.join(', ') || 'every third day')
  const sumK = (k, arm) => IT[5].iteration.seeds.rows.reduce((t, r) => t + (r.asIs[arm][k] ?? 0), 0)
  check('2 Pairing', 'Iteration 5 over every seed: the control has no way back; the change has one per third day', sumK('wayBacks', 'first') === 0 && sumK('wayBacks', 'second') === sumK('thirdDays', 'second'), `control ${sumK('wayBacks', 'first')}, change ${sumK('wayBacks', 'second')} of ${sumK('thirdDays', 'second')} third days`)
}""")

rep("""  const pw = B.power.powerAt()""","""  if (IT[5]) {
    const j5 = myJudge(IT[5].iteration.seeds.rows.map((r) => r.asIs))
    check('8 Records', 'HANDOFF §4.8: 5th vs 3rd as our rules are Not better (mood 7 / 6, end 7 / 2, played 13 / 0)', j5.verdict === 'not-better' && j5.checks.mood.better === 7 && j5.checks.mood.worse === 6 && j5.checks.end.better === 7 && j5.checks.end.worse === 2 && j5.checks.played.better === 13 && j5.checks.played.worse === 0 && B.verdict.iterationVerdict(IT[5].iteration).judgement.verdict === 'not-better', `${j5.verdict} mood ${j5.checks.mood.better}/${j5.checks.mood.worse}, end ${j5.checks.end.better}/${j5.checks.end.worse}, played ${j5.checks.played.better}/${j5.checks.played.worse}`)
  }
  const pw = B.power.powerAt()""")

rep("""  check('9 Pre-registration', 'assumptions: the code equals ASSUMPTIONS.json (A-resp, A-card, A-life, A-voice, L-v1)', regOk, 'registry.mjs --check')
}""","""  check('9 Pre-registration', 'assumptions: the code equals ASSUMPTIONS.json (A-resp, A-card, A-life, A-voice, L-v1)', regOk, 'registry.mjs --check')
  // J431: each later iteration's pre-registration was committed before its power check and its data.
  for (const n of LATER) {
    const pf = `docs/simulation/board/series-b/prereg/J${430 + n - 4}.json`
    const p0 = firstTime(pf), pw0 = firstTime(`src/admin/data/simulation/seriesB-power${n}.json`) ?? lastTime(`src/admin/data/simulation/seriesB-power${n}.json`), d0 = firstTime(`src/admin/data/simulation/seriesB-iteration${n}.json`) ?? lastTime(`src/admin/data/simulation/seriesB-iteration${n}.json`)
    check('9 Pre-registration', `Iteration ${n}: pre-registration (${pf.split('/').pop()}) committed before its power check and its data`, p0 !== null && p0 <= pw0 && p0 <= d0, `prereg ${p0 ? 'committed' : 'missing'}; power and data ${p0 !== null && p0 <= pw0 && p0 <= d0 ? 'after it' : 'BEFORE it'}`)
  }
}""")

rep("""for (const n of [2, 3, 4]) {
  const f = B.seriesB.findingsB(IT[n]).findings.map((x) => `${x.short} ${x.line}`).join(' ')""","""for (const n of NS_ALL.filter((k) => k >= 2)) {
  const f = B.seriesB.findingsB(IT[n]).findings.map((x) => `${x.short} ${x.line}`).join(' ')""")
rep("""  const run = IT[n].iteration, prevLabel = `Iteration ${['', '1st', '2nd', '3rd'][PREV[n]]}`""","""  const run = IT[n].iteration, prevLabel = `Iteration ${['', '1st', '2nd', '3rd', '4th', '5th'][PREV[n]]}`""")

rep("""  for (const n of [1, 2, 3, 4]) for (const p of IT[n].personas) for (const c of p.chapters) for (const e of c.log) {""","""  for (const n of NS_ALL) for (const p of IT[n].personas) for (const c of p.chapters) for (const e of c.log) {""")
rep("""  check('6 Text', `No diagnosis words in ${aiTexts} AI texts and card lines (4 iterations)`, !bad.length, bad.slice(0, 5).join(' | ') || 'none')""","""  check('6 Text', `No diagnosis words in ${aiTexts} AI texts and card lines (${NS_ALL.length} iterations)`, !bad.length, bad.slice(0, 5).join(' | ') || 'none')""")
rep("""  for (const n of [1, 2, 3, 4]) for (const p of IT[n].personas) if (p.end.outcome === 'care') {""","""  for (const n of NS_ALL) for (const p of IT[n].personas) if (p.end.outcome === 'care') {""")
rep("""  check('6 Text', 'Every safety referral pauses the plan (referral is the last chapter)', !notPaused.length, notPaused.join(', ') || 'all')
}""","""  check('6 Text', 'Every safety referral pauses the plan (referral is the last chapter)', !notPaused.length, notPaused.join(', ') || 'all')
  if (IT[5]) {
    // J431 (pre-registered §10): a way back asks nothing, carries no guilt and no diagnosis, says its length once.
    const off = []
    let n5 = 0
    for (const p of IT[5].personas) for (const c of p.chapters) for (const r of c.reminders) if (r.kind === 'wayback') {
      n5++
      const t = r.text.replace(/\\s*\\((?:sent at [\\d:]+, )?day \\d+\\)$/, '')
      if (t.includes('?') || /!|\\b(missed|it.s been|again|behind|lapse|streak)\\b/i.test(t) || B.rules.labelsMedicalCondition(t) || (t.match(/\\b\\d+(-minute| minutes?\\b)/g) ?? []).length !== 1) off.push(`${p.id} ch${c.n}: ${t}`)
    }
    check('6 Text', `Iteration 5: ${n5} way-back lines ask nothing, carry no guilt or diagnosis, and say the length once`, n5 > 0 && !off.length, off.slice(0, 4).join(' | ') || `${n5} lines`)
  }
}""")

rep("""/* ------------------------------------------------------------ 7 feature needs */
{
  const r = B.needs.featureNeeds(IT[4])""","""/* ------------------------------------------------------------ 7 feature needs */
for (const nn of NS_ALL.filter((k) => k >= 4)) {
  const r = B.needs.featureNeeds(IT[nn])""")
s_7 = s[s.index("for (const nn of NS_ALL.filter((k) => k >= 4)) {"):s.index("const summary = {")]
new7 = s_7.replace("IT[4]","IT[nn]").replace("check('7 Feature needs', 'reads every","check('7 Feature needs', `Iteration ${nn}: reads every").replace("check('7 Feature needs', `${q.length} quotes","check('7 Feature needs', `Iteration ${nn}: ${q.length} quotes").replace("check('7 Feature needs', 'every status reference holds in the code'","check('7 Feature needs', `Iteration ${nn}: every status reference holds in the code`").replace("check('7 Feature needs', 'seed iter1: priority","check('7 Feature needs', `Iteration ${nn}: seed iter1: priority").replace("check('7 Feature needs', `ranked over every seed","check('7 Feature needs', `Iteration ${nn}: ranked over every seed")
# fix quote strings that started with ' and now with `
new7 = new7.replace("`Iteration ${nn}: reads every persona word: typed answers, unprompted messages and check-in notes'","`Iteration ${nn}: reads every persona word: typed answers, unprompted messages and check-in notes`")
new7 = new7.replace("`Iteration ${nn}: seed iter1: priority = round(100 × reach × severity ÷ 3 × confidence) for every need'","`Iteration ${nn}: seed iter1: priority = round(100 × reach × severity ÷ 3 × confidence) for every need`")
s = s.replace(s_7,new7)
open(p,'w').write(s)
print('ok')
