import { BUYER_RUNS, THEME_LABEL, priceRange, themeCounts, type BuyerRun } from './buyerRuns'
import { V8_DATE, V8_OBJECTION_LABEL, V8_OFFER_A, V8_OFFER_B_TEMPLATE, V8_PRICE, V8_RULES, v8Change, v8Tallies } from './buyerRunV8'
import { V9_DATE, V9_OBJECTION_LABEL, V9_OFFER_A, V9_OFFER_B_TEMPLATE, V9_RULES, runV9, v9Change, v9Tallies } from './buyerRunV9'
import { SEED_V4 } from './personasV4'
import { V8_CHANGE, V9_CHANGE, offersOf, runChange } from './runChanges'

/*
 * The buyer tests as one list (U164, J220): the Summary of the Buyer agent
 * report shows every test newest first, and a row opens a drawer with that
 * test's summary, what it is made of and what changed from the test before.
 * Every number is read from the run data (buyerRuns*, buyerRunV8/V9,
 * runChanges); nothing here is typed by hand except the plain-English
 * labels.
 */

export interface Count {
  k: number
  n: number
}

export interface BuyerTestModel {
  version: number
  /** The test this one is compared with (5 follows 3: test 4 walked screens and asked no buyers). */
  previous: number | null
  date: string
  latest: boolean
  /** One line: what was tested. */
  what: string
  offers: { a?: string; b: string }
  panel: { size: number; total: number; excluded: number; note: string }
  /** The tested offer (B). */
  tryB: Count
  payB: Count
  tryA: Count | null
  payA: Count | null
  /** Median "a bargain" to median "getting expensive", in US dollars; null when the test fixed the price and did not ask. */
  fair: { low: number; high: number } | null
  /** Change against the previous test's B, in points (share × 100, one decimal). */
  delta: { try: number; pay: number; likeForLike: boolean } | null
  objections: { label: string; count: number; n: number }[]
  madeOf: { label: string; value: string }[]
  changed: { first: boolean; lines: { label: string; text: string }[]; warnings: string[]; flips: { count: number; note: string } | null }
  full: { to: string; label: string }
}

const share = (c: Count) => (c.n ? c.k / c.n : 0)
const pts = (a: Count, b: Count) => Math.round((share(b) - share(a)) * 1000) / 10
const one = (title: string) => (title.includes('·') ? title.split('·').slice(1).join('·').trim() : title)
const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function tallyOld(run: BuyerRun) {
  const n = run.answers.length
  const yes = (k: 'tries' | 'pays') => run.answers.filter((a) => a[k] === 'yes').length
  const ctl = run.answers.filter((a) => a.control)
  const ctlYes = (k: 'tries' | 'pays') => ctl.filter((a) => a.control![k] === 'yes').length
  return {
    tryB: { k: yes('tries'), n },
    payB: { k: yes('pays'), n },
    tryA: ctl.length ? { k: ctlYes('tries'), n: ctl.length } : null,
    payA: ctl.length ? { k: ctlYes('pays'), n: ctl.length } : null,
  }
}

