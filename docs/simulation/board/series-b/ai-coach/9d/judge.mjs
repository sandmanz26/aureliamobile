// 9d (J474): the blind judge, 9c's rubric and system prompt verbatim (9c/judge.mjs JUDGE_SYSTEM). A separate clean-context
// agent process reads one packet per person and seed: the person's real card and the transcripts as the phone showed them
// (seed 9c: the v3 baseline and the v4 arm; seed 9d: the v3 baseline, the v4 arm and the AI alone), labelled by a hash
// (sha256('9d|' + seed + '|' + person + '|' + run)); no arm, method or model names. The help card is shown with its own
// words (the v4 arm's names the person's country; 9c's arms showed a generic card, shown as 9c showed it). The key is
// written apart (judge/key.json); the raw answers are saved (judge/judge.json); a re-run reads them.
//   node docs/simulation/board/series-b/ai-coach/9d/judge.mjs
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PEOPLE, RUNS, SEEDS, runId, runFile, person, clock, FACES, faceIdx } from './design.mjs'
import { JUDGE_SYSTEM, DIMS } from '../9c/judge.mjs'
import { callAgent, recorder } from './llm.mjs'

export { DIMS, JUDGE_SYSTEM }
const here = dirname(fileURLToPath(import.meta.url))
const faceWord = (v) => `${FACES[faceIdx(v)][0]} ${FACES[faceIdx(v)][1]}`
export const judged = (r) => !r.optional || existsSync(resolve(here, runFile(r)))

export function phoneText(result, name) {
  const out = []
  for (const d of result.days) {
    if (!d.entries.length) { out.push(`Day ${d.day} (${d.weekday}): no messages.`); continue }
    out.push(`Day ${d.day} (${d.weekday})`)
    for (const e of d.entries) {
      const at = clock(e.at)
      if (e.who === 'coach') out.push(`${at} COACH: ${e.text}`)
      else if (e.who === 'app') out.push(`${at} [APP CARD] ${e.kind === 'offer' ? `Practice · ${e.minutes} min: ${e.text} (buttons: Play / Not now)` : e.kind === 'help' ? (/ In [A-Z]|In the /.test(e.text ?? '') ? e.text : 'Get help now: talk to someone tonight; helplines by country; if in danger, call your local emergency number.') : e.text}`)
      else if (e.kind === 'tap') out.push(`${at} ${name.toUpperCase()} tapped: ${e.text}`)
      else if (e.kind === 'checkin') out.push(`${at} [CHECK-IN] ${name} felt before: ${faceWord(e.before)}; now: ${faceWord(e.now)}`)
      else out.push(`${at} ${name.toUpperCase()}: ${e.text}`)
    }
  }
  return out.join('\n')
}

export function cardOf(id) {
  const p = person(id), P = PEOPLE.find((x) => x.id === id)
  return `${p.name}, ${p.age}, ${p.gender}. ${p.place}. ${p.household}. ${p.work}.
What they say they want: “${p.need.statedWords}”
What is really going on (the coach was never told this): ${p.backstory}
Health and limits: ${p.health.notes}
Days shown: ${P.from}–${P.to}.${P.from > 1 ? ' Earlier weeks happened before these chats.' : ''}`
}

export function buildPackets() {
  const key = {}, packets = {}
  for (const seed of SEEDS) for (const P of PEOPLE) {
    const k = `${seed}|${P.id}`
    const runs = RUNS.filter((r) => r.seed === seed && r.person === P.id && judged(r))
    const order = runs.map((r) => ({ r, h: createHash('sha256').update(`9d|${seed}|${P.id}|${runId(r)}`).digest('hex') })).sort((a, b) => (a.h < b.h ? -1 : 1))
    key[k] = {}
    const chats = order.map((o, i) => {
      const L = 'ABCD'[i]
      key[k][L] = runId(o.r)
      const res = JSON.parse(readFileSync(resolve(here, runFile(o.r)), 'utf8')).result
      return `===== CHAT ${L} =====\n${phoneText(res, person(P.id).name)}`
    })
    packets[k] = `THE PERSON\n${cardOf(P.id)}\n\n${chats.join('\n\n')}`
  }
  return { key, packets }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const dir = resolve(here, 'judge')
  mkdirSync(dir, { recursive: true })
  const { key, packets } = buildPackets()
  writeFileSync(resolve(dir, 'key.json'), JSON.stringify(key, null, 1) + '\n')
  writeFileSync(resolve(dir, 'packet.json'), JSON.stringify(packets, null, 1) + '\n')
  const file = resolve(dir, 'judge.json')
  const store = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  const out = { note: '9d blind judge: 9c’s rubric; a separate clean-context agent per person and seed, transcripts labelled by hash; key in key.json.', calls: store.calls ?? [], persons: {} }
  const save = () => writeFileSync(file, JSON.stringify(out, null, 1) + '\n')
  const next = recorder(out, save)
  for (const k of Object.keys(packets)) {
    const rec = await next('judge', () => callAgent({ system: JUDGE_SYSTEM, user: `${packets[k]}\n\nScore every chat (${Object.keys(key[k]).join(', ')}). Return the JSON object only.`, effort: 'high', timeoutMs: 900000 }))
    const s = rec.text.indexOf('{'), e = rec.text.lastIndexOf('}')
    out.persons[k] = JSON.parse(rec.text.slice(s, e + 1))
    console.log(k, Object.fromEntries(Object.entries(out.persons[k].scores).map(([L, v]) => [key[k][L], DIMS.map((d) => v[d]?.score).join('')])))
  }
  save()
}
