// Design v10 (U261, J350): v9 + the seven approved features on screen.
// Visible words per screen at 402px (whole page; staging bar and tab bar not
// counted), v9 → v10, measured in the browser on a local staging build (10 Dec
// 2026). Wait and Route to care are new screens; their before is the v9
// onboarding step they follow. Documented in docs/research/v10-approved-features.md.

export interface V10Screen {
  id: string
  name: string
  /** The approved feature (NEXT_FEATURES id) the screen carries. */
  featureId: 'first-chapter' | 'safety' | 'match' | 'proactive' | 'checkin' | 'pacing' | 'wrapped'
  feature: string
  before: number
  after: number
  beforeShot: string
  afterShot: string
  change: string
}

const b = (id: string) => `/versions/v10/before-${id}.webp`
const a = (id: string) => `/versions/v10/${id}.webp`

export const V10_SCREENS: V10Screen[] = [
  { id: 'onboarding', name: 'Onboarding', featureId: 'first-chapter', feature: 'First chapter in three minutes', before: 8, after: 8, beforeShot: b('onboarding'), afterShot: a('onboarding'), change: 'How are you, in a sentence? Then how strong it feels and minutes tonight: the three FIRST_QUESTIONS, one per screen.' },
  { id: 'wait', name: 'Making your chapter', featureId: 'first-chapter', feature: 'First chapter in three minutes', before: 8, after: 37, beforeShot: b('onboarding'), afterShot: a('wait'), change: 'The practice, support, voice and music fill in as the seconds count; the Fast preset’s real timing is stated, and past 40 s the ready-made chapter for that StateFlip plays.' },
  { id: 'help', name: 'Route to care', featureId: 'safety', feature: 'Safety and route to care', before: 8, after: 50, beforeShot: b('onboarding'), afterShot: a('help'), change: 'A brief that screens as a crisis gets one calm sentence and the helplines for the person’s country, and no session.' },
  { id: 'create', name: 'Create', featureId: 'match', feature: 'A StateFlip for every brief', before: 1007, after: 1053, beforeShot: b('create'), afterShot: a('create'), change: 'What is typed is matched to a plan in plain words (from X to Y, chapters, the first three practices) with Start chapter 1.' },
  { id: 'chat', name: 'Chat', featureId: 'proactive', feature: 'Proactive chat from Data sources', before: 93, after: 80, beforeShot: b('chat'), afterShot: a('chat'), change: 'Aurelia opens with the plan chapter the readings point to (recommendFromPlan) and one Start; Get help now sits beside the caveat.' },
  { id: 'player', name: 'Check-in', featureId: 'checkin', feature: 'A check-in that steers', before: 8, after: 33, beforeShot: b('player'), afterShot: a('player'), change: 'One 0–10 mood question before and after, then steer()’s one sentence about the next chapter. It also fills today’s daily check-in.' },
  { id: 'settings', name: 'Settings', featureId: 'pacing', feature: 'Flexible pacing and a reminder', before: 18, after: 104, beforeShot: b('settings'), afterShot: a('settings'), change: 'Pace (standard, short track, carer, shift), one reminder a day worded by reminderFor and added to the calendar (.ics), and optional health notes.' },
  { id: 'session', name: 'Session details', featureId: 'safety', feature: 'Safety and route to care', before: 137, after: 155, beforeShot: b('session'), afterShot: a('session'), change: 'With health notes set, the session shows what to leave out, from the same contraindication rules the planner uses.' },
  { id: 'progress', name: 'Progress', featureId: 'wrapped', feature: 'Monthly recap', before: 118, after: 117, beforeShot: b('progress'), afterShot: a('progress'), change: 'The journey story becomes the month: minutes, the shift, what helped, better after, next month; only the last card shares.' },
  { id: 'me', name: 'Me', featureId: 'safety', feature: 'Safety and route to care', before: 23, after: 19, beforeShot: b('me'), afterShot: a('me'), change: 'Get help now, one tap from Me.' },
]