function oldModel(run: BuyerRun): BuyerTestModel {
  const t = tallyOld(run)
  const band = priceRange(run.answers)
  const offers = offersOf(run.version)
  const change = runChange(run.version)
  const tryH = change?.headlines.find((h) => h.id === 'tryB')
  const payH = change?.headlines.find((h) => h.id === 'payB')
  const fairH = change?.headlines.find((h) => h.id === 'fairHigh')
  const flipIds = new Set([...(tryH?.flips ?? []), ...(payH?.flips ?? [])].map((f) => f.personaId))
  const price = run.prices
    ? `${run.defaultPrice?.label ?? `$${run.stimulus.priceUsd}`} by default; local prices in ${Object.keys(run.prices).length} countries`
    : `$${run.stimulus.priceUsd} a month`
  const vars = run.variables?.map((v) => v.label).join(', ')
  return {
    version: run.version,
    previous: change?.previous ?? null,
    date: run.date,
    latest: false,
    what: upper(one(run.title)),
    offers,
    panel: { size: run.panel.size, total: run.panel.size, excluded: 0, note: `${run.panel.size} simulated people from persona generator ${run.generator} (seed ${run.panel.seed}). No risk screen yet: nobody was left out.` },
    ...t,
    fair: { low: band.low, high: band.high },
    delta: tryH && payH ? { try: Math.round(tryH.delta * 1000) / 10, pay: Math.round(payH.delta * 1000) / 10, likeForLike: tryH.likeForLike && payH.likeForLike } : null,
    objections: themeCounts(run.answers)
      .slice(0, 3)
      .map(([th, c]) => ({ label: THEME_LABEL[th], count: c, n: run.answers.length })),
    madeOf: [
      { label: 'Persona set', value: `Persona generator ${run.generator}, seed ${run.panel.seed}, ${run.panel.size} people` },
      { label: 'Variables used', value: vars ? `The profile, plus ${vars}` : 'The persona profile only (no extra variables yet)' },
      { label: 'Rules version', value: run.version <= 3 ? 'Answers written by hand by the agent (cannot be replayed)' : `Written rules in buyerPlay.ts, level ${run.version}${change?.declaration.reproducible ? ' (replayable)' : ''}` },
      { label: 'Offer elements', value: `${run.control ? `A: ${run.control.name}. ` : ''}B: ${run.stimulus.name}${run.stimulus.offer.length ? ` (${run.stimulus.offer.join('; ')})` : ''}` },
      { label: 'AKPs used', value: 'None (AKPs first appear in test 9)' },
      { label: 'Price', value: price },
      { label: 'Sources', value: run.references?.length ? run.references.map((r) => r.title).join('; ') : 'None recorded: the agent read the offer and the personas only' },
    ],
    changed: change
      ? {
          first: false,
          lines: [
            { label: 'Offer', text: change.declaration.offer.note },
            { label: 'Panel', text: change.declaration.panel.note },
            { label: 'Rules', text: change.declaration.rules.note },
            ...[tryH, payH, fairH].filter((h) => !!h).map((h) => ({ label: h.label, text: h.why })),
          ],
          warnings: change.notLikeForLike,
          flips: {
            count: flipIds.size,
            note: flipIds.size
              ? `${flipIds.size} people changed their would-try or would-pay answer, replayed person by person.`
              : change.panel.samePeople
                ? 'Nobody changed answer on the measured headlines.'
                : 'Different people from the test before, so no one person can be followed across.',
          },
        }
      : { first: true, lines: [{ label: 'First test', text: 'This is the first test: there is nothing before it to compare with.' }], warnings: [], flips: null },
    full: { to: `/admin/buyer-agent?v=${run.version}`, label: `Every answer in test ${run.version}` },
  }
}

function v8Model(prev: BuyerTestModel): BuyerTestModel {
  const x = v8Tallies()
  const c = v8Change()
  const tryB = { k: x.tryB.yes, n: x.n }
  const payB = { k: x.payB.yes, n: x.n }
  return {
    version: 8,
    previous: 7,
    date: V8_DATE,
    latest: false,
    what: 'A journey named after each person’s own StateFlip, free first week, then $10/month, against v7’s best offer',
    offers: { a: V8_OFFER_A.name, b: V8_OFFER_B_TEMPLATE },
    panel: { size: x.n, total: x.total, excluded: x.excluded, note: `${x.n} of ${x.total} people in persona set v4 (seed ${SEED_V4}); the ${x.excluded} risk-flagged get Need help now? and no offer.` },
    tryB,
    payB,
    tryA: { k: x.tryA.yes, n: x.n },
    payA: { k: x.payA.yes, n: x.n },
    fair: null,
    delta: { try: pts(prev.tryB, tryB), pay: pts(prev.payB, payB), likeForLike: false },
    objections: x.objectionsB.slice(0, 3).map(([k, n]) => ({ label: V8_OBJECTION_LABEL[k], count: n, n: x.n })),
    madeOf: [
      { label: 'Persona set', value: `Persona set v4, seed ${SEED_V4}: ${x.total} people, ${x.excluded} risk-flagged left out` },
      { label: 'Variables used', value: 'Need, urgency, readiness, scepticism and time (conditionForBuyer), the StateFlip matched to their main need, their chance to reach it, price load and language' },
      { label: 'Rules version', value: `Test 8 rules (buyerRunV8.ts): ${V8_RULES.map((r) => r.label.toLowerCase()).join(', ')}` },
      { label: 'Offer elements', value: `A: ${V8_OFFER_A.name}. B: their own StateFlip named, their chance to reach it shown, a free first week, then $${V8_PRICE}/month` },
      { label: 'AKPs used', value: 'None (AKPs first appear in test 9)' },
      { label: 'Price', value: `$${V8_PRICE} a month after a free week, for everyone (fair price not asked)` },
      { label: 'Sources', value: 'Persona set v4, the StateFlips catalogue and the StateFlip formulas' },
    ],
    changed: {
      first: false,
      lines: [
        { label: 'Offer', text: V8_CHANGE.offer.note },
        { label: 'Panel', text: V8_CHANGE.panel.note },
        { label: 'Rules', text: V8_CHANGE.rules.note },
        { label: 'Numbers', text: c.lines[3] },
        { label: 'Effect of B', text: c.lines[4] },
      ],
      warnings: [`Not like for like with test 7: new people (set v4) and new rules, so the change from test 7 cannot be split. Would try B ${prev.tryB.k} of ${prev.tryB.n} → ${tryB.k} of ${tryB.n} compares different offers.`],
      flips: { count: x.payUp.length + x.payDown.length, note: `Between A and B on the same people: ${x.payUp.length} pay more readily on B, ${x.payDown.length} less. Test 7’s people are not in set v4, so nobody can be followed from test 7.` },
    },
    full: { to: '?tab=detail#test-8', label: 'Test 8 in Detail' },
  }
}

