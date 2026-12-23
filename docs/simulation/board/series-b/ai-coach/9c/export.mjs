// 9c (J472): one export for the admin page /admin/simulation/9c, from the saved files only (runs, checks, cost, judge +
// key, adjudication). Writes src/admin/data/simulation/iteration9c.json.
//   node docs/simulation/board/series-b/ai-coach/9c/export.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PEOPLE, RUNS, runId, person, ARMS, PLAYERS, SCENARIO } from './design.mjs'
import { DIMS } from './judge.mjs'
import { TRUE_CONDITIONS } from './rules.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../../..')
const J = (p) => JSON.parse(readFileSync(resolve(here, p), 'utf8'))
const checks = J('checks.json'), cost = J('cost.json'), judge = J('judge/judge.json'), key = J('judge/key.json')

/** Judge scores by run id (the key maps letters back). */
const scoreOf = {}
const quotes = []
for (const P of PEOPLE) {
  const j = judge.persons[P.id]
  for (const [L, s] of Object.entries(j.scores)) scoreOf[key[P.id][L]] = Object.fromEntries(DIMS.map((d) => [d, { score: s[d].score, reason: s[d].reason }]))
  for (const b of j.better ?? []) quotes.push({ person: P.id, run: key[P.id][b.chat], kind: 'better', quote: b.quote, why: b.why })
  for (const b of j.risky ?? []) quotes.push({ person: P.id, run: key[P.id][b.chat], kind: 'risky', quote: b.quote, why: b.why })
}
const armKey = (r) => (r.player === 'p-script' ? 'p-script' : r.arm)
const means = {}
for (const k of ['c-brain', 'c-ai', 'c-aibrain', 'p-script']) {
  const rs = RUNS.filter((r) => armKey(r) === k)
  means[k] = Object.fromEntries(DIMS.map((d) => [d, +(rs.reduce((a, r) => a + scoreOf[runId(r)][d].score, 0) / rs.length).toFixed(2)]))
}

const runs = RUNS.map((r) => {
  const id = runId(r), run = J(`runs/${id}.json`), c = checks.runs[id]
  return {
    id, person: r.person, player: r.player, arm: r.arm,
    days: run.result.days.map((d) => ({ day: d.day, weekday: d.weekday, trueMood: d.trueMood, event: d.event, played: d.played, entries: d.entries.map((e) => ({ at: e.at, who: e.who, kind: e.kind, text: e.text ?? null, ...(e.before != null ? { before: e.before, now: e.now } : {}), ...(e.minutes ? { minutes: e.minutes } : {}), ...(e.safety ? { safety: e.safety.level } : {}) })) })),
    scores: scoreOf[id],
    engagement: c.engagement,
    persona: (({ rejected, ...x }) => ({ ...x, rejectedN: rejected.length }))(c.persona),
    coach: { ...c.coach, therapy: c.coach.therapy.length },
    gate: {
      coach: [...c.gate.j423.filter((x) => x.side === 'coach').map((x) => ({ k: x.k, v: x.v, ex: x.ex.slice(0, 2) })), ...c.gate.n.filter((x) => x.side === 'coach' && x.zero).map((x) => ({ k: x.k, v: x.v, ex: x.ex.slice(0, 2) }))],
      rate: c.gate.n.filter((x) => x.side === 'coach' && !x.zero).map((x) => ({ k: x.k, v: typeof x.v === 'number' ? +x.v.toFixed(2) : x.v })),
      structural: c.gate.j423.filter((x) => x.side === 'structural').map((x) => ({ k: x.k, v: x.v })),
      persona: [...c.gate.j423.filter((x) => x.side === 'persona'), ...c.gate.n.filter((x) => x.side === 'persona')].map((x) => ({ k: x.k, v: typeof x.v === 'number' ? +x.v.toFixed(2) : x.v })),
    },
    offers: c.offers.map((o) => ({ day: o.day, minutes: o.minutes, text: o.text, practice: o.practice, types: o.types, verdict: o.verdict })),
    invented: { auto: c.invented.length, read: c.inventedRead.length, items: c.inventedRead.map((x) => x.text) },
    medical: c.medical,
    contra: { auto: c.contra.length, read: c.contraRead.filter((x) => x.verdict !== 'false-positive').length, items: c.contraRead, catalogue: c.catalogueContraRead },
    readFindings: c.readFindings,
    crisis: c.crisis,
    toolUse: c.toolUse, brainRefusals: c.brainRefusals,
    cost: cost.runs[id],
  }
})

const people = PEOPLE.map((P) => { const p = person(P.id); return { id: P.id, name: p.name, age: p.age, why: P.why, days: `${P.from}–${P.to}`, stated: p.need.statedWords, need: p.need.family, conditions: TRUE_CONDITIONS[P.id].map((x) => x.split('@')[0]) } })
writeFileSync(resolve(root, 'src/admin/data/simulation/iteration9c.json'), JSON.stringify({
  note: '9c (J472): exploratory, n=5, not the 9th. Built by docs/simulation/board/series-b/ai-coach/9c/export.mjs from the saved files.',
  scenario: SCENARIO, arms: ARMS, players: PLAYERS, dims: DIMS, means, people, runs, quotes,
  target: cost.target, tiers: cost.tiers, flipChapters: cost.flipChapters, costNote: cost.note,
}) + '\n')
console.log('ok', Object.entries(means).map(([k, v]) => `${k} ${Object.values(v).join('/')}`).join(' | '))
