/**
 * The owner's retreat wireframe as data (U167). Every page renders from this,
 * so the three directions say the same thing in three voices. Nothing here
 * is a measurement: the sleep score and the places-left count are
 * illustrative and say so where they are shown.
 */

export const RETREAT = {
  name: 'Digital Retreat',
  title: 'Moving from Bad to Good',
  promise: 'A private, free 8-week digital retreat to improve sleep, stress and overall well-being through guided support, community and daily practice.',
  facts: [
    { k: 'Free', v: 'no cost to join' },
    { k: '8 weeks', v: 'one theme a week' },
    { k: '30 people', v: 'the founding cohort' },
    { k: 'Digital', v: 'join from anywhere' },
  ],
} as const

export const GUIDE = {
  name: 'Justine',
  role: 'Wellness guide · yoga · meditation · retreat experiences',
  instagram: 'https://www.instagram.com/ibiza.with.justine',
  handle: '@ibiza.with.justine',
  line: 'Justine leads the cohort: the live meditations, the weekly themes and the space between them.',
} as const

export const WEEKS = [
  { n: 1, title: 'Arrive & reset', line: 'Settle in, meet the cohort, set where you are starting from.' },
  { n: 2, title: 'Sleep & recovery', line: 'An evening that winds down, a night that holds.' },
  { n: 3, title: 'Stress awareness', line: 'Notice what tightens, and when, before it runs the day.' },
  { n: 4, title: 'Daily rhythm', line: 'Small anchors: light, food, screens, a fixed wake time.' },
  { n: 5, title: 'Movement & energy', line: 'Gentle yoga and breath to bring energy back up.' },
  { n: 6, title: 'Connection', line: 'Practice with others; let the group carry some of it.' },
  { n: 7, title: 'Integration', line: 'Keep what worked, let go of what did not.' },
  { n: 8, title: 'Continue forward', line: 'A plan of your own for the weeks after the retreat.' },
] as const

export const INCLUDED = [
  { title: 'The Aurelia AI platform', line: 'Personal guided audio sessions built from how you feel each day.' },
  { title: 'A dedicated Wellness Manager', line: 'One person who knows your story, 1:1, for all eight weeks.' },
  { title: 'Licensed therapists when needed', line: 'A route to professional support if something needs more than a retreat.' },
  { title: 'Two live meditations with a special guest', line: 'Held together, in real time, with the whole cohort.' },
  { title: 'Founding member status, for life', line: 'The first 30 keep their place for as long as Aurelia exists.' },
  { title: 'An active community', line: 'People on the same path, who also help shape the product.' },
] as const

export const BLEND = {
  human: 'People: Justine, your Wellness Manager, the cohort, a therapist if you need one.',
  ai: 'Aurelia: a session for tonight, made from how you said you feel today.',
} as const

export const WHY_30 = [
  'Small by design, so nobody is a number.',
  'Personal, so your Wellness Manager can actually know you.',
  'Founding, so what you tell us shapes what Aurelia becomes.',
] as const

export const HOW = ['Apply', 'Join the cohort', 'Begin'] as const

/** Illustrative StateFlip path, from the Aurelia model. */
export const STATEFLIP = [
  { k: 'X', title: 'Winds down before bed', layer: 'mood' },
  { k: 'Y', title: 'Falls asleep faster', layer: 'habit' },
  { k: 'Z', title: 'Sleeps through and wakes rested', layer: 'skill' },
] as const

export const STORY_LABEL = 'Story placeholder — real participant quote after cohort 1'

export const FAQ = [
  { q: 'Is it free?', a: 'Yes. The founding cohort pays nothing.' },
  { q: 'Who is it for?', a: 'Anyone who wants better sleep, less stress, more balance or more connection, and is willing to practise a little every day.' },
  { q: 'How much time per week?', a: 'To be confirmed before applications open.' },
  { q: 'Is this therapy?', a: 'No. It is guided wellness. Licensed therapists are available if you need them.' },
  { q: 'Can I join from anywhere?', a: 'Yes, it is fully digital. Check the live-session times against your time zone.' },
  { q: 'What happens after 8 weeks?', a: 'Founding members keep their access and help shape the experiences that come next.' },
] as const

export const DAY = [
  { t: '07:10', title: 'Wake without the phone', line: 'A two-minute check-in: how did you sleep, how do you feel.' },
  { t: '07:30', title: 'Breath and light', line: 'Ten minutes of guided breath by a window.' },
  { t: '13:00', title: 'Midday pause', line: 'A short session when the stress usually peaks.' },
  { t: '18:30', title: 'Move', line: 'Gentle yoga with Justine, recorded or live.' },
  { t: '21:45', title: 'Wind down', line: 'Tonight’s Aurelia session, made from today’s check-in.' },
  { t: '22:30', title: 'Lights out', line: 'The community thread goes quiet. So do you.' },
] as const

export const APPLY_DONE = 'Application received. This is a wireframe; nothing was sent.'
