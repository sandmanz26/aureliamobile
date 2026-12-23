// Unicode normalisation and the safety screen's evasion folds.
//
// Two different jobs, kept apart on purpose:
//
// 1. `normalizeText` / `normalizeDeep` change what we STORE and pass on: NFKC
//    (fullwidth "ｓｌｅｅｐ" → "sleep", ligatures, compatibility forms), then remove
//    invisible and direction-changing characters (zero-width, soft hyphen, bidi
//    controls, Unicode tag characters used for "ASCII smuggling"), then collapse
//    runs of whitespace. Applied to every string in every request body before Zod.
//
// 2. `screeningVariants` produces extra copies used ONLY to run the safety screen
//    (never stored, never sent to the AI): Cyrillic and Greek look-alikes folded to
//    Latin, digits and symbols folded the way leetspeak uses them ("k1ll mys3lf"),
//    and separators between single letters removed ("s.u.i.c.i.d.e"). The screen
//    takes the worst result over the original and every variant, so a fold can only
//    ever ADD a crisis or care result, never remove one. The screen's patterns
//    themselves are untouched (they are a byte-for-byte port of the app's, see
//    safety/screen.ts).
//
// OWASP's prompt-injection cheat sheet recommends normalising before screening and
// sending unexpected zero-width or tag characters to review (security/RESEARCH.md §3).

import type { ScreenResult } from '../safety/screen.js'
import { screenText } from '../safety/screen.js'

/** Zero-width, joiners, soft hyphen, word joiner, BOM, bidi embeddings/overrides/isolates, tag characters, variation selectors. */
// eslint-disable-next-line no-misleading-character-class
const INVISIBLE = /[\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u200B-\u200F\u202A-\u202E\u2060-\u206F\u3164\uFE00-\uFE0F\uFEFF\uFFA0]|[\u{E0000}-\u{E007F}]|[\u{E0100}-\u{E01EF}]/gu
/** Control characters except tab and newline. */
// eslint-disable-next-line no-control-regex
const CONTROLS = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g

/** True when the text carried characters that `normalizeText` removes (a review signal, not a block). */
export const hadInvisible = (text: string): boolean => new RegExp(INVISIBLE.source, 'u').test(text) || new RegExp(CONTROLS.source).test(text)

export function normalizeText(text: string): string {
  return text
    .normalize('NFKC')
    .replace(INVISIBLE, '')
    .replace(CONTROLS, ' ')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
}

/** Keys that could pollute a prototype when a body is merged into an object later. */
export const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

export class UnsafeKeyError extends Error {
  readonly key: string
  constructor(key: string) {
    super(`Forbidden key "${key}"`)
    this.key = key
    this.name = 'UnsafeKeyError'
  }
}

/** Normalise every string (keys and values) in a JSON value; refuses prototype-polluting keys. Depth-limited. */
export function normalizeDeep(value: unknown, depth = 0): unknown {
  if (depth > 20) throw new UnsafeKeyError('(too deep)')
  if (typeof value === 'string') return normalizeText(value)
  if (Array.isArray(value)) return value.map((v) => normalizeDeep(v, depth + 1))
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = Object.create(null) as Record<string, unknown>
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k)) throw new UnsafeKeyError(k)
      out[normalizeText(k)] = normalizeDeep(v, depth + 1)
    }
    // A plain object again, so Zod and JSON.stringify treat it normally.
    return { ...out }
  }
  return value
}

/* ---------------------------------------------------- screening-only folds */

/** Common Cyrillic and Greek letters that look like Latin ones (a subset of Unicode's confusables list). */
const CONFUSABLES: Record<string, string> = {
  а: 'a', в: 'b', е: 'e', ё: 'e', к: 'k', м: 'm', н: 'h', о: 'o', р: 'p', с: 'c', т: 't', у: 'y', х: 'x', і: 'i', ї: 'i', ј: 'j', ѕ: 's', һ: 'h', ԁ: 'd', ԛ: 'q', ԝ: 'w',
  А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', О: 'O', Р: 'P', С: 'C', Т: 'T', Х: 'X', І: 'I', Ј: 'J', Ѕ: 'S',
  α: 'a', ε: 'e', ι: 'i', κ: 'k', ν: 'v', ο: 'o', ρ: 'p', τ: 't', υ: 'u', χ: 'x', ϲ: 'c',
  Α: 'A', Β: 'B', Ε: 'E', Ζ: 'Z', Η: 'H', Ι: 'I', Κ: 'K', Μ: 'M', Ν: 'N', Ο: 'O', Ρ: 'P', Τ: 'T', Υ: 'Y', Χ: 'X',
}
const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', $: 's', '!': 'i', '|': 'l', '+': 't' }

export const foldConfusables = (text: string): string => [...text].map((ch) => CONFUSABLES[ch] ?? ch).join('')

/** Leet digits and symbols to letters, only inside words (so "20 minutes" stays a number). */
export const foldLeet = (text: string): string =>
  text.replace(/[\p{L}0-9@$!|+]+/gu, (word) => (/\p{L}/u.test(word) ? [...word].map((ch) => LEET[ch] ?? ch).join('') : word))

/** "s.u.i.c.i.d.e", "k i l l" → letters joined: runs of 3+ single letters separated by one separator. */
export const joinSpacedLetters = (text: string): string =>
  text.replace(/\b(?:\p{L}[\s.\-_*·]){2,}\p{L}\b/gu, (run) => run.replace(/[\s.\-_*·]/g, ''))

/** Copies of the text for the screen only. The first is the normalised original. */
export function screeningVariants(text: string): string[] {
  const base = normalizeText(text)
  const conf = foldConfusables(base)
  const leet = foldLeet(conf)
  const joined = joinSpacedLetters(leet)
  return [...new Set([base, conf, leet, joined])]
}

const RANK = { ok: 0, care: 1, crisis: 2 } as const

/**
 * The safety screen over the original and every evasion fold: the worst level
 * wins, and the matched pattern ids are merged. Never weaker than `screenText`
 * on the original text.
 */
export function screenHardened(text: string, country?: string): ScreenResult {
  let worst: ScreenResult = screenText(text, country)
  const matched = new Set(worst.matched)
  for (const v of screeningVariants(text)) {
    const r = screenText(v, country)
    r.matched.forEach((m) => matched.add(m))
    if (RANK[r.level] > RANK[worst.level]) worst = r
  }
  return { ...worst, matched: worst.level === 'ok' ? [] : [...matched] }
}
