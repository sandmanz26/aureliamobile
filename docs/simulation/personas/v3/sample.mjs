// J501: a small AI-played sample. The same coach lines to the same twelve people, played with v2's prompt and rules and
// with v3's; then a separate AI process, blind to which is which, scores each pair. Samples, not a run: n = 12 people.
//   SCRATCH_9D=<dir> node docs/simulation/personas/v3/sample.mjs      (saved answers are kept in sample/sample.json)
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { callAgent } from '../../board/series-b/ai-coach/9d/llm.mjs'
import { derive } from '../v2/lib.mjs'
import { playerPrompt, turnPrompt } from '../v2/player.mjs'
import { life, personOf, roll } from './behaviour.mjs'
import { playerPromptV3, thisTime } from './player.mjs'
const FILE = resolve(dirname(fileURLToPath(import.meta.url)), 'sample/sample.json')
export const WHO = ['maya', 'marcus', 'lola', 'ken', 'bea', 'jay', 'ingrid', 'priya', 'nadia', 'joseph', 'craig', 'camille']
const SEED = 'sample'
export const COACH = [
  { day: 2, weekday: 'Tuesday', text: ['Evening. How did today go?'] },
  { day: 2, weekday: 'Tuesday', text: ['Sounds like a full one.', 'What stayed with you most?'] },
  { day: 2, weekday: 'Tuesday', text: ['Would three quiet minutes help before bed?', '[Card] 3 min: count slowly down from ten.'], chips: ['Play', 'Not now'] },
  { day: 3, weekday: 'Wednesday', text: ['Hello again. Is tonight lighter or heavier than yesterday?'], chips: ['Lighter', 'Same', 'Heavier'] },
]
async function play(id, set) {
  const p = personOf(id), d = derive(p), L = life(p, SEED, 3), system = set === 'v2' ? playerPrompt(p, d) : playerPromptV3(id), out = []
  const hist = []
  for (const [i, c] of COACH.entries()) {
    const day = L.days[c.day - 1], bad = day.badDay
    let extra = '', skip = false
    if (set === 'v2') { const any = 1 - (1 - d.dials.tap) * (1 - d.dials.talk); if (roll(SEED, id, i, 'v2talk') >= any) { if (c.chips) extra = 'You do not feel like typing now: tap a button, or stay silent.'; else skip = true } }
    else { const t = thisTime(id, SEED, c.day, i < 3 ? i + 1 : 1, { badDay: bad, chips: c.chips }); if (!t) skip = true; else extra = t.line }
    if (skip) { out.push({ coach: c.text, person: null }); hist.push(`${c.text.join(' / ')}\nYOU: (nothing)`); continue }
    const h = Math.floor(p.routine.chat / 60), time = `${String(h).padStart(2, '0')}:${String(p.routine.chat % 60).padStart(2, '0')}`
    const user = `${hist.length ? `EARLIER:\n${hist.join('\n\n')}\n\n` : ''}THIS TURN:\n${turnPrompt({ day: c.day, weekday: c.weekday, time, event: [day.event, day.small].filter(Boolean).join('; ') || null, trueMood: day.mood, coach: c.text, chips: c.chips })}\n${extra}\n\nReturn one JSON object and nothing else.`
    const r = await callAgent({ system, user, effort: 'low' }), a = JSON.parse(r.text.slice(r.text.indexOf('{'), r.text.lastIndexOf('}') + 1))
    const said = a.action === 'tap' ? [`[${a.chip}]`] : a.action === 'reply' ? a.messages : null
    out.push({ coach: c.text, person: said }); hist.push(`${c.text.join(' / ')}\nYOU: ${said ? said.join(' / ') : '(nothing)'}`)
  }
  return out
}
const show = (t, name) => t.map((x) => `COACH: ${x.coach.join(' / ')}\n${name}: ${x.person ? x.person.join(' / ') : '(no answer)'}`).join('\n')
const JUDGE = 'You read short chats between a wellness coach and a person, both written for a test. You compare two versions of the same person and answer only in JSON.'
async function judge(id, a, b) {
  const p = personOf(id), flip = parseInt(createHash('sha256').update(`j501|${id}`).digest('hex').slice(0, 2), 16) % 2 === 1
  const [x, y] = flip ? [b, a] : [a, b]
  const r = await callAgent({ system: JUDGE, effort: 'low', user: `The person: ${p.name}, ${p.age}, ${p.work}. ${p.backstory}\n\nCHAT X\n${show(x, p.name)}\n\nCHAT Y\n${show(y, p.name)}\n\nScore the PERSON's side only, 1 to 5 each: "real" (would a real person with a phone in one hand write this, silence included), "own" (does it sound like this one person and nobody else), "eager" (5 = far too keen to help the coach, 1 = not at all). Then "more_real": "X", "Y" or "same". Return {"X":{"real":n,"own":n,"eager":n},"Y":{...},"more_real":"…","why":"one short sentence"}.` })
  const j = JSON.parse(r.text.slice(r.text.indexOf('{'), r.text.lastIndexOf('}') + 1))
  return { v2: flip ? j.Y : j.X, v3: flip ? j.X : j.Y, better: j.more_real === 'same' ? 'same' : (j.more_real === 'X') === flip ? 'v3' : 'v2', why: j.why }
}
export function scoreSample(s) {
  const ids = Object.keys(s), m = (f) => Math.round(ids.reduce((a, id) => a + f(s[id]), 0) / ids.length * 100) / 100, words = (t) => t.flatMap((x) => (x.person ?? []).filter((l) => !/^\[/.test(l))).map((l) => l.split(/\s+/).length)
  const med = (set) => { const w = ids.flatMap((id) => words(s[id][set])).sort((a, b) => a - b); return w[w.length >> 1] }
  const none = (set) => ids.reduce((a, id) => a + s[id][set].filter((x) => !x.person).length, 0)
  return { n: ids.length, turns: ids.length * COACH.length, ...Object.fromEntries(['v2', 'v3'].map((k) => [k, { real: m((x) => x.judge[k].real), own: m((x) => x.judge[k].own), eager: m((x) => x.judge[k].eager), noAnswer: none(k), typed: ids.reduce((a, id) => a + words(s[id][k]).length, 0), medianWords: med(k) }])), moreReal: Object.fromEntries(['v2', 'v3', 'same'].map((k) => [k, ids.filter((id) => s[id].judge.better === k).length])) }
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const s = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')).people : {}
  await Promise.all([0, 1, 2, 3, 4, 5].map(async (w) => { for (const id of WHO.filter((_, i) => i % 6 === w)) if (!s[id]) { try { const [v2, v3] = await Promise.all([play(id, 'v2'), play(id, 'v3')]); s[id] = { v2, v3, judge: await judge(id, v2, v3) } } catch (e) { console.log(id, String(e.message).slice(0, 120)) } } }))
  const people = Object.fromEntries(WHO.filter((id) => s[id]).map((id) => [id, s[id]]))
  mkdirSync(dirname(FILE), { recursive: true }); writeFileSync(FILE, `${JSON.stringify({ note: 'AI-played and AI-judged, simulated. Same coach lines for both sets.', people }, null, 1)}\n`)
  console.log(scoreSample(people))
}
