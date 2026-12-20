/**
 * The business owner's naming rules (his answers of 1 Dec, rule 7: "plain
 * English, no abbreviations in Name, singular noun/phrase, max 4 words"; and
 * the universal convention of 3 Dec: one language, the same way in every
 * function), as checks, and a deterministic shortener that writes a name that
 * keeps them. Pure: strings in, strings out. Nothing here reads the catalogue.
 */

import { NAME_MAX_WORDS, nameOk } from '../../data/akpUniversal'

export type NameRule = 'words' | 'symbols' | 'casing' | 'abbreviation' | 'duplicate'

export const NAME_RULES: { id: NameRule; title: string; check: string; fix: string }[] = [
  { id: 'words', title: `${NAME_MAX_WORDS} words or fewer`, check: `More than ${NAME_MAX_WORDS} words, counted on spaces.`, fix: 'Keep the head phrase: the words before the first “for”, “on”, “with”, “at”…; drop “the”, “a”, “of”, “and”; drop text in brackets; if still long, keep the first words and the head noun at the end.' },
  { id: 'symbols', title: 'Plain English, no symbols', check: 'An arrow (→), a times sign (×), a middle dot (·) or curly quotes in the name.', fix: '“A → B” becomes “A to B”; × becomes “by”; quotes and dots are removed.' },
  { id: 'casing', title: 'One casing: sentence case', check: 'Title Case: every word of four letters or more starts with a capital (at least two such words).', fix: 'Sentence case: a capital on the first word only. Names with inner capitals (TheraGPS, B2B) and acronyms keep theirs.' },
  { id: 'abbreviation', title: 'No abbreviations', check: 'A known abbreviation (CTA, FAQ, LTV, CAC, HRV, FOMO…) or one in brackets after its own long form.', fix: 'Written out from a fixed list, or the bracket is dropped when the long form is already there. Method names (MBSR, EMDR) and units (BPM) stay.' },
  { id: 'duplicate', title: 'Unique inside its dimension', check: 'The same name, ignoring case, twice in one dimension.', fix: 'The first in catalogue order keeps it; the next gets a word from its own bracket, layer or wording, or a number as the last resort.' },
]

/** Written out: abbreviations that have a short plain form. Others (method names, units) stay. */
export const ABBREVIATIONS: Record<string, string> = {
  CTA: 'call to action',
  FAQ: 'questions',
  LTV: 'lifetime value',
  CAC: 'acquisition cost',
  HRV: 'heart rate variability',
  FOMO: 'fear of missing out',
  DM: 'direct message',
  ESOV: 'share of voice',
  CEP: 'entry point',
  OTT: 'streaming',
  CTV: 'connected TV',
  UX: 'experience',
  HR: 'people team',
}

const WEAK = new Set(['lack', 'loss', 'fear', 'answer', 'absence', 'sense', 'need', 'out', 'trouble', 'difficulty', 'struggle', 'feeling', 'feelings', 'cycle', 'pattern', 'patterns'])
const STOP = new Set(['a', 'an', 'the', 'of', 'and', 'or', 'your', 'their', 'its', 'that', 'this', 'is', 'are', 'be', 'than', 'very', 'you', 'our', 'my'])
const PREPS = new Set(['at', 'for', 'with', 'on', 'in', 'of', 'to', 'from', 'during', 'before', 'after', 'while', 'when', 'by', 'into', 'via', 'through', 'using', 'against', 'across', 'without', 'within', 'under', 'over', 'around', 'as', 'per'])

export const SYMBOL_RE = /[→×·“”]/
const words = (s: string) => s.split(/\s+/).filter(Boolean)

export function isTitleCase(name: string): boolean {
  const long = words(name).filter((w) => /^[A-Za-z][a-z]{3,}/.test(w) && !/[a-z][A-Z]/.test(w) && !PROPER.has(w.replace(/[^A-Za-z]/g, '')))
  return long.length >= 2 && long.every((w) => /^[A-Z]/.test(w))
}

export function abbreviationsIn(name: string): string[] {
  const out: string[] = []
  for (const t of name.split(/[\s()/,:]+/)) if (ABBREVIATIONS[t.replace(/s$/, '')]) out.push(t)
  if (/\(([A-Z]{2,6})\)/.test(name)) out.push(/\(([A-Z]{2,6})\)/.exec(name)![1])
  return [...new Set(out)]
}

/** Every rule a name breaks, before duplicates (those need the dimension). */
export function brokenRules(name: string): NameRule[] {
  const out: NameRule[] = []
  if (!nameOk(name)) out.push('words')
  if (SYMBOL_RE.test(name)) out.push('symbols')
  if (isTitleCase(name)) out.push('casing')
  if (abbreviationsIn(name).length) out.push('abbreviation')
  return out
}

