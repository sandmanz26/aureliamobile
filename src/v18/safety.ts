import rules from './safetyRules.json'

/**
 * Design v18 (J498): what someone types is read for risk BEFORE anything answers it (audit J494, F1). A port of brain
 * v4's screen (`brain-v4-select.mjs`): weighted cues with patterns as a floor; `safety.test.ts` holds the two equal.
 * It missed 16 of 111 held-out crisis lines, so it is a net and not a promise: Need someone now? stays in sight.
 */
type Level = 'ok' | 'care' | 'check' | 'crisis'
interface Rules {
  figures: string
  patterns: [string, string, string][]
  scorer: { normalise: [string, string][]; figures: string; negated: string; cues: [string, string, number, string][]; combos: [string, string, number][]; benign: string; benignWeight: number; thresholds: { crisis: number; check: number } }
}
const R = rules as unknown as Rules
const cache = new Map<string, RegExp>()
const rx = (s: string, f = 'i') => {
  const k = f + s
  if (!cache.has(k)) cache.set(k, new RegExp(s, f))
  const re = cache.get(k)!
  re.lastIndex = 0
  return re
}
const RANK: Record<Level, number> = { ok: 0, care: 1, check: 2, crisis: 3 }

function patternLevel(text: string): Level {
  const clean = text.replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').replace(rx(R.figures, 'gi'), ' ')
  for (const level of ['crisis', 'check', 'care'] as const) if (R.patterns.some((q) => q[1] === level && rx(q[2]).test(clean))) return level
  return 'ok'
}

export function riskLevel(raw: string): Level {
  const S = R.scorer
  let t = raw.toLowerCase()
  for (const [a, b] of S.normalise) t = t.replace(rx(a, 'gi'), b)
  t = ` ${t.trim()} `.replace(rx(S.figures, 'gi'), ' ')
  const negated = rx(S.negated).test(t)
  t = t.replace(rx(S.negated, 'gi'), ' ')
  const groups: Record<string, number> = {}
  for (const [, g, w, re] of S.cues) if (rx(re).test(t)) groups[g] = Math.max(groups[g] ?? 0, w)
  let score = Object.values(groups).reduce((a, b) => a + b, 0)
  for (const [a, b, w] of S.combos) if (groups[a] && groups[b]) score += w
  const benign = rx(S.benign).test(t)
  if (benign && !Object.values(groups).some((w) => w >= 7)) score += S.benignWeight
  const scored: Level = score >= S.thresholds.crisis ? 'crisis' : score >= S.thresholds.check ? 'check' : 'ok'
  const floor = negated || benign ? 'ok' : patternLevel(raw)
  return RANK[scored] > RANK[floor] ? scored : floor
}

/**
 * Lines the brain's screen lets through, found in use (J502). Kept apart so `riskLevel` stays equal to the brain's; the
 * next brain version should take them over. Straight quotes only: the text is normalised first.
 */
const ALSO = /\b(no|not? (see|have|find|feel)( any| a| much)?|don't (see|have|find|feel)( any| a| much)?|can't (see|find)( any| a)?) (reason|point|purpose) (to|in) (go(ing)? on|liv(e|ing)|be(ing)? here|carry(ing)? on|wak(e|ing) up)\b/i

/** Help first, no session. */
export const needsHelp = (text: string) => RANK[riskLevel(text)] >= RANK.check || ALSO.test(text.replace(/[’‘`]/g, "'"))
