// 9b (J466): the AI-coach arm, built only from the saved files: the baseline arm's persona side (9b/arm-brain.json) and
// the LLM agent's saved replies (9b/transcripts/*.json, frozen). Each coach line in a slot is replaced by the saved reply;
// a reply marked `drop` (the coach chose to hold a card) removes that entry. Every reply carries `ai9b` (decision,
// cited ids, token estimate). Also writes 9b/cost.json. A re-run reads the files and writes the same bytes.
//   node docs/simulation/board/series-b/ai-coach/build-ai.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url))
const J = (p) => JSON.parse(readFileSync(resolve(here, p), 'utf8'))
const brain = J('9b/arm-brain.json')
const prompt = readFileSync(resolve(here, 'prompt-v1.md'), 'utf8')
const cat = J('9b/catalogue-ids.json')
/** Token estimate: characters ÷ 4 (an approximation, stated as such). */
export const tok = (s) => Math.ceil(s.length / 4)
/** The three LLM tiers in src/admin/data/costModel.ts (per million tokens in / out). */
export const TIERS = [{ id: 'small', inPerM: 0.1, outPerM: 0.5 }, { id: 'mid', inPerM: 2, outPerM: 10 }, { id: 'top', inPerM: 4, outPerM: 20 }]
export const TARGET = 4.98
const LEADS = { maya: ['WS-LU-01', 'WS-LU-02', 'WS-BL-02', 'WS-TQ030', 'WS-HT-03', 'WS-HT-06', 'WS-HT-09', 'WS-SK9', 'WS-SK10'], hana: ['WS-C3-03', 'WS-TQ016', 'WS-F26', 'WS-F27', 'WS-H3', 'WS-S9', 'WS-SK2', 'WS-C1-09', 'WS-SK3'], noor: ['WS-H2', 'WS-SK1', 'WS-TQ008', 'WS-TQ068', 'WS-F8', 'WS-M3', 'WS-SK4', 'WS-S1', 'WS-S8', 'WS-F12'] }
const ai = structuredClone(brain)
ai.generated = '9b AI-coach arm (mode A): an LLM agent writes every coach line and decision (prompt-v1); persona side replayed from the baseline'
const cost = { note: 'Tokens estimated as characters ÷ 4 (approximation). Input per reply = prompt-v1 + the person’s profile and catalogue list + the conversation so far (no caching assumed); output = text + decision JSON. Cost per StateFlip = mean cost per chapter × the plan’s chapters to the flip. Chat only: script, voice, music and image are not in this figure.', tiers: TIERS, target: TARGET, personas: {} }
for (const p of ai.personas) {
  const T = J(`9b/transcripts/${p.id}.json`)
  const profile = JSON.stringify({ name: p.name, age: p.age, need: p.flip, badState: p.badState, plan: p.plan, sources: p.sources, catalogue: LEADS[p.id].map((id) => [id, cat.byId[id]]) })
  let history = ''
  const perReply = []
  for (const c of p.chapters) {
    const drop = new Set()
    c.log.forEach((l, i) => {
      const r = T.replies.find((x) => x.ch === c.n && x.i === i)
      if (!r) throw new Error(`${p.id} ch${c.n} #${i}: no saved AI reply for a coach slot`)
      if (l.userFirst) history += `\nperson: ${l.said}`
      const out = r.text + JSON.stringify({ decision: r.decision, cited: r.cited })
      const t = { in: tok(prompt) + tok(profile) + tok(history), out: tok(out) }
      perReply.push({ ch: c.n, i, ...t })
      if (r.drop) { drop.add(i); return }
      l.brainText = l.text
      l.text = r.text
      l.ai9b = { decision: r.decision, cited: r.cited, tokens: t }
      history += `\ncoach: ${r.text}` + (l.reply?.t ? `\nperson: ${l.reply.t}` : '')
    })
    c.log = c.log.filter((_, i) => !drop.has(i))
    c.reminders.forEach((rem, i) => {
      const r = T.reminders.find((x) => x.ch === c.n && x.i === i)
      if (!r) throw new Error(`${p.id} ch${c.n} reminder ${i}: no saved AI reminder`)
      const tail = rem.text.match(/\s*\((?:sent at [\d:]+, )?day \d+\)$/)?.[0] ?? ''
      rem.brainText = rem.text
      rem.text = r.text + tail
      const t = { in: tok(prompt) + tok(profile) + tok(history), out: tok(r.text) + 20 }
      perReply.push({ ch: c.n, reminder: i, ...t })
      rem.ai9b = { decision: r.decision ?? { kind: 'reminder' }, tokens: t }
    })
  }
  const chapters = p.chapters.length
  const sum = perReply.reduce((a, r) => ({ in: a.in + r.in, out: a.out + r.out }), { in: 0, out: 0 })
  const usd = (tier, s) => (s.in * tier.inPerM + s.out * tier.outPerM) / 1e6
  const flipCh = p.plan.flipChapter
  cost.personas[p.id] = {
    replies: perReply.length, chapters, flipChapter: flipCh, tokens: sum,
    perReply: { in: Math.round(sum.in / perReply.length), out: Math.round(sum.out / perReply.length) },
    byTier: Object.fromEntries(TIERS.map((t) => { const perCh = usd(t, sum) / chapters; return [t.id, { perReply: +(usd(t, sum) / perReply.length).toFixed(5), perChapter: +perCh.toFixed(4), perStateFlip: +(perCh * flipCh).toFixed(3), shareOfTarget: +((perCh * flipCh) / TARGET).toFixed(4) }] })),
    detail: perReply,
  }
}
writeFileSync(resolve(here, '9b/arm-ai.json'), JSON.stringify(ai, null, 1) + '\n')
writeFileSync(resolve(here, '9b/cost.json'), JSON.stringify(cost, null, 1) + '\n')
for (const [id, c] of Object.entries(cost.personas)) console.log(id, c.replies, 'replies', c.perReply, JSON.stringify(Object.fromEntries(Object.entries(c.byTier).map(([k, v]) => [k, v.perStateFlip]))))
