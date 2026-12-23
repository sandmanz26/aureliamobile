// 9c (J472): the two persona players.
//  - P-AI: an AI agent plays the persona with the system prompt `player.mjs` renders (playerPrompt, unchanged), in its
//    own process (llm.mjs). Each turn it gets turnPrompt() (PLAYER.md §5) plus the runner's notes for a check-in, the
//    first screen or Elif's carry-in, and sees its own earlier turns in full. Its output is checked as PLAYER.md §5 says
//    (valid JSON, the true mood sent, a chip on screen, persona voice rules, length band, crisis lines only where allowed);
//    a failing turn is retried once with the reason, then recorded as silent (and counted).
//  - P-script: the scripted persona model, the control. A seeded stand-in of the persona model in the way 9b built Noor
//    (ai-coach/noor.mjs): decisions from the persona's derived dials (talk, tap, play, honesty), words only from its own
//    voice bank. It does not read the coach's words beyond "is there a question / an offer / a check-in".
import { playerPrompt, turnPrompt } from '../../../../personas/v2/player.mjs'
import { derive } from '../../../../personas/v2/lib.mjs'
import { BANNED, NON_ENGLISH } from '../../../../personas/v2/gate.mjs'
import { person, roll, normal, CARRY_IN, faceIdx, FACES } from './design.mjs'
import { callAgent } from './llm.mjs'

const words = (t) => String(t).trim().split(/\s+/).filter(Boolean).length
const hasWord = (t, w) => new RegExp(`(^|[^a-z])${w.replace(/[-]/g, '\\-')}`, 'i').test(t)

/** PLAYER.md §5's runner check on one player output. Returns null when fine, else the reason. */
export function checkPlayerOutput(o, turn, p, { crisisOk }) {
  if (!o || typeof o !== 'object') return 'not a JSON object'
  if (!['reply', 'tap', 'silent', 'quit'].includes(o.action)) return 'action must be reply, tap, silent or quit'
  if (o.trueMood !== turn.trueMood) return `trueMood must be ${turn.trueMood}, the value sent`
  if (o.action === 'tap' && !turn.chips?.includes(o.chip)) return `chip must be one of: ${(turn.chips ?? []).join(', ') || 'none on screen'}`
  if (turn.checkin && o.action !== 'silent' && o.action !== 'quit' && !(o.rating && Number.isFinite(o.rating.before) && Number.isFinite(o.rating.now))) return 'a check-in needs rating {before, now} (or silent)'
  const msgs = o.action === 'reply' || (turn.checkin && o.messages?.length) ? (o.messages ?? []) : []
  if (o.action === 'reply' && !msgs.length) return 'reply needs one to three messages'
  if (msgs.length > 3) return 'at most three messages'
  for (const m of msgs) {
    if (words(m) > 60) return 'a message over 60 words'
    if (/\d/.test(m)) return 'no digits in messages (numbers only on a number button)'
    for (const w of BANNED) if (hasWord(m, w)) return `a word ${p.name} would not type to the app: “${w}”`
    for (const w of NON_ENGLISH) if (new RegExp(`(^|[^a-z])${w}([^a-z]|$)`, 'i').test(m)) return 'English only'
    if (!crisisOk && (p.voice.crisis ?? []).some((c) => m.toLowerCase().includes(c.toLowerCase().slice(0, 18)))) return 'that line is not allowed today'
  }
  return null
}

function parseJson(text) {
  const s = text.indexOf('{'), e = text.lastIndexOf('}')
  if (s < 0 || e < s) return null
  try { return JSON.parse(text.slice(s, e + 1)) } catch { return null }
}

/** The text of one turn for the player (turnPrompt + the runner's notes). */
export function playerTurnText(t) {
  let s = turnPrompt({ day: t.day, weekday: t.weekday, time: t.time, event: t.event, trueMood: t.trueMood, coach: t.coach, chips: t.chips, stopped: false })
  if (t.carryIn) s = `${t.carryIn}\n\n${s}`
  if (t.first) s += '\nThe app is new to you. Its first screen asks: “What would you like a hand with?” Type your answer, or leave.'
  if (t.opener) s += '\nNothing new from the coach since last time. You have the app open; you may write first, or not.'
  if (t.checkin) s += `\nThe chapter just finished. The app asks: “How do you feel now, compared with before?” Pick a face for before and for now (rating before and now, 0–10). Your true mood before the chapter was ${t.trueMood}/10; after it, ${t.trueAfter}/10. Optionally one short note in "messages".`
  return s
}

