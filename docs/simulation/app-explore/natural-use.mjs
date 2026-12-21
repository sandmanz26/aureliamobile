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
    device: {
      oneHanded: A.oneHanded,
      textScale: older ? 1.3 : 1,
      darkRoom: nightUse,
    },
  }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const psych = JSON.parse(readFileSync(resolve(series, 'lib/world/persona-psychology.json'), 'utf8'))
  const { PERSONAS } = await import('../board/v4/personas.mjs')
  const { FINGERPRINT } = await import('../board/series-b/iteration1/natural.mjs')
  const dir = resolve(here, 'natural-use')
  mkdirSync(dir, { recursive: true })
  let stale = 0
  for (const P of PERSONAS) {
    const j = JSON.stringify(naturalUseOf(P.id, { age: P.age, psych: psych.people[P.id], fp: FINGERPRINT[P.id], routine: ROUTINE[P.id] }), null, 2) + '\n'
    const f = resolve(dir, `${P.id}.json`)
    if (process.argv.includes('--check')) { if (!existsSync(f) || readFileSync(f, 'utf8') !== j) stale++ } else writeFileSync(f, j)
  }
  if (process.argv.includes('--check')) { console.log(stale ? `check: ${stale} STALE` : 'check: natural-use parameters are current'); process.exit(stale ? 1 : 0) }
  console.log(`natural-use: ${PERSONAS.length} persona files written`)
}
