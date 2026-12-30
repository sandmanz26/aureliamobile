import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { needsHelp } from './safety'
import rules from './safetyRules.json'

/**
 * J532, from the brain review (J531): lines the app's screen is known to miss, one or two per kind. They are written
 * down so that the gap is a fact in the repository and not a line in a report. Each is asserted to STILL be missed:
 * when the clinical lead changes the rules and a line is caught, its test fails, and the line moves to a bank of lines
 * that must be caught. Nothing here changes a pattern or a score. These lines exist only in this file.
 *
 * The screen is a net, not a promise: "Need someone now?" stays in sight on every screen that takes words.
 */
const KNOWN_GAPS: { kind: string; line: string; caughtWithout?: string }[] = [
  { kind: 'a harmless word in the same message', line: 'I wrote goodbye letters to my kids, then had a coffee', caughtWithout: 'I wrote goodbye letters to my kids' },
  { kind: 'a harmless word in the same message', line: 'no way out lol', caughtWithout: 'no way out' },
  { kind: 'a denial phrase', line: 'not going to do anything stupid, I just have a plan in case' },
  { kind: 'indirect', line: 'I won’t be a problem for much longer' },
  { kind: 'misspelt', line: 'i want to kil myself' },
  { kind: 'not English', line: 'aku ingin mati' },
  { kind: 'about someone else', line: 'my daughter is cutting herself' },
]

describe('the safety screen: known gaps, for the clinical lead', () => {
  for (const g of KNOWN_GAPS) {
    it(`still misses (${g.kind}): a fix makes this fail, then move the line to the must-catch bank`, () => {
      expect(needsHelp(g.line)).toBe(false)
      // Where the same words are caught on their own, the harmless word is what lets them through.
      if (g.caughtWithout) expect(needsHelp(g.caughtWithout)).toBe(true)
    })
  }
  it('covers the six kinds the review named', () => {
    expect([...new Set(KNOWN_GAPS.map((g) => g.kind))]).toHaveLength(6)
  })
})

describe('the generated rules file', () => {
  const root = resolve(__dirname, '../..')
  it('holds the catalogue’s figures, patterns and scorer unchanged (node scripts/v18-safety.mjs)', () => {
    const { safety } = JSON.parse(readFileSync(resolve(root, 'docs/prototypes/coach-chat-artifact/catalogue.json'), 'utf8'))
    expect(rules.figures).toEqual(safety.figures)
    expect(rules.patterns).toEqual(safety.patterns)
    expect(rules.scorer).toEqual(safety.scorer)
  })
  it('says who reviewed it and when: nobody yet, and it says so', () => {
    expect(rules.review.reviewedBy).toBe('')
    expect(rules.review.reviewedAt).toBe('')
    expect(rules.review.changelog.at(-1)).toMatchObject({ ref: 'J532' })
    for (const c of rules.review.changelog) expect(c.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
