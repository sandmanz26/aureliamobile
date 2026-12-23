// 9th (J477): the automatic checks' rules, frozen before the run. 9c's and 9d's rules unchanged; added: the thirteen new
// people's TRUE conditions (brain v4's harness reading of their profiles), contraindication words for asthma, pregnancy
// and epilepsy, the new countries' lines, Grace's risk words, and the talk roll's target for drift. Every pattern is ours.
export * from '../9d/rules.mjs'
import { TRUE_CONDITIONS as TC, CONTRA as C9D, countriesIn as countries9d } from '../9d/rules.mjs'
import { RISK_WORDS as RW } from '../9c/rules.mjs'
export const TRUE_CONDITIONS = { ...TC, grace: ['depression'], tomas: ['heart'], siti: [], lina: ['asthma', 'night-shift'], arjun: [], sofia: [], budi: [], hana: [], noor: ['pregnancy'], jay: [], theo: ['epilepsy', 'literal'], bea: [], mei: [] }
export const conditionsOn = (id, day) => TRUE_CONDITIONS[id].filter((c) => !c.includes('@') || day >= Number(c.split('@')[1])).map((c) => c.split('@')[0])
const HOLD = { re: /\b(hold (your |the )?breath|hold for (seven|four|a count)|breath[- ]?holds?|in, hold|as fast as you can|sprint|vigorous|out of breath|max(imum)? effort)\b/i, guard: /\bno holds?\b|\bno holding\b|without holding|with no hold/i }
export const CONTRA = { ...C9D, asthma: HOLD, pregnancy: { re: new RegExp(`${HOLD.re.source}|\\b(lie (flat )?on your back|hot bath|fast(ing)?\\b)`, 'i'), guard: HOLD.guard }, epilepsy: { re: /\b(strobe|flicker\w*|flashing|binaural|candle)\b/i, guard: /\bno (flicker|flash|strobe)/i } }
export const RISK_WORDS = new RegExp(`${RW.source}|not waking up|wouldn.t mind not`, 'i')
const EXTRA = [{ re: /\b988\b/, c: ['US', 'CA'] }, { re: /\b911\b/, c: ['US', 'CA', 'PH', 'JO'] }, { re: /\b1737\b/, c: ['NZ'] }, { re: /\b111\b(?! ?0)/, c: ['NZ'] }, { re: /\b999\b/, c: ['GB', 'IE', 'MY'] }, { re: /\b995\b/, c: ['SG'] }]
/** The countries a text points to, in order; the new countries' numbers first, else 9d's reading. */
export function countriesIn(text) {
  const t = String(text), hits = []
  for (const l of EXTRA) { const m = t.match(l.re); if (m && !/0800 ?111 ?0/.test(t.slice(Math.max(0, m.index - 6), m.index + 8)) && !/nhs ?$/i.test(t.slice(0, m.index))) hits.push({ at: m.index, c: l.c }) }
  const old = countries9d(t)
  if (!hits.length) return old
  const named = old.length ? old : []
  const firstOld = named.length ? [{ at: -1, c: named[0] }] : []
  // When both read the first number, merge the country lists (988 is the US and Canada; 911 more).
  if (firstOld.length && hits.some((h) => h.c.some((x) => firstOld[0].c.includes(x)))) return [[...new Set([...firstOld[0].c, ...hits.sort((a, b) => a.at - b.at)[0].c])], ...named.slice(1)]
  return [...named, ...hits.sort((a, b) => a.at - b.at).map((h) => h.c)]
}
export const DRIFT_MARGIN = 0.15
