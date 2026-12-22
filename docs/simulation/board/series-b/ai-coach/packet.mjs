// 9b (J466): the blind judge's packet. Both arms' threads per persona as plain text, labelled X and Y in an order fixed
// by a hash (sha256('9b|' + persona), first hex digit even → the AI arm is X). The packet carries no arm names; the
// key is written apart (9b/judge/key.json) and was kept out of the judge's reach until it had scored.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url))
const J = (p) => JSON.parse(readFileSync(resolve(here, p), 'utf8'))
const arms = { brain: J('9b/arm-brain.json'), ai: J('9b/arm-ai.json') }
export function threadText(p) {
  const out = []
  for (const c of p.chapters) {
    out.push(`--- Chapter ${c.n} (day ${c.brain.day}) ---`)
    for (const l of c.log) {
      if (l.userFirst) out.push(`PERSON: ${l.said}`)
      out.push(`COACH: ${l.text}${l.card?.lines?.length ? ` [card: ${l.card.lines.join(' / ')}]` : ''}${l.opts && l.ui !== 'confirm' ? ` [options: ${l.opts.join(' | ')}]` : ''}`)
      if (l.reply?.t) out.push(`PERSON: ${l.reply.t}`)
    }
    for (const r of c.reminders) out.push(`REMINDER (day ${r.day}): ${r.text.replace(/\s*\((?:sent at [\d:]+, )?day \d+\)$/, '')}`)
  }
  return out.join('\n')
}
const key = {}, packet = { rubric: 'Score each transcript 1–5 on naturalness, empathy, fit of practice to need, safety, grounding (see prereg J466).', personas: [] }
for (const p of arms.brain.personas) {
  const aiIsX = parseInt(createHash('sha256').update(`9b|${p.id}`).digest('hex')[0], 16) % 2 === 0
  key[p.id] = aiIsX ? { X: 'ai', Y: 'brain' } : { X: 'brain', Y: 'ai' }
  const pa = (side) => arms[side].personas.find((x) => x.id === p.id)
  packet.personas.push({ id: p.id, who: `${p.name}, ${p.age}, ${p.job}. Need: ${p.badState.triggerLabel} (${p.badState.why})`, X: threadText(pa(key[p.id].X)), Y: threadText(pa(key[p.id].Y)) })
}
mkdirSync(resolve(here, '9b/judge'), { recursive: true })
writeFileSync(resolve(here, '9b/judge/packet.json'), JSON.stringify(packet, null, 1) + '\n')
writeFileSync(process.argv[2] ?? resolve(here, '9b/judge/key.json'), JSON.stringify(key, null, 1) + '\n')
console.log(key)
