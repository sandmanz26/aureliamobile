import { CURRENT_USER, trustedCreators, type Person } from '../lib/people'
import { PUBLISHED_SESSIONS, type Category, type SessionRecord } from '../lib/sessions'

/**
 * Discover on design 24: two designs built from a study of how well-made browse pages work (J545; the study's
 * twelve rules are in the request's record). Both obey the same rules: one large element on the first screen,
 * four text styles, one left edge, quiet headers in a person's words, every sideways row showing a cut-off card,
 * gold on one action only, text on a photo only on the one editorial card, one tap a card, creators as the only
 * circles, one filter at most, flat and still. They differ in one decision, named in `about`. A third, led by the film, was dropped: no true words could be
 * written for the film's title and caption, and without them it was the first design with another picture.
 * Pure rules here; the screens are in `DiscoverVariantsV24.tsx`. `now` is the page as it is. Nothing invented is
 * shown: no counts, and a creator is described by what their sessions in the catalogue are.
 */
export const DISCOVER_LAYOUTS = [
  { id: 'now', label: 'Now', about: 'The page as it is.' },
  { id: 'editor', label: '1 · One pick', about: 'One session leads the page on a large card with a line on why; then a row, the creators, a short list, two stories and a last row.' },
  { id: 'filter', label: '2 · One filter', about: 'Five kinds to choose from; one lead picture and a list of full rows follow the choice, and so does the order of the creators.' },
] as const

export type DiscoverLayout = (typeof DISCOVER_LAYOUTS)[number]['id']
export type DiscoverVariant = Exclude<DiscoverLayout, 'now'>

/** The stored choice is part of the review panel's choices (`look.ts`); anything unknown is the page as it is. */
export const asLayout = (id: string): DiscoverLayout => (DISCOVER_LAYOUTS.some((l) => l.id === id) ? (id as DiscoverLayout) : 'now')

/** Discover is other people's work: the signed-in person's own sessions are in Me, not here. */
export const OTHERS: SessionRecord[] = PUBLISHED_SESSIONS.filter((s) => s.author !== CURRENT_USER)

const picked = (s: SessionRecord) => s.shelves.includes('picked')
/** The catalogue's own picks first, in the catalogue's order: the strongest item leads every row. */
const pickedFirst = (list: SessionRecord[]) => [...list.filter(picked), ...list.filter((s) => !picked(s))]

/** The one session that leads the page: the first of the catalogue's picked shelf. */
export const PICK: SessionRecord = pickedFirst(OTHERS)[0]

/**
 * The rows, each a promise in words a person would say, each a real rule over the catalogue's categories. Three
 * rows hold all twenty sessions once; none is a row of leftovers.
 */
export const ROWS: { id: string; title: string; categories: Category[] }[] = [
  { id: 'evening', title: 'For a slow evening', categories: ['Calm', 'Sleep'] },
  { id: 'morning', title: 'To start the day', categories: ['Energy'] },
  { id: 'still', title: 'Sit, listen, do nothing', categories: ['Meditations', 'Music'] },
]

/** A row's sessions, picks first. `without` leaves out the session that already leads the page. */
export const rowSessions = (categories: Category[], without?: SessionRecord): SessionRecord[] =>
  pickedFirst(OTHERS.filter((s) => categories.includes(s.category) && s.slug !== without?.slug))

/** The one filter: the catalogue's five categories as plain words, with the header its list carries. */
export const KINDS: { category: Category; label: string; title: string }[] = [
  { category: 'Sleep', label: 'Sleep', title: 'When sleep won’t come' },
  { category: 'Calm', label: 'Calm', title: 'For a slow evening' },
  { category: 'Energy', label: 'Energy', title: 'To start the day' },
  { category: 'Meditations', label: 'Meditate', title: 'Time to sit still' },
  { category: 'Music', label: 'Music', title: 'Just sound, no words' },
]

/** The filter opens on its first word, as a row of choices does. */
export const FIRST_KIND: Category = KINDS[0].category

export const CREATORS: Person[] = trustedCreators()

const word = (c: Category): string => (c === 'Meditations' ? 'Meditation' : c)

/** What a creator makes, from their sessions in the catalogue: "Sleep", "Meditation". Never the sample role line. */
export function makes(person: Person): string {
  return [...new Set(person.sessions.map((s) => word(s.category)))].slice(0, 2).join(' and ')
}

/** A person's given name, with the family name's first letter when two of the people shown share it. */
export function shortName(name: string, among: string[]): string {
  const [first, ...rest] = name.split(' ')
  const twice = among.filter((n) => n.split(' ')[0] === first).length > 1
  return twice && rest.length ? `${first} ${rest[rest.length - 1][0]}.` : first
}

const AUTHORS = OTHERS.map((s) => s.author)

/** How long it is and who made it, short enough to sit on one line under a 150px cover. */
export const meta = (s: SessionRecord) => `${s.minutes} min · ${shortName(s.author, AUTHORS)}`

/** Why this one, in its maker's own words: the first clause of the session's summary, nothing added. */
export const why = (s: SessionRecord): string => `${s.summary.split(/[,.;:—–]/)[0].trim()}.`

/** Creators who make this kind first, the others after, so the row follows the filter and never empties. */
export function creatorsFor(c: Category): Person[] {
  const yes = CREATORS.filter((p) => p.sessions.some((s) => s.category === c))
  return [...yes, ...CREATORS.filter((p) => !yes.includes(p))]
}
