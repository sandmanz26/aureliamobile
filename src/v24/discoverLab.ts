import type { Category, SessionRecord } from '../lib/sessions'

/**
 * Discover on design 24, four ways to lay it out, for review (J539). Pure rules here; the screens are in
 * `DiscoverLabV24.tsx`. `now` is the page as it is.
 */
export const DISCOVER_LAYOUTS = [
  { id: 'now', label: 'Now', about: 'The page as it is.' },
  { id: 'need', label: '1 · By need', about: 'Start from what you need, then see only that.' },
  { id: 'feed', label: '2 · Feed', about: 'One big card at a time, with what it is and who made it.' },
  { id: 'find', label: '3 · Search', about: 'A search field and a tight list, like a music app.' },
  { id: 'time', label: '4 · For this hour', about: 'One pick for the time of day, then short and long ones.' },
] as const

export type DiscoverLayout = (typeof DISCOVER_LAYOUTS)[number]['id']

/** The stored choice is part of the review panel's choices (`look.ts`); anything unknown is the page as it is. */
export const asLayout = (id: string): DiscoverLayout => (DISCOVER_LAYOUTS.some((l) => l.id === id) ? (id as DiscoverLayout) : 'now')

/** The five categories of the catalogue, said as a need. Words only; the categories are the data's own. */
export const NEEDS: { category: Category; label: string; line: string }[] = [
  { category: 'Sleep', label: 'Sleep', line: 'Wind down and drift off' },
  { category: 'Calm', label: 'Calm down', line: 'When it is all too much' },
  { category: 'Energy', label: 'More energy', line: 'A lift without coffee' },
  { category: 'Meditations', label: 'Meditate', line: 'Guided, eyes closed' },
  { category: 'Music', label: 'Just music', line: 'Sound with no words' },
]

/**
 * Which category fits the hour. A fixed rule, an assumption, not learned from anyone: morning energy, daytime
 * meditation, evening calm, night sleep.
 */
export function forHour(hour: number): { category: Category; title: string } {
  if (hour >= 5 && hour < 11) return { category: 'Energy', title: 'For this morning' }
  if (hour >= 11 && hour < 17) return { category: 'Meditations', title: 'For this afternoon' }
  if (hour >= 17 && hour < 21) return { category: 'Calm', title: 'For this evening' }
  return { category: 'Sleep', title: 'For tonight' }
}

/** Short is ten minutes or less. */
export const SHORT_MINUTES = 10

/** Every word typed must be in the title, the maker, the category or a tag. Empty words match everything. */
export function matches(session: SessionRecord, typed: string): boolean {
  const words = typed.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const hay = [session.title, session.author, session.category, ...session.tags].join(' ').toLowerCase()
  return words.every((w) => hay.includes(w))
}
