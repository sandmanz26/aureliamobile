import type { Id } from './registry'
import { DEV, HELD } from './sentences'
import { plain } from './words'

/**
 * When no rule matches: the known sentence with the most of the same rarer words, if it is close enough. Counting words, not
 * understanding them; that is why it needs a high share in common, and why it never decides anything about safety.
 */
const SMALL = new Set('a an the i im you me my it is are be to of and or in on at for so do does can could would will with this that just please how what when'.split(' '))
const stem = (w: string) => (w.length > 5 ? w.replace(/(ing|ed|ly|es)$/, '') : w).replace(/([^s])s$/, '$1').replace(/e$/, '')
export const stems = (text: string) => [...new Set(plain(text).replace(/'/g, '').split(/[^a-z0-9]+/).filter((w) => w && !SMALL.has(w)).map(stem))]

const KNOWN = [...DEV, ...HELD].filter(([, id]) => id !== 'help' && id !== 'menu' && id !== 'cannot').map(([says, id]) => ({ says, id: id as Id, has: stems(says) }))
const df = new Map<string, number>()
for (const k of KNOWN) for (const w of k.has) df.set(w, (df.get(w) ?? 0) + 1)
/** A word never seen counts as rare: a sentence full of unknown words is far from everything. */
const weight = (w: string) => Math.log((KNOWN.length + 1) / ((df.get(w) ?? 0) + 0.5))
const size = (ws: string[]) => Math.sqrt(ws.reduce((n, w) => n + weight(w) ** 2, 0))

export const NEAR = 0.55
export function closest(text: string): { id: Id; says: string; share: number } | null {
  const mine = stems(text)
  if (!mine.length) return null
  let best: { id: Id; says: string; share: number } | null = null
  for (const k of KNOWN) {
    const share = k.has.filter((w) => mine.includes(w)).reduce((n, w) => n + weight(w) ** 2, 0) / (size(mine) * size(k.has) || 1)
    if (!best || share > best.share) best = { id: k.id, says: k.says, share }
  }
  return best && best.share >= NEAR ? best : null
}
