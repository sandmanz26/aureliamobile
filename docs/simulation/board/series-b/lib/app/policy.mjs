// J457 / U350 (READINESS item 2): the tap policy per person, from the J448 persona psychology (Big Five, AI-interaction
// profile; lib/world/persona-psychology.json) and the natural-use parameters (J456). Every weight is a formula of the
// traits written here and copied into the app manifest (FORMULAS), never tuned toward an outcome.
//
// Natural-use parameters: J456 owns them (docs/simulation/app-explore/natural-use/<id>.json, A-use, NATURAL-USE.md §2).
// They are read here and win field by field; the derived values below are only the fallback for a person without a file
// (`source` says which). The runner reads only this interface.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
export const PSYCH_FILE = resolve(here, '../world/persona-psychology.json')
export const NATURAL_USE_DIR = resolve(here, '../../../../app-explore/natural-use')
export const NATURAL_USE_FILE = resolve(here, '../../../../app-explore/natural-use.mjs')

const z = (score) => (score - 50) / 50
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
const r2 = (x) => Math.round(x * 1000) / 1000

/** The formulas, as written in the manifest. z_k = (score − 50) / 50. */
export const FORMULAS = {
  openness: 'explore = clamp(0.5 + 0.35·z_O, 0.1, 0.9): weight of a screen not seen yet, and the chance of a detour after the goal',
  conscientiousness: 'finish = clamp(0.5 + 0.35·z_C, 0.1, 0.9): goes straight to the goal; lowers mis-taps and skipped check-ins',
  neuroticism: 'fragile = clamp(0.5 + 0.35·z_N, 0.1, 0.9): leaves after a dead tap; rage taps when patience is low',
  extraversion: 'social = clamp(0.5 + 0.35·z_E, 0.1, 0.9): community, share and invite taps',
  agreeableness: 'accept = clamp(0.5 + 0.35·z_A, 0.1, 0.9): takes the coach’s suggestion (Play from the coach moment)',
  patience: 'J456: waitBudgetS ÷ 30 (fallback clamp(0.55 − 0.2·z_N + 0.15·z_C, 0.15, 0.9))',
  misTap: 'J456: misTapOnSmallTarget × (1.5 at night) × (1 + 0.49 × 0.3 one-handed), per tap (fallback clamp(0.06 − 0.04·z_C + 0.02·z_N, 0.01, 0.12))',
  dwell: 'J456: clamp(1200 + words × readShare ÷ readWpm × 60000, 800, 60000) × 1.15 at night, + decide (0.6 + 0.15 × log2(choices + 1)) × decideMul × 1000; words = 6 per element on screen',
  back: 'J456: backTapPerScreen, a detour back on a screen that is not the goal',
  wrongTurn: 'J457 (A-use addition): on a screen with 20+ choices, (1 − readShare) × 0.15 a tap on a link that does not lead closer, then back',
  scroll: 'J456: scrollBeforeTap, a scroll before choosing; a target below the 15th element is always scrolled to',
  abandon: 'J456: abandonPerFlowStep, leaving the session after a step; ×3 after a dead tap',
  returnSameDay: 'J456: returnLaterSameDay, a second session later the same day',
  openTimes: 'J456: usualWindow (the routine): sessions open at play (chapter days) or chat (coach) time',
  typesFirst: 'J456: typesInFreeText; the words are the thread’s (handed to the chat), never the explorer’s',
  readsWhy: 'readsWhy = clamp(ai.trust + 0.2·z_O, 0, 1): opens a Why? or a detail before acting',
  openFromReminder: 'J456: notificationOpen (fallback clamp(0.35 + 0.3·accept + 0.2·finish − 0.15·fragile, 0.1, 0.9))',
  habitOpen: 'habitOpen = clamp(0.08 + 0.12·explore + 0.08·finish, 0.02, 0.35): opens on a day with no chapter',
  wpm: 'J456: readWpm (fallback 230 × (1 + 0.1·z_O))',
  // J459 / U352: the human model (.claude/skills/natural-app-use/ §3, NATURAL-USE.md §7). Separate seeded stream
  // (seedOf(seed, person, day, 'human')), so the J456/J457 rolls keep their order.
  expectation: 'J459: every tap records intent (why), expect (the screen the map says it leads to, or “a change”), got (where it led, or “nothing”), match, feel (from F) and confused',
  familiarity: 'J459: fam(k) = max(learnFloor, (1 + k)^(−learnAlpha)), k = earlier days the screen was seen; learnAlpha = clamp((0.3 + 0.1·z_O + 0.1·z_C) × (0.8 at 55+), 0.15, 0.5); multiplies dwell, wrong-turn and confusion chances (not the back rate, J456’s own); a way to the goal taken on this screen on an earlier day is remembered: the screen is not read again (1.2 s to find the known element, then decide)',
  ambiguity: 'J459: per label on the map: 1 for an unnamed control or a name that leads to two different places on one screen; 0.5 for one word that is not a convention (Back, Close, Send, Skip, Play, Share, Create, Discover, Progress, Me, Settings, Help, Edit, Minimise); else 0',
  confusion: 'J459: p(confused on a tap) = ambiguity(target) × confuseK × (1 − readShare) × fam(k); confuseK = clamp(0.5 + 0.3·z_N − 0.1·z_O, 0.2, 0.9); confused: hesitates (decide × 1.6); half the time taps a lookalike (a sibling with the same name, else another one-word label) and comes back',
  interruption: 'J459: per screen arrival, interruptPerScreen = clamp(0.03 + 0.015·z_E + 0.015·z_N, 0.01, 0.08); kind notification 0.6 (5–40 s), app switch 0.25 (1–5 min), call 0.15 (1–6 min); after an app switch or a call, leaves with leaveAfterInterrupt = clamp(0.25 − 0.15·z_C + 0.1·z_N, 0.05, 0.6); on resuming, the screen is read again (dwell × 1.5)',
  frustration: 'J459: F per session starts at 0.25 × the last session’s F; + 0.25 a dead tap, + 0.2 a result that did not match, + 0.15 a confusion, + 0.1 a rage burst; × 0.6 when a goal is reached; p(leave after a step) = min(0.6, abandon × (1 + 4·F ÷ tolerance)); F ≥ tolerance after a friction: leaves, why “frustrated”; tolerance = clamp(0.6 + 0.25·z_C − 0.3·z_N + 0.1·z_A, 0.2, 1)',
  nightStress: 'J459 (research pass): at night, nightStressMul = 1 + 0.3·max(0, z_N) multiplies decide time and the chance of confusion (anxiety narrows attention)',
  feel: 'J459: feel = calm (F < 0.15), unsure (< 0.4), annoyed (< 0.7), frustrated (≥ 0.7) × tolerance',
  // J461 (natural-app-use skill §3.7–3.12): the gaps J459 left open and the second research pass. Their rolls come from
  // a third stream (seedOf(seed, person, day, 'j461')), so the J456/J457 and J459 rolls keep their order.
  banner: 'J461: adLike(element) = 0.5 a card spanning the frame (w ≥ 0.8 × 402, h ≥ 72 px) + 0.3 promotional words + 0.2 a floating ask bar or “more” block (0 for tabs, conventions, /welcome, /start, the player); per screen visit each ad-like element is skipped with adLike × bannerBlind, bannerBlind = clamp(0.65 + 0.1·z_C − 0.15·z_O, 0.3, 0.9); a skipped one is not read, not browsed, not glanced at; a goal on it is overlooked with 0.5 × fam(k), found on a second look',
  refind: 'J461: an optional session goes back for a screen seen on an earlier day (chosen with weight 1 ÷ days since it was last seen) with refindPerSession = clamp(0.12 + 0.08·z_O + 0.04·z_C, 0.03, 0.3); p(recalls the way) = exp(−(day − last day seen) ÷ τ), τ = clamp(4 × (1 + 0.2·z_C + 0.1·z_O) × (0.8 at 55+), 2, 8) days; not recalled: half the time the first step is a wrong tab by label, then back',
  network: 'J461: per session slow with 0.15; latency per navigation lognormal, good median 350 ms σ 0.6, slow median 2,500 ms σ 0.8, × 1.5 on opening, × 2 for the player, cap 45 s (assumption); loads under 150 ms are not seen; over retapAfterS = clamp(0.3 × waitBudgetS, 1, 5) a fragile person re-taps (chance fragile); over waitBudgetS they leave (“slow network”)',
  textSize: 'J461: 55+ read at 1.3× text: page height × (1 + 0.7 × 0.3), reading × 1.1; a target whose stretched y is below the fold (874 − 90 px) is scrolled to, one swipe per 0.75 × 874 px (500–1,200 ms each), then aimed (minActionMs + up to 400 ms)',
  thumbZone: 'J461: one-handed sessions with oneHanded (0.49), right-handed 0.9; zone = distance from the thumb base (0.95 W, 1.05 H) ÷ H: natural ≤ 0.6, stretch ≤ 0.8 or < 0.08, hard beyond; extra time 0 / 150 / 350 ms',
  slip: 'J461: p(slip) = (slipOnSmall × ((44 − size) ÷ 44)^1.5 × zoneMul + reach) × fatigue × (1.5 at night); slipOnSmall = 0.2 × (1.5 at 55+) × (1 + 0.3·z_N); zoneMul 1 / 1.3 / 2; reach 0 / 0.005 / 0.02 (natural / stretch / hard); the finger lands on the nearest element within 48 px (else nothing), and they come back',
  rhythm: 'J461: habit opens jitter by a normal spread openJitterMin = clamp(15 × (1 − 0.4·z_C), 5, 25) min and come weekendShiftMin = clamp(50 × (1 − 0.3·z_C), 20, 80) min later on Saturday and Sunday (day 1 is a Monday), never after 00:25 unless the usual time is',
  idle: 'J461: per screen idlePerScreen = clamp(0.1 + 0.05·z_E + 0.05·z_N − 0.03·z_C, 0.03, 0.2): looks away 2–9 s, then 0.4–0.9 s to find the place again; one-handed, a thumb brushes the screen with 0.04 (an accidental scroll and back)',
  commit: 'J461: before Begin, Send, Save, Done, Confirm or Continue, a pause commitPauseS = 0.5 + 0.4·max(0, z_N) + (0.2 at 55+) s × (0.7–1.3)',
  peek: 'J461: the day after a played chapter, a look at Progress with progressPeek = clamp(0.25 + 0.15·z_C + 0.1·z_O − 0.1·z_N, 0.05, 0.5) (added to that day’s session, or its own short session)',
  fatigue: 'J461: reading and slips × min(1.4, 1 + fatiguePerScreen × max(0, screens this session − 4)) × (1.1 within an hour of bedtime); fatiguePerScreen = 0.04 × (1 − 0.3·z_C)',
  pacing: 'J461 (reading pass): no fixed gaps: after a scroll the finger aims again (minActionMs + up to 400 ms); the check-in after the chapter comes 8–38 s after it ends (was 20 s flat); the opening load replaces the instant first screen',
}

