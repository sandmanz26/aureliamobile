// The safety screen's rules for design v18, copied from brain v4's catalogue (J473). Never edit the output by hand:
// `node scripts/v18-safety.mjs`. src/v18/safety.test.ts fails when the two differ.
import { readFileSync, writeFileSync } from 'node:fs'
const { safety } = JSON.parse(readFileSync('docs/prototypes/coach-chat-artifact/catalogue.json', 'utf8'))
writeFileSync('src/v18/safetyRules.json', JSON.stringify({ figures: safety.figures, patterns: safety.patterns, scorer: safety.scorer }) + '\n')
