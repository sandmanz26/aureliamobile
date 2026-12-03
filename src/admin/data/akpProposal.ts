/**
 * Admin → AI brain → AKP proposal (U174, J232). The business owner asked to
 * simplify the AKP system (docs/briefs/2026-12-02-akp-simplification.md);
 * the product owner asked for a proposal first, with the existing system
 * unchanged. This file is that proposal as data: nothing here changes an
 * AKP, a family or a build step. Counts are read from coreAkps() (the
 * catalogue as of 1.0, 3,106, frozen since U184 so this history stays true
 * when AKPs are imported) and the 16 steps from sessionBuilder.ts.
 *
 * Pure: no React, deterministic.
 */

import { coreAkps, FAMILY, type AkpFamily } from './akps'
import { CASCADE } from './sessionBuilder'

export type ProposedFunction = 'wellness' | 'product' | 'business' | 'brand'
export type ProposedLayer = 'Outcome' | 'Mechanism' | 'Method' | 'Technique' | 'Skill'
export type MediaTag = 'script' | 'voice' | 'music' | 'image' | 'video'

export const PROPOSED_FUNCTIONS: { id: ProposedFunction; name: string; holds: string }[] = [
  { id: 'wellness', name: 'Wellness', holds: 'How a person moves from a bad state to a good one: StateFlips and the methods, techniques and skills that move them, in any media.' },
  { id: 'product', name: 'Product', holds: 'How the app itself helps: flows, nudges and screens that keep a person going, read against who the person is.' },
  { id: 'business', name: 'Business', holds: 'How the company earns: funnel stages, channels, pricing, retention levers and the Buyer StateFlips behind them.' },
  { id: 'brand', name: 'Brand', holds: 'How people hear about us and come to trust us: campaign goals, messages, stories and channels.' },
]

export const PROPOSED_LAYERS: { id: ProposedLayer; plain: string }[] = [
  { id: 'Outcome', plain: 'The good state we aim at (a StateFlip or a step of one)' },
  { id: 'Mechanism', plain: 'Why it works: the change inside the person' },
  { id: 'Method', plain: 'The approach we take' },
  { id: 'Technique', plain: 'One concrete move, in one media' },
  { id: 'Skill', plain: 'What the person can do on their own after' },
]

/** The 1.0 snapshot (U174): the catalogue proposal 1.0 was written against; coreAkps() is frozen there (U184). */
export const SNAPSHOT_1_0_TOTAL = 3106

export type ProposalGroup = 'wellness' | 'product' | 'business' | 'brand' | 'analysis'
/** The business owner's colours on the AKPs screenshot: wellness red, product blue. */
export const GROUP_FILL: Record<ProposalGroup, string> = {
  wellness: 'var(--color-adm-critical)',
  product: 'var(--color-adm-s1)',
  business: 'var(--color-adm-s4)',
  brand: 'var(--color-adm-s3)',
  analysis: 'var(--color-adm-gold)',
}
export const GROUP_NAME: Record<ProposalGroup, string> = { wellness: 'Wellness', product: 'Product', business: 'Business', brand: 'Brand', analysis: 'Analysis' }

export const MEDIA_TAGS: MediaTag[] = ['script', 'voice', 'music', 'image', 'video']

/** The one universal AKP shape: eight fields every function fills the same way. */
export const UNIVERSAL_FIELDS: { field: string; plain: string; example: string }[] = [
  { field: 'id', plain: 'FUNCTION-LAYER-NUMBER', example: 'WL-MET-001' },
  { field: 'function', plain: 'Wellness, Product, Business or Brand', example: 'Wellness' },
  { field: 'layer', plain: 'Outcome, Mechanism, Method, Technique or Skill', example: 'Method' },
  { field: 'name', plain: 'Plain English, 4 words or fewer', example: 'Longer out-breath' },
  { field: 'role', plain: 'What it does, one sentence', example: 'Slows the body down before sleep.' },
  { field: 'transition', plain: 'From → to (the StateFlip it serves)', example: 'Racing thoughts → mental stillness' },
  { field: 'signal', plain: 'How we see that it worked', example: 'Minutes to fall asleep, next morning check-in' },
  { field: 'example', plain: 'One real line or use', example: '“Breathe in for four… and out for six.”' },
]

