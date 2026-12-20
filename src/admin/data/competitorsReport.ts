/**
 * Admin → Reports → Competitors (U194-range, A13): Calm, Headspace and Waking Up
 * against Aurelia's model. The prose and every source URL live in
 * docs/research/competitors-calm-headspace-wakingup.md; this module is the
 * page's data and must say the same. Company figures are their own claims or
 * analysts' estimates, never our measurements.
 */

export interface Competitor {
  id: 'calm' | 'headspace' | 'wakingup'
  name: string
  tagline: string
  positioning: string
  product: string
  onboarding: string
  pricing: string
  b2b: string
  evidence: string
  scale: string
  loved: string
  disliked: string
  sources: { title: string; url: string }[]
}

export const COMPETITORS_DOC = 'docs/research/competitors-calm-headspace-wakingup.md'
export const GA_DOC = 'docs/research/google-analytics-vs-admin.md'
export const COMPETITORS_DATE = '4 Dec 2026'

export const COMPETITOR_SUMMARY: string[] = [
  'All three sell a library, not an outcome. None promises to move a named bad state to a good one on a plan: the StateFlip is a promise none of them makes.',
  'The money is moving to employers and health plans: Calm Health (UK and Canada since June 2025) and Headspace (4,500+ organisations) are already there.',
  'AI is a chat companion beside the library (Headspace’s Ebb), not the content. No one generates the session itself for the person.',
  'Waking Up wins on depth and trust: a 28-day course, honest theory, the highest price, and free for anyone who cannot afford it.',
  'Evidence is thin everywhere: small, short, self-reported trials. Our daily check-ins could give better outcome data than any of them.',
  'The common complaints are billing (auto-renewal after a trial) and sameness after a few months.',
  'Price anchor: about $70 a year for “everything” (Calm, Headspace); Waking Up about $130–150.',
]

export interface CompareRow {
  label: string
  calm: string
  headspace: string
  wakingup: string
  aurelia: string
}

export const COMPARE_ROWS: CompareRow[] = [
  { label: 'Promise', calm: 'Sleep and relax', headspace: 'Mental health, mindfulness to therapy', wakingup: 'Understand your mind', aurelia: 'Bad state → good state (StateFlip)' },
  { label: 'Structure', calm: 'Mostly single sessions', headspace: 'Courses and singles', wakingup: 'Course first (28 days)', aurelia: 'Chapters in a StateFlip' },
  { label: 'Session length', calm: '3–45 min', headspace: '3–20 min', wakingup: '10 min – 1 hour+', aurelia: '3–10 min (modelled)' },
  { label: 'Personal', calm: 'Recommendations', headspace: 'Recommendations, Ebb', wakingup: 'Little', aurelia: 'Generated per person, re-planned per check-in' },
  { label: 'AI', calm: 'None headline', headspace: 'Ebb companion (text, voice)', wakingup: 'None found', aurelia: 'Generated audio + Coach Planner' },
  { label: 'Price (US)', calm: '$69.99/yr, $14.99/mo', headspace: '$69.99/yr, $12.99/mo', wakingup: '$129.99–149.99/yr', aurelia: 'Free limit → Plus (mock)' },
  { label: 'Trial', calm: '7 days', headspace: '7–14 days', wakingup: '14 days, free if needed', aurelia: 'Free sessions to a limit' },
  { label: 'B2B', calm: 'Calm Business, Calm Health', headspace: '4,500+ orgs, Ebb add-on', wakingup: 'None found', aurelia: 'Creators, employers, clinics' },
  { label: 'Evidence', calm: 'Several small RCTs', headspace: 'Many own studies', wakingup: 'None of its own', aurelia: 'Check-ins planned' },
]

