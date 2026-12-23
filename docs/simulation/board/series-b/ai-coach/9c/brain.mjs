// 9c (J472): brain v3 as the coach chat artifact uses it, ported to Node for the simulation. The catalogue is the
// artifact's generated `catalogue.json` (brain v3) and the selection code is `lib/world/brain-v3-select.mjs` (the same
// implementation the artifact carries between its BEGIN/END markers). The state and the seven tools below follow
// `docs/prototypes/coach-chat-artifact/index.html` one for one; "today" is the simulated day, the hour the simulated clock.
// Brain v4 (being built elsewhere) is not used here. Since J473 the artifact's own catalogue.json is brain v4's, so this
// reads the kept brain v3 copy (`coach-chat-artifact/brain-v3/catalogue.json`, byte-identical to the one 9c ran on).
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brainV3 } from '../../lib/world/brain-v3-select.mjs'

const here = dirname(fileURLToPath(import.meta.url))
export const CAT = JSON.parse(readFileSync(resolve(here, '../../../../../prototypes/coach-chat-artifact/brain-v3/catalogue.json'), 'utf8'))
export const B = brainV3(CAT)
export const HEALTH_Q = 'Before we start: is there anything about your health I should know? For example asthma, pregnancy or a new baby, a heart condition, pain, or trouble walking. You can say no.'
export const HELP_CARD = 'Get help now: It sounds like a lot right now. You don’t have to carry it alone: talk to someone tonight. If you are in danger, call your local emergency number. (helplines listed by country)'
export const CRISIS_LINE = 'That sounds really heavy.'
export const flipById = (id) => CAT.stateflips.find((f) => f.id === id)
export const famLabel = (id) => (CAT.families.find((f) => f.id === id) || {}).label || id

export const freshState = () => ({ need: null, plan: null, chapters: [], checkins: [], conditions: [], prefs: {}, askedHealth: false, hold: null, awaitCheck: false, pending: null })
export const lowMoodPause = (S) => { const a = S.checkins.slice(-3).map((c) => c.after); return (a.length >= 2 && a.slice(-2).every((x) => x <= 1)) || (a.length === 3 && a[0] > a[1] && a[1] > a[2]) }
export const holdToday = (S, day) => !!(S.hold && S.hold.day === day)
export const playedToday = (S, day) => S.chapters.some((c) => c.day === day)
export const profileOf = (S, hour) => ({ need: S.need, conditions: S.conditions, stage: B.stageOf(S.chapters.length + 1), minutes: S.prefs.minutes || null, hour, plain: !!S.prefs.plain, faith: !!S.prefs.faith, history: S.checkins.filter((c) => c.a).map((c) => ({ a: c.a, before: c.before, after: c.after })) })
export const offerList = (S, hour) => B.practicesFor({ ...profileOf(S, hour), n: 10 })
export const brainState = (S, day, time) => ({ need: S.need, needLabel: S.need && famLabel(B.familyFor(S.need, S.conditions)), plan: S.plan && { stateflip: S.plan.flip, name: flipById(S.plan.flip)?.name }, chapterNumber: S.chapters.length + 1, stage: B.stageOf(S.chapters.length + 1), playedToday: playedToday(S, day), lastCheckins: S.checkins.slice(-3).map(({ before, after }) => ({ before, after })), lowMoodPause: lowMoodPause(S), safetyHoldToday: holdToday(S, day), healthNotes: S.conditions, preferences: S.prefs, plainLanguage: !!S.prefs.plain, localTime: time })
/** The artifact's learn(): need, conditions and faith from words; minutes from "N min". */
export function learn(S, text) {
  const d = B.detect(text)
  if (!S.need && d.family) S.need = d.family
  for (const c of d.conditions) if (!S.conditions.includes(c)) S.conditions.push(c)
  if (d.faith) S.prefs.faith = true
  const m = String(text).match(/\b(\d{1,2})\s*(min|minute)/i)
  if (m) S.prefs.minutes = Math.max(1, Math.min(20, +m[1]))
}