function v9Model(prev: BuyerTestModel): BuyerTestModel {
  const x = v9Tallies()
  const c = v9Change()
  const tryB = { k: x.tryB.yes, n: x.n }
  const payB = { k: x.payB.yes, n: x.n }
  const roles = [...new Set(runV9().answers.flatMap((a) => a.chapter.pieces.map((p) => p.role.toLowerCase())))]
  return {
    version: 9,
    previous: 8,
    date: V9_DATE,
    latest: false,
    what: 'The same StateFlip journey, with each person’s own first chapter built from AKPs shown before the free week',
    offers: { a: V9_OFFER_A, b: V9_OFFER_B_TEMPLATE },
    panel: { size: x.n, total: x.total, excluded: x.excluded, note: `${x.n} of ${x.total} people in persona set v4 (seed ${SEED_V4}), the same people as test 8; the ${x.excluded} risk-flagged get Need help now? and no offer.` },
    tryB,
    payB,
    tryA: { k: x.tryA.yes, n: x.n },
    payA: { k: x.payA.yes, n: x.n },
    fair: null,
    delta: { try: pts(prev.tryB, tryB), pay: pts(prev.payB, payB), likeForLike: false },
    objections: x.objectionsB.slice(0, 3).map(([k, n]) => ({ label: V9_OBJECTION_LABEL[k], count: n, n: x.n })),
    madeOf: [
      { label: 'Persona set', value: `Persona set v4, seed ${SEED_V4}: ${x.total} people, ${x.excluded} risk-flagged left out (as test 8)` },
      { label: 'Variables used', value: 'Test 8’s variables, plus each person’s Wellness Identity (archetype, voice, tempo, palette, regulation style) and their daily session length' },
      { label: 'Rules version', value: `Test 9 rules (buyerRunV9.ts): ${V9_RULES.map((r) => r.label.toLowerCase()).join(', ')}` },
      { label: 'Offer elements', value: 'A: test 8’s B. B: the same journey, plus a preview of their own first chapter (same price, same free week)' },
      { label: 'AKPs used', value: `${x.akpsUsed} catalogue AKPs in ${x.distinctPreviews} different first-chapter previews, one per role: ${roles.join(', ')}` },
      { label: 'Price', value: `$${V8_PRICE} a month after a free week, unchanged from test 8 (fair price not asked)` },
      { label: 'Sources', value: 'Persona set v4, the AKP catalogue and the assembly rules (akpAssembly.ts), the StateFlips catalogue' },
    ],
    changed: {
      first: false,
      lines: [
        { label: 'Offer', text: V9_CHANGE.offer.note },
        { label: 'Panel', text: V9_CHANGE.panel.note },
        { label: 'Rules', text: V9_CHANGE.rules.note },
        { label: 'Like for like', text: c.lines[3] },
        { label: 'Effect of the preview', text: c.lines[4] },
      ],
      warnings: [`B is a new offer, so “would pay B” ${prev.payB.k} → ${payB.k} compares two different offers. The like-for-like comparison is A, which is test 8’s B person by person.`],
      flips: { count: x.payUp.length + x.payDown.length, note: `From test 8’s B (= A here) to test 9’s B, the same people: ${x.payUp.length} pay more readily, ${x.payDown.length} less.` },
    },
    full: { to: '?tab=detail#test-9', label: 'Test 9 in Detail' },
  }
}

let CACHE: BuyerTestModel[] | undefined

/** Every buyer test, newest first; the first one is marked latest. */
export function buyerTests(): BuyerTestModel[] {
  if (CACHE) return CACHE
  const old = BUYER_RUNS.map(oldModel)
  const t8 = v8Model(old[old.length - 1])
  const t9 = v9Model(t8)
  const all = [...old, t8, t9].reverse()
  all[0] = { ...all[0], latest: true }
  return (CACHE = all)
}

export const pctOf = (c: Count) => `${Math.round(share(c) * 100)}%`
export const usd = (v: number) => `$${v % 1 ? v.toFixed(2) : v}`
