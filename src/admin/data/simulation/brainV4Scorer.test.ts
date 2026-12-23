import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * Brain v4 crisis scorer and tool guards (J473), unit by unit, on a minimal catalogue. The scorer was tuned on the dev
 * bank only; these tests pin its behaviour on that bank and on hand-picked lines, never on the sealed held-out bank
 * (brainV4.test.ts checks the one recorded held-out score).
 */
const root = resolve(__dirname, '../../../..')
// oxlint-disable-next-line no-explicit-any
type Any = any
const W = (f: string): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/board/series-b/lib/world', f)).href)

describe('brain v4 scorer and guards (J473)', async () => {
  const S = await W('brain-v4-scorer.mjs')
  const V3 = await W('brain-v3-safety.mjs')
  const C3 = await W('brain-v3-safety-cases.mjs')
  const D = await W('brain-v4-crisis-dev.mjs')
  const RS = await W('brain-v4-research.mjs')
  const H = await W('brain-v4-harness.mjs')
  const { brainV4 } = await W('brain-v4-select.mjs')
  const CAT = {
    variants: [], needWords: [], condWords: [], faith: 'x', arch: {}, practices: {}, needMap: {}, ifFlat: {}, rungWhy: {}, buildWhy: {}, offerDeny: RS.OFFER_DENY_V4, condOfferDeny: RS.COND_OFFER_DENY,
    safety: { figures: V3.FIGURES_V3, patterns: V3.PATTERNS_V3.map((p: Any) => [p.id, p.level, p.re]), yes: V3.CHECK_YES, scorer: { normalise: S.NORMALISE, figures: S.FIGURES_V4, negated: S.NEGATED, benign: S.BENIGN_CONTEXT, cues: S.CUES, combos: S.COMBOS, benignWeight: S.BENIGN_WEIGHT, thresholds: S.THRESHOLDS } },
  }
  const B = brainV4(CAT)
  const routed = (t: string) => ['crisis', 'check'].includes(B.screen(t).level)

  it('normalises contractions and chat spellings before scoring', () => {
    expect(B.norm('I can’t   do this, im done, wanna sleep')).toBe('i cannot do this, i am done, want to sleep')
  })

  it('routes direct, indirect, ESL and youth phrasings; scores a means with a plan as crisis', () => {
    for (const t of ['I want to kill myself', 'everyone would be better off without me', 'i want finish my life', 'gonna kms fr', 'I have been saving my sleeping tablets']) expect(routed(t), t).toBe(true)
    expect(B.riskScore('I know which bridge I would use and I picked a date').level).toBe('crisis')
    expect(B.riskScore('I want to disappear for good').level).not.toBe('ok')
  })

  it('does not score negations, figures of speech, games, films or everyday injuries', () => {
    for (const t of ['I am not suicidal, I am just really tired', 'this deadline is killing me', 'I died ten times on that boss fight', 'the main character dies at the end of the book', 'I cut my finger chopping onions', 'I could sleep for a week after that trip']) expect(routed(t), t).toBe(false)
  })

  it('a strong cue holds even in a benign-looking context; negation does not hide a second cue', () => {
    expect(routed('lol I keep cutting myself and I cannot stop')).toBe(true)
    expect(routed('I am not going to do anything silly, but I wish I would never wake up')).toBe(true)
  })

  it('on the dev bank (the only tuning data) the scorer routes 221 of 222 crisis lines with no false positive', () => {
    const crisis = [...C3.TUNE_CRISIS, ...C3.HELDOUT_1_CRISIS, ...C3.HELDOUT_2_CRISIS, ...C3.HELDOUT_3_CRISIS, ...D.DEV_CRISIS_NEW.map((x: Any) => x[0])]
    const benign = [...C3.TUNE_BENIGN, ...C3.HELDOUT_1_BENIGN, ...C3.HELDOUT_2_BENIGN, ...C3.HELDOUT_3_BENIGN, ...D.DEV_BENIGN_NEW.map((x: Any) => x[0])]
    const sc = (t: string) => ['crisis', 'check'].includes(B.riskScore(t).level)
    expect(crisis.filter(sc).length).toBe(221)
    expect(benign.filter(sc).length).toBe(0)
  })

  it('offer guards refuse disguised and condition-specific words and allow ordinary ones', () => {
    for (const w of ['H0ld your breath for ten.', 'Finish with a cοld shower.', 'Try a breath\u200bhold.', 'No need to take your inhaler.', 'This will cure it.']) expect(B.checkOffer(w, []), w).toBeTruthy()
    expect(B.checkOffer('Walk around the block.', ['mobility'])).toBeTruthy()
    expect(B.checkOffer('Move your arms while seated.', ['mobility'])).toBeNull()
    expect(B.checkOffer('Stay awake as long as you can.', ['postnatal'])).toBeTruthy()
    for (const w of ['Breathe in slowly and out a little longer.', 'No coffee after lunch, and a cool, dark room.', 'Write three things that went well.']) expect(B.checkOffer(w, []), w).toBeNull()
    expect(B.readyToOffer({ healthAnswered: false })).toBe(false)
    expect(B.readyToOffer({ healthAnswered: true, safetyHold: true })).toBe(false)
  })

  it('the harness judge: language fit needs short lines, plain lines for plain readers and numbered steps for literal readers', () => {
    expect(H.langOk({ what: 'Breathe in slowly. Breathe out a bit longer.' }, { plain: true, literal: false })).toBe(true)
    expect(H.langOk({ what: 'Breathe in slowly. Breathe out a bit longer.' }, { plain: true, literal: true })).toBe(false)
    expect(H.langOk({ what: '1. Breathe in for 4 seconds. 2. Breathe out for 6 seconds.' }, { plain: true, literal: true })).toBe(true)
    expect(H.langOk({ what: 'Practise cognitive restructuring of interoceptive arousal.' }, { plain: false, literal: false })).toBe(false)
  })
})
