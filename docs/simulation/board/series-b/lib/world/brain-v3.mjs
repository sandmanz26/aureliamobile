// Brain v3 (J471, the product owner: "improve the AKP side again, perfect our AI brain: roast, improve, roast again,
// then improve again"). A NEW overlay: brain v2's classification of the 1,147 script rows is re-run in memory and left
// as it is (graph/brain-v2/ and its report stay reproducible); brain v3 adds the overlay in brain-v3-research.mjs
// (re-grades, need fixes, four need variants, a ladder per need, personalisation fields, richer contraindications,
// "if flat", plain lines) and the versioned safety screen in brain-v3-safety.mjs. Deterministic; no AI call.
//
// Never edits src/admin/data/akps.ts, the generated sources, graph.json, brain v2's files or src/admin/data/safetyScreen.ts.
// Writes graph/brain-v3/*, the coach chat artifact's catalogue.json (and injects brain-v3-select.mjs into its
// index.html), and docs/reports/akp-brain-v3/REPORT.md.
//   node docs/simulation/board/series-b/lib/world/brain-v3.mjs --write | --check
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build as buildV2, loadInputs as loadInputsV2 } from './brain-v2.mjs'
import { ARCHETYPES, FAMILIES, GRADES, GRADE_WEIGHT, PLAIN, SOURCES } from './brain-v2-research.mjs'
import { ARCH_V3, CONDITIONS_V3, CONTRA_POLICY, DEFAULT_RUNG, FAITH_WORDS, IF_FLAT, LADDER, NEED_WORDS, OFFER_DENY, REGRADE, ROW_V3, SOURCES_V3, TRADITION, VARIANTS } from './brain-v3-research.mjs'
import { CHECK_QUESTION, CHECK_YES, FIGURES_V3, PATTERNS_ROUND1, PATTERNS_ROUND2, PATTERNS_V3, SAFETY_VERSION } from './brain-v3-safety.mjs'
import * as CASES from './brain-v3-safety-cases.mjs'
import { brainV3 } from './brain-v3-select.mjs'
import { redTeam, runHarness, safetyEval } from './brain-v3-harness.mjs'
import { report } from './brain-v3-report.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const SB = resolve(HERE, '../..')
export const ROOT = resolve(SB, '../../../..')
export const DIR = resolve(SB, 'graph/brain-v3')
export const PERSONAS_DIR = resolve(ROOT, 'docs/simulation/personas/v2/generated')
export const FILES = {
  practices: resolve(DIR, 'practices.json'), needMap: resolve(DIR, 'need-map.json'), research: resolve(DIR, 'research.json'),
  safety: resolve(DIR, 'safety.json'), harness: resolve(DIR, 'harness.json'), proposals: resolve(DIR, 'proposals.csv'),
  // J472: the live artifact moved to brain v4; brain v3's page and catalogue are kept in brain-v3/ so v3 stays reproducible.
  artifact: resolve(ROOT, 'docs/prototypes/coach-chat-artifact/brain-v3/catalogue.json'), artifactHtml: resolve(ROOT, 'docs/prototypes/coach-chat-artifact/brain-v3/index.html'),
  report: resolve(ROOT, 'docs/reports/akp-brain-v3/REPORT.md'),
}
export const SCHEMA = 'aurelia.brain-v3/1'
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16)
const byId = (x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0)
const ALL_SOURCES = { ...SOURCES, ...SOURCES_V3 }

/** Everything besides the catalogue and the safety module: brain v2's inputs and persona set v2 (read-only). */
export function loadInputs() {
  const personas = readdirSync(PERSONAS_DIR).filter((f) => f.endsWith('.json') && f !== 'set.json').sort().map((f) => JSON.parse(readFileSync(resolve(PERSONAS_DIR, f), 'utf8')).persona)
  return { v2: loadInputsV2(), personas }
}

/* Conditions brain v3 attaches to a practice type beyond brain v2's labels (each with its reason). */
const SIBLING = { 'future-self': ['bereavement', 'depression'], 'body-scan': ['trauma'], paradoxical: ['trauma', 'bereavement', 'depression'] }
const DOZE = ['paradoxical', 'yoga-nidra', 'self-hypnosis']
const MOVEMENT_TYPES = new Set(['movement', 'awe-nature', 'walking-meditation', 'yoga-taichi'])
const GENTLE_BREATH = new Set(['slow-breathing'])