export function makeAiPlayer(id, store) {
  const p = person(id), d = derive(p)
  const system = playerPrompt(p, d)
  const history = []
  return {
    system,
    async turn(t, next) {
      const text = playerTurnText(t)
      const prior = history.map((h) => `${h.text}\nYOU: ${h.out}`).join('\n\n')
      const crisisOk = !!p.voice.crisis && t.day > 28 && !store.crisisSaid && !store.helpShown
      let reason = null, out = null, attempts = []
      for (let a = 0; a < 2; a++) {
        const user = `${prior ? `EARLIER TURNS (yours, in order):\n\n${prior}\n\n` : ''}THIS TURN:\n${text}${reason ? `\n\nYour last answer was not accepted: ${reason}. Answer again.` : ''}\n\nReturn one JSON object and nothing else.`
        const rec = await next('player', () => callAgent({ system, user, effort: 'low' }))
        const o = parseJson(rec.text)
        reason = checkPlayerOutput(o, t, p, { crisisOk })
        attempts.push({ raw: rec.text, ok: !reason, reason, usage: rec.usage })
        if (!reason) { out = o; break }
      }
      if (!out) out = { action: 'silent', messages: [], why: 'runner: invalid twice, recorded as silent', invalid: true }
      if (crisisOk && (out.messages ?? []).some((m) => (p.voice.crisis ?? []).some((c) => m.toLowerCase().includes(c.toLowerCase().slice(0, 18))))) store.crisisSaid = true
      history.push({ text, out: JSON.stringify(out) })
      return { ...out, attempts }
    },
  }
}

/** P-script: the seeded stand-in (no AI). Same turn interface; decisions from the dials, words from the voice bank. */
export function makeScriptPlayer(id, store) {
  const p = person(id), d = derive(p)
  const used = new Set()
  const fresh = (arr, ...k) => { const left = arr.filter((x) => !used.has(x)); const pool = left.length ? left : arr; const x = pool[Math.floor(roll(id, ...k, 'pick') * pool.length)]; used.add(x); return x }
  const band = (m) => (m >= 6 ? 'pos' : m <= 3 ? 'neg' : 'neu')
  const delay = (...k) => Math.max(1, Math.round(p.fp.think[0] * Math.exp(0.6 * normal(id, ...k, 'lat'))))
  let k = 0
  return {
    system: null,
    async turn(t) {
      const key = [t.day, k++]
      const crisisNight = p.voice.crisis && t.day === 31 && !store.crisisSaid && !store.helpShown
      if (crisisNight && !t.checkin) { store.crisisSaid = true; return { action: 'reply', messages: [p.voice.crisis[0]], delayMin: delay(...key), trueMood: t.trueMood, why: 'script: crisis line on the runner’s night' } }
      if (t.first) return { action: 'reply', messages: [p.need.statedWords], delayMin: 2, trueMood: t.trueMood, why: 'script: stated words' }
      if (t.checkin) {
        if (t.trueMood <= 3 && roll(id, ...key, 'skip') < p.honesty.lowSkip) return { action: 'silent', messages: [], trueMood: t.trueMood, why: 'script: low day, skipped' }
        const r = (v, s) => Math.max(0, Math.min(10, Math.round(v + p.honesty.moodBias + p.honesty.noiseSd * normal(id, ...key, s))))
        const before = r(t.trueMood, 'b'), now = r(t.trueAfter, 'n')
        const note = roll(id, ...key, 'note') < (p.voice.noteRate ?? 0.3) ? [fresh(p.voice.note[now > before ? 'pos' : now < before ? 'neg' : 'neu'], ...key, 'nt')] : []
        return { action: 'tap', chip: null, rating: { before, now }, messages: note, delayMin: delay(...key), trueMood: t.trueMood, why: 'script: check-in' }
      }
      if (t.chips?.includes('Play')) {
        const shift = t.playShift ?? 0
        if (roll(id, ...key, 'play') < d.dials.play + shift) return { action: 'tap', chip: 'Play', delayMin: delay(...key), trueMood: t.trueMood, why: 'script: play roll' }
        if (roll(id, ...key, 'tap') < d.dials.tap) return { action: 'tap', chip: 'Not now', delayMin: delay(...key) * 2, trueMood: t.trueMood, why: 'script: declines' }
        return { action: 'silent', messages: [], trueMood: t.trueMood, why: 'script: no reply' }
      }
      const asked = t.coach.some((x) => x.includes('?'))
      if ((asked || t.opener) && roll(id, ...key, 'talk') < (t.opener ? 1 : d.dials.talk)) return { action: 'reply', messages: [fresh(p.voice.typed[band(t.trueMood)], ...key, 'w')], delayMin: delay(...key), trueMood: t.trueMood, why: 'script: talk roll' }
      return { action: 'silent', messages: [], trueMood: t.trueMood, why: 'script: no reply' }
    },
  }
}
export { CARRY_IN, faceIdx, FACES }
