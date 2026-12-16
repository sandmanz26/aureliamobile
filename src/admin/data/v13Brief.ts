/**
 * Straightforward visual changelog & UI state catalogue (12–14 Dec 2026)
 * for Admin → Changelog (`v13`, `/admin/changelog` & `/admin/versions/v13`)
 * and A4 PDF export (`/admin/versions/v13/print`).
 *
 * Every key interactive UI state is represented by an actual 402×874 mobile
 * (or 1280×800 desktop Admin) screenshot rather than prose lists.
 */

export interface V13ValidationLever {
  id: string
  metric: string
  headline: string
  impact: string
}

export interface V13Shot {
  src: string
  /** Crisp UI state label shown directly above the phone/desktop screen. */
  stateTag: string
  caption: string
  /** Optional wide aspect ratio for desktop Admin screenshots. */
  wide?: boolean
}

export interface V13LiveLink {
  label: string
  to: string
}

export interface V13ScreenComparison {
  id: string
  number: string
  area: string
  title: string
  reason: string
  uxImpact: string
  validationLift: string
  /** Optional clickable routes to test states live on staging. */
  liveLinks?: V13LiveLink[]
  beforeLabel?: string
  beforeShot?: string
  afterLabel: string
  afterShots: V13Shot[]
}

export const V13_BRIEF_DATE = '12–14 Dec 2026'

export const V13_VALIDATION_LEVERS: readonly V13ValidationLever[] = [
  {
    id: 'activation',
    metric: 'Activation',
    headline: 'Hear calm in 3 seconds',
    impact: 'Auto-playing 20s audio, feeling cards & 1-tap previews convert before paywall.',
  },
  {
    id: 'rough-retention',
    metric: 'Rough-week retention',
    headline: 'Close the 22% dip churn leak',
    impact: 'Gentle Mode shortens chapters to 8m instead of breaking streaks.',
  },
  {
    id: 'success-paradox',
    metric: 'Long-term retention',
    headline: 'Close the 31% “feeling better” leak',
    impact: '6-week Mood → Habit → Skill Roadmap graduates users to new paths.',
  },
  {
    id: 'pricing-proof',
    metric: 'Pricing ($79–$99/yr)',
    headline: 'Justify premium over $69.99 libraries',
    impact: 'Closed-loop proof, 96% AI Brain readiness & exportable competitor data.',
  },
]

