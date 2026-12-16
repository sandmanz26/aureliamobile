/**
 * Discover's hero takes turns (U285): the business owner liked v12.4's chapter
 * card and asked to have it here "sometimes instead of the flower video". It
 * changes by the day, so it never swaps under someone during a visit.
 */
export type DiscoverHeroKind = 'chapter' | 'film'

/** Even days show the chapter. `?hero=chapter` or `?hero=film` shows one for a review. */
export function discoverHeroKind(search: string, now = new Date()): DiscoverHeroKind {
  const asked = new URLSearchParams(search).get('hero')
  if (asked === 'chapter' || asked === 'film') return asked
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000)
  return day % 2 === 0 ? 'chapter' : 'film'
}