/** Optional fields: kept, but nothing breaks without them. */
export const OPTIONAL_FIELDS: { field: string; plain: string }[] = [
  { field: 'media', plain: 'script, voice, music, image or video: only on Technique AKPs that live in one media' },
  { field: 'legacy_id', plain: 'The id it has today (WS-C1-01, PR-UO1 …), so nothing is lost' },
  { field: 'principle / notes', plain: 'The source or reasoning, for people; the AI does not need it to work' },
]

export interface FamilyHome {
  family: AkpFamily
  /** The business owner's colour grouping on the AKPs page (2 Dec). */
  group: ProposalGroup
  home: string
  how: string
}

export const FAMILY_HOMES: FamilyHome[] = [
  { family: 'goal', group: 'wellness', home: 'Wellness · Outcome layer', how: 'The 125 StateFlips and their X / Y / Z steps become one StateFlip object (domain_type wellness).' },
  { family: 'script', group: 'wellness', home: 'Wellness · Method / Technique / Skill', how: 'Concepts, skills, habits and frameworks keep their meaning; bars and elements become the script’s plan, not AKPs. Media tag: script.' },
  { family: 'voice', group: 'wellness', home: 'Wellness · Technique, media voice', how: 'Timbre, pace, warmth … become voice settings on a Technique.' },
  { family: 'music', group: 'wellness', home: 'Wellness · Technique, media music', how: 'Their own outcomes and mechanisms fold into Wellness’s; the rest are music Techniques.' },
  { family: 'image', group: 'wellness', home: 'Wellness · Technique, media image', how: 'As music: one Wellness tree, image as a tag.' },
  { family: 'video', group: 'wellness', home: 'Wellness · Technique, media video', how: 'As music: one Wellness tree, video as a tag.' },
  { family: 'product', group: 'product', home: 'Product', how: 'UX outcomes, mechanisms, flows and techniques map onto the five layers.' },
  { family: 'identity', group: 'product', home: 'Person context (not AKPs)', how: 'The Grand 12 and Light dimensions become the fields of a person’s profile that every function reads.' },
  { family: 'business', group: 'business', home: 'Business', how: 'Funnel stages become Buyer StateFlips (Outcome); levers, pricing and objection handlers become Methods and Techniques.' },
  { family: 'brand', group: 'brand', home: 'Brand (Marketing inside, to decide)', how: 'Campaign goals → Outcome; levers → Mechanism; strategies → Method; tactical units and story arcs → Technique.' },
  { family: 'analysis', group: 'analysis', home: 'Analysis engine (signals, not AKPs)', how: 'Check-in markers become the signal definitions the engine reads; the maths runs for all four functions.' },
]

export interface FamilyRow extends FamilyHome {
  label: string
  count: number
  /** Distinct layers (dimensions) the family uses today. */
  layers: number
}

export function familyRows(): FamilyRow[] {
  const as = coreAkps()
  return FAMILY_HOMES.map((h) => {
    const mine = as.filter((a) => a.family === h.family)
    return { ...h, label: FAMILY[h.family].label, count: mine.length, layers: new Set(mine.map((a) => a.layer)).size }
  })
}

export interface Today {
  total: number
  families: number
  layers: number
  steps: number
}

export function today(): Today {
  const as = coreAkps()
  return {
    total: as.length,
    families: Object.keys(FAMILY).length,
    layers: new Set(as.map((a) => `${a.family}|${a.layer}`)).size,
    steps: CASCADE.length,
  }
}

/** 16 → 8: every one of today's steps lands in exactly one new step. */
export interface NewStep {
  n: number
  name: string
  plain: string
  from: number[]
  /** What the model now does itself, so nobody hand-builds it. */
  aiDoes: string
}