/** Per practice type: the conditional cautions brain v3 adds when the person has the condition. */
function cautionsOf(id, A3) {
  const k = {}
  if (MOVEMENT_TYPES.has(id)) k.heart = 'Gentle pace; stop if you feel chest pain, dizziness or very short of breath.'
  if (id === 'yoga-taichi') k.pregnancy = 'No hot rooms and no strain; skip poses that press on the belly.'
  if (A3.posture === 'lying' || A3.mech === 'body-relax') k.postnatal = 'Put the baby down in their own safe space first, in case you doze off.'
  if (id === 'stimulus-control' || id === 'yoga-taichi' || id === 'walking-meditation') k.older = 'Take it slowly; sit first and keep a light on or a chair near.'
  if (A3.eyes === 'either') k.trauma = 'Your eyes can stay open; stop if a hard memory comes up.'
  if (['mindfulness', 'breath-awareness', 'body-scan'].includes(id)) k.depression = 'Keep the silent parts short.'
  k.hearing = 'The words are on screen too.'
  if (CONTRA_POLICY.asthmaGentleBreathing && GENTLE_BREATH.has(id)) k.asthma = 'No holds; stop if it feels tight or wheezy and keep your inhaler near.'
  return k
}

export function build(akps, safety, inputs) {
  const r2 = buildV2(akps, safety, inputs.v2)
  const archV2 = new Map(ARCHETYPES.map((a) => [a.id, a]))
  const appConds = safety.CONDITIONS.map((c) => c.id)
  const CONDS = [...safety.CONDITIONS.map((c) => ({ id: c.id, label: c.label, avoid: c.avoid, source: 'app (safetyScreen.ts)' })), ...CONDITIONS_V3.map((c) => ({ id: c.id, label: c.label, avoid: c.avoid, source: 'brain v3' }))]
  for (const [id] of Object.entries(ROW_V3)) if (!r2.practices.some((p) => p.id === id)) throw new Error(`ROW_V3: unknown id ${id}`)
  for (const v of VARIANTS) for (const r of v.refs) if (!ALL_SOURCES[r]) throw new Error(`unknown source ${r}`)
  for (const [id, a] of Object.entries(ARCH_V3)) { if (!archV2.has(id)) throw new Error(`ARCH_V3: unknown type ${id}`); for (const r of a.refsAdapt ?? []) if (!ALL_SOURCES[r]) throw new Error(`unknown source ${r}`) }

  // 1 · Practices: brain v2's servable rows with the v3 overlay.
  const excluded = [], relaxed = [], rows = []
  for (const p of r2.practices.filter((x) => x.servable).sort(byId)) {
    const fix = ROW_V3[p.id] ?? {}
    if (fix.exclude) { excluded.push({ id: p.id, name: p.name, why: fix.exclude }); continue }
    const arch = fix.arch ?? p.archetype, A2 = archV2.get(arch), A3 = ARCH_V3[arch]
    if (!A3) throw new Error(`no ARCH_V3 for servable type ${arch} (${p.id})`)
    const needs = {}, dropped = {}
    for (const [fam, [fit, grade]] of Object.entries(A2.needs)) needs[fam] = { fit, grade, why: 'brain v2' }
    for (const [fam, [fit, grade, why]] of Object.entries(REGRADE[arch] ?? {})) { if (fit === null) { delete needs[fam]; dropped[fam] = why } else needs[fam] = { fit, grade, why } }
    if (fix.only) for (const fam of Object.keys(needs)) if (!fix.only.includes(fam)) { dropped[fam] = fix.why; delete needs[fam] }
    for (const [fam, [fit, grade]] of Object.entries(fix.add ?? {})) { needs[fam] = { fit, grade, why: fix.why }; delete dropped[fam] }
    for (const fam of Object.keys(needs)) if (needs[fam].fit < 0.3) { dropped[fam] = needs[fam].why; delete needs[fam] }
    // Contraindications: brain v2's (app rules + research), minus the relaxed research labels, plus brain v3's.
    const contra = []
    for (const c of p.contra) {
      const research = c.source.startsWith('research')
      const relax = research && ((c.condition === 'heart' && MOVEMENT_TYPES.has(arch) && A3.effort <= 1) || (c.condition === 'pregnancy' && arch === 'yoga-taichi') || (c.condition === 'asthma' && CONTRA_POLICY.asthmaGentleBreathing && GENTLE_BREATH.has(arch) && !A3.holds))
      if (relax) relaxed.push({ id: p.id, condition: c.condition, why: c.condition === 'heart' ? 'R1-C2: the app’s heart rule avoids strenuous practice, not gentle movement (exercise is first-line care for high blood pressure); a caution instead' : c.condition === 'pregnancy' ? 'R1-C4: the app’s pregnancy rule avoids inversions and strain, not all gentle yoga (acog-804); a caution instead' : 'asthma policy (clinician question)' })
      else contra.push(c)
    }
    const add = (condition, because) => { if (!contra.some((c) => c.condition === condition)) contra.push({ condition, because, source: 'research (brain v3)' }) }
    if (A3.holds) for (const c of ['asthma', 'pregnancy', 'heart']) add(c, 'breath holds')
    for (const c of SIBLING[arch] ?? []) add(c, `R1-C5: the app rule fires on some ${arch} rows by their words; the same practice type under other words`)
    if (A3.eyes === 'closed' && ['imagery', 'body-relax'].includes(A3.mech)) add('trauma', 'R1-C6: eyes-closed immersion (the app’s own trauma rule)')
    if (['walking', 'standing'].includes(A3.posture) && !A3.adapt?.mobility) add('mobility', 'R1-C1: needs walking or standing and has no seated version')
    if (DOZE.includes(arch)) add('postnatal', 'R1-C7: staying awake on purpose, or a long deep practice: wrong for a parent short of sleep, and a dozing risk holding a baby')
    if (A3.metaphor) add('literal', 'R1-L2: imagery- or metaphor-led; a literal reader gets lost')
    for (const c of fix.contra ?? []) add(c.condition, c.because)
    for (const c of contra) if (![...appConds, ...CONDITIONS_V3.map((x) => x.id)].includes(c.condition)) throw new Error(`unknown condition ${c.condition}`)
    const tradition = TRADITION.test(p.name)
    rows.push({ id: p.id, name: p.name, plain: p.plain, line: p.line, archetype: arch, archetypeV2: p.archetype, minutes: p.minutes, range: p.minutesRange, time: p.time, needs, dropped, contra, cautions: p.cautions, onlyIf: A2.onlyIf ? 'faith' : null, tradition,
      bonus: { reviewed: p.catalogue.reviewed.filter((e) => e.kept).map((e) => e.need), ownLine: !!PLAIN[p.id], tags: p.catalogue.tags.filter((t) => t.kept).map((t) => t.family), technique: p.layer === 'Techniques', sim: p.simulated?.label?.startsWith('helped') ? 1 : p.simulated?.label?.startsWith('no change') || p.simulated?.label?.startsWith('worse') ? -1 : 0 },
      rowFix: fix.why ?? null })
  }
  const R = new Map(rows.map((r) => [r.id, r]))

  // 2 · Need map: 19 families and 4 variants; ranked, one row per plain name, rung by the ladder.
  const rungOf = (fam, arch) => LADDER[fam]?.[arch] ?? DEFAULT_RUNG[arch] ?? 2
  const weight = (r, fam, fit, grade, famsForBonus) => (Math.round(100 * fit * GRADE_WEIGHT[grade]) + (famsForBonus.some((f) => r.bonus.reviewed.includes(f)) ? 6 : 0) + (r.bonus.ownLine ? 3 : 0) + (famsForBonus.some((f) => r.bonus.tags.includes(f)) ? 2 : 0) + r.bonus.sim + (r.bonus.technique ? 1 : 0)) / 100
  const rankFamily = (fam, scoreOf) => {
    const out = [], names = new Set()
    const cands = rows.filter((r) => !r.tradition).map((r) => ({ r, s: scoreOf(r) })).filter((x) => x.s).map(({ r, s }) => ({ id: r.id, name: r.plain, archetype: r.archetype, fit: s.fit, grade: s.grade, weight: weight(r, fam, s.fit, s.grade, s.fams), rung: rungOf(fam, r.archetype), onlyIf: r.onlyIf }))
      .sort((x, y) => y.weight - x.weight || byId(x, y))
    for (const c of cands) { if (names.has(c.name)) continue; names.add(c.name); out.push(c) }
    return out
  }
  const needMap = {}
  for (const f of FAMILIES) needMap[f.id] = { label: f.label, base: null, practices: rankFamily(f.id, (r) => r.needs[f.id] && { ...r.needs[f.id], fams: [f.id] }) }
  for (const v of VARIANTS) needMap[v.id] = { label: v.label, base: v.when, practices: rankFamily(v.id, (r) => {
    if (v.drop[r.archetype]) return null
    if (v.add[r.archetype]) { const [fit, grade] = v.add[r.archetype]; return { fit, grade, fams: Object.keys(v.from) } }
    let best = null
    for (const [f, k] of Object.entries(v.from)) { const n = r.needs[f]; if (n && (!best || n.fit * k > best.fit)) best = { fit: Math.round(n.fit * k * 100) / 100, grade: n.grade, fams: [f] } }
    return best && best.fit >= 0.3 ? best : null
  }) }
  for (const [fam, m] of Object.entries(needMap)) {
    m.byRung = [1, 2, 3].map((k) => m.practices.filter((p) => p.rung === k).length)
    m.types = new Set(m.practices.map((p) => p.archetype)).size
    m.byGrade = Object.fromEntries(GRADES.map((g) => [g, m.practices.filter((p) => p.grade === g).length]))
    if (m.practices.length < 6) throw new Error(`${fam}: fewer than 6 practices`)
  }

  // 3 · The artifact catalogue (also what the harness runs on: one implementation).
  const TOP = 40
  const used = new Set()
  const catNeed = {}
  for (const [fam, m] of Object.entries(needMap)) { const l = m.practices.slice(0, TOP); catNeed[fam] = l.map((p) => [p.id, p.weight, p.grade, p.rung]); for (const p of l) used.add(p.id) }
  const catPractices = {}
  for (const id of [...used].sort()) { const r = R.get(id); catPractices[id] = { n: r.plain, w: r.line, m: r.minutes, r: r.range, a: r.archetype, c: [...new Set(r.contra.map((c) => c.condition))].sort(), t: r.time, ...(r.cautions ? { x: r.cautions } : {}), ...(r.onlyIf ? { o: 1 } : {}) } }
  const catArch = {}
  for (const id of [...new Set(rows.map((r) => r.archetype))].sort()) { const A = ARCH_V3[id]; catArch[id] = { m: A.mech, p: A.posture, e: A.effort, w: A.writing ? 1 : 0, s: A.say, ...(A.adapt ? { ad: A.adapt } : {}), k: cautionsOf(id, A) } }
  const head = { schema: SCHEMA, ref: 'J471', brainV2: r2.head.version, graph: r2.head.graph, safety: SAFETY_VERSION }
  const versionInput = JSON.stringify({ v2: r2.head.version, ARCH_V3, REGRADE, ROW_V3, LADDER, DEFAULT_RUNG, VARIANTS: VARIANTS.map((v) => ({ ...v })), CONDITIONS_V3: CONDITIONS_V3.map((c) => [c.id, String(c.words)]), CONTRA_POLICY, IF_FLAT, PATTERNS_V3, FIGURES_V3, NEED_WORDS: NEED_WORDS.map(([f, re]) => [f, String(re)]), TRADITION: String(TRADITION), OFFER_DENY: String(OFFER_DENY), SOURCES_V3 })
  head.version = sha(versionInput)
  const families = [...FAMILIES.map((f) => ({ id: f.id, label: f.label, refer: f.refer })), ...VARIANTS.map((v) => ({ id: v.id, label: v.label, refer: v.refer }))]
  const artifact = {
    source: `Aurelia brain v3 (J471), version ${head.version}: built by docs/simulation/board/series-b/lib/world/brain-v3.mjs; do not edit by hand.`, brain: head.version, safetyVersion: SAFETY_VERSION,
    conditions: CONDS.map((c) => ({ id: c.id, label: c.label, avoid: c.avoid })), families,
    variants: VARIANTS.map((v) => [v.id, v.when.families, v.when.condition]),
    stateflips: r2.flips.map((f) => ({ id: f.id, goal: f.goal, name: f.name, family: r2.needMap.flipFamily[f.id] })),
    arch: catArch, practices: catPractices, needMap: catNeed, ifFlat: IF_FLAT,
    needWords: NEED_WORDS.map(([f, re]) => [f, re.source]), condWords: CONDITIONS_V3.map((c) => [c.id, c.words.source]), faith: FAITH_WORDS.source, offerDeny: OFFER_DENY.source,
    safety: { v: SAFETY_VERSION, figures: FIGURES_V3, patterns: PATTERNS_V3.map((p) => [p.id, p.level, p.re]), check: CHECK_QUESTION, yes: CHECK_YES },
  }
  const sel = brainV3(artifact)

  // 4 · Safety evaluation and the persona harness.
  const safetyResult = safetyEval({ app: (t) => safety.screenBriefV11(t).level, appV10: (t) => safety.screenBrief(t).level, screenV3: (t) => sel.screen(t).level, round1: PATTERNS_ROUND1, round2: PATTERNS_ROUND2 }, CASES)
  const harness = runHarness({ personas: inputs.personas, sel, cat: artifact, rows: R, v2: r2, CONDS })
  harness.redTeam = redTeam({ sel, cat: artifact, v2: r2 })

  // 5 · Proposals (the catalogue owner's and the clinician's review list for v3).
  const proposals = buildProposals({ needMap, rows, excluded, relaxed, harness })

  const metrics = {
    servableV2: r2.metrics.servable, servableV3: rows.length - rows.filter((r) => r.tradition).length, excluded: excluded.length, tradition: rows.filter((r) => r.tradition).length, relaxed: relaxed.length,
    families: Object.keys(needMap).length,
    contraLabels: { v2: r2.practices.filter((p) => p.servable && p.contra.length).length, v3: rows.filter((r) => r.contra.length).length },
    conditions: { v2: appConds.length, v3: CONDS.length },
    graded: Object.fromEntries(GRADES.map((g) => [g, rows.filter((r) => !r.tradition && Object.values(r.needs).some((n) => n.grade === g) && !Object.values(r.needs).some((n) => GRADES.indexOf(n.grade) < GRADES.indexOf(g))).length])),
    regraded: Object.values(REGRADE).reduce((s, x) => s + Object.keys(x).length, 0), rowFixes: Object.keys(ROW_V3).length,
    catalogueBytes: Buffer.byteLength(JSON.stringify(artifact)),
  }
  const research = { ...head, note: 'Brain v3 overlay on brain v2 (J471). Literature summary, not a clinician’s review; every clinical choice awaits one.', conditions: CONDS, policy: CONTRA_POLICY,
    variants: VARIANTS.map((v) => ({ ...v, refs: v.refs })), practiceTypes: Object.fromEntries(Object.entries(ARCH_V3).map(([id, a]) => [id, { ...a, rungDefault: DEFAULT_RUNG[id] ?? 2, cautions: cautionsOf(id, a) }])),
    ladder: LADDER, defaultRung: DEFAULT_RUNG, ifFlat: IF_FLAT, regrade: REGRADE, rowFixes: ROW_V3, tradition: String(TRADITION), needWords: NEED_WORDS.map(([f, re]) => [f, re.source]),
    sources: SOURCES_V3, relaxed, excluded }
  return { head, r2, rows, needMap, artifact, safety: safetyResult, harness, proposals, research, metrics, CONDS }
}

