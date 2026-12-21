import { readFileSync, writeFileSync } from 'node:fs'
const F = JSON.parse(readFileSync('fresh.json', 'utf8'))
const P = '/home/user/aureliamobile/scripts/report/akp-2-1-data.json'
const D = JSON.parse(readFileSync(P, 'utf8'))
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const report = []
const set = (path, val) => { const ks = path.split('.'); let o = D; for (const k of ks.slice(0, -1)) o = o[k]; const k = ks.at(-1); report.push(`${path}: ${same(o[k], val) ? 'unchanged' : 'UPDATED'}`); o[k] = val }
// Re-extracted sections whose shape matches the module output one to one.
const I = F.insights
set('total', F.total)
set('insights.outcome', I.outcome); set('insights.owner', I.owner); set('insights.eurRate', I.eur); set('insights.share', I.share)
set('insights.rule', I.rule); set('insights.totalLift', I.lift); set('insights.media', I.media); set('insights.spans', I.spans)
set('insights.stats', I.stats); set('insights.cands', I.cands)
set('insights.judge', I.judge.map((j) => ({ id: j.id, name: j.name, plain: j.plain })))
set('insights.drivers', I.drivers.map((d) => ({ uId: d.uId, name: d.name, media: d.media, points: d.points, share: d.share, chapters: d.chapters.length, first: d.first, last: d.last, phases: d.phases })))
set('structure.sum', F.p21.s.sum)
for (const k of ['total', 'idsChanged', 'namesFixed', 'byRule']) set(`naming.${k}`, F.naming.sum[k])
set('naming.byFunction', F.naming.sum.byFunction.map((x) => ({ fn: x.fn, total: x.total, idsChanged: x.idsChanged, namesFixed: x.namesFixed })))
set('chapters.anatomy', F.cm.anat)
set('chapters.phases', F.cm.phases)
for (const side of ['today', 'proposal']) { const s = F.cm.cmp[side]; for (const k of ['chapters', 'aiMinutes', 'listens', 'listeningMinutes', 'days', 'restDays']) set(`chapters.${side}.${k}`, s[k]) }
set('chapters.rules', F.cm.rules.map((r) => Object.fromEntries(Object.keys(D.chapters.rules[0]).map((k) => [k, r[k]]))))
set('personas.m5', F.personas.m5); set('personas.m4', F.personas.m4); set('personas.s', F.personas.s)
set('media.summary', F.media.sum)
set('build.cost', { byMedia: F.p21.build.cost?.byMedia ?? D.build.cost.byMedia, totalUsd: F.cm.anat.cost })
set('buyers.v2', F.buyers.v2); set('buyers.v3', F.buyers.v3)
for (const c of F.cases) {
  const prog = [...c.steps].reverse().find((s) => s.screen?.kind === 'progress')
  const old = D.cases.find((x) => x.id === c.id)
  report.push(`cases.${c.id}.end: ${same(old.end, c.end) ? 'unchanged' : 'UPDATED'}; points: ${same(old.points, prog.screen.points) ? 'unchanged' : 'UPDATED'}`)
  old.end = c.end; old.points = prog.screen.points; old.start = c.start
}
set('defaults', F.p21.defaults)
// New: persona v4 life situations, API Hub per function, the Command Center targets, the replan plan.
D.personas.lifeSituations = F.personas.scenarios.length
const H = F.hub
D.hub = {
  summary: H.summary,
  tasks: H.tasks.map((t) => ({ id: t, label: H.taskLabel[t], inUse: H.entries.filter((e) => e.task === t && e.status === 'in-use').map((e) => e.name), options: H.entries.filter((e) => e.task === t).length })),
  fns: H.fns.map((f) => ({ id: f, label: H.fnLabel[f] })),
  usage: H.usage,
}
D.brain = {
  chosen: F.cc.sel.chosen.map((x) => x.id), readiness: F.cc.readiness,
  targets: F.cc.targets.map((t) => ({ fn: t.metric.fn, label: t.metric.label, current: t.metric.current, target: t.metric.target, unit: t.metric.unit, better: t.metric.better, status: t.status, after: t.afterValue, source: t.metric.source })),
}
D.date = '5 December 2026'
D.generatedFrom = 'Computed from the Aurelia data modules on 5 December 2026 (AKP proposal 2.1, naming v2, chapter model, features and buyers on 2.1, AKP Insights, simulator, persona sets v4 and v5, media frameworks, API Hub, Command Center); the next-steps section adds the research of the same day.'
writeFileSync(P, JSON.stringify(D, null, 1) + '\n')
console.log(report.join('\n'))
