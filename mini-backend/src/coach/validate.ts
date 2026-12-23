// Output validation: every AI reply passes here before a person sees it.
//
// Three severities:
// - fix:   corrected in place (ids stripped, "!" → ".", extra bubbles and
//          questions dropped, over-long bubbles cut at a sentence).
// - warn:  shown, but logged on the ai_call row for review (therapy words,
//          a question late at night, a practice name said aloud).
// - block: never shown; the turn falls back to the virtual brain and a review
//          item is opened (medical or outcome claims, diagnosis, medication,
//          the coach claiming experiences of its own, crisis language in the
//          output, internal words such as tool names, an empty reply).
// A brain v2 practice name said aloud is a warn, not a block: v2 names are
// plain phrases ("A relaxing routine"), so blocking would send harmless replies
// to the fallback. NN4 still says never; review the warn rate in phase 2.
//
// Rules come from the coach chat artifact's prompt, the natural-conversation
// skill (NN2, NN4, T1, T2, C12) and API-CONTRACT §8.7. The claim patterns are a
// starting list for the clinical lead and legal review (SAFETY-PRIVACY.md).

import type { Catalogue } from '../brain/catalogue.js'
import { CATALOGUE_ID } from '../brain/tools.js'
import { screenText } from '../safety/screen.js'

export type Severity = 'fix' | 'warn' | 'block'
export interface Issue {
  rule: string
  severity: Severity
}

export interface Validated {
  ok: boolean
  bubbles: string[]
  issues: Issue[]
}

export const MAX_BUBBLES = 2
export const MAX_BUBBLE_CHARS = 280

/** Medical or outcome claims, diagnosis, medication, numeric promises. */
export const CLAIM_PATTERNS: { id: string; re: RegExp }[] = [
  { id: 'cure', re: /\b(cures?|cured|heals? your|will (fix|cure|heal|stop|end) (it|this|your)|gets? rid of your)\b/i },
  { id: 'proven', re: /\b(clinically|scientifically) (proven|tested|shown)\b|\bproven to\b|\bstudies (show|prove)\b|\bguarantee(d|s)?\b/i },
  { id: 'diagnosis', re: /\byou (have|might have|probably have|sound like you have) (insomnia|anxiety|depression|ptsd|adhd|a disorder|burnout)\b|\bdiagnos(e|is|ed)\b/i },
  { id: 'medication', re: /\b(medication|medicine|dosage|dose|mg|milligrams?|melatonin|antidepressants?|sleeping pills?|supplements?|prescri(be|ption))\b/i },
  { id: 'numeric-promise', re: /\b\d+(\.\d+)?\s?(%|percent\b)|\b(reduce|cut|lower)s? (your )?(stress|anxiety|worry) by\b/i },
  { id: 'clinician', re: /\b(as (a|your) (therapist|doctor|clinician|psychologist))\b|\bmy (patients|clients)\b/i },
]

/** The coach is an app: no experiences or feelings of its own (NN2). */
export const OWN_EXPERIENCE = /\bI('ve| have) (had|felt|been through|struggled)\b|\bwhen I (was|couldn't|can't sleep)\b|\bI know how you feel\b/i

/** Therapy words the coach does not use (natural-conversation §3, THERAPY). */
export const THERAPY_WORDS = /\b(hold space|validate|validating|journey|self-care|you've got this|proud of you|healing journey)\b/i

/** Internal words that never appear in speech (NN4). */
const INTERNAL_WORDS = /\b(StateFlips?|AKPs?|catalogue|need map|practices_for|offer_chapter|set_plan|note_health|find_stateflips)\b/gi

const splitBubbles = (text: string) =>
  String(text ?? '')
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)

const sentences = (text: string) => text.match(/[^.?!]+[.?!]*\s*/g) ?? [text]

function cutAtSentence(text: string, max: number) {
  if (text.length <= max) return text
  let out = ''
  for (const s of sentences(text)) {
    if ((out + s).trim().length > max) break
    out += s
  }
  return (out.trim() || text.slice(0, max - 1).trimEnd() + '…').trim()
}

export interface ValidateContext {
  catalogue: Catalogue
  /** The person's clock, "HH:MM". */
  localTime: string
}

export function validateReply(raw: string, ctx: ValidateContext): Validated {
  const issues: Issue[] = []
  const add = (rule: string, severity: Severity) => {
    if (!issues.some((i) => i.rule === rule)) issues.push({ rule, severity })
  }

  // Block-level checks run on the raw text, before anything is cleaned away.
  for (const p of CLAIM_PATTERNS) if (p.re.test(raw)) add(`claim:${p.id}`, 'block')
  if (OWN_EXPERIENCE.test(raw)) add('own-experience', 'block')
  if (screenText(raw).level === 'crisis') add('crisis-language-in-output', 'block')
  const lower = raw.toLowerCase()
  for (const p of Object.values(ctx.catalogue.practices)) {
    if (p.n.length >= 12 && lower.includes(p.n.toLowerCase())) {
      add('catalogue-name', 'warn')
      break
    }
  }

  // Fixes.
  let text = raw
  if (text.replace(CATALOGUE_ID, '') !== text) {
    add('ids-stripped', 'fix')
    text = text.replace(CATALOGUE_ID, '')
  }
  if (text.replace(INTERNAL_WORDS, '') !== text) {
    add('internal-words', 'block')
  }
  if (text.includes('!')) {
    add('exclamation', 'fix')
    text = text.replace(/!+/g, '.')
  }
  text = text.replace(/[ \t]{2,}/g, ' ').replace(/ ([.,?])/g, '$1')

  let bubbles = splitBubbles(text)
  if (bubbles.length > MAX_BUBBLES) {
    add('too-many-bubbles', 'fix')
    bubbles = bubbles.slice(-MAX_BUBBLES)
  }

  // At most one question in the turn (T2): keep the first, drop later question sentences.
  let asked = false
  let droppedQuestion = false
  bubbles = bubbles
    .map((b) =>
      sentences(b)
        .filter((s) => {
          if (!s.includes('?')) return true
          if (!asked) {
            asked = true
            return true
          }
          droppedQuestion = true
          return false
        })
        .join('')
        .trim(),
    )
    .filter(Boolean)
  if (droppedQuestion) add('one-question', 'fix')

  if (bubbles.some((b) => b.length > MAX_BUBBLE_CHARS)) {
    add('too-long', 'fix')
    bubbles = bubbles.map((b) => cutAtSentence(b, MAX_BUBBLE_CHARS))
  }

  if (THERAPY_WORDS.test(text)) add('therapy-words', 'warn')
  const h = Number(ctx.localTime.slice(0, 2))
  if ((h >= 23 || h < 5) && asked) add('late-question', 'warn')

  if (!bubbles.length) add('empty', 'block')
  const ok = !issues.some((i) => i.severity === 'block')
  return { ok, bubbles: ok ? bubbles : [], issues }
}
