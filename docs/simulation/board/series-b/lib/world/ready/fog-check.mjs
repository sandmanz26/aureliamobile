// The gate on the foggy-head ready pieces (J452), on dry-run text: every persona line and every coach line, with the
// rules the run's own gates apply (personaVoice.test.ts: cap, banned words, no digits, no line shared with another
// persona; naturalness.mjs: tone, one question, N56/N57; the graph: every lead a reviewed fog practice with a plain name).
//   node docs/simulation/board/series-b/lib/world/ready/fog-check.mjs        (exit 1 on any finding)
import { PERSONA, PLAN, CHIPS, COACH, NEW_PLAIN_NAMES } from './fog.mjs'
import { VOICES } from '../../../iteration1/voices.mjs'
import { loadGraph } from '../graph.mjs'

const BANNED = ['akp', 'stateflip', 'chapter', 'readiness', 'hrv', 'heart rate', 'score', 'sleep efficiency', 'rem', 'deep sleep', 'steps', 'mood score', 'anxiety', 'rumination', 'ruminat', 'mindful', 'grounding', 'cognitive', 'nervous system', 'self-care', 'self care', 'breathwork', 'coping', 'regulat', 'wellbeing', 'wellness', 'trigger', 'intention', 'thank', 'helped', 'helpful', 'love this', 'love it', 'great app', 'this app', 'amazing', 'awesome', 'game changer', 'so good']
const THERAPY = /\b(hold space|validate|your feelings are valid|trauma|healing|inner child|journey|safe space|self-care|you.ve got this|proud of you|honou?r your|quiet place to land)\b/i
const EVENING = /\b(evening|tonight|bed|wind-down|sleep well)\b/i
const hasWord = (t, w) => new RegExp(`\\b${w.replace(/[-]/g, '\\-')}`, 'i').test(t)
const out = []
const others = new Set(Object.values(VOICES).flatMap((v) => [...Object.values(v.typed ?? {}).flat(), ...Object.values(v.note ?? {}).flat()]).map((x) => x.toLowerCase()))
const persona = [...Object.values(PERSONA.voice.typed).flat(), ...Object.values(PERSONA.voice.note).flat()]
for (const l of persona) {
  if (l.length > 60) out.push(`persona over 60 characters: ${l}`)
  if (/\d/.test(l)) out.push(`persona digit: ${l}`)
  for (const w of BANNED) if (hasWord(l, w)) out.push(`persona banned “${w}”: ${l}`)
  if (l.split(/\s+/).length >= 3 && others.has(l.toLowerCase())) out.push(`persona line shared with another persona: ${l}`)
}
for (const l of Object.values(PERSONA.voice.note).flat()) if (/^(yes|yeah|yep|nope|nah|not really)\b|^no(\s*[.,!:(]|\s*$)/i.test(l)) out.push(`N57 yes/no note: ${l}`)
const coach = [COACH.firstQ, ...COACH.reminders, ...Object.values(COACH.ack).flat(), ...Object.values(CHIPS).flatMap((c) => c.q.map((x) => x.t)), ...Object.values(NEW_PLAIN_NAMES)]
for (const l of coach) {
  if (/!/.test(l)) out.push(`coach exclamation: ${l}`)
  if (THERAPY.test(l)) out.push(`coach therapy-speak: ${l}`)
  if ((l.match(/\?/g) ?? []).length > 1) out.push(`coach two questions: ${l}`)
  if (EVENING.test(l)) out.push(`coach evening word to an afternoon person (N14): ${l}`)
  if (/\bclock\b.*\btomorrow/i.test(l)) out.push(`N56 sleep-onset question: ${l}`)
  if (/\b(SF-|WS-|StateFlip|AKP)/.test(l)) out.push(`coach internal name: ${l}`)
}
const g = loadGraph()
const reviewed = new Set(g.byNeed.get('need:fog').reviewed)
const leads = Object.values(PLAN.leads).flat()
for (const id of leads) {
  if (!reviewed.has(id) && !g.byNeed.get('need:fog').catalogue.includes(id)) out.push(`lead ${id} not a reviewed or catalogue fog practice`)
  if (!g.plain.get(id) && !NEW_PLAIN_NAMES[id]) out.push(`lead ${id} has no plain name`)
}
for (const [s, ids] of Object.entries(PLAN.leads)) if (ids.length < 3) out.push(`stage ${s} has ${ids.length} practices`)
if (leads.length < 8) out.push(`only ${leads.length} named practices`)
const b5 = Object.values(PERSONA.psych.bigFive)
if (b5.some((x) => x < 0 || x > 100) || !/^[EI][SN][TF][JP]$/.test(PERSONA.psych.mbti)) out.push('psych profile off J448 scales')
console.log(out.length ? out.join('\n') : `fog ready pieces: 0 findings (${persona.length} persona lines, ${coach.length} coach lines, ${leads.length} practices)`)
process.exit(out.length ? 1 : 0)