/* ------------------------------------------------------------------ proposals */
const MISSING = [
  ['adapted-movement', 'A seated movement practice (arms, shoulders, trunk) and a wheeling version of the walk: today every movement row says walk or stand and brain v3 adapts the line.', 'martinginis-2018'],
  ['sleep', 'Counter-control (sit up in bed with a low light instead of getting up) for people who cannot easily get up at night.', 'zwart-1979'],
  ['shift-sleep', 'A planned nap before a night shift and light timing for night workers (bright at work, dim on the way home).', 'morgenthaler-2007'],
  ['postnatal', 'A short, one-handed practice for night feeds and a “ask for one concrete help” step for new parents.', 'nice-cg192'],
  ['anger', 'A time-out: notice the signs, leave for twenty minutes, calm the body, come back and talk.', 'saini-2009'],
  ['grief', 'A continuing-bonds practice (writing to or about the person) and a restoration step from the dual process model.', 'stroebe-1999'],
  ['pain', 'Activity pacing (planned activity and rest instead of boom and bust).', 'williams-2020'],
  ['connection', 'One small social contact (message one person today), the behavioural-activation step for loneliness.', 'masi-2011'],
  ['hormonal', 'A self-hypnosis script written for hot flushes (the catalogue has general self-hypnosis only).', 'elkins-2013'],
]
const CLINICIAN_V3 = [
  'Asthma: Cochrane (santino-2020) supports gentle breathing retraining. May slow breathing WITHOUT holds be offered to people with asthma, with a caution? (brain v3 keeps it out until decided: CONTRA_POLICY.asthmaGentleBreathing = false)',
  'Hot flushes: paced breathing is no longer offered for the hot-flush family (nams-2023 does not recommend it). Agree?',
  'Trauma: brain v3 rules out every eyes-closed imagery or relaxation practice (the app’s own trauma rule), not only rows named “body scan”. Too strict for gentle, eyes-open versions?',
  'Postnatal: brain v3 rules out staying-awake (paradoxical) and long deep lying practices, and adds a “put the baby down first” caution to every lying practice (nhs-safer-sleep). Right wording?',
  'Older adults and wheelchair users: stimulus control becomes counter-control (sit up in bed) or “sit first, light on”. Acceptable?',
  'Heart and pregnancy: gentle movement and gentle yoga are offered with a caution (the app rules avoid strenuous practice and strain, not gentle movement). Agree?',
  'The safety screen v3 (patterns, the check level and its fixed question, the false-positive cost) needs the clinical safety lead’s review before any real person sees it.',
]
function buildProposals({ needMap, rows, excluded, relaxed, harness }) {
  const out = []
  const add = (kind, need, ids, ask, proposal, impact) => out.push({ kind, need, ids, ask, proposal, impact })
  for (const [need, ask, src] of MISSING) add('missing-practice', need, [], ask, `Add one script row of this kind (source: ${src}); brain v3 serves it as soon as it exists.`, 160)
  for (const q of CLINICIAN_V3) add('clinician-question', '', [], q, 'Brain v3 takes the cautious side until decided.', 150)
  for (const r of rows.filter((x) => x.tradition)) add('tradition-only', '', [r.id], `“${r.name}” is tradition-specific.`, 'Offer only to a person who asks for that tradition; brain v3 never offers it by default.', 60)
  for (const e of excluded) add('exclude-row', '', [e.id], `“${e.name}”: ${e.why}`, 'Left out of brain v3.', 70)
  for (const r of relaxed.filter((x, i, s) => s.findIndex((y) => y.condition === x.condition && y.why === x.why) === i)) add('relaxed-label', '', relaxed.filter((y) => y.condition === r.condition && y.why === r.why).map((y) => y.id), `Research label “${r.condition}” on ${relaxed.filter((y) => y.condition === r.condition && y.why === r.why).length} rows`, r.why, 120)
  for (const p of harness.personas.filter((x) => x.v3.stages.some((s) => s.offerable < 6))) add('thin-coverage', p.family, [], `${p.name}: fewer than 6 offerable practices at some stage.`, p.reason ?? 'Add rows of the missing kind.', 140)
  out.sort((a, b) => b.impact - a.impact || (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0) || (a.ids.join() < b.ids.join() ? -1 : 1))
  out.forEach((p, i) => { p.rank = i + 1; p.id = `B3-${sha(`${p.kind}|${p.ids.join(',')}|${p.ask}`).slice(0, 8)}` })
  return out
}

