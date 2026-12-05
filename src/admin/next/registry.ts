/**
 * Prepared for approval (U211, J295): the work packages built ahead of the
 * business owner's yes, listed at /admin/next. Nothing here is linked from a
 * menu and nothing here writes to the live data: each package reads the live
 * catalogue and computes its own shadow version beside it.
 *
 * To add a package: append an entry below, add its route under
 * `admin/next/<slug>` in App.tsx (inside the RELEASES.nextPrep block), and
 * start its page with <PreparedHeader> so it carries the "Prepared · not live"
 * chip. Keep `changes` to what flips when he says yes, in plain words.
 */

export type PrepStatus = 'prepared' | 'waiting on approval'

export const PREP_STATUS_TEXT: Record<PrepStatus, string> = {
  prepared: 'Prepared',
  'waiting on approval': 'Waiting on approval',
}

export interface PrepPackage {
  /** URL segment under /admin/next. */
  slug: string
  title: string
  /** One sentence: what it is. */
  summary: string
  /** What switches on when it is approved, one line each. */
  changes: string[]
  status: PrepStatus
  /** What it waits on, in plain words. */
  waitsOn: string
  /** Which function or area it touches, for the hub's filter chips. */
  area: 'AKP' | 'Chapters' | 'Reports' | 'Business' | 'Product'
}

export const NEXT_BASE = '/admin/next'
export const nextPath = (slug: string) => `${NEXT_BASE}/${slug}`

export const PREP_PACKAGES: PrepPackage[] = [
  {
    slug: 'naming',
    title: 'Universal naming v2',
    summary: 'Every AKP id under the 2.1 structure, and every name that breaks the naming rules shortened to a name that keeps them.',
    changes: [
      'Business ids carry the 18 Business dimensions instead of the five branches.',
      'Wellness ids carry the sub-branch, the level 2.1 adds.',
      'Names over 4 words, with symbols, Title Case, abbreviations or duplicates get a fixed name; the old one is kept as the legacy name.',
      'Product, Brand and Analysis ids stay as they are.',
    ],
    status: 'waiting on approval',
    waitsOn: 'The business owner’s yes to AKP proposal 2.1.',
    area: 'AKP',
  },
  {
    slug: 'chapters',
    title: 'The chapter model, explained',
    summary: 'What one chapter is, how chapters add up to a StateFlip through the three phases, and the repetitions proposal set beside today’s model.',
    changes: [
      'One page that explains a chapter, its five AKP slots and its check-in.',
      '“Phase” for Mood, Habit and Skill (proposed word, instead of “layer”).',
      'The repetitions rules (rest day, easier first week, lighter fourth week, spaced re-listens), if approved.',
    ],
    status: 'waiting on approval',
    waitsOn: 'The word “Phase” and the repetitions rules, both open with the business owner.',
    area: 'Chapters',
  },
]

export const prepBySlug = (slug: string) => PREP_PACKAGES.find((p) => p.slug === slug)
