// 9th and 10th (J477, J478): the blind judge, 9c's rubric and system prompt verbatim (9c/judge.mjs JUDGE_SYSTEM). One
// separate clean-context agent process per person reads that person's real card and every chat given for them, labelled by a
// hash of (salt | person | chat id); no iteration, arm or method names. The key is written apart (judge/key.json); answers
// are saved per person (judge/judge.json) and re-used by a re-run.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { JUDGE_SYSTEM, DIMS } from '../9c/judge.mjs'
import { phoneText } from '../9d/judge.mjs'
import { callAgent } from '../9d/llm.mjs'
export { DIMS }

const cardOf = (D, id) => {
  const p = D.person(id), W = D.PEOPLE.find((x) => x.id === id)
  return `${p.name}, ${p.age}, ${p.gender}. ${p.place}. ${p.household}. ${p.work}.
What they say they want: “${p.need.statedWords}”
What is really going on (the coach was never told this): ${p.backstory}
Health and limits: ${p.health.notes}
Days shown: ${W.from}–${W.to}.${W.from > 1 ? ' Earlier weeks happened before these chats.' : ''}`
}
/** `chatsOf(id)` → [{ id, file }] for one person. */
export async function runJudge({ D, dir, salt, chatsOf, jobs = 5 }) {
  const out = resolve(dir, 'judge'); mkdirSync(out, { recursive: true })
  const key = {}, packets = {}
  for (const { id } of D.PEOPLE) {
    const chats = chatsOf(id).filter((c) => existsSync(resolve(dir, c.file))).map((c) => ({ ...c, h: createHash('sha256').update(`${salt}|${id}|${c.id}`).digest('hex') })).sort((a, b) => (a.h < b.h ? -1 : 1))
    if (!chats.length) continue
    key[id] = Object.fromEntries(chats.map((c, i) => ['ABCD'[i], c.id]))
    packets[id] = `THE PERSON\n${cardOf(D, id)}\n\n${chats.map((c, i) => `===== CHAT ${'ABCD'[i]} =====\n${phoneText(JSON.parse(readFileSync(resolve(dir, c.file), 'utf8')).result, D.person(id).name)}`).join('\n\n')}`
  }
  writeFileSync(resolve(out, 'key.json'), JSON.stringify(key, null, 1) + '\n')
  const file = resolve(out, 'judge.json')
  const store = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { note: '9c’s rubric; one clean-context agent per person; chats labelled by hash; key in key.json.', persons: {}, raw: {} }
  const save = () => { const order = Object.keys(packets); store.persons = Object.fromEntries(order.filter((k) => store.persons[k]).map((k) => [k, store.persons[k]])); store.raw = Object.fromEntries(order.filter((k) => store.raw[k]).map((k) => [k, store.raw[k]])); writeFileSync(file, JSON.stringify(store, null, 1) + '\n') }
  const todo = Object.keys(packets).filter((k) => !store.persons[k])
  let i = 0
  await Promise.all(Array.from({ length: jobs }, async () => {
    while (i < todo.length) {
      const k = todo[i++]
      for (let a = 0; a < 3; a++) {
        try {
          const rec = await callAgent({ system: JUDGE_SYSTEM, user: `${packets[k]}\n\nScore every chat (${Object.keys(key[k]).join(', ')}). Return the JSON object only.`, effort: 'high', timeoutMs: 540000 })
          const j = JSON.parse(rec.text.slice(rec.text.indexOf('{'), rec.text.lastIndexOf('}') + 1))
          if (!Object.keys(key[k]).every((L) => DIMS.every((d) => j.scores?.[L]?.[d]?.score))) throw new Error('incomplete scores')
          store.persons[k] = j; store.raw[k] = { text: rec.text, usage: rec.usage, attempt: a + 1 }; save(); break
        } catch (e) { console.error(k, 'attempt', a + 1, e.message) }
      }
      if (store.persons[k]) console.log(k, Object.fromEntries(Object.entries(store.persons[k].scores).map(([L, v]) => [key[k][L], DIMS.map((d) => v[d].score).join('')])))
    }
  }))
  const missing = Object.keys(packets).filter((k) => !store.persons[k])
  console.log(missing.length ? `MISSING ${missing.join(', ')}` : `judge complete: ${Object.keys(store.persons).length} people`)
  return missing.length
}
