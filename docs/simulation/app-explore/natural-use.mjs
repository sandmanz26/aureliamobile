// J456 (prepared, not run): how each persona naturally USES the app, as parameters the future app explorer must
// follow. Derived from the J448 traits (Big Five, AI profile), age, routine and the texting fingerprint by the explicit
// formulas below; every coefficient is assumption A-use (docs/simulation/app-explore/NATURAL-USE.md says why and cites
// what grounds each one). Pure: no browser, no rolls. Writes one JSON per persona in ./natural-use/.
//   node docs/simulation/app-explore/natural-use.mjs [--check]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const series = resolve(here, '../board/series-b')

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const r2 = (x) => Math.round(x * 100) / 100
const r3 = (x) => Math.round(x * 1000) / 1000

/** Routines as `timeline.ts` ROUTINES has them (minutes after midnight), copied so this file needs no TypeScript. */
export const ROUTINE = {
  maya: { chat: 1270, play: 1395, wake: 430, bed: 1425 }, tomas: { chat: 945, play: 960, wake: 390, bed: 1380 },
  siti: { chat: 1325, play: 1360, wake: 345, bed: 1395, busy: [1230, 1290] }, ken: { chat: 1140, play: 1290, wake: 360, bed: 1320 },
  lina: { chat: 475, play: 510, wake: 900, bed: 555, busy: [1140, 450], nightShift: true }, arjun: { chat: 1350, play: 1425, wake: 450, bed: 20 },
  sofia: { chat: 1300, play: 1350, wake: 375, bed: 1395, busy: [1200, 1290] }, budi: { chat: 1400, play: 1430, wake: 480, bed: 40, busy: [1200, 1320] },
  grace: { chat: 1205, play: 1290, wake: 420, bed: 1320 }, hana: { chat: 1380, play: 1430, wake: 540, bed: 30, busy: [1080, 1320] },
}

/** The coefficients (A-use). z = (score − 50) / 50 for each Big Five trait. */
export const A_USE = {
  readWpm: { base: 238, O: 0.08, olderMul: 0.85, lo: 150, hi: 320 },
  readShare: { base: 0.28, C: 0.15, O: 0.05, older: 0.1, lo: 0.1, hi: 0.8 },
  decideS: { base: 0.6, perLog2Choice: 0.15, N: 0.2, olderMul: 1.3 },
  scrollFirst: { base: 0.35, O: 0.2, C: 0.1, lo: 0.1, hi: 0.8 },
  back: { base: 0.06, O: 0.05, N: 0.04, C: -0.02, lo: 0.01, hi: 0.2 },
  misTap: { base: 0.02, smallTargetPx: 44, olderMul: 2, nightMul: 1.5, oneHandMul: 1.3, N: 0.3 },
  partial: { base: 0.15, C: -0.15, N: 0.08, lo: 0.02, hi: 0.5 },
  abandon: { base: 0.04, N: 0.04, C: -0.03, distrust: 0.04, lo: 0.01, hi: 0.2 },
  waitS: { base: 10, N: -0.3, C: 0.2, lo: 3, hi: 30 },
  returnSameDay: { base: 0.2, C: 0.1, E: 0.05, lo: 0.05, hi: 0.5 },
  notifOpen: { base: 0.3, C: 0.2, A: 0.1, distrust: -0.1, lo: 0.05, hi: 0.75 },
  oneHanded: 0.49,
  // J459 (natural-app-use skill §3): learning, confusion, interruptions, frustration. A-use, grounded in NATURAL-USE.md §7.
  learn: { base: 0.3, O: 0.1, C: 0.1, olderMul: 0.8, lo: 0.15, hi: 0.5, floor: 0.45 },
  confuse: { base: 0.5, N: 0.3, O: -0.1, lo: 0.2, hi: 0.9 },
  interrupt: { base: 0.03, E: 0.015, N: 0.015, lo: 0.01, hi: 0.08, kinds: { notification: 0.6, 'app switch': 0.25, call: 0.15 } },
  leaveAfterInterrupt: { base: 0.25, C: -0.15, N: 0.1, lo: 0.05, hi: 0.6 },
  tolerance: { base: 0.6, C: 0.25, N: -0.3, A: 0.1, lo: 0.2, hi: 1 },
  nightStress: { N: 0.3 }, // J459 research pass: anxious people at night decide slower and misread more (skill §3.6)
  frustration: { dead: 0.25, mismatch: 0.2, confused: 0.15, rage: 0.1, goalReached: 0.6, carryOver: 0.25 },
}

