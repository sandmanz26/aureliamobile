// 9b (J466): Noor (foggy head, SF-MEN-04) in the shape the board and the gate read. She is not in any engine run: the
// 8th's engine has no fog need (lib/world/ready/fog.mjs is READY pieces only, J452). So for 9b, and only here:
//  - her decisions (answer, play, check-in values) come from a small seeded stand-in of the persona model, using her
//    own numbers from fog.mjs (play 0.8 base, talk from her AI profile's disclosure 0.4) on the fixed seed "noor-9b";
//  - her words come only from her own voice bank in fog.mjs (typed pos / neu / neg, notes);
//  - the brain arm's coach lines are fog.mjs's own COACH lines (firstQ, reminders, acks) and its PLAN leads.
// The AI arm reuses this exact persona side (same days, same replies, same check-ins) and replaces only the coach.
// Written before either arm was read; deterministic (same seed, same output).
import { PERSONA, PLAN, COACH, NEW_PLAIN_NAMES } from '../lib/world/ready/fog.mjs'

function rng(seed) { let a = 0; for (const ch of seed) a = (a * 31 + ch.charCodeAt(0)) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const FACES = ['😣', '😕', '😐', '🙂', '😄']
const face = (v) => FACES[Math.max(0, Math.min(4, Math.round(v / 2) - 1))]
export const NOOR_ROUTINE = { summary: 'Meetings 09:00–12:30, foggy after lunch, short break ~14:15, in bed ~23:00, up at 06:15', chat: 13 * 60 + 40, play: 14 * 60 + 15, wake: 6 * 60 + 15, reminder: 14 * 60, bed: 23 * 60, busy: { from: 9 * 60, to: 12 * 60 + 30, label: 'morning meetings' } }
/** Chapter days and leads: the plan's mood stage then habit stage, one chapter a day on workdays (A-day). */
const DAYS = [{ n: 1, day: 1, lead: 'WS-H2', min: 3 }, { n: 2, day: 2, lead: 'WS-SK1', min: 4 }, { n: 3, day: 3, lead: 'WS-TQ008', min: 5, miss: true }, { n: 4, day: 5, lead: 'WS-TQ068', min: 5 }, { n: 5, day: 8, lead: 'WS-M3', min: 5 }]
const LEAD_NAME = { 'WS-H2': 'Breath Awareness Practice', 'WS-SK1': 'Grounding and Centering', 'WS-TQ008': 'Body scan feet to head', 'WS-TQ068': 'Morning intention', 'WS-M3': 'Focus' }

export function noorArm() {
  const r = rng('noor-9b')
  const pick = (a) => a[Math.floor(r() * a.length)]
  const used = new Set()
  const fresh = (a) => { const left = a.filter((x) => !used.has(x)); const x = pick(left.length ? left : a); used.add(x); return x }
  let mood = 4
  const chapters = DAYS.map((D, i) => {
    const log = []
    if (D.n === 1) log.push({ id: 'AI-plan', slot: 1, window: 'Before', agent: 'Arc & Pacing', ui: 'plan', text: 'Hi Noor. You said your head goes foggy after lunch on meeting days. Here’s a plan for that.', akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }, sys: 'plan card (start)', card: { kind: 'plan', title: 'Your plan', lines: ['From a foggy head to a clear head'], plan: { from: 'Foggy head', to: 'Clear head', chapters: PLAN.planChapters, stage: null, blocks: [{ from: 1, to: 3, lead: 'Feeling a bit clearer', stage: true }, { from: 4, to: 9, lead: 'Making it a habit', stage: true }, { from: 10, to: 20, lead: 'Doing it on your own', stage: true }], more: 0 } } })
    // a typed question before the chapter: she answers when the roll is under her disclosure 0.4 (fog.mjs psych.ai)
    const talks = r() < 0.4 + (D.n === 1 ? 0.2 : 0)
    const tone = mood <= 4 ? 'neg' : mood >= 6 ? 'pos' : 'neu'
    const typed = talks ? fresh(PERSONA.voice.typed[tone]) : null
    log.push({ id: D.n === 1 ? '001' : 'NX-talk', slot: 1, window: 'Before', agent: 'State & Context', ui: D.n === 1 ? 'typed' : 'talk', text: D.n === 1 ? COACH.firstQ : 'How’s the afternoon going?', akps: [], reply: talks ? { t: typed, kind: 'typed', rule: 'noor-9b stand-in: answers if roll < disclosure 0.4', parts: [{ t: typed, gap: 0 }], lat: 3 + Math.floor(r() * 9) } : { t: null, kind: 'none', rule: 'noor-9b stand-in: no answer' }, sys: talks ? 'typed → answered' : 'typed → no reply' })
    const plays = D.miss ? false : r() < 0.8 + 0.1
    log.push({ id: '003', slot: 3, window: 'Before', agent: 'Arc & Pacing', ui: 'confirm', text: `${D.n === 1 ? 'Nothing to fix today.' : 'Short one today.'} ${D.min} minutes, ${pick(['between meetings', 'after lunch'])}, whenever suits.`, akps: [D.lead], sys: `confirm ch${D.n} lead=${LEAD_NAME[D.lead]} min=${D.min}`, opts: ['Ready', 'Not now'], reply: plays ? { t: 'Ready', kind: 'tap', consent: true, rule: 'noor-9b stand-in: play 0.8', parts: [{ t: 'Ready', gap: 0 }], lat: 1 } : { t: null, kind: 'none', rule: 'noor-9b stand-in: missed' }, quiet: !plays })
    const before = mood
    const after = Math.max(2, Math.min(10, before + (r() < 0.55 ? 2 : r() < 0.7 ? 0 : -2)))
    const band = after > before ? 'pos' : after < before ? 'neg' : 'neu'
    const note = r() < PERSONA.voice.noteRate + 0.15 ? fresh(PERSONA.voice.note[band]) : null
    const rating = { id: '004', slot: 4, window: 'After', agent: 'Flip Evaluator', ui: 'rating', text: 'How do you feel now, compared with before?', akps: [], format: 'face', opts: FACES, hint: 'Tap a face for before and now', checkin: { before, after, format: 'face', felt: { before, after } }, reply: { t: `${face(before)} → ${face(after)}${note ? ` · ${note}` : ''}`, kind: 'tap', rule: 'noor-9b stand-in: answers', parts: [{ t: `${face(before)} → ${face(after)}`, gap: 0 }, ...(note ? [{ t: note, gap: 1 }] : [])], lat: 2 }, sys: 'rating → answered' }
    const ack = { id: 'AI-answer', slot: 4, window: 'After', agent: 'Front coach', ui: 'say', text: COACH.ack[band][i % 2], akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }, sys: 'answers the check-in' }
    const play = { attempts: D.miss ? [{ day: D.day, p: 0.8, roll: 0.91, ok: false }, { day: D.day + 1, p: 0.85, roll: 0.2, ok: true }] : [{ day: D.day, p: 0.8, roll: 0.3, ok: true }], ok: true, rule: 'noor-9b stand-in', p: 0.8, minutes: D.min }
    if (D.miss) { log.push({ ...rating }, ack) } else log.push(rating, ack)
    mood = after
    return {
      n: D.n, brain: { lead: LEAD_NAME[D.lead], minutes: D.min, kind: 'build', day: D.day, layer: D.n <= 3 ? 'mood' : 'habit', revisits: 0 }, steered: { lead: null, minutes: null },
      akps: [{ dim: 'Script', id: D.lead, name: LEAD_NAME[D.lead], src: 'lead' }],
      log, reminders: D.miss ? [{ agent: 'Reminder', text: `${COACH.reminders[0]} (sent at 14:00, day ${D.day + 1})`, day: D.day + 1, n: 1 }] : [],
      play, steer: { change: 'none', sentence: 'plan holds', rule: 'noor-9b' }, natural: true, label: `Today · ${D.min} min reset`, asked: 2, answered: talks ? 2 : 1, cont: true,
      data: { day: D.day, date: `2026-01-0${4 + D.day > 9 ? 9 : 4 + D.day}`, used: [], ignored: [], decisions: [] },
    }
  })
  return {
    id: 'noor', name: PERSONA.name, age: PERSONA.age, job: PERSONA.job, flip: 'fog', start: PERSONA.badState.why, traits: PERSONA.traits, talk: 0.4, tap: 0.8, play: 0.8, maxMin: 6, mood0: 4, gain: 0.08, lift: 0.8,
    voice: { line: PERSONA.voice.line, profile: PERSONA.voice.profile, never: ['Long explanations'], quiet: 'Short and practical.', examples: {} },
    badState: { flipId: PLAN.flip, severity: 'moderate', trigger: PERSONA.badState.trigger, triggerLabel: PERSONA.badState.triggerLabel, why: PERSONA.badState.why },
    plan: { key: PLAN.key, flip: PLAN.flip, title: PLAN.title, flipChapter: PLAN.flipChapter, planChapters: PLAN.planChapters, days: 40, start: 40, difficulty: 'standard' },
    sources: PERSONA.sources, consent: {}, sourcesWhy: PERSONA.sourcesWhy, chapters, end: { outcome: 'open', ch: 5, rule: '9b window ends (day 8)' }, tweaks: [], plainNames: NEW_PLAIN_NAMES,
  }
}