export const V13_COMPARISONS: readonly V13ScreenComparison[] = [
  {
    id: 'home-signedout',
    number: '01',
    area: 'Home · Signed-Out',
    title: '20s ambient audio, clean chrome & sticky CTA',
    reason: 'Visitors saw gated bottom tabs and lost the CTA as soon as they scrolled.',
    uxImpact: 'Auto-playing 20s sound loop + mute toggle, TabBar hidden, frosted sticky CTA on scroll.',
    validationLift: 'Higher visitor-to-signup activation.',
    liveLinks: [{ label: 'Open /home', to: '/home' }],
    beforeLabel: 'Before · v8',
    beforeShot: '/versions/v8/create.webp',
    afterLabel: 'v13 UI States',
    afterShots: [
      {
        src: '/versions/v13/home-signedout.png',
        stateTag: 'State · Sound on',
        caption: 'Auto-playing 20s loop, no bottom TabBar',
      },
      {
        src: '/versions/v13/home-signedout-muted.png',
        stateTag: 'State · Sound off',
        caption: 'Session-persisted muted top pill',
      },
      {
        src: '/versions/v13/home-sticky-scroll.png',
        stateTag: 'State · Scrolled sticky',
        caption: 'Frosted sticky header + Start free CTA',
      },
    ],
  },
  {
    id: 'home-feelings',
    number: '02',
    area: 'Home · Signed-In',
    title: 'Feeling CTA + Cancel, fixed-height hero & personal hint',
    reason: 'Chip picks needed clear confirmation; the hero moved whenever the personal line or the headline changed length.',
    uxImpact: 'Sticky Start Session Chat + Cancel, a fixed-height hero (one-line hint, two-line headline), Identity AKP time hint.',
    validationLift: 'Zero blank-page friction into first chat.',
    liveLinks: [{ label: 'Open /home', to: '/home' }],
    afterLabel: 'v13 UI States',
    afterShots: [
      {
        src: '/versions/v13/create.webp',
        stateTag: 'State · Fixed hero',
        caption: 'One-line personal hint, two-line headline, no photo shelf (U273)',
      },
      {
        src: '/versions/v13/home-feeling-cta.png',
        stateTag: 'State · Chips selected',
        caption: 'TabBar swaps to sticky Start Session Chat + Cancel',
      },
      {
        src: '/versions/v13/home-recent.webp',
        stateTag: 'State · Recent chats',
        caption: 'Your last three chats: first brief, when, what it made (U272)',
      },
      {
        src: '/versions/v13/home-numbers.webp',
        stateTag: 'State · Page end',
        caption: 'Your numbers close the page; a labelled Example until the first check-in (U273)',
      },
    ],
  },
  {
    id: 'discover',
    number: '03',
    area: 'Discover',
    title: 'Top search, 1-tap audio preview & live community',
    reason: 'No fast duration filter or in-feed audio preview; creator names clipped.',
    uxImpact: 'Hero video kept; top search + Under 15m, inline play, pulsing live map, creator specialties.',
    validationLift: 'Find and hear a session in under 5s.',
    liveLinks: [{ label: 'Open /explore', to: '/explore' }],
    beforeLabel: 'Before · v8',
    beforeShot: '/versions/v13/before-discover.png',
    afterLabel: 'v13 UI States',
    afterShots: [
      {
        src: '/versions/v13/discover.png',
        stateTag: 'State · Search & preview',
        caption: 'Top search, Under 15m chip & 1-tap audio preview',
      },
      {
        src: '/versions/v13/discover-live-creators.png',
        stateTag: 'State · Live & Creators',
        caption: 'Pulsing Live map & ellipsis-safe creator specialties',
      },
    ],
  },
  {
    id: 'session-detail',
    number: '04',
    area: 'Session Detail',
    title: 'Sticky Recreate footer & fixed 176px gap',
    reason: 'Stacked spacers left a 176px empty void and noisy bottom tabs on detail view.',
    uxImpact: 'TabBar hidden; clean sticky Recreate bar pinned flush to the bottom.',
    validationLift: 'Higher Recreate conversion on shared sessions.',
    liveLinks: [{ label: 'Open /session/raise-your-vibration', to: '/session/raise-your-vibration' }],
    afterLabel: 'v13 UI State',
    afterShots: [
      {
        src: '/versions/v13/session-detail.png',
        stateTag: 'State · Sticky Recreate',
        caption: 'TabBar replaced by flush Recreate CTA, zero white void',
      },
    ],
  },
  {
    id: 'chat-audio',
    number: '05',
    area: 'Chat & Audio',
    title: 'Clean empty chat, demo URLs & calm soundscapes',
    reason: 'Home clicks auto-sent messages; Chat lacked calming real audio previews.',
    uxImpact: 'Shareable /chat?state= URLs, pre-filled draft, 3 calming 20s audio loops inline.',
    validationLift: 'Zero accidental sends; 1-link partner & investor demos.',
    liveLinks: [
      { label: 'state=empty', to: '/chat?state=empty' },
      { label: 'state=session', to: '/chat?state=session' },
      { label: 'state=proactive', to: '/chat?state=proactive' },
    ],
    afterLabel: 'v13 UI States',
    afterShots: [
      {
        src: '/versions/v13/chat-audio.png',
        stateTag: 'State · ?state=empty',
        caption: 'Clean draft + 3 calming 20s preview loops & MiniPlayer',
      },
      {
        src: '/versions/v13/chat-session.png',
        stateTag: 'State · ?state=session',
        caption: 'Populated chat thread with generated session card',
      },
      {
        src: '/versions/v13/chat-proactive.png',
        stateTag: 'State · ?state=proactive',
        caption: 'Wearable-triggered proactive opener card',
      },
    ],
  },
  {
    id: 'progress-overview',
    number: '06',
    area: 'Progress · Overview',
    title: 'One calm story: how you’ve felt, one curve, one next step',
    reason: 'The Overview read as a widget dashboard: ranges, points, a 0–100 axis, stacked cards.',
    uxImpact: 'Plain-words greeting, a soft number-free curve, two facts, one Continue (U269).',
    validationLift: 'Feels like a wellness app, so people come back to it, not away from it.',
    liveLinks: [{ label: 'Open /wellness', to: '/wellness' }],
    beforeLabel: 'Before · v13 dashboard Overview',
    beforeShot: '/versions/v13/before-progress-overview.webp',
    afterLabel: 'v13 UI States',
    afterShots: [
      {
        src: '/versions/v13/progress-overview-calm.webp',
        stateTag: 'State · Steady',
        caption: 'Soft 4-week curve, Watch your month, and where the picture comes from as a caption (U273)',
      },
      {
        src: '/versions/v13/progress-overview-calm-next.webp',
        stateTag: 'State · Facts & next step',
        caption: 'Two facts in human language and one Continue',
      },
      {
        src: '/versions/v13/progress-overview-calm-rough.webp',
        stateTag: 'State · Rough',
        caption: 'Compassionate copy; next chapters made shorter',
      },
      {
        src: '/versions/v13/progress-overview-calm-first-time.webp',
        stateTag: 'State · First time',
        caption: 'Where progress will gather, and one first step',
      },
    ],
  },
  {
    id: 'progress-states',
    number: '07',
    area: 'Progress · States',
    title: 'Day-1 First-Time & honest Rough-Week Gentle Mode',
    reason: 'All-positive demos hid Day-1 onboarding and real rough-week drops.',
    uxImpact: 'First time | Active | Rough switcher; Rough says it kindly and shortens the next chapters.',
    validationLift: 'Cuts the 22% rough-week churn leak.',
    liveLinks: [
      { label: 'demo=first_time', to: '/wellness?demo=first_time' },
      { label: 'demo=active', to: '/wellness?demo=active' },
      { label: 'demo=rough', to: '/wellness?demo=rough' },
    ],
    afterLabel: 'v13 UI States',
    afterShots: [
      {
        src: '/versions/v13/progress-overview-calm-rough.webp',
        stateTag: 'State · Rough / Gentle',
        caption: 'Soft dip, kind words, shorter chapters for now (U269)',
      },
      {
        src: '/versions/v13/progress-overview-calm-first-time.webp',
        stateTag: 'State · First time',
        caption: 'Where progress will gather, and one first step (U269)',
      },
    ],
  },
  {
    id: 'progress-story',
    number: '08',
    area: 'Progress · Story',
    title: 'Cinematic 5-slide full-bleed wellness Story',
    reason: 'Old Story cards looked flat and unshareable.',
    uxImpact: 'Full-bleed photography, Ken Burns motion, 0–100 arc, 1-tap Share & Continue.',
    validationLift: 'Boosts organic sharing & monthly return loop.',
    liveLinks: [{ label: 'Open /wellness', to: '/wellness' }],
    afterLabel: 'v13 UI State',
    afterShots: [
      {
        src: '/versions/v13/progress-story.png',
        stateTag: 'State · Full-bleed Story',
        caption: '5-slide animated recap with hold-to-pause & share',
      },
    ],
  },
  {
    id: 'progress-journey-plan',
    number: '09',
    area: 'Journey & Plan',
    title: 'Active dip case in Journey & 6-week Plan Roadmap',
    reason: 'Users needed realistic dips and a visible multi-week graduation path.',
    uxImpact: 'Journey and Plan merged into one Journeys list (U274): one card per journey with Continue; the plan, chapters and Talk about this in chat live in its pop-up.',
    validationLift: 'Solves the 31% Success Paradox churn.',
    liveLinks: [{ label: 'Open /wellness', to: '/wellness' }],
    afterLabel: 'v13 UI States',
    afterShots: [
      {
        src: '/versions/v13/progress-journeys.webp',
        stateTag: 'State · Journeys (U274)',
        caption: 'One card per journey: plain name, chapter, a soft bar, a status word, Continue',
      },
      {
        src: '/versions/v13/journey-popup.webp',
        stateTag: 'State · Journey pop-up',
        caption: 'Mood in plain words, chapters, what helped, Talk about this in chat (U272)',
      },
      {
        src: '/versions/v13/progress-plan-roadmap.png',
        stateTag: 'State · Roadmap Phase 1',
        caption: 'Active 6-week Mood → Habit → Skill Roadmap',
      },
      {
        src: '/versions/v13/progress-plan-phase2.png',
        stateTag: 'State · Phase 2 open',
        caption: 'Expanded Habit milestone & lock-in goal preview',
      },
    ],
  },
  {
    id: 'sources-library',
    number: '10',
    area: 'Sources & Library',
    title: 'Safe wearable toggles, Manage sheet & numbered Library',
    reason: 'Instant disconnect broke baselines; “1 of 7” felt nagging; Library lacked order.',
    uxImpact: 'Universal toggles, Pause vs Keep-insights sheet, check-in fallback, numbered tracks.',
    validationLift: 'Protects biometric trust when devices disconnect.',
    liveLinks: [
      { label: 'Data sources', to: '/wellness' },
      { label: 'Library', to: '/sessions' },
    ],
    beforeLabel: 'Before · v8 Library',
    beforeShot: '/versions/v13/before-library.webp',
    afterLabel: 'v13 UI States',
    afterShots: [
      {
        src: '/versions/v13/progress-sources.png',
        stateTag: 'State · Toggle list',
        caption: 'Universal toggles, clean hierarchy, no counter',
      },
      {
        src: '/versions/v13/progress-sources-sheet.png',
        stateTag: 'State · Manage sheet',
        caption: 'Impact preview, Pause default & Keep-insights option',
      },
      {
        src: '/versions/v13/progress-sources-paused.png',
        stateTag: 'State · Paused fallback',
        caption: 'Calm “Adapting from check-ins” banner + 1-tap Resume',
      },
      {
        src: '/versions/v13/library.webp',
        stateTag: 'State · Numbered Library',
        caption: '1, 2, 3 index rows swapping to live amber play icon',
      },
    ],
  },
  {
    id: 'admin-intelligence',
    number: '11',
    area: 'Admin Intelligence',
    title: '96% AI Brain v9 (125 StateFlips) & Competitor Research PDF',
    reason: 'Needed full StateFlip coverage and exportable 2026 market benchmarks.',
    uxImpact: '100% AKP readiness, 125/125 plans, 4 AKP panels + 8-rival Competitor Research PDF.',
    validationLift: 'Backs $79–$99/yr pricing, B2B & investor pitches.',
    liveLinks: [
      { label: 'AI Brain v9', to: '/admin/brain-dashboard' },
      { label: 'Competitor research', to: '/admin/reports/competitor-research' },
    ],
    afterLabel: 'Admin Desktop States',
    afterShots: [
      {
        src: '/versions/v13/admin-brain-v9.png',
        stateTag: 'State · AI Brain v9',
        caption: '100% AKP readiness, 96% model thinking & 125 StateFlips',
        wide: true,
      },
      {
        src: '/versions/v13/admin-competitors.png',
        stateTag: 'State · Competitor PDF',
        caption: '8 rivals across 4 arenas, 2×2 map & A4 Export PDF',
        wide: true,
      },
    ],
  },
]