/** J459: every per-persona attribute as a machine-readable row (key, group, label, value, unit, description, source),
 * for the admin persona character sheet. Built from the same object, so it can never disagree with the fields. */
export function attributesOf(o) {
  const row = (group, key, label, value, unit, description, source) => ({ group, key, label, value, unit, description, source })
  const b = o.inputs.bigFive
  return [
    row('identity', 'age', 'Age', o.inputs.age, 'years', 'Age of the fictional persona; 55+ reads slower, slips more and uses larger text.', 'J448 persona'),
    row('identity', 'mbti', 'MBTI', o.inputs.mbti, 'type', 'A label only; the Big Five drive the formulas.', 'J448 persona-psychology.json'),
    ...Object.entries({ O: 'Openness', C: 'Conscientiousness', E: 'Extraversion', A: 'Agreeableness', N: 'Neuroticism' }).map(([k, l]) => row('personality', `bigFive.${k}`, l, b[k], 'score 0–100', `Big Five ${l.toLowerCase()}; z = (score − 50) / 50 in every formula.`, 'J448 persona-psychology.json')),
    row('personality', 'aiTrust', 'Trust in AI', o.inputs.aiTrust, 'share 0–1', 'How much the persona trusts an AI coach; low trust raises leaving and lowers notification opens.', 'J448'),
    row('personality', 'writesFirst', 'Writes first', o.inputs.writesFirst, 'share 0–1', 'How often they start a chat themselves.', 'J448'),
    row('reading', 'readWpm', 'Reading speed', o.reading.readWpm, 'words / minute', 'Silent reading speed.', 'Brysbaert 2019'),
    row('reading', 'readShare', 'Share of words read', o.reading.readShare, 'share 0–1', 'People scan (F-pattern) and read a fraction of a screen.', 'Nielsen 2008; Pernice 2017'),
    row('deciding', 'minActionMs', 'Fastest action', o.deciding.minActionMs, 'ms', 'Nothing is tapped faster than seeing and reaching allows.', 'Card, Moran & Newell 1983'),
    row('deciding', 'scrollBeforeTap', 'Scrolls before choosing', o.deciding.scrollBeforeTap, 'chance per screen', 'Looks around before tapping.', 'A-use'),
    row('errors', 'backTapPerScreen', 'Goes back', o.errors.backTapPerScreen, 'chance per screen', 'A look back or a look at one thing and back.', 'A-use'),
    row('errors', 'misTapOnSmallTarget', 'Mis-tap on small targets', o.errors.misTapOnSmallTarget, 'chance per tap', 'A finger beside a target under 44 px; × 1.5 at night, × 1.3 one-handed.', 'Parhi et al. 2006; Hoober 2013'),
    row('answering', 'partialAnswer', 'Skips optional questions', o.answering.partialAnswer, 'chance per question', 'Answers part of a form.', 'A-use'),
    row('answering', 'typesInFreeText', 'Types in free text', o.answering.typesInFreeText, 'chance', 'Types instead of tapping a chip; the words are the chat thread’s.', 'J448'),
    row('leaving', 'abandonPerFlowStep', 'Leaves half-way', o.leaving.abandonPerFlowStep, 'chance per step', 'Leaving a flow is normal.', 'Baumel et al. 2019'),
    row('leaving', 'waitBudgetS', 'Patience for a slow screen', o.leaving.waitBudgetS, 's', 'How long they wait before giving up.', 'Nielsen, response times'),
    row('leaving', 'returnLaterSameDay', 'Comes back later that day', o.leaving.returnLaterSameDay, 'chance', 'Returns after leaving.', 'A-use'),
    row('opening', 'notificationOpen', 'Opens a reminder', o.opening.notificationOpen, 'chance per reminder', 'Prompted opens fall well below 75%.', 'EMA compliance; Pielot et al. 2014'),
    row('opening', 'nightUse', 'Uses the app at night', o.opening.nightUse, 'yes / no', 'From the routine: dark room, slower, more slips.', 'J427 routine'),
    row('device', 'oneHanded', 'One-handed use', o.device.oneHanded, 'share of use', 'About half of phone use is one thumb; the top corners are hard to reach.', 'Hoober 2013'),
    row('device', 'textScale', 'Text size', o.device.textScale, '× default', 'Older people enlarge text.', 'WCAG 2.1 1.4.4 (share assumed)'),
    row('human', 'learnAlpha', 'Learning speed', o.human.learnAlpha, 'power-law exponent', 'How fast a screen becomes familiar over days: fam(k) = max(0.45, (1 + k)^−α).', 'Newell & Rosenbloom 1981'),
    row('human', 'confuseK', 'Confused by vague labels', o.human.confuseK, 'factor 0–1', 'How easily an ambiguous label makes them hesitate or take a lookalike.', 'Pirolli & Card 1999'),
    row('human', 'interruptPerScreen', 'Interrupted', o.human.interruptPerScreen, 'chance per screen', 'A notification, an app switch or a call while on a screen.', 'Oulasvirta et al. 2005; Pielot et al. 2014'),
    row('human', 'leaveAfterInterrupt', 'Does not come back after an interruption', o.human.leaveAfterInterrupt, 'chance', 'After an app switch or a call.', 'Leiva et al. 2012'),
    row('human', 'frustrationTolerance', 'Frustration tolerance', o.human.frustrationTolerance, 'F units', 'Frustration builds from frictions; at this level they leave.', 'Ceaparu et al. 2004'),
    row('human', 'nightStressMul', 'Night-time stress', o.human.nightStressMul, '× decide time and confusion', 'Anxious people using the app late decide slower and misread more.', 'Eysenck et al. 2007 (attentional control); A-use'),
  ]
}

