import type { CheckIn } from '../lib/journey'
import type { StoryData } from '../lib/journeyStory'
import type { ProgressModel } from '../lib/progressModel'
import type { GraphPoint } from './WellnessGraphV13'

/**
 * Multi-chat wellness model for Design Version 13 Progress (v2 Sanctuary):
 *
 * Supports 3 explicit demo / lifecycle states via the Progress header switcher:
 *   - `first_time` : Brand-new member (0 chapters, 0 chats — warm onboarding sanctuary)
 *   - `active`     : Established user with multi-chapter journeys + quick chats (upward trend with realistic natural dips)
 *   - `rough`      : Honest negative case ("Rough week") — downward dip, Strain Radar banner, Gentle Mode, empathetic pacing
 */

export type ProgressDemoState = 'first_time' | 'active' | 'rough'

export type OverviewHorizon = '7d' | '30d' | 'all'

export interface OverviewHorizonSlice {
  id: OverviewHorizon
  label: string
  headline: string
  subline: string
  mood: 'up' | 'dip'
  points: GraphPoint[]
  totalChats: number
  pillarShifts: Record<'sleep' | 'calm' | 'focus', number>
}

export interface ToolkitItem {
  id: string
  domain: 'calm' | 'sleep' | 'focus'
  title: string
  proof: string
  ctaLabel: string
  feelingId: string
  ask: string
}

export interface PatternNudge {
  id: string
  topic: string
  occurrences: number
  headline: string
  detail: string
  feelingId: string
  ask: string
}

export interface StrainSignal {
  headline: string
  detail: string
  shortenedMinutes: number
}

export interface JourneyChapterLogItem {
  number: number
  title: string
  shift: string
  minutes: number
  dipped?: boolean
}

export interface JourneyChatSession {
  id: string
  slug: string
  title: string
  flipLabel: string
  phase: 'Mood' | 'Habit' | 'Skill'
  mood: 'up' | 'dip'
  chaptersDone: number
  totalChapters: number
  startScore: number
  nowScore: number
  targetScore: number
  points: GraphPoint[]
  topDriver: string
  lastActive: string
  /** Empathetic explanation & gentle pacing adjustment shown when a journey dips. */
  recoveryNote?: string
  nextChapter: {
    number: number
    title: string
    minutes: number
  }
  chapterLog: JourneyChapterLogItem[]
  isPrimary?: boolean
}

export interface WellnessPillar {
  id: 'sleep' | 'calm' | 'focus'
  label: string
  score: number
  delta: number
  note: string
}

export interface WellnessOverviewModel {
  demoState: ProgressDemoState
  mood: 'up' | 'dip'
  headline: string
  subline: string
  totalChats: number
  guidedJourneyCount: number
  totalChaptersCompleted: number
  exploratoryChatCount: number
  exploratoryTopics: string[]
  calmBadge: string
  pillars: WellnessPillar[]
  helpingMostLine: string
  horizons: Record<OverviewHorizon, OverviewHorizonSlice>
  strainSignal: StrainSignal | null
  triggerPattern: {
    window: string
    detail: string
  }
  wordShift: {
    earlier: string[]
    now: string[]
  }
  personalToolkit: ToolkitItem[]
  patternNudge: PatternNudge | null
  journeys: JourneyChatSession[]
}

/**
 * Build the whole-wellness Overview and multi-chapter Journey list for any
 * of the 3 Progress states (`first_time`, `active`, `rough`).
 */
