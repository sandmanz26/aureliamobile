/**
 * The AI brain's public API for the consumer app (U260, J349). Design v10
 * (part 2) imports the seven approved features' model side from here, never
 * from the admin pages. Every module is pure and tested
 * (src/admin/data/approvedFeatures.test.ts); none calls a network.
 *
 * Import lazily from a screen (`await import('../brain')`): the plans and the
 * contraindication list read the AKP catalogue, which is large.
 */
export { matchBrief, clarifyOptions, type BriefMatch, type FlipOption } from '../admin/data/briefMatch'
export { flipChapterPlan, planSummaries, PLAN_TEMPLATES, PLANNED_FLIP_IDS, hasPlan, type PlanTemplate, type BadStateInput } from '../admin/data/flipPlans'
// Option B (U296): bad states. A plan for { flipId, severity, trigger }, and each StateFlip's difficulty, bands and triggers.
export { planForBadState, badStateRepetition, type BadStatePlan, type BadStateRequest } from '../admin/data/badStatePlan'
export { flipProfile, badStateProfile, CALIBRATED_IDS, DIFFICULTY_TEXT, type StateFlipProfile, type BadStateProfile, type SeverityBand, type Trigger, type Difficulty } from '../admin/data/badStates'
export { screenBrief, screenBriefV11, INDIRECT_PATTERNS, helpRoute, contraindicationsOf, isContraindicated, CONDITIONS, type Screen, type Condition, type HelpRoute } from '../admin/data/safetyScreen'
export { buildFirstChapter, fallbackChapter, fallbackChapters, firstChapterTiming, FIRST_QUESTIONS, FIRST_CHAPTER_BUDGET_SECONDS, type FirstAnswers, type FirstResult, type FirstChapter } from '../admin/data/firstChapter'
export { steer, CHECK_IN_ITEM, CHANGE_LABEL, STEER_RULES, type CheckIn, type Steer, type SteerChange, type NextChapter } from '../admin/data/checkInSteer'
export { pacingPlan, chapterLength, catchUp, reminderFor, PACING_MODES, type PacingMode, type ReminderInput, type Reminder } from '../admin/data/pacing'
export { monthlyRecap, recapFromPlan, type PlayedChapter, type Recap, type RecapCard } from '../admin/data/wrapped'
export { recommendFromPlan, INSIGHT_PLAN, type PlanRecommendation } from '../chat/proactive'
// Design v10 (U261): helpers that only combine the exports above.
export { sessionCautions, exampleRecap, planOutline, planLead, akpName, type SessionCaution } from './appHelpers'
// Data sources (U299): the registry, the unified signals, consent and the decisions from signals.
export { signalsForPerson, decideFromSignals, assertNoDiagnosis, SIGNAL_RULES, consentTransition, usableReadings, CONSENT_STATES, DATA_SOURCES, appSources, approvedSources, isNativeOnly, PRIVACY_PROMISE, SIGNALS, resolveReadings, type SourcePayloads, type Decision, type SignalInput, type Insight, type ConsentMap, type ConsentState, type DataSource, type Reading } from './dataSignals'