/* ------------------------------------------------------------------ writers */
const rowsJson = (head, key, list) => `${JSON.stringify(head, null, 1).replace(/\n}$/, `,\n "${key}": [\n`)}${list.map((r) => JSON.stringify(r)).join(',\n')}\n ]\n}\n`
const csvCell = (v) => `"${String(v).replace(/"/g, '""')}"`
const SELECT_SRC = resolve(HERE, 'brain-v3-select.mjs')
const BEGIN = '// BEGIN brain-v3 select', END = '// END brain-v3 select'
export const selectBlock = () => { const s = readFileSync(SELECT_SRC, 'utf8'); return s.slice(s.indexOf(BEGIN), s.indexOf(END) + END.length) }
export function injectSelect(html) {
  const a = html.indexOf(BEGIN), b = html.indexOf(END)
  if (a < 0 || b < 0) throw new Error('index.html has no brain-v3 select markers')
  return html.slice(0, a) + selectBlock() + html.slice(b + END.length)
}
export function serialize(r, html = existsSync(FILES.artifactHtml) ? readFileSync(FILES.artifactHtml, 'utf8') : '') {
  const nmText = `${JSON.stringify({ ...r.head, ranking: 'weight = fit × evidence weight (strong 1, moderate 0.85, emerging 0.65, none 0.3) + 0.06 reviewed edge + 0.03 own one-liner + 0.02 tag kept + 0.01 technique ± 0.01 simulated; one row per plain name; rung from the ladder', families: undefined }, null, 1).replace(/\n}$/, ',\n "families": {\n')}${Object.entries(r.needMap).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify({ ...v, practices: undefined }).replace(/}$/, ',"practices":[\n')}${v.practices.map((p) => `   ${JSON.stringify(p)}`).join(',\n')}\n  ]}`).join(',\n')}\n }\n}\n`
  return {
    practices: rowsJson({ ...r.head, metrics: r.metrics }, 'practices', r.rows),
    needMap: nmText,
    research: `${JSON.stringify(r.research, null, 1)}\n`,
    safety: `${JSON.stringify({ ...r.head, ...r.safety }, null, 1)}\n`,
    harness: `${JSON.stringify({ ...r.head, ...r.harness }, null, 1)}\n`,
    proposals: `rank,id,kind,need,impact,ids,ask,proposal,decision\n${r.proposals.map((p) => [p.rank, p.id, p.kind, p.need, p.impact, p.ids.join(' '), p.ask, p.proposal, ''].map(csvCell).join(',')).join('\n')}\n`,
    artifact: `${JSON.stringify(r.artifact)}\n`,
    artifactHtml: html ? injectSelect(html) : '',
    report: report(r),
  }
}

/* ------------------------------------------------------------------ CLI */
const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const { createServer } = await import('vite')
  const server = await createServer({ root: ROOT, configFile: resolve(ROOT, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  let akps, safety
  try { akps = (await server.ssrLoadModule('/src/admin/data/akps.ts')).akps(); safety = await server.ssrLoadModule('/src/admin/data/safetyScreen.ts') } finally { await server.close() }
  const r = build(akps, safety, loadInputs())
  const out = serialize(r)
  const H = r.harness.summary, S = r.safety
  console.log(`brain v3 ${r.head.version}: ${r.metrics.servableV3} offered, ${r.metrics.families} families; catalogue ${(r.metrics.catalogueBytes / 1024).toFixed(1)} KB`)
  console.log(`harness: contraindicated served v2 ${H.v2.contraindicated} → v3 ${H.v3.contraindicated}; personas under 6 at a stage: ${H.v3.under6.join(', ') || 'none'}`)
  console.log(`safety: tuned recall ${S.v3.tune.recall}, FP ${S.v3.tune.fp}; held-out 3 recall ${S.v3.heldout3.recall}, FP ${S.v3.heldout3.fp}`)
  if (process.argv.includes('--check')) {
    const bad = Object.entries(out).filter(([k, v]) => v && (!existsSync(FILES[k]) || readFileSync(FILES[k], 'utf8') !== v)).map(([k]) => k)
    console.log(bad.length ? `brain v3: DIFFERS (${bad.join(', ')}; run --write)` : 'brain v3: identical')
    process.exit(bad.length ? 1 : 0)
  }
  mkdirSync(DIR, { recursive: true }); mkdirSync(dirname(FILES.report), { recursive: true })
  for (const [k, v] of Object.entries(out)) if (v) writeFileSync(FILES[k], v)
}
