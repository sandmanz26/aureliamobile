// J449: the dry run's one persona and one day. Fictional. Traits are on 0..1; the names match the J448
// psychology fields where they exist (openness, conscientiousness from the Big Five) and the AI-interaction
// profile is a placeholder until the J448 persona files are read in (READINESS.md item 2).
export const PERSONA = {
  id: 'p-dry-01',
  name: 'Lena (fictional)',
  age: 34,
  need: 'sleep',
  needWords: ['sleep', 'night', 'wind', 'asleep', 'evening'],
  traits: { openness: 0.4, conscientiousness: 0.7, patience: 0.35, need: 1 },
  aiProfile: { trust: 'cautious', typesFirst: false },
  /** How she answers questions on screen (onboarding, check-ins): the start of an option's label. */
  answers: ['Sleep better', 'Hard to sleep', '10 min', { if: /Apple Watch|Oura|Whoop/, say: 'Not now' }],
  wearable: null,
  wpm: 230,
}

const is = (p) => (path) => path === p
/** One short evening, 20:30: first visit → sign in → onboarding → first chapter → player → Progress → Me → Data sources. */
export const DAY = {
  open: '/home',
  steps: [
    { id: 'sign-in', goal: /^button:Sign in$/, until: is('/login'), max: 3, required: true },
    { id: 'google', goal: /Continue with Google/, until: (p) => p !== '/login', max: 2, required: true, shot: true },
    { id: 'onboarding', goal: /^button:(Let’s begin|Continue|Next|Done|Finish|Begin|Start|Build my first)/i, until: (p) => p !== '/welcome', max: 12, avoid: /^button:Skip|Sign out/i, shotAfterTap: 2 },
    { id: 'first-chapter', goal: /^(link|button):(Play|Begin|Start)/i, until: (p) => p.startsWith('/play/'), max: 4, shot: true },
    { id: 'player', goal: /^button:Close$|^button:Minimise$/, until: (p) => !p.startsWith('/play/'), max: 4, listenMin: 10, shot: false },
    { id: 'progress', goal: /^button:Progress$|^link:Progress$/, until: is('/wellness'), max: 4, shot: true },
    { id: 'me', goal: /^button:Me$|^link:Me$/, until: is('/profile'), max: 4 },
    { id: 'data-sources', goal: /^button:Progress$|Data sources/i, until: (_p, s) => s.elements.some((e) => /connect/i.test(e.name)) && s.elements.some((e) => /apple|oura|whoop|garmin|calendar/i.test(e.name)), max: 5, shot: true },
  ],
}
