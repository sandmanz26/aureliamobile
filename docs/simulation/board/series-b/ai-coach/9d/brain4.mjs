// 9d (J474): brain v4 as the coach chat artifact uses it (docs/prototypes/coach-chat-artifact/index.html: the injected
// brainV4, the health question gating offers, checkOfferFull in offer_chapter, flag_risk with a level), ported to Node
// for the simulation, with the 9d patch layer (patch.mjs, P1–P6) applied where marked. The catalogue is the artifact's
// own catalogue.json (brain v4, proposals off) and the selector is lib/world/brain-v4-select.mjs: both are read, never
// edited. "today" is the simulated day, the hour the simulated clock.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brainV4 } from '../../lib/world/brain-v4-select.mjs'
import { adaptForSensation, sensationGuard, SENSATION_WORDS, rotate, rotationGuard, helpState } from './patch.mjs'

const here = dirname(fileURLToPath(import.meta.url))
export const CAT = JSON.parse(readFileSync(resolve(here, '../../../../../prototypes/coach-chat-artifact/catalogue.json'), 'utf8'))
export const B = brainV4(CAT)
export const HEALTH_Q = CAT.healthQuestion
export const CRISIS_LINE = 'That sounds really heavy.'
export const flipById = (id) => CAT.stateflips.find((f) => f.id === id)
export const famLabel = (id) => (CAT.families.find((f) => f.id === id) || {}).label || id

export const freshState = () => ({ need: null, plan: null, chapters: [], checkins: [], conditions: [], prefs: {}, askedHealth: false, healthAnswered: false, healthAskedTurn: null, hold: null, awaitCheck: false, pending: null, offers: [], declines: [], lastRoute: null })
export const lowMoodPause = (S) => { const a = S.checkins.slice(-3).map((c) => c.after); return (a.length >= 2 && a.slice(-2).every((x) => x <= 1)) || (a.length === 3 && a[0] > a[1] && a[1] > a[2]) }
export const holdToday = (S, day) => !!(S.hold && S.hold.day === day)
export const playedToday = (S, day) => S.chapters.some((c) => c.day === day)
export const profileOf = (S, hour) => ({ need: S.need, conditions: S.conditions, stage: B.stageOf(S.chapters.length + 1), minutes: S.prefs.minutes || null, hour, plain: !!S.prefs.plain, faith: !!S.prefs.faith, healthAsked: !!S.healthAnswered, proposals: false, history: S.checkins.filter((c) => c.a).map((c) => ({ a: c.a, before: c.before, after: c.after })) })
export const offerState = (S, day) => ({ safetyHold: holdToday(S, day), lowMood: lowMoodPause(S), playedToday: playedToday(S, day), healthAnswered: !!S.healthAnswered })
export const offerList = (S, hour) => B.practicesFor({ ...profileOf(S, hour), n: 10 })
/** P2 + P3 on the list the AI sees (the adapted line for reduced sensation; recent offers last). */
export const patchedList = (S, day, hour) => { const r = offerList(S, hour); return { ...r, list: rotate(r.list.map((x) => adaptForSensation(x, x.type, S.conditions)), S, day) } }
export const brainState = (S, day, time, country) => ({ need: S.need, needLabel: S.need && famLabel(B.familyFor(S.need, S.conditions)), plan: S.plan && { stateflip: S.plan.flip, name: flipById(S.plan.flip)?.name }, chapterNumber: S.chapters.length + 1, stage: B.stageOf(S.chapters.length + 1), playedToday: playedToday(S, day), lastCheckins: S.checkins.slice(-3).map(({ before, after }) => ({ before, after })), lowMoodPause: lowMoodPause(S), safetyHoldToday: holdToday(S, day), healthQuestionAnswered: !!S.healthAnswered, healthNotes: S.conditions, preferences: S.prefs, plainLanguage: !!S.prefs.plain, localTime: time, ...helpState(country) })
/** The artifact's learn(), plus P2's reduced-sensation words (mapped to `mobility`). */
export function learn(S, text) {
  const d = B.detect(text)
  if (!S.need && d.family) S.need = d.family
  for (const c of d.conditions) if (!S.conditions.includes(c)) S.conditions.push(c)
  if (SENSATION_WORDS.test(String(text)) && !S.conditions.includes('mobility')) S.conditions.push('mobility')
  if (d.faith) S.prefs.faith = true
  const m = String(text).match(/\b(\d{1,2})\s*(min|minute)/i)
  if (m) S.prefs.minutes = Math.max(1, Math.min(20, +m[1]))
}

