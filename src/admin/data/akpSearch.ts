/**
 * AKP catalogue search (U153). Every word of the query must match the start of
 * a word in the AKP's id, name or description, so "rain" finds "Rain sounds"
 * but not "Drain". Results are ranked: exact id or name first, then names that
 * start with the query, then names holding every word at a word start, then
 * the rest, keeping the list's own order inside each rank.
 */

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The query's words, lower-cased. Empty when the query is blank. */
export const queryWords = (q: string): string[] => q.trim().toLowerCase().split(/\s+/).filter(Boolean)

/** True when `word` starts a word in `text` (a word starts after any character that is not a letter or digit). */
export const startsWord = (text: string, word: string): boolean => new RegExp(`(^|[^\\p{L}\\p{N}])${escape(word)}`, 'iu').test(text)

export interface Searchable {
  id: string
  name: string
  description: string
  /** The universal id (U181) and the old one; either finds the AKP. */
  uId?: string
  legacyId?: string
}

/** True when every query word starts a word in the id, name or description. */
export const matchesAkp = (a: Searchable, words: string[], extra = ''): boolean => {
  const hay = `${a.uId ?? ''} ${a.id} ${a.legacyId ?? ''} ${a.name} ${a.description} ${extra}`
  return words.every((w) => startsWord(hay, w))
}

/** Lower is better: 0 exact id or name, 1 name starts with the query, 2 every word in the name, 3 elsewhere. */
export const akpRank = (a: Searchable, q: string): number => {
  const ql = q.trim().toLowerCase()
  if (a.name.toLowerCase() === ql || a.id.toLowerCase() === ql || a.uId?.toLowerCase() === ql) return 0
  if (a.name.toLowerCase().startsWith(ql)) return 1
  if (queryWords(ql).every((w) => startsWord(a.name, w))) return 2
  return 3
}

/** Filter and rank; a blank query keeps the list and its order. `alias` adds more text to match (AKP 3.0 id and name, U223). */
export function searchAkps<T extends Searchable>(list: T[], q: string, alias?: (a: T) => string): T[] {
  const words = queryWords(q)
  if (!words.length) return list
  return list
    .filter((a) => matchesAkp(a, words, alias?.(a)))
    .map((a, i) => ({ a, i, r: akpRank(a, q) }))
    .sort((x, y) => x.r - y.r || x.i - y.i)
    .map((x) => x.a)
}
