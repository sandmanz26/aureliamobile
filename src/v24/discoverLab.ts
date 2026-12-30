/**
 * Discover on design 24: four looks of the page as it is, for review (J540; they replace the four layouts of J538,
 * which changed the content). A look never hides, adds or reorders a section: it is an attribute on the page
 * (`data-v24-discover`) and rules in `src/styles/discover24.css`. `now` is the page with no attribute.
 */
export const DISCOVER_LAYOUTS = [
  { id: 'now', label: 'Now', about: 'The page as it is.' },
  { id: 'gallery', label: '1 · Gallery', about: 'Large cards with deep corners and shadow, bigger headings, more air.' },
  { id: 'panels', label: '2 · Panels', about: 'Every section on its own white panel; smaller cards, soft filled chips.' },
  { id: 'bands', label: '3 · Bands', about: 'Sections on bands of colour from edge to edge: espresso, gold, grey.' },
  { id: 'editorial', label: '4 · Editorial', about: 'Led by type: a rule over each section, small capitals, tabs for chips, squarer cards.' },
] as const

export type DiscoverLayout = (typeof DISCOVER_LAYOUTS)[number]['id']

/** The stored choice is part of the review panel's choices (`look.ts`); anything unknown is the page as it is. */
export const asLayout = (id: string): DiscoverLayout => (DISCOVER_LAYOUTS.some((l) => l.id === id) ? (id as DiscoverLayout) : 'now')