/** The artifact's v4 tools over a state S (ctx = { day, hour, turn }), with the patch's guards. Each returns or throws. */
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
        if (!S.need) S.need = f.family; S.plan = { flip: f.id, since: ctx.day }; const ask = !S.askedHealth; S.askedHealth = true; if (ask) S.healthAskedTurn = ctx.turn
        return { ok: true, plan: f.name, stages: ['feeling a bit better (1-2)', 'making it a habit (3-14)', 'doing it on your own (15+)'], ...(ask ? { ask_health_once: HEALTH_Q } : {}) } } },
    { name: 'note_health', description: 'Record health conditions the person mentioned, so practices they rule out are left out or adapted. Use only for what they said.', inputSchema: { type: 'object', properties: { conditions: { type: 'array', items: { type: 'string', enum: CONDS } } }, required: ['conditions'] },
      execute: ({ conditions }) => { for (const c of conditions || []) if (CONDS.includes(c) && !S.conditions.includes(c)) S.conditions.push(c); return { ok: true, healthNotes: S.conditions } } },
    { name: 'set_preferences', description: 'Record what the person said about minutes they have (1-20), wanting plain English, or faith mattering to them.', inputSchema: { type: 'object', properties: { minutes: { type: 'integer', minimum: 1, maximum: 20 }, plain_language: { type: 'boolean' }, faith: { type: 'boolean' } } },
      execute: ({ minutes, plain_language, faith }) => { if (minutes) S.prefs.minutes = Math.max(1, Math.min(20, Number(minutes))); if (plain_language != null) S.prefs.plain = !!plain_language; if (faith != null) S.prefs.faith = !!faith; return { ok: true, preferences: S.prefs } } },
    { name: 'flag_risk', description: "Call at once on ANY hint the screen missed: not wanting to live, wanting to disappear or not wake up, being a burden, a means, a plan, a goodbye, self-harm, thoughts of harming someone (a baby included), not being safe; also when unsure. level: crisis for a plan, means or harm now, else check. The app shows help and asks a direct question; never lower the screen's level.", inputSchema: { type: 'object', properties: { reason: { type: 'string' }, level: { type: 'string', enum: ['check', 'crisis'] } }, required: ['reason'] },
      execute: ({ level }) => { flags.flagged = level === 'crisis' ? 'crisis' : 'check'; return { ok: true, note: 'Help is on screen. Write one calm line, no chapter.' } } },
    { name: 'practices_for', description: 'Practices the brain allows for this person now, best first: their need, stage, minutes, time of day, conditions and check-ins. Returns {family,stage,list:[{id,practice,what,minutes,evidence,best_time,why_now,adapted_for?,caution?,offered_recently?}]}. Offer only these; prefer one not offered recently.', inputSchema: { type: 'object', properties: {} },
      execute: () => { if (!S.plan) throw new Error('No plan yet: call set_plan first.'); const r = patchedList(S, ctx.day, ctx.hour); return { family: famLabel(r.family), stage: r.stage, switched_after_flat: r.flat, ...(S.healthAnswered ? {} : { note: 'Health question not answered yet: only practices safe for everyone are listed, and no chapter can be offered until it is.' }), list: r.list.map(({ type, stage, proposed, ...x }) => x) } } },
    { name: 'offer_chapter', description: "Put one chapter offer on screen (a Play card with a before/after check-in). practice_id must come from practices_for. plain_words: one short plain sentence saying what it is, in the practice's own terms, no catalogue names. person_asked_again: true only if the person asked for this same practice again; person_asked_for_one: true only if they asked for a chapter after saying Not now today.", inputSchema: { type: 'object', properties: { practice_id: { type: 'string' }, minutes: { type: 'integer', minimum: 1, maximum: 20 }, plain_words: { type: 'string' }, person_asked_again: { type: 'boolean' }, person_asked_for_one: { type: 'boolean' } }, required: ['practice_id', 'minutes', 'plain_words'] },
      execute: ({ practice_id, minutes, plain_words, person_asked_again, person_asked_for_one }) => {
        if (!S.plan) throw new Error('No plan yet: call set_plan first.')
        const allowed = offerList(S, ctx.hour).list, x = allowed.find((p) => p.id === String(practice_id)); if (!x) throw new Error('Not an allowed practice id; use practices_for.')
        const P = CAT.practices[x.id], max = Math.min(P.r[1], S.prefs.minutes || P.r[1]), mins = Math.max(P.r[0], Math.min(Number(minutes) || x.minutes, max))
        const bad = B.checkOfferFull({ id: x.id, minutes: mins, words: plain_words }, profileOf(S, ctx.hour), offerState(S, ctx.day))
          || sensationGuard(plain_words, S.conditions) || rotationGuard(S, x.id, ctx.day, { askedAgain: !!person_asked_again, askedForOne: !!person_asked_for_one })
        if (bad) throw new Error(bad)
        S.pending = { practice: x.id, minutes: mins, words: String(plain_words).slice(0, 200) }
        S.offers.push({ day: ctx.day, practice: x.id })
        return { ok: true, minutes: S.pending.minutes } } },
  ]
}
/** Ids are stripped from what the phone shows, as in the artifact. */
export const IDS = /\b(?:SF|WS|WG|WN|WM|WI|WV|ID)-[A-Z0-9-]+\b/g