/** What J456's natural-use file is expected to carry per persona (the interface). */
export const NATURAL_USE_FIELDS = ['openFromReminder', 'habitOpen', 'misTap', 'patience', 'typesFirst', 'readsWhy', 'wpm', 'sessionsCap', 'readShare', 'back', 'scrollFirst', 'abandon', 'returnSameDay', 'minActionMs', 'decideMul', 'nightUse', 'playAt', 'chatAt', 'learnAlpha', 'learnFloor', 'confuseK', 'interrupt', 'leaveAfterInterrupt', 'tolerance', 'nightStress', 'bannerBlind', 'idle', 'recallTau', 'refind', 'slowShare', 'retapAfterS', 'waitBudgetS', 'scrollStretch', 'readMulVision', 'oneHanded', 'rightHanded', 'slipOnSmall', 'weekendShiftMin', 'openJitterMin', 'progressPeek', 'commitPauseS', 'fatiguePerScreen', 'accidentalScroll', 'bedAt']

let PSYCH = null
export function psych() {
  if (!PSYCH) PSYCH = JSON.parse(readFileSync(PSYCH_FILE, 'utf8'))
  return PSYCH
}
const NU = new Map()
/** J456's natural-use file of one person, or null. */
export function naturalUseFile(pid) {
  if (!NU.has(pid)) { const f = resolve(NATURAL_USE_DIR, `${pid}.json`); NU.set(pid, existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null) }
  return NU.get(pid)
}
/** J492: a person outside the board's ten (persona set v2): their traits and natural-use parameters, given in memory by the
 * caller. Additive: nothing here changes for a person nobody registers. */