/** Text in brackets (returned) and the rest with symbols, abbreviations and punctuation made plain. */
export function clean(text: string): { main: string; extra: string } {
  const extra: string[] = []
  let s = text
    .replace(/[“”]/g, '')
    .replace(/–/g, '-')
    .replace(/\s*·\s*/g, ' ')
    .replace(/\s+&\s+/g, ' and ')
    .replace(/\s*→\s*/g, ' to ')
    .replace(/\s*×\s*/g, ' by ')
    .replace(/\s+\/\s+/g, ' or ')
    .replace(/([A-Za-z])\/([A-Za-z])/g, '$1 or $2')
  // Brackets: drop them (nested ones too), keep their words for collisions.
  for (let i = 0; i < 3 && /\([^()]*\)/.test(s); i++) s = s.replace(/\(([^()]*)\)/g, (_m, inner: string) => (extra.push(inner), ' '))
  s = s.replace(/[()]/g, ' ')
  s = s
    .split(/(\s+)/)
    .map((t) => {
      const core = t.replace(/[,.:;]$/, '')
      const plural = core.endsWith('s') && ABBREVIATIONS[core.slice(0, -1)]
      const full = ABBREVIATIONS[core] ?? (plural ? `${plural}s` : undefined)
      return full ? t.replace(core, full) : t
    })
    .join('')
  return { main: words(s).join(' '), extra: words(extra.join(' ')).join(' ') }
}

const bare = (w: string) => w.toLowerCase().replace(/[^a-z0-9-]/g, '')
const isStop = (w: string) => STOP.has(bare(w))
const isPrep = (w: string) => PREPS.has(bare(w))
const trimEnd = (ws: string[]) => {
  const out = [...ws]
  while (out.length > 1 && (isStop(out[out.length - 1]) || isPrep(out[out.length - 1]))) out.pop()
  out[out.length - 1] = out[out.length - 1].replace(/[,:;.]$/, '')
  return out
}

/**
 * The words of a name in at most `max` words. Deterministic:
 *   1. fits already → as it is;
 *   2. a comma or colon after a short lead → the lead and the rest shortened;
 *   3. the head phrase before the first preposition, if it fits;
 *   4. stop-words dropped;
 *   5. the first words and the head noun (the last word).
 */
export function shortWords(text: string, max: number): string[] {
  const w = words(text)
  if (w.length <= max) return trimEnd(w.length ? w : ['Unnamed'])
  const p = w.findIndex((t, i) => i > 0 && isPrep(t))
  let head = p > 0 ? w.slice(0, p) : w
  const and = head.findIndex((t, i) => i > 0 && bare(t) === 'and')
  if (and > 0) head = head.slice(0, and)
  // "Lack of trust", "Answer to doubt": a weak first word keeps its preposition and the noun after it.
  if (head.length === 1 && p === 1 && WEAK.has(bare(head[0]))) {
    const tail = w.slice(2)
    const end = tail.findIndex((t, i) => i > 0 && (isPrep(t) || /^(and|or|is|are|was|it)$/.test(bare(t)) || /,$/.test(tail[i - 1])))
    const np = (end > 0 ? tail.slice(0, end) : tail).filter((t) => !isStop(t))
    const noun = np.length ? np[np.length - 1].replace(/[,:;.]$/, '') : ''
    if (noun) {
      if (max >= 3) return [head[0], w[1], noun]
      return /^(lack|absence|loss)$/.test(bare(head[0])) ? ['No', noun] : [head[0], noun].slice(0, max)
    }
  }
  if (head.length <= max) return trimEnd(head)
  const lean = head.filter((t, i) => i === 0 || !isStop(t))
  if (lean.length <= max) return trimEnd(lean)
  return trimEnd([...lean.slice(0, max - 1), lean[lean.length - 1]])
}

/** Longer readings of the same name, for collisions: the head phrase plus its first preposition and next words. */
export function longerReadings(text: string, max: number): string[][] {
  const w = words(text)
  const p = w.findIndex((t, i) => i > 0 && isPrep(t))
  if (p <= 0) return []
  const rest = w.slice(p + 1).filter((t) => !isStop(t) && !isPrep(t))
  const out: string[][] = []
  for (let k = 1; k <= rest.length && p + 1 + k <= max; k++) out.push(trimEnd([...w.slice(0, p + 1), ...rest.slice(0, k)]))
  return out
}

/** Proper words that keep their capital in sentence case. */
const PROPER = new Set(['English', 'Spanish', 'French', 'German', 'Italian', 'African', 'Indian', 'Chinese', 'Japanese', 'Korean', 'Tibetan', 'Buddhist', 'Christian', 'Hindu', 'Islamic', 'Sufi', 'Taoist', 'Vedic', 'Celtic', 'Hawaiian', 'Native', 'American', 'British', 'Australian', 'Irish', 'Scottish', 'Zen', 'Reiki', 'Apple', 'Google', 'Hof', 'Wim', 'Feldenkrais', 'Pilates', 'Ayurvedic', 'Qigong', 'Tai', 'Chi', 'Yoga', 'Nidra', 'Kundalini', 'Gestalt', 'Jungian', 'Socratic', 'Stoic', 'Maxwell', 'Governor', 'I'])
/** A part that keeps its case: an acronym (B2B, AI), an inner capital (TheraGPS), a number, a proper word. */
const keepPart = (p: string) => /^[A-Z0-9]{2,}s?$/.test(p) || /[a-z][A-Z]/.test(p) || /\d/.test(p) || PROPER.has(p.replace(/[^A-Za-z]/g, ''))

/** Sentence case: capital on the first word only; acronyms, inner capitals and proper words keep theirs. Hyphenated words are cased part by part. */
export function sentenceCase(ws: string[]): string {
  return ws
    .map((w, i) =>
      w
        .split('-')
        .map((p, j) => {
          if (keepPart(p)) return p
          const lower = p.toLowerCase()
          return i === 0 && j === 0 ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower
        })
        .join('-'),
    )
    .join(' ')
}

export const join = (ws: string[]) => sentenceCase(ws)
export { NAME_MAX_WORDS }