export const NEW_STEPS: NewStep[] = [
  { n: 1, name: 'Understand the person', plain: 'Read their profile, check-ins and today’s sentence.', from: [3], aiDoes: 'Reads the person context directly; no separate profile matching.' },
  { n: 2, name: 'Pick StateFlip and step', plain: 'Which bad → good, and where on it (X, Y or Z) they are now.', from: [2, 4], aiDoes: 'Chooses the objective and theme from the StateFlip itself.' },
  { n: 3, name: 'Choose AKPs', plain: 'Retrieve the few Methods and Techniques that fit this person and step.', from: [5, 6, 7], aiDoes: 'One search over one library instead of three libraries.' },
  { n: 4, name: 'Plan the chapter', plain: 'Length, arc and the order of parts.', from: [1, 8], aiDoes: 'Sets length and arc together as one structured plan.' },
  { n: 5, name: 'Write the script', plain: 'Synopsis, style, outline, voices and setting in one structured call.', from: [10, 11, 12, 13, 14, 15, 16], aiDoes: 'Characters, worldbuilding and metaphors come from the brief and examples, in the same call.' },
  { n: 6, name: 'Produce media', plain: 'Voice, music, image and video from the script.', from: [], aiDoes: 'Each media model gets the script plus the Technique AKPs tagged for it.' },
  { n: 7, name: 'Check safety and quality', plain: 'A second model scores fit, safety and tone before anyone hears it.', from: [9], aiDoes: 'Alignment scoring becomes an automatic check with a pass mark.' },
  { n: 8, name: 'Check in and learn', plain: 'Ask how they feel; Analysis updates which AKPs worked.', from: [], aiDoes: 'The context loop becomes data: every check-in improves the next choice.' },
]

/** Real AKPs from the catalogue, re-expressed in the universal shape (our draft wording). */
export interface Reexpressed {
  legacyId: string
  fn: ProposedFunction
  layer: ProposedLayer
  media?: MediaTag
  transition: string
  example: string
}

/** The AKP both proposal pages re-express field by field. */
export const EXAMPLE_ID = 'WS-C1-01'

/** "10, 11 … 16" → "10–16"; anything not contiguous stays a list. */
export function spanOf(ns: number[]) {
  if (ns.length > 2 && ns.every((x, i) => i === 0 || x === ns[i - 1] + 1)) return `${ns[0]}–${ns[ns.length - 1]}`
  return ns.join(', ')
}

export const EXAMPLES: Reexpressed[] = [
  { legacyId: 'WG-MEN-01', fn: 'wellness', layer: 'Outcome', transition: 'Racing thoughts at night → mental stillness', example: 'The StateFlip a sleep journey aims at.' },
  { legacyId: 'WS-C1-01', fn: 'wellness', layer: 'Method', media: 'script', transition: 'Instability → grounding', example: 'A chapter that starts by feeling the weight of the body on the bed.' },
  { legacyId: 'WN-TB01', fn: 'wellness', layer: 'Technique', media: 'voice', transition: 'Tense → settled', example: 'Narrator in a low, warm voice for a bedtime chapter.' },
  { legacyId: 'PR-UO1', fn: 'product', layer: 'Outcome', transition: 'Overloaded → at ease in the app', example: 'One clear button after a chapter instead of three.' },
  { legacyId: 'PR-UO2', fn: 'product', layer: 'Outcome', transition: 'Distracted → absorbed', example: 'No banners or counters while a chapter plays.' },
  { legacyId: 'BZ-FS02', fn: 'business', layer: 'Outcome', transition: 'Visitor → has heard a session', example: 'A first chapter plays before sign-in.' },
  { legacyId: 'BZ-FS03', fn: 'business', layer: 'Outcome', transition: 'Curious → finished their own session', example: 'The first build is free.' },
  { legacyId: 'BR-CG005', fn: 'brand', layer: 'Outcome', transition: 'Sceptical → willing to try', example: 'An ad that plays a short clip of a real chapter.' },
  { legacyId: 'BR-CG006', fn: 'brand', layer: 'Outcome', transition: 'Trying → paying', example: 'A retreat landing page with one clear sign-up.' },
]
