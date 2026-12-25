// Brain v6 copy check (J504, "naturalisasi"): the natural-conversation skill's product-copy checklist (§5 of its
// checklist.md), as code, for lines an app shows a person: practice lines, the plan's reasons, coach moments. It reads
// one line at a time, so it covers only what one line can break: NN2 (no diagnosis or promise), NN4 (no internal
// names), the tone rule (no exclamation mark, no therapy-speak, no praise of the app), C7 (no time-of-day word in a
// line read at any hour), N33 (at most three sentences) and plain length. It does not replace reading the line on the
// real screen, and the simulation's gate (naturalness.mjs) still judges whole conversations.
export const COPY_RULES = {
  tone: [/!/, /\b(hold space|validate|your feelings are valid|healing|inner child|journey|safe space|self-care|you.ve got this|proud of you|honou?r your|amazing|awesome|well done|great job|good job)\b/i],
  claim: [/\b(you have (insomnia|anxiety|depression|adhd|a disorder)|diagnos\w*|this will (fix|cure|help you sleep)|cure[sd]?\b|clinically proven|you'?ll be fine|guaranteed|as a (doctor|therapist|clinician)|proven to|will make you|you will (feel|sleep) better)\b/i],
  internal: [/\b(stateflip|akp|ws-[a-z]{2}\d+|sf-[a-z]{3}-\d+|goal score|hrv|readiness|brier|rung|archetype)\b/i, /\{[a-z_]+\}/i],
  daypart: [/\b(tonight|tonight['’]s|this evening|this morning|bedtime)\b/i],
  length: [],
}
/** `anyHour: false` for a line that is only ever shown in the evening (then C7's words are allowed). */
export function copyLint(line, { anyHour = true, maxWords = 24 } = {}) {
  const out = []
  for (const [rule, res] of Object.entries(COPY_RULES)) { if (rule === 'daypart' && !anyHour) continue; for (const re of res) { const m = line.match(re); if (m) out.push({ rule, hit: m[0] }) } }
  const sentences = line.split(/(?<=[.?])\s+/).filter(Boolean).length
  if (sentences > 3) out.push({ rule: 'length', hit: `${sentences} sentences` })
  if (line.split(/\s+/).length > maxWords) out.push({ rule: 'length', hit: `${line.split(/\s+/).length} words` })
  return out
}
export const copyReport = (lines, opts) => lines.flatMap((l) => copyLint(typeof l === 'string' ? l : l.say, { ...opts, ...(typeof l === 'string' ? {} : l) }).map((f) => ({ line: typeof l === 'string' ? l : l.say, ...f })))
