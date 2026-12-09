/**
 * Deterministic text similarity by meaning (U240): TF-IDF over stemmed words,
 * compared by cosine. No network, no model, no randomness: the same texts
 * always give the same scores. Used to map AKP 3.0 orphans to a StateFlip or a
 * sub-branch, and to match persona clusters to StateFlips in the simulation
 * quality scorer. Every match it makes is labelled `similarity` with its score.
 */

import { tokens } from './stateFlips'

export const SIMILARITY_METHOD = 'TF-IDF cosine over stemmed words'

export interface Target<T> { item: T; text: string }
export interface Match<T> { item: T; score: number }

/** Counts of each stemmed word in a text (stop words dropped, as everywhere else). */
function bag(text: string): Map<string, number> {
  const out = new Map<string, number>()
  for (const w of text.split(/\s+/)) for (const t of tokens(w)) out.set(t, (out.get(t) ?? 0) + 1)
  return out
}

/**
 * An index over targets. IDF is computed over the targets and the queries
 * together (`corpus`), so a word common to every text weighs little.
 */
export function similarityIndex<T>(targets: readonly Target<T>[], queries: readonly string[] = []) {
  const docs = [...targets.map((t) => bag(t.text)), ...queries.map(bag)]
  const df = new Map<string, number>()
  for (const d of docs) for (const k of d.keys()) df.set(k, (df.get(k) ?? 0) + 1)
  const N = docs.length
  const idf = (k: string) => Math.log((1 + N) / (1 + (df.get(k) ?? 0))) + 1
  const vec = (b: Map<string, number>) => {
    const v = new Map<string, number>()
    let norm = 0
    for (const [k, c] of b) {
      const w = (1 + Math.log(c)) * idf(k)
      v.set(k, w)
      norm += w * w
    }
    return { v, norm: Math.sqrt(norm) }
  }
  const tv = docs.slice(0, targets.length).map(vec)
  /** The best targets for a text, highest score first (ties keep target order); `skip` excludes targets. */
  return function rank(text: string, k = 1, skip?: (item: T) => boolean): Match<T>[] {
    const q = vec(bag(text))
    if (!q.norm) return []
    const out: (Match<T> & { i: number })[] = []
    tv.forEach((t, i) => {
      if (!t.norm || skip?.(targets[i].item)) return
      let dot = 0
      for (const [key, w] of q.v) dot += w * (t.v.get(key) ?? 0)
      if (dot > 0) out.push({ item: targets[i].item, score: Math.round((dot / (q.norm * t.norm)) * 1000) / 1000, i })
    })
    return out.sort((a, b) => b.score - a.score || a.i - b.i).slice(0, k).map(({ item, score }) => ({ item, score }))
  }
}