export function registerPerson(pid, psychRow, naturalUse) { psych().people[pid] = psychRow; NU.set(pid, naturalUse) }
/** J456's fields in the policy's names. decideMul = (1 + 0.2 z_N) × (1.3 if older), NATURAL-USE.md §2. */
function fromJ456(f, zN) {
  if (!f) return null
  const older = f.inputs.age >= 55
  // Mis-taps: the small-target rate × night (when the person's use is at night) × one-handed (half the time), §2.
  const mt = f.errors.misTapOnSmallTarget * (f.opening.nightUse ? f.errors.misTapMultipliers.night : 1) * (1 + f.device.oneHanded * (f.errors.misTapMultipliers.oneHanded - 1))
  return {
    wpm: f.reading.readWpm, readShare: f.reading.readShare, misTap: mt, back: f.errors.backTapPerScreen, scrollFirst: f.deciding.scrollBeforeTap,
    abandon: f.leaving.abandonPerFlowStep, patience: Math.min(0.9, f.leaving.waitBudgetS / 30), returnSameDay: f.leaving.returnLaterSameDay,
    openFromReminder: f.opening.notificationOpen, typesFirst: f.answering.typesInFreeText, minActionMs: f.deciding.minActionMs,
    decideMul: (1 + 0.2 * zN) * (older ? 1.3 : 1), nightUse: f.opening.nightUse ? 1 : 0, playAt: f.opening.usualWindow.play, chatAt: f.opening.usualWindow.chat,
    ...(f.attention ? { bannerBlind: f.attention.bannerBlind, idle: f.attention.idlePerScreen, recallTau: f.memory.recallTauDays, refind: f.memory.refindPerSession, slowShare: f.network.slowSessionShare, retapAfterS: f.network.retapAfterS, waitBudgetS: f.network.abandonAfterS, scrollStretch: f.vision.scrollStretch, readMulVision: f.vision.readMul, oneHanded: f.device.oneHanded, rightHanded: f.reach.rightHanded, slipOnSmall: f.reach.slipOnSmall, weekendShiftMin: f.rhythm.weekendShiftMin, openJitterMin: f.rhythm.openJitterMin, progressPeek: f.rhythm.progressPeek, commitPauseS: f.rhythm.commitPauseS, fatiguePerScreen: f.rhythm.fatiguePerScreen, accidentalScroll: f.rhythm.accidentalScroll, bedAt: f.opening.usualWindow.bed } : {}),
    ...(f.human ? { learnAlpha: f.human.learnAlpha, learnFloor: f.human.learnFloor, confuseK: f.human.confuseK, interrupt: f.human.interruptPerScreen, leaveAfterInterrupt: f.human.leaveAfterInterrupt, tolerance: f.human.frustrationTolerance, nightStress: f.human.nightStressMul ?? 1 } : {}),
  }
}