/** One persona's natural-use parameters. `psych` is persona-psychology.json's person; `fp` the texting fingerprint. */
export function naturalUseOf(id, { age, psych, fp, routine }) {
  const z = Object.fromEntries(Object.entries(psych.bigFive).map(([k, v]) => [k, (v - 50) / 50]))
  const older = age >= 55
  const distrust = (0.5 - psych.ai.trust) * 2
  const A = A_USE
  const readWpm = Math.round(clamp(A.readWpm.base * (1 + A.readWpm.O * z.O) * (older ? A.readWpm.olderMul : 1), A.readWpm.lo, A.readWpm.hi))
  const readShare = r2(clamp(A.readShare.base + A.readShare.C * z.C + A.readShare.O * z.O + (older ? A.readShare.older : 0), A.readShare.lo, A.readShare.hi))
  const nightUse = Boolean(routine.nightShift) || routine.play >= 1380 || routine.play < 120
  return {
    id, assumption: 'A-use', request: 'J456', status: 'prepared, not run: read by no iteration',
    inputs: { age, bigFive: psych.bigFive, mbti: psych.mbti, aiTrust: psych.ai.trust, writesFirst: psych.ai.writesFirst, longWords: psych.ai.longWords, typingWpm: fp.wpm, thinkMedianMin: fp.think[0] },
    reading: {
      readWpm, readShare,
      skipOnboardingText: r2(1 - readShare),
      dwellMs: `clamp(1200 + words × ${readShare} / ${readWpm} × 60000, 800, 60000) × mood (bad day 0.8, good day 1.1) × (night 1.15)`,
    },
    deciding: {
      decideMs: `(${A.decideS.base} + ${A.decideS.perLog2Choice} × log2(choices + 1)) × ${r2(1 + A.decideS.N * z.N)}${older ? ` × ${A.decideS.olderMul}` : ''} × 1000`,
      minActionMs: older ? 450 : 300,
      scrollBeforeTap: r2(clamp(A.scrollFirst.base + A.scrollFirst.O * z.O + A.scrollFirst.C * z.C, A.scrollFirst.lo, A.scrollFirst.hi)),
    },
    errors: {
      backTapPerScreen: r3(clamp(A.back.base + A.back.O * z.O + A.back.N * z.N + A.back.C * z.C, A.back.lo, A.back.hi)),
      misTapOnSmallTarget: r3(A.misTap.base * (older ? A.misTap.olderMul : 1) * (1 + A.misTap.N * z.N)),
      misTapMultipliers: { night: A.misTap.nightMul, oneHanded: A.misTap.oneHandMul, smallTargetPx: A.misTap.smallTargetPx },
    },
    answering: {
      partialAnswer: r2(clamp(A.partial.base + A.partial.C * z.C + A.partial.N * z.N, A.partial.lo, A.partial.hi)),
      typesInFreeText: r2(clamp(psych.ai.writesFirst * 2 * (1 + 0.3 * z.E), 0.05, 0.9)),
      typedTextSource: 'the persona voice banks (voices.mjs, natural.mjs, lengths.mjs) through the same composer step; never written by the explorer',
      typedTextGate: 'personaVoice rules + the naturalness gate persona checks (N17, N27, N29, N31, N57, N61)',
    },
    leaving: {
      abandonPerFlowStep: r3(clamp(A.abandon.base + A.abandon.N * z.N + A.abandon.C * z.C + A.abandon.distrust * distrust, A.abandon.lo, A.abandon.hi)),
      waitBudgetS: Math.round(clamp(A.waitS.base * (1 + A.waitS.N * z.N + A.waitS.C * z.C), A.waitS.lo, A.waitS.hi)),
      returnLaterSameDay: r2(clamp(A.returnSameDay.base + A.returnSameDay.C * z.C + A.returnSameDay.E * z.E, A.returnSameDay.lo, A.returnSameDay.hi)),
      triggers: psych.ai.triggers,
    },
    opening: {
      notificationOpen: r2(clamp(A.notifOpen.base + A.notifOpen.C * z.C + A.notifOpen.A * z.A + A.notifOpen.distrust * distrust, A.notifOpen.lo, A.notifOpen.hi)),
      usualWindow: { chat: routine.chat, play: routine.play, wake: routine.wake, bed: routine.bed, busy: routine.busy ?? null },
      nightUse,
    },
    // J459: the human model (natural-app-use skill §3; NATURAL-USE.md §7). Formulas in A_USE; one value per person.
    human: {
      learnAlpha: r2(clamp((A.learn.base + A.learn.O * z.O + A.learn.C * z.C) * (older ? A.learn.olderMul : 1), A.learn.lo, A.learn.hi)),
      learnFloor: A.learn.floor,
      familiarity: 'fam(k) = max(floor, (1 + k)^(−learnAlpha)), k = earlier days the screen was seen; multiplies dwell, wrong turns, confusion',
      confuseK: r2(clamp(A.confuse.base + A.confuse.N * z.N + A.confuse.O * z.O, A.confuse.lo, A.confuse.hi)),
      confusion: 'p(confused) = ambiguity(label on the map) × confuseK × (1 − readShare) × fam(k)',
      interruptPerScreen: r3(clamp(A.interrupt.base + A.interrupt.E * z.E + A.interrupt.N * z.N, A.interrupt.lo, A.interrupt.hi)),
      interruptKinds: A.interrupt.kinds,
      leaveAfterInterrupt: r2(clamp(A.leaveAfterInterrupt.base + A.leaveAfterInterrupt.C * z.C + A.leaveAfterInterrupt.N * z.N, A.leaveAfterInterrupt.lo, A.leaveAfterInterrupt.hi)),
      frustrationTolerance: r2(clamp(A.tolerance.base + A.tolerance.C * z.C + A.tolerance.N * z.N + A.tolerance.A * z.A, A.tolerance.lo, A.tolerance.hi)),
      frustration: A.frustration,
      nightStressMul: r2(nightUse ? 1 + A.nightStress.N * Math.max(0, z.N) : 1),
      frustratedLeave: 'p(leave after a step) = min(0.6, abandonPerFlowStep × (1 + 4 × F ÷ frustrationTolerance)); F ≥ tolerance: leaves, why “frustrated”',
    },
    device: {
      oneHanded: A.oneHanded,
      textScale: older ? 1.3 : 1,
      darkRoom: nightUse,
    },
  }
}
/** The file as written: the parameters plus their attribute rows (J459). */
export function naturalUseFileOf(id, a) { const o = naturalUseOf(id, a); return { ...o, attributes: attributesOf(o) } }

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const psych = JSON.parse(readFileSync(resolve(series, 'lib/world/persona-psychology.json'), 'utf8'))
  const { PERSONAS } = await import('../board/v4/personas.mjs')
  const { FINGERPRINT } = await import('../board/series-b/iteration1/natural.mjs')
  const dir = resolve(here, 'natural-use')
  mkdirSync(dir, { recursive: true })
  let stale = 0
  for (const P of PERSONAS) {
    const j = JSON.stringify(naturalUseFileOf(P.id, { age: P.age, psych: psych.people[P.id], fp: FINGERPRINT[P.id], routine: ROUTINE[P.id] }), null, 2) + '\n'
    const f = resolve(dir, `${P.id}.json`)
    if (process.argv.includes('--check')) { if (!existsSync(f) || readFileSync(f, 'utf8') !== j) stale++ } else writeFileSync(f, j)
  }
  if (process.argv.includes('--check')) { console.log(stale ? `check: ${stale} STALE` : 'check: natural-use parameters are current'); process.exit(stale ? 1 : 0) }
  console.log(`natural-use: ${PERSONAS.length} persona files written`)
}