export function buildProgressV13Model(
  model: ProgressModel,
  story: StoryData,
  checkIns: CheckIn[],
  demoState: ProgressDemoState = 'active',
): WellnessOverviewModel {
  // ── NEGATIVE CASE: ROUGH WEEK (honest downward dip, compassionate pacing) ──────────
  if (demoState === 'rough') {
    const roughSleepJourney: JourneyChatSession = {
      id: 'night-rain-sleep',
      slug: 'night-rain-sleep',
      title: 'Night Rain Sleep',
      flipLabel: 'Restless nights → Gentle recovery',
      phase: 'Mood',
      mood: 'dip',
      chaptersDone: 3,
      totalChapters: 42,
      startScore: 46,
      nowScore: 38,
      targetScore: 76,
      points: [
        { label: 'Ch 1', value: 46, note: 'Steady wind-down' },
        { label: 'Ch 2', value: 49, note: 'Calmer onset' },
        { label: 'Ch 3', value: 42, note: 'Late screens, woke at 3 AM' },
        { label: 'Now', value: 38, note: 'Short sleep 3 nights in a row' },
        { label: 'Next', value: 52, note: 'Gentle 8-min rebound', future: true },
      ],
      topDriver: 'Slow Exhale + Low Rain',
      lastActive: 'Last night',
      recoveryNote: 'Short sleep 3 nights in a row — Aurelia softened Chapter 4 to an 8-minute gentle reset so bedtime stays effortless.',
      nextChapter: {
        number: 4,
        title: 'Gentle Night Reset',
        minutes: 8,
      },
      chapterLog: [
        { number: 1, title: 'Settling a busy evening', shift: 'Calmer onset', minutes: 14 },
        { number: 2, title: 'Warm rain & slower exhale', shift: 'Held steady', minutes: 16 },
        { number: 3, title: 'Late-night racing thoughts', shift: 'Woke early · shorter sleep', minutes: 12, dipped: true },
      ],
      isPrimary: true,
    }

    const roughStressJourney: JourneyChatSession = {
      id: 'unwind-after-work',
      slug: 'dolphins-frequency',
      title: 'Unwind After Work',
      flipLabel: 'High strain → Softening load',
      phase: 'Habit',
      mood: 'dip',
      chaptersDone: 3,
      totalChapters: 5,
      startScore: 61,
      nowScore: 52,
      targetScore: 78,
      points: [
        { label: 'Ch 1', value: 61, note: 'Normal week' },
        { label: 'Ch 2', value: 58, note: 'Back-to-back deadlines' },
        { label: 'Ch 3', value: 50, note: 'Skipped evening break' },
        { label: 'Now', value: 52, note: '3-min reset helped slightly' },
        { label: 'Goal', value: 78, note: 'Steadier evenings', future: true },
      ],
      topDriver: 'Somatic Shoulder Release',
      lastActive: 'Yesterday',
      recoveryNote: 'Back-to-back deadlines raised evening tension — switching next chapter to a light 8-minute decompression.',
      nextChapter: {
        number: 4,
        title: '8-Minute Decompression',
        minutes: 8,
      },
      chapterLog: [
        { number: 1, title: 'Drop out of rush mode', shift: 'Easier transition', minutes: 10 },
        { number: 2, title: 'Three-minute exhale reset', shift: 'Tension lingered', minutes: 11, dipped: true },
        { number: 3, title: 'Heavy deadline evening', shift: 'Still felt wired', minutes: 9, dipped: true },
      ],
    }

    const roughFocusJourney: JourneyChatSession = {
      id: 'morning-clarity',
      slug: 'morning-spark',
      title: 'Morning Clarity',
      flipLabel: 'Fatigued mornings → Light focus',
      phase: 'Mood',
      mood: 'dip',
      chaptersDone: 2,
      totalChapters: 5,
      startScore: 60,
      nowScore: 57,
      targetScore: 78,
      points: [
        { label: 'Ch 1', value: 60, note: 'Clear start' },
        { label: 'Ch 2', value: 55, note: 'Groggy after 5h sleep' },
        { label: 'Now', value: 57, note: 'Gentle daylight helped' },
        { label: 'Goal', value: 78, note: 'Calm clarity', future: true },
      ],
      topDriver: 'Soft Daylight Breath',
      lastActive: '2 days ago',
      recoveryNote: 'After shorter nights, morning energy naturally dips — keeping Chapter 3 to 6 calm minutes.',
      nextChapter: {
        number: 3,
        title: 'Low-Energy Start',
        minutes: 6,
      },
      chapterLog: [
        { number: 1, title: 'Quiet the morning noise', shift: 'Gentle start', minutes: 8 },
        { number: 2, title: 'Low-sleep morning reset', shift: 'Slower focus', minutes: 7, dipped: true },
      ],
    }

    const roughHorizons: Record<OverviewHorizon, OverviewHorizonSlice> = {
      '7d': {
        id: '7d',
        label: '7d',
        headline: 'A heavier week — let’s keep tonight gentle.',
        subline: 'Sleep dipped 3 nights in a row and mid-week tension stayed high.',
        mood: 'dip',
        totalChats: 6,
        points: [
          { label: 'Mon', value: 55, note: 'Started steady' },
          { label: 'Tue', value: 52, note: 'Late workday' },
          { label: 'Wed', value: 46, note: '5h sleep · felt wired' },
          { label: 'Thu', value: 49, note: 'Brief afternoon calm' },
          { label: 'Fri', value: 43, note: 'Peak strain · tense' },
          { label: 'Sat', value: 44, note: 'Resting slowly' },
          { label: 'Now', value: 46, note: 'Recovering gently' },
        ],
        pillarShifts: { sleep: -8, calm: -9, focus: -3 },
      },
      '30d': {
        id: '30d',
        label: '30d',
        headline: 'A dip after a steady month.',
        subline: 'Your earlier gains are still holding — this week simply asked more of you.',
        mood: 'dip',
        totalChats: 11,
        points: [
          { label: 'W1', value: 48, note: 'Early rhythm' },
          { label: 'W2', value: 54, note: 'Stronger sleep' },
          { label: 'W3', value: 57, note: 'Best calm streak' },
          { label: 'W4', value: 51, note: 'Workload climbed' },
          { label: 'Now', value: 46, note: 'Heavy week dip' },
          { label: 'Next', value: 58, note: 'Gentle rebound target', future: true },
        ],
        pillarShifts: { sleep: -6, calm: -7, focus: -2 },
      },
      all: {
        id: 'all',
        label: 'All',
        headline: 'Setbacks are part of real recovery.',
        subline: 'Even with this week’s dip, your baseline sits above where you started.',
        mood: 'dip',
        totalChats: 16,
        points: [
          { label: 'Start', value: 40, note: 'First week' },
          { label: 'M1', value: 50, note: 'Sleep steadied' },
          { label: 'M2', value: 57, note: 'Strongest month' },
          { label: 'Now', value: 46, note: 'Temporary strain dip' },
          { label: 'Goal', value: 76, note: 'Long-term rhythm', future: true },
        ],
        pillarShifts: { sleep: -4, calm: -5, focus: -1 },
      },
    }

    return {
      demoState: 'rough',
      mood: 'dip',
      headline: roughHorizons['7d'].headline,
      subline: roughHorizons['7d'].subline,
      totalChats: 11,
      guidedJourneyCount: 3,
      totalChaptersCompleted: 8,
      exploratoryChatCount: 8,
      exploratoryTopics: ['3 AM wake-up', 'Tense chest', 'Quick pause'],
      calmBadge: 'High strain week',
      pillars: [
        { id: 'sleep', label: 'Sleep', score: 38, delta: -8, note: 'Shorter nights lately' },
        { id: 'calm', label: 'Stress & calm', score: 52, delta: -9, note: 'Higher workday tension' },
        { id: 'focus', label: 'Focus & energy', score: 57, delta: -3, note: 'Slower mornings' },
      ],
      helpingMostLine: 'Short 3-minute exhale resets helped take the edge off even when full chapters felt too long.',
      horizons: roughHorizons,
      strainSignal: {
        headline: 'Heavier load noticed this week',
        detail: 'Sleep dropped 3 nights and you reached for calm twice. Tonight’s chapters are shortened to 8 min.',
        shortenedMinutes: 8,
      },
      triggerPattern: {
        window: 'Wed–Fri nights · after 10 PM',
        detail: 'Late screens and back-to-back calls drove 3 AM wake-ups — gentler wind-downs help break the loop.',
      },
      wordShift: {
        earlier: ['Steady', 'Grounded'],
        now: ['Drained', 'Tense'],
      },
      personalToolkit: [
        {
          id: 'nervous-reset',
          domain: 'calm',
          title: '3-min nervous system reset',
          proof: 'Lowest effort when drained',
          ctaLabel: 'Try 3m',
          feelingId: 'stressed',
          ask: 'I have had a heavy week and feel drained — give me a gentle 3-minute reset.',
        },
        {
          id: 'gentle-sleep',
          domain: 'sleep',
          title: 'Gentle sleep wind-down',
          proof: 'Shortened to 8 min for rough nights',
          ctaLabel: 'Try 8m',
          feelingId: 'sleep',
          ask: 'Sleep has been rough 3 nights in a row — create a soft 8-minute wind-down.',
        },
      ],
      patternNudge: null,
      journeys: [roughSleepJourney, roughStressJourney, roughFocusJourney],
    }
  }

  // ── ACTIVE & FIRST TIME (FIRST TIME renders dedicated onboarding UI in ProgressV13) ──
  const sleepChaptersDone = Math.max(story.chaptersDone, 3)
  const sleepTotal = Math.max(model.totalChapters, sleepChaptersDone + 2)
  const sleepStart = 37
  const sleepNow = 48
  const sleepTarget = Math.round(model.target)
  const sleepDelta = sleepNow - sleepStart

  const sleepJourney: JourneyChatSession = {
    id: 'night-rain-sleep',
    slug: 'night-rain-sleep',
    title: 'Night Rain Sleep',
    flipLabel: 'Restless mind → Deep sleep',
    phase: sleepChaptersDone >= 4 ? 'Habit' : 'Mood',
    mood: 'up',
    chaptersDone: sleepChaptersDone,
    totalChapters: sleepTotal,
    startScore: sleepStart,
    nowScore: sleepNow,
    targetScore: sleepTarget,
    points: [
      { label: 'Start', value: 37, note: 'Took 45 min to fall asleep' },
      { label: 'Ch 1', value: 42, note: 'Calmer evening onset' },
      { label: 'Ch 2', value: 40, note: 'Busy mid-week dip' },
      { label: 'Ch 3', value: 48, note: 'Fewer wake-ups, deeper rest' },
      { label: 'Goal', value: 78, note: 'Steady restorative sleep', future: true },
    ],
    topDriver: story.driver ? story.driver.name : 'Slow Exhale + Warm Rain',
    lastActive: 'Yesterday',
    nextChapter: {
      number: sleepChaptersDone + 1,
      title: 'Deeper Evening Downshift',
      minutes: story.next?.minutes ?? 14,
    },
    chapterLog: [
      { number: 1, title: 'Settling a busy evening', shift: 'Calmer onset', minutes: 14 },
      { number: 2, title: 'Warm rain & slower exhale', shift: 'Small mid-week dip', minutes: 16 },
      { number: 3, title: 'Quiet jaw & shoulder release', shift: 'Fewer wake-ups', minutes: 18 },
      { number: 4, title: 'Holding the wind-down cue', shift: 'Steadier sleep', minutes: 18 },
    ].slice(0, Math.min(sleepChaptersDone, 4)),
    isPrimary: true,
  }

  // Even in default Active mode, include one realistic downward/dip journey so users see
  // how Aurelia handles real-life setbacks empathetically alongside improving journeys.
  const stressJourney: JourneyChatSession = {
    id: 'unwind-after-work',
    slug: 'dolphins-frequency',
    title: 'Unwind After Work',
    flipLabel: 'Wired → Grounded evening',
    phase: 'Habit',
    mood: 'dip',
    chaptersDone: 3,
    totalChapters: 5,
    startScore: 61,
    nowScore: 53,
    targetScore: 78,
    points: [
      { label: 'Start', value: 61, note: 'Steady evening baseline' },
      { label: 'Ch 1', value: 64, note: 'Shoulders dropped faster' },
      { label: 'Ch 2', value: 58, note: 'Heavy sprint deadlines began' },
      { label: 'Ch 3', value: 53, note: 'Evening tension dipped · skipped break' },
      { label: 'Goal', value: 78, note: 'Effortless downshift', future: true },
    ],
    topDriver: 'Somatic Shoulder Release',
    lastActive: 'Yesterday',
    recoveryNote:
      'A heavy deadline stretch pulled evening calm down. We shortened Chapter 4 to an 8-min gentle decompression so restarting feels light.',
    nextChapter: {
      number: 4,
      title: '8-Minute Decompression',
      minutes: 8,
    },
    chapterLog: [
      { number: 1, title: 'Drop out of rush mode', shift: 'Lower evening tension', minutes: 10 },
      { number: 2, title: 'Three-minute exhale reset', shift: 'Late calls · tension lingered', minutes: 11, dipped: true },
      { number: 3, title: 'Heavy deadline evening', shift: 'Felt wired · shortened next step', minutes: 9, dipped: true },
    ],
  }

  const focusJourney: JourneyChatSession = {
    id: 'morning-clarity',
    slug: 'morning-spark',
    title: 'Morning Clarity',
    flipLabel: 'Scattered start → Steady focus',
    phase: 'Mood',
    mood: 'up',
    chaptersDone: 2,
    totalChapters: 5,
    startScore: 56,
    nowScore: 65,
    targetScore: 80,
    points: [
      { label: 'Start', value: 56, note: 'Jumpy mornings' },
      { label: 'Ch 1', value: 62, note: 'Cleaner first hour' },
      { label: 'Ch 2', value: 65, note: 'Stayed with one task' },
      { label: 'Goal', value: 80, note: 'Calm sustained focus', future: true },
    ],
    topDriver: 'Box Breathing + Soft Daylight',
    lastActive: '3 days ago',
    nextChapter: {
      number: 3,
      title: 'Single-Task Anchor',
      minutes: 9,
    },
    chapterLog: [
      { number: 1, title: 'Quiet the morning noise', shift: 'Cleaner start', minutes: 8 },
      { number: 2, title: 'One thing at a time', shift: 'Longer focus', minutes: 9 },
    ],
  }

  const journeys = demoState === 'first_time' ? [] : [sleepJourney, stressJourney, focusJourney]
  const totalChaptersCompleted = journeys.reduce((sum, j) => sum + j.chaptersDone, 0)
  const exploratoryChatCount = demoState === 'first_time' ? 0 : 6
  const totalChats = journeys.length + exploratoryChatCount

  const calmCount = checkIns.filter((c) => c.mood >= 4).length
  const calmBadge = checkIns.length >= 2 ? `${Math.round((calmCount / checkIns.length) * 100)}% calmer` : '82% calmer'

  const pillars: WellnessPillar[] = [
    { id: 'sleep', label: 'Sleep', score: sleepNow, delta: sleepDelta, note: '~12m faster sleep onset' },
    { id: 'calm', label: 'Stress & calm', score: stressJourney.nowScore, delta: -8, note: 'Dipped during deadline week' },
    { id: 'focus', label: 'Focus & energy', score: focusJourney.nowScore, delta: 9, note: 'Longer morning focus' },
  ]

  const horizons: Record<OverviewHorizon, OverviewHorizonSlice> = {
    '7d': {
      id: '7d',
      label: '7d',
      headline: 'Calmer evenings this week.',
      subline: 'Small mid-week dip on Wednesday, followed by your steadiest weekend.',
      mood: 'up',
      totalChats: 5,
      points: [
        { label: 'Mon', value: 53, note: 'Calm start' },
        { label: 'Tue', value: 55, note: 'Smooth evening' },
        { label: 'Wed', value: 50, note: 'Heavy meeting day dip' },
        { label: 'Thu', value: 54, note: '3-min reset helped' },
        { label: 'Fri', value: 57, note: 'Deep rain sleep' },
        { label: 'Sat', value: 59, note: 'Rested morning' },
        { label: 'Now', value: 59, note: 'Holding steady' },
      ],
      pillarShifts: { sleep: 5, calm: -5, focus: 3 },
    },
    '30d': {
      id: '30d',
      label: '30d',
      headline: 'Steadier nights, one tense workweek.',
      subline: 'Synthesised from 3 multi-chapter journeys and 6 quick chats.',
      mood: 'up',
      totalChats: 9,
      points: [
        { label: 'W1', value: 46, note: 'Starting baseline' },
        { label: 'W2', value: 52, note: 'First sleep chapters' },
        { label: 'W3', value: 49, note: 'Busy travel week dip' },
        { label: 'W4', value: 56, note: 'Evening rhythm clicked' },
        { label: 'Now', value: 59, note: 'Steadier overall' },
        { label: 'Goal', value: 78, note: 'Target comfort zone', future: true },
      ],
      pillarShifts: { sleep: sleepDelta, calm: -8, focus: 9 },
    },
    all: {
      id: 'all',
      label: 'All',
      headline: 'Building steadier ground.',
      subline: 'Across 3 guided journeys and 11 quick chats since you began.',
      mood: 'up',
      totalChats: 14,
      points: [
        { label: 'Start', value: 41, note: 'First check-in' },
        { label: 'M1', value: 49, note: 'Sleep onset improved' },
        { label: 'M2', value: 47, note: 'High-stress stretch' },
        { label: 'M3', value: 55, note: 'Evening habit formed' },
        { label: 'Now', value: 59, note: 'Real resilience shift' },
        { label: 'Goal', value: 78, note: 'Self-guided skill', future: true },
      ],
      pillarShifts: { sleep: sleepDelta + 4, calm: 6, focus: 12 },
    },
  }

  return {
    demoState,
    mood: 'up',
    headline: horizons['30d'].headline,
    subline: horizons['30d'].subline,
    totalChats,
    guidedJourneyCount: journeys.length,
    totalChaptersCompleted,
    exploratoryChatCount,
    exploratoryTopics: ['3-min calm', 'Rain focus', 'Afternoon reset'],
    calmBadge,
    pillars,
    helpingMostLine: `${sleepJourney.topDriver} and gentle exhale pacing consistently settle you fastest across 4 different chats.`,
    horizons,
    strainSignal: null,
    triggerPattern: {
      window: 'Tue–Thu evenings · 8–10 PM',
      detail: 'Most tense chats land after heavy workdays — short resets settle you within 10 min.',
    },
    wordShift: {
      earlier: ['Restless', 'Wired'],
      now: ['Steadier', 'Lighter'],
    },
    personalToolkit: [
      {
        id: 'slow-exhale',
        domain: 'calm',
        title: 'Slow exhale breathwork',
        proof: 'Helped in 5 of 6 chats',
        ctaLabel: 'Try 3m',
        feelingId: 'breathe',
        ask: 'Three minutes of slow exhale breathwork to settle my nervous system.',
      },
      {
        id: 'warm-rain-bed',
        domain: 'sleep',
        title: 'Warm rain + 432Hz bed',
        proof: 'Fastest evening downshift',
        ctaLabel: 'Try 5m',
        feelingId: 'sleep_card',
        ask: 'Five minutes of warm rain and 432Hz soundscape to help me wind down.',
      },
    ],
    patternNudge: {
      id: 'afternoon-focus-nudge',
      topic: 'afternoon focus',
      occurrences: 3,
      headline: 'Afternoon focus came up 3× this week',
      detail: 'Turn those quick resets into a gentle 5-chapter journey?',
      feelingId: 'focus',
      ask: 'Turn my afternoon focus resets into a gentle 5-chapter journey.',
    },
    journeys,
  }
}