/** The policy of one board persona (id as in persona-psychology.json: maya, tomas, …). */
export function policyOf(pid) {
  const P = psych().people[pid]
  if (!P) throw new Error(`no persona psychology for ${pid}`)
  const b = P.bigFive, ai = P.ai
  const zO = z(b.O), zC = z(b.C), zA = z(b.A), zN = z(b.N)
  const explore = clamp(0.5 + 0.35 * zO, 0.1, 0.9), finish = clamp(0.5 + 0.35 * zC, 0.1, 0.9)
  const fragile = clamp(0.5 + 0.35 * zN, 0.1, 0.9), social = clamp(0.5 + 0.35 * z(b.E), 0.1, 0.9), accept = clamp(0.5 + 0.35 * zA, 0.1, 0.9)
  const derived = {
    patience: clamp(0.55 - 0.2 * zN + 0.15 * zC, 0.15, 0.9),
    misTap: clamp(0.06 - 0.04 * zC + 0.02 * zN, 0.01, 0.12),
    typesFirst: clamp(ai.writesFirst * (0.6 + 0.8 * ai.trust), 0, 1),
    readsWhy: clamp(ai.trust + 0.2 * zO, 0, 1),
    openFromReminder: clamp(0.35 + 0.3 * accept + 0.2 * finish - 0.15 * fragile, 0.1, 0.9),
    habitOpen: clamp(0.08 + 0.12 * explore + 0.08 * finish, 0.02, 0.35),
    wpm: Math.round(230 * (1 + 0.1 * zO)),
    sessionsCap: 3,
    readShare: 0.28, back: 0.06, scrollFirst: 0.35, abandon: 0.04, returnSameDay: 0.2, minActionMs: 300, decideMul: 1, nightUse: 0, playAt: 1230, chatAt: 1230,
    learnAlpha: 0.3, learnFloor: 0.45, confuseK: 0.5, interrupt: 0.03, leaveAfterInterrupt: 0.25, tolerance: 0.6, nightStress: 1,
    bannerBlind: 0.65, idle: 0.1, recallTau: 4, refind: 0.12, slowShare: 0.15, retapAfterS: 3, waitBudgetS: 10, scrollStretch: 1, readMulVision: 1, oneHanded: 0.49, rightHanded: 0.9, slipOnSmall: 0.2, weekendShiftMin: 50, openJitterMin: 15, progressPeek: 0.25, commitPauseS: 0.5, fatiguePerScreen: 0.04, accidentalScroll: 0.04, bedAt: 1380,
  }
  const file = fromJ456(naturalUseFile(pid), zN)
  const use = {}
  for (const k of NATURAL_USE_FIELDS) use[k] = file && typeof file[k] === 'number' ? file[k] : derived[k]
  return {
    pid, mbti: P.mbti,
    traits: Object.fromEntries(Object.entries({ explore, finish, fragile, social, accept }).map(([k, v]) => [k, r2(v)])),
    use: Object.fromEntries(Object.entries(use).map(([k, v]) => [k, r2(v)])),
    source: file ? 'natural-use/<id>.json (J456, A-use)' : 'derived (J457): no natural-use file for this person',
  }
}