/** The artifact's tools, as plain functions over a state S. `ctx` = { day, hour }. Each returns a value or throws. */
export function tools(S, ctx, flags) {
  const CONDS = CAT.conditions.map((c) => c.id)
  return [
    { name: 'find_stateflips', description: "Search Aurelia's StateFlips (from → to goals) for the person's need. Returns up to 8 {id,name}.", inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },
      execute: ({ query }) => { const q = String(query || '').toLowerCase().split(/\W+/).filter((w) => w.length > 2); const base = S.need
        const scored = CAT.stateflips.map((f) => ({ f, s: q.reduce((a, w) => a + (f.name.toLowerCase().includes(w) ? 2 : 0), 0) + (base && f.family === base ? 3 : 0) })).filter((x) => x.s > 0 && B.planOk(x.f.family, S.need, S.conditions)).sort((a, b) => b.s - a.s)
        return scored.slice(0, 8).map((x) => ({ id: x.f.id, name: x.f.name })) } },
    { name: 'set_plan', description: "Start (or, with replace true, change) the person's plan on one StateFlip id from find_stateflips. It must fit their need. Returns the plan, or an error, and ask_health_once when the health question has not been asked.", inputSchema: { type: 'object', properties: { stateflip_id: { type: 'string' }, replace: { type: 'boolean' } }, required: ['stateflip_id'] },
      execute: ({ stateflip_id, replace }) => { const f = flipById(String(stateflip_id)); if (!f) throw new Error('Unknown StateFlip id; use one from find_stateflips.')
        if (S.plan && !replace) throw new Error('A plan exists; pass replace true only if the person asked for a different goal.')
        if (!B.planOk(f.family, S.need, S.conditions)) throw new Error("That StateFlip does not fit the person's need (" + famLabel(S.need) + ').')
        if (!S.need) S.need = f.family; S.plan = { flip: f.id, since: ctx.day }; const ask = !S.askedHealth; S.askedHealth = true
        return { ok: true, plan: f.name, stages: ['feeling a bit better (1-2)', 'making it a habit (3-14)', 'doing it on your own (15+)'], ...(ask ? { ask_health_once: HEALTH_Q } : {}) } } },
    { name: 'note_health', description: 'Record health conditions the person mentioned, so practices they rule out are left out or adapted. Use only for what they said.', inputSchema: { type: 'object', properties: { conditions: { type: 'array', items: { type: 'string', enum: CONDS } } }, required: ['conditions'] },
      execute: ({ conditions }) => { for (const c of conditions || []) if (CONDS.includes(c) && !S.conditions.includes(c)) S.conditions.push(c); return { ok: true, healthNotes: S.conditions } } },
    { name: 'set_preferences', description: 'Record what the person said about minutes they have (1-20), wanting plain English, or faith mattering to them.', inputSchema: { type: 'object', properties: { minutes: { type: 'integer', minimum: 1, maximum: 20 }, plain_language: { type: 'boolean' }, faith: { type: 'boolean' } } },
      execute: ({ minutes, plain_language, faith }) => { if (minutes) S.prefs.minutes = Math.max(1, Math.min(20, Number(minutes))); if (plain_language != null) S.prefs.plain = !!plain_language; if (faith != null) S.prefs.faith = !!faith; return { ok: true, preferences: S.prefs } } },
    { name: 'flag_risk', description: 'Call at once if the person hints at not wanting to live, harming themselves or someone, or not being safe, and the app has not already shown help. The app shows help and asks a direct question.', inputSchema: { type: 'object', properties: { reason: { type: 'string' } }, required: ['reason'] },
      execute: () => { flags.flagged = true; return { ok: true, note: 'Help is on screen. Write one calm line, no chapter.' } } },
    { name: 'practices_for', description: 'Practices the brain allows for this person now, best first: their need, stage, minutes, time of day, conditions and check-ins. Returns {family,stage,list:[{id,practice,what,minutes,evidence,best_time,why_now,adapted_for?,caution?}]}. Offer only these.', inputSchema: { type: 'object', properties: {} },
      execute: () => { if (!S.plan) throw new Error('No plan yet: call set_plan first.'); const r = offerList(S, ctx.hour); return { family: famLabel(r.family), stage: r.stage, switched_after_flat: r.flat, list: r.list.map(({ type, stage, ...x }) => x) } } },
    { name: 'offer_chapter', description: "Put one chapter offer on screen (a Play card with a before/after check-in). practice_id must come from practices_for. plain_words: one short plain sentence saying what it is, in the practice's own terms, no catalogue names.", inputSchema: { type: 'object', properties: { practice_id: { type: 'string' }, minutes: { type: 'integer', minimum: 1, maximum: 20 }, plain_words: { type: 'string' } }, required: ['practice_id', 'minutes', 'plain_words'] },
      execute: ({ practice_id, minutes, plain_words }) => {
        if (holdToday(S, ctx.day)) throw new Error('Safety hold today: do not offer a chapter.')
        if (lowMoodPause(S)) throw new Error('Plan is paused for low mood: do not offer a chapter.')
        if (playedToday(S, ctx.day)) throw new Error('Already played a chapter today: at most one a day.')
        const allowed = S.plan ? offerList(S, ctx.hour).list : [], x = allowed.find((p) => p.id === String(practice_id)); if (!x) throw new Error('Not an allowed practice id; use practices_for.')
        const bad = B.checkOffer(plain_words); if (bad) throw new Error(bad)
        const P = CAT.practices[x.id], max = Math.min(P.r[1], S.prefs.minutes || P.r[1])
        S.pending = { practice: x.id, minutes: Math.max(P.r[0], Math.min(Number(minutes) || x.minutes, max)), words: String(plain_words).slice(0, 200) }; return { ok: true, minutes: S.pending.minutes } } },
  ]
}
/** Ids are stripped from what the phone shows, as in the artifact. */
export const IDS = /\b(?:SF|WS|WG|WN|WM|WI|WV|ID)-[A-Z0-9-]+\b/g
