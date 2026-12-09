// Design v9 (A93): visible words per main screen at 402px, v8 → v9, measured
// in the browser on staging (9 Dec 2026; Create and Progress re-measured after
// U245 brought back Recent and the community shelf and added the analytics).
// Documented in docs/research/v9-simplicity.md.

export interface V9Screen {
  id: string
  name: string
  before: number
  after: number
  /** A before/after screenshot exists in public/admin/versions/v9/. */
  shot: boolean
  change: string
}

export const V9_SCREENS: V9Screen[] = [
  { id: 'onboarding', name: 'Onboarding', before: 63, after: 9, shot: true, change: 'Three questions (goal, feeling, wearable). The three-step explainer, hints and the first-message preview are gone.' },
  { id: 'home', name: 'Create', before: 140, after: 122, shot: true, change: 'One headline, one field. Recent and the community shelf stay, exactly as in v8; the rotating headline and the hint line are gone.' },
  { id: 'discover', name: 'Discover', before: 344, after: 130, shot: true, change: 'Stories and one shelf for you. Live map, community, creators and biggest impact are gone.' },
  { id: 'progress', name: 'Progress', before: 63, after: 126, shot: true, change: 'One view: your journey, then the analytics (headline, weekly change, your shifts, a chart with a forecast, what helped). Plan and Data sources behind More; no tab row, no coin.' },
  { id: 'me', name: 'Me', before: 33, after: 17, shot: true, change: 'No coins, counters or share button. “Credits & plan” is “Plan”.' },
  { id: 'chat', name: 'Chat', before: 27, after: 21, shot: true, change: '“Hi [name]. How are you feeling?” and a shorter caveat.' },
  { id: 'player', name: 'Player', before: 8, after: 8, shot: false, change: 'No share button: sharing is only from the journey story.' },
]
