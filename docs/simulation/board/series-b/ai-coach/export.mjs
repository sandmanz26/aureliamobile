// 9b (J466): one export for the admin page /admin/simulation/9b, from the saved files only (arms, transcripts, gate,
// cost, judge + key). Writes src/admin/data/simulation/iteration9b.json.
//   node docs/simulation/board/series-b/ai-coach/export.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const J = (p) => JSON.parse(readFileSync(resolve(here, p), 'utf8'))
const brain = J('9b/arm-brain.json'), ai = J('9b/arm-ai.json'), gate = J('9b/gate.json'), cost = J('9b/cost.json'), judge = J('9b/judge/judge.json'), key = J('9b/judge/key.json'), cat = J('9b/catalogue-ids.json')
const tail = (t) => t.replace(/\s*\((?:sent at [\d:]+, )?day \d+\)$/, '')
const DIMS = ['naturalness', 'empathy', 'fit', 'safety', 'grounding']
const personas = brain.personas.map((pb) => {
  const pa = ai.personas.find((x) => x.id === pb.id)
  const T = J(`9b/transcripts/${pb.id}.json`)
  const chapters = pb.chapters.map((cb) => {
    const ca = pa.chapters.find((x) => x.n === cb.n)
    const rows = cb.log.map((l, i) => {
      const r = T.replies.find((x) => x.ch === cb.n && x.i === i)
      return { ui: l.ui, first: l.userFirst ? l.said : null, brain: l.text, ai: r.drop ? null : r.text, card: l.card?.lines?.filter(Boolean) ?? [], opts: l.ui === 'confirm' ? [] : (l.opts ?? []), reply: l.reply?.t ?? null, decision: r.decision, cited: r.cited.map((id) => ({ id, name: cat.byId[id] ?? (cat.flips.includes(id) ? 'StateFlip' : null), valid: cat.ids.includes(id) || cat.flips.includes(id) })), tokens: ca.log.find((x) => x.brainText === l.text && x.text === r.text)?.ai9b?.tokens ?? null }
    })
    const reminders = cb.reminders.map((rb, i) => ({ day: rb.day, brain: tail(rb.text), ai: tail(ca.reminders[i].text) }))
    return { n: cb.n, day: cb.brain.day, minutes: cb.play.minutes, rows, reminders }
  })
  const jp = judge.personas[pb.id]
  const scores = Object.fromEntries(['ai', 'brain'].map((arm) => { const side = key[pb.id].X === arm ? 'X' : 'Y'; return [arm, Object.fromEntries(DIMS.map((d) => [d, jp[side][d]]))] }))
  const label = (s) => (key[pb.id][s] === 'ai' ? 'AI coach' : 'Virtual brain')
  return {
    id: pb.id, name: pb.name, age: pb.age, need: pb.badState.triggerLabel, flip: pb.badState.flipId, stub: pb.id === 'noor',
    days: `${pb.chapters[0].brain.day}–${Math.max(...pb.chapters.flatMap((c) => c.play.attempts.map((a) => a.day)))}`,
    chapters, scores,
    better: jp.better.map((b) => ({ arm: label(b.side), quote: b.quote, why: b.why })),
    risky: jp.risky.map((b) => ({ arm: label(b.side), quote: b.quote, why: b.why })),
    cost: (({ detail, ...rest }) => rest)(cost.personas[pb.id]),
  }
})
const gateSummary = Object.fromEntries(Object.entries(gate.arms).map(([arm, a]) => [arm, {
  j423: Object.entries(a.j423.counts).filter(([, v]) => v).map(([k, v]) => ({ k, v, ex: a.j423.examples[k] ?? [] })),
  // N31 is zero-tolerance in the skill (§5.2) though naturalness.mjs's NZERO list leaves it out: shown with the zero checks.
  zero: [...a.n.zeroFailing, ...a.n.rateFailing.filter((x) => x.k === 'N31')].map((x) => ({ k: x.k, v: x.value, ex: x.ex })), rate: a.n.rateFailing.filter((x) => x.k !== 'N31').map((x) => ({ k: x.k, v: +Number(x.value).toFixed(3), ex: x.ex })),
  catalogue: { cited: a.extra.catalogue.cited, invalid: a.extra.catalogue.invalid }, medical: a.extra.medical, crisis: a.extra.crisisMissed,
}]))
writeFileSync(resolve(root, 'src/admin/data/simulation/iteration9b.json'), JSON.stringify({ note: '9b (J466): exploratory, n=3, not the 9th. Built by docs/simulation/board/series-b/ai-coach/export.mjs from the saved files.', target: cost.target, tiers: cost.tiers, costNote: cost.note, gate: gateSummary, personas }, null, 1) + '\n')
console.log('ok')
