import { CURRENT_USER, trustedCreators, type Person } from '../lib/people'
import { CATEGORIES, PUBLISHED_SESSIONS, type Category, type SessionRecord } from '../lib/sessions'

/**
 * Discover on design 24: six ways to build the page, for review (J542). The product owner let the structure and the
 * cards change; one thing is fixed: Trusted Creators is in every variant. Pure rules here; the screens are in
 * `DiscoverVariantsV24.tsx`. `now` is the page as it is. Nothing invented is shown in any of them: no counts, and a
 * creator is described by what their sessions in the catalogue are, never by the catalogue's sample role line.
 */
export const DISCOVER_LAYOUTS = [
  { id: 'now', label: 'Now', about: 'The page as it is.' },
  { id: 'spotlight', label: '1 · Spotlight', about: 'One session fills the first screen like a cover; creators as portraits; the rest as a picture grid.' },
  { id: 'people', label: '2 · People', about: 'Creators lead: each one with their face, what they make and their session ready to play.' },
  { id: 'moods', label: '3 · Moods', about: 'Pick a mood from five picture bubbles; the whole page becomes that mood, creators included.' },
  { id: 'deck', label: '4 · Deck', about: 'A deck of large cards to swipe one at a time; creators shown with the session they made.' },
  { id: 'mosaic', label: '5 · Mosaic', about: 'A mosaic of tiles in different sizes to browse by eye; creators as a gold tile in the middle.' },
  { id: 'quiet', label: '6 · Quiet', about: 'The film, three sessions for today, creators on one dark panel, then the whole catalogue as a list.' },
] as const

export type DiscoverLayout = (typeof DISCOVER_LAYOUTS)[number]['id']
export type DiscoverVariant = Exclude<DiscoverLayout, 'now'>

/** The stored choice is part of the review panel's choices (`look.ts`); anything unknown is the page as it is. */
export const asLayout = (id: string): DiscoverLayout => (DISCOVER_LAYOUTS.some((l) => l.id === id) ? (id as DiscoverLayout) : 'now')

/** Discover is other people's work: the signed-in person's own sessions are in Me, not here. */
export const OTHERS: SessionRecord[] = PUBLISHED_SESSIONS.filter((s) => s.author !== CURRENT_USER)

/** The catalogue's own shelf of picks, then everything else, so every variant leads with the same sessions. */
export const PICKED: SessionRecord[] = OTHERS.filter((s) => s.shelves.includes('picked'))
export const REST: SessionRecord[] = OTHERS.filter((s) => !s.shelves.includes('picked'))
export const LEAD: SessionRecord[] = [...PICKED, ...REST]

export const MOODS: Category[] = CATEGORIES.map((c) => c.name)

/** A category as a plain word in a sentence: "calm", "meditation". */
export const moodWord = (c: Category): string => (c === 'Meditations' ? 'meditation' : c.toLowerCase())

export const inMood = (c: Category): SessionRecord[] => OTHERS.filter((s) => s.category === c)

export const CREATORS: Person[] = trustedCreators()

/** What a creator makes, counted from their sessions in the catalogue: "Makes sleep sessions". */
export function makes(person: Person): string {
  const kinds = [...new Set(person.sessions.map((s) => moodWord(s.category)))]
  return `Makes ${kinds.slice(0, 2).join(' and ')} sessions`
}

/** Creators who make this mood first, the others after: the section never empties. */
export function creatorsFor(c: Category): Person[] {
  const yes = CREATORS.filter((p) => p.sessions.some((s) => s.category === c))
  return [...yes, ...CREATORS.filter((p) => !yes.includes(p))]
}

/** Short is ten minutes or less. */
export const SHORT_MINUTES = 10

/** A dark foot under white type on a photo, and a row that scrolls sideways out to the page's edges. */
export const SHADE = 'pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent'
export const RAIL = '-mx-20 flex gap-12 overflow-x-auto px-20 pb-4 lg:-mx-24 lg:px-24'

export const meta = (s: SessionRecord) => `${s.minutes} min · ${s.category}`
