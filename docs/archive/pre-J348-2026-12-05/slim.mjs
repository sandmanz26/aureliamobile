import { readFileSync, writeFileSync } from 'node:fs'
const d = JSON.parse(readFileSync('data.json', 'utf8'))
const e = JSON.parse(readFileSync('extra.json', 'utf8'))
const pickIds = ['WL-OUT-001', 'WL-MET-380', 'WL-CTX-002', 'BZ-TEC-043', 'BZ-TEC-019', 'PR-MET-027', 'BR-OUT-042', 'BR-TEC-182', 'AN-SIG-014', 'BR-OUT-023']
const ex = pickIds.map((id) => d.namingExamples.find((r) => r.uId === id))
const cum = (s) => { let c = 0; return s.schedule.map((x) => (c += x.l.filter((l) => l === 1).length)) }
const cumMin = (s) => { let c = 0; return s.schedule.map((x) => (c += x.minutes)) }
const side = (s) => ({ chapters: s.chapters, aiMinutes: s.aiMinutes, listens: s.listens, listeningMinutes: s.listeningMinutes, days: s.days, restDays: s.restDays, cumChapters: cum(s), cumMinutes: cumMin(s), dayMinutes: s.schedule.map((x) => x.minutes) })
const ins = d.insights
const drivers = ins.drivers
const order = [...drivers].sort((a, b) => a.first - b.first || b.points - a.points)
const heat = order.map((a) => ({ uId: a.uId, name: a.name, media: a.media, row: ins.chapters.map((c) => c.parts.filter((p) => p.id === a.id).reduce((s, p) => s + p.points, 0)) }))
const fnTotals = Object.fromEntries(d.namingSummary.byFunction.map((f) => [f.fn, f.total]))
const out = {
  generatedFrom: 'Computed from the Aurelia data modules on 5 December 2026 (AKP proposal 2.1, naming v2, chapter model, features and buyers on 2.1, AKP Insights, simulator, persona set v5, media frameworks).',
  date: '5 December 2026',
  total: d.total,
  fnTotals,
  structure: { levels20: d.levels20.map((l) => l.id), levels21: d.levels21, trees20: d.trees20, trees21: d.s21.trees.map((t) => ({ fn: t.fn, name: t.name, mark: t.mark, note: t.note, branches: t.branches })), sum: d.s21.sum },
  depth: d.depth,
  biz18: d.biz18,
  protoBiz: d.protoBiz,
  naming: { total: d.namingSummary.total, idsChanged: d.namingSummary.idsChanged, namesFixed: d.namingSummary.namesFixed, overFourWords: d.namingSummary.overFourWords, byRule: d.namingSummary.byRule, byFunction: d.namingSummary.byFunction.map((f) => ({ fn: f.fn, total: f.total, idsChanged: f.idsChanged, namesFixed: f.namesFixed })), rules: d.nameRules.map((r) => ({ id: r.id, title: r.title, fix: r.fix })), examples: ex, idSamples: d.idSamples },
  chapters: { anatomy: d.anatomy, phases: d.phases, today: side(d.compare.today), proposal: side(d.compare.proposal), flips: d.flipTable, rules: d.repRules, costs: e.chapterCost },
  build: { stages: d.build.stages, slots: d.build.slots, prompt: d.build.prompt, briefLines: d.brief.lines, timeline: d.brief.timeline, cost: d.brief.cost, script: d.script },
  media: d.media,
  insights: { outcome: ins.outcome, owner: ins.owner, eurRate: ins.eur, share: ins.share, rule: ins.rule, totalLift: ins.totalLift, media: ins.media, spans: ins.spans, stats: ins.stats, cands: ins.cands, judge: ins.judge, synergy: ins.synergy, drivers: drivers.map(({ uId, name, media, points, share, chapters, first, last, phases }) => ({ uId, name, media, points, share, chapters, first, last, phases })), heat, net: { nodes: ins.net.nodes.map(({ uId, name, media, points, x, y, chapters, id }) => ({ id, uId, name, media, points, x, y, n: chapters.length })), edges: ins.net.edges.map(({ a, b, chapters, crossMedia }) => ({ a, b, n: chapters.length, crossMedia })) }, perChapter: ins.chapters[0].parts.map((p) => ({ role: p.role, media: p.media, name: p.name })) },
  personas: { ...d.personas, audience: { clusters: e.clusters, bySegment: e.bySegment, byBusiness: e.byBusiness, states: e.states, withStates: e.withStates, peoplePerCluster: e.hist } },
  buyers: d.buyers,
  features: d.features,
  cases: d.cases.map((c) => ({ ...c, steps: c.steps })),
  defaults: d.defaults,
}
writeFileSync(process.argv[2], JSON.stringify(out, null, 1))
console.log(JSON.stringify(ex.map((x) => [x.uId, x.v2Id, x.name, x.v2Name])))