export const COMPETITORS: Competitor[] = [
  {
    id: 'calm',
    name: 'Calm',
    tagline: 'Sleep first, then stress',
    positioning: 'A broad consumer brand for sleep and relaxation; Calm Health sells clinical programmes to employers and health plans.',
    product: 'Sleep Stories with well-known narrators, music, soundscapes, daily meditations, masterclasses; a separate Calm Sleep app.',
    onboarding: 'A goal question, recommendations, then a paywall with a 7-day trial.',
    pricing: '$14.99 a month or $69.99 a year; family $99.99 for six.',
    b2b: 'Calm Business and Calm Health; UK and Canada since June 2025; 39M+ covered lives (Sacra).',
    evidence: 'RCTs: students 2019 (less stress), employees 2022 (stress better at week 8), adults 2022 (no significant difference).',
    scale: 'About 4.5M subscribers and $300M revenue in 2023 (Business of Apps estimate); 2025 estimates conflict.',
    loved: 'Sleep stories, voices, production quality.',
    disliked: 'Auto-renewal after the trial, hard cancelling, the same content after a few months.',
    sources: [
      { title: 'Sacra: Calm', url: 'https://www.sacra.com/c/calm' },
      { title: 'Calm Health goes to the UK and Canada', url: 'https://health.calm.com/resources/blog/calm-health-expands-globally-starting-with-uk-and-canada/' },
      { title: 'JMIR mHealth 2019: Calm and students', url: 'https://mhealth.jmir.org/2019/6/e14273' },
      { title: 'Trustpilot reviews', url: 'https://www.trustpilot.com/review/www.calm.com' },
    ],
  },
  {
    id: 'headspace',
    name: 'Headspace',
    tagline: 'Mindfulness, then coaching, then therapy',
    positioning: 'A “comprehensive mental health platform” for consumers, employees and health-plan members; US insurance-covered therapy since June 2025.',
    product: 'Guided meditations and courses, sleepcasts, focus music, Apple Watch; Ebb, an AI companion (Oct 2024; voice and memory Dec 2025).',
    onboarding: 'A goals quiz, a suggested plan, then a trial and paywall.',
    pricing: '$12.99 a month or $69.99 a year.',
    b2b: '4,500+ organisations; Ebb as an add-on for 2,000+ employers; small-business seats $45–69.99 a year.',
    evidence: 'Many studies over the years; its employer cost savings are its own analysis.',
    scale: '200 countries; 168M sessions and 11.5M minutes with Ebb in 2025; cut 13% of staff in early 2025.',
    loved: 'Friendly design, easy for beginners.',
    disliked: 'Price, repetition, the upsell to therapy.',
    sources: [
      { title: 'Headspace 2025 year in review', url: 'https://www.headspace.com/articles/headspace-2025-year-in-review' },
      { title: 'Ebb voice mode (Dec 2025)', url: 'https://www.businesswire.com/news/home/20251208896917/en' },
      { title: 'Headspace for small business', url: 'https://organizations.headspace.com/small-business' },
      { title: 'eMarketer: 13% layoffs', url: 'https://www.emarketer.com/content/headspace-cuts-13--of-its-workforce--transitions-staff-therapists-contract-part-time-roles' },
    ],
  },
  {
    id: 'wakingup',
    name: 'Waking Up',
    tagline: 'Meditation as a curriculum',
    positioning: 'Meditation as a way to understand the mind, for secular, curious adults.',
    product: 'A 28-day introductory course (practice + theory), courses in several traditions, long conversations. A 2025 Wirecutter pick.',
    onboarding: 'Straight into day 1 of the course; 14-day trial.',
    pricing: 'About $129.99–149.99 a year or $19.99 a month; free for anyone who cannot afford it.',
    b2b: 'No clear team product found.',
    evidence: 'No own clinical studies found.',
    scale: 'Private; 50,000+ in its member forum.',
    loved: 'Depth, honesty, the theory.',
    disliked: 'Heavy for beginners; some leave before it pays off.',
    sources: [
      { title: 'Waking Up', url: 'https://www.wakingup.com' },
      { title: 'Waking Up 14-day trial', url: 'https://www.wakingup.com/14-day-trial' },
      { title: 'App Store listing', url: 'https://apps.apple.com/app/id1307736395' },
    ],
  },
]

export const AURELIA_DIFFERENT = [
  'The StateFlip names the outcome and its time; they sell access.',
  'Generated personal audio per person and chapter; they play a fixed library.',
  'Check-ins re-plan the path (Coach Planner); they recommend.',
  'B2B2C through creators (the retreat); they sell to HR and health plans.',
]

export const AURELIA_BEHIND = [
  'Content volume, production quality and famous voices.',
  'Clinical evidence and employer case studies.',
  'A human step-up (coaching, therapy).',
  'Brand trust and scale; and a cost per generated session they do not carry.',
]

export const AURELIA_BORROW = [
  'A fixed first chapter that teaches why it works (Waking Up).',
  '“Free if you cannot afford it” (Waking Up).',
  'Lead with sleep (Calm); our sleep StateFlip already does.',
  'Clear “not a therapist” handover and crisis routing before our AI talks back (Ebb).',
  'A reminder before a trial converts and one-tap cancel: their most common complaint.',
  'A short outcomes sheet from our check-ins before pitching any employer.',
]
