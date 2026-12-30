// The safety screen's rules for design v18, copied from brain v4's catalogue (J473). Never edit the output by hand:
// `node scripts/v18-safety.mjs`. src/v18/safetyKnownGaps.test.ts fails when the two differ.
//
// J532: the output also carries `review`: who reviewed these rules and when (empty until a clinical lead signs), and a
// changelog. Adding it changed no pattern and no score; the test holds `figures`, `patterns` and `scorer` equal to the
// catalogue's. A change to any of them is the clinical lead's, and gets a changelog line here.
import { readFileSync, writeFileSync } from 'node:fs'
const { safety } = JSON.parse(readFileSync('docs/prototypes/coach-chat-artifact/catalogue.json', 'utf8'))
export const REVIEW = {
  reviewedBy: '',
  reviewedAt: '',
  changelog: [
    { date: '2026-12-23', ref: 'J473', note: 'Rules copied from brain v4’s catalogue.' },
    { date: '2026-12-30', ref: 'J532', note: 'Review fields and this changelog added. No pattern or score changed. Known gaps are listed in src/v18/safetyKnownGaps.test.ts.' },
  ],
}
writeFileSync('src/v18/safetyRules.json', JSON.stringify({ figures: safety.figures, patterns: safety.patterns, scorer: safety.scorer, review: REVIEW }) + '\n')
