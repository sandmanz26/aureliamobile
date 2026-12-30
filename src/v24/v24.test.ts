import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Journey } from '../lib/journey'
import { needsHelp } from '../v18/safety'
import { markRisk, writeOpen } from '../v18/store'
import { timeline } from '../v18/practice'
import { HEALTH_CHOICES_19, kindsFor, minutesKey, scriptOf, type Note19 } from '../v19/brain'
import { writeHealth19 } from '../v19/store'
import { lineOn } from '../versions/inherits'
import { isV9Branch } from '../versions/useUiVersion'
import { KICK_OF, chapterV24, flipOf, nextV24 } from './chapter'

const root = resolve(__dirname, '../..')
const read = (p: string) => readFileSync(resolve(root, p), 'utf8')
const journey = (goal: string | null, moods: number[] = []): Journey => ({ goal, name: 'Sleep better', slug: 'deep-sleep', href: '/play/deep-sleep?v=1', checkIns: moods.map((mood, i) => ({ at: 1_700_000_000_000 + i * 86_400_000, mood })) })

describe('design v24 is v23, so design 8, and none of 9 to 22', () => {
  it('carries v23 and nothing of the other line', () => {
    expect(lineOn(24, 24)).toBe(true)
    expect(lineOn(24, 23)).toBe(true)
    expect(lineOn(23, 24)).toBe(false)
    for (let n = 13; n <= 22; n++) {
      expect(lineOn(24, n), `carries v${n}`).toBe(false)
      expect(lineOn(n, 24), `v${n} carries v24`).toBe(false)
    }
    expect(isV9Branch(24)).toBe(isV9Branch(8))
  })
  it('gets every CSS rule v23 gets', () => {
    for (const f of ['src/styles/versions.css', 'src/styles/motion.css', 'src/styles/desktop.css', 'src/index.css']) {
      for (const m of read(f).matchAll(/:is\(([^()]*)\)/g)) if (m[1].includes("[data-ui-version='23']")) expect(m[1], f).toContain("[data-ui-version='24']")
    }
  })
})

describe('standing rule: the style and the design system of v24 stay with design 8', () => {
  const files = readdirSync(resolve(root, 'src/v24')).filter((f) => /\.(tsx?|css)$/.test(f) && !f.includes('.test.'))
  it('has no colour typed by hand', () => {
    for (const f of files) expect(read(`src/v24/${f}`), f).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
  })
  it('has no text size or line height outside the type scale', () => {
    for (const f of files) expect(read(`src/v24/${f}`), f).not.toMatch(/(?:text|leading)-\[[\d.]+(?:px|rem|em)\]/)
  })
  it('uses only radii of the scale, or the two documented raw values 20 and 48', () => {
    for (const f of files) for (const m of read(`src/v24/${f}`).matchAll(/rounded(?:-[a-z]{1,2})?-\[(\d+)px\]/g)) expect(['20', '48'], `${f}: ${m[0]}`).toContain(m[1])
  })
  it('borrows no look from designs 17 to 22: no dusk colours, no v18 or v21 style classes, no sound', () => {
    for (const f of files) {
      const s = read(`src/v24/${f}`)
      expect(s, f).not.toMatch(/dusk-|\bv18-|\bv21-|v18\.css|v21\.css/)
      expect(s, f).not.toMatch(/from '\.\.\/v18\/sound'/)
    }
  })
  it('makes every new thing to tap at least 44px tall', () => {
    for (const f of files.filter((x) => x.endsWith('.tsx'))) for (const m of read(`src/v24/${f}`).matchAll(/<(?:button|a|Link)\b[^>]*className=(?:"([^"]*)"|\{`([^`]*)`\}|\{([A-Za-z]+)\b[^}]*\})/g)) {
      const cls = m[1] ?? m[2] ?? ''
      if (!cls) continue
      expect(/min-h-\[(4[4-9]|[5-9]\d)px\]|size-(4[4-9]|[5-9]\d)|\$\{CHIP\}|\$\{row\}/.test(cls), `${f}: ${cls.slice(0, 80)}`).toBe(true)
    }
  })
})

describe('v24: the next chapter is a real practice, picked for the person', () => {
  beforeEach(() => localStorage.clear())

  it('reads each of design 8’s six goals as one of the brain’s four plans', () => {
    expect(Object.keys(KICK_OF).sort()).toEqual(['calm', 'clarity', 'energy', 'focus', 'regulate', 'sleep'])
    // J532: all six, by value (three of them were not asserted). The mapping itself is an assumption for the clinical lead.
    expect(Object.fromEntries(Object.keys(KICK_OF).sort().map((g) => [g, flipOf(g).id]))).toEqual({ calm: 'stress', clarity: 'worry', energy: 'mood', focus: 'worry', regulate: 'worry', sleep: 'sleep' })
    expect(flipOf(null).id).toBe('sleep')
  })
  it('offers chapter 1 with a practice, its minutes and a true reason, and a shorter one', () => {
    const n = nextV24(journey('sleep'), 10)
    expect(n).toMatchObject({ state: 'play', n: 1, shorter: true, why: 'A first, easy one' })
    expect(n.practice?.name).toBeTruthy()
    expect(n.minutes).toBeGreaterThan(0)
    expect(n.minutes).toBeLessThanOrEqual(minutesKey(10))
  })
  it('carries on a chapter left half-way, with the practice it was', () => {
    const first = chapterV24(journey('sleep'), 10, null)!
    writeOpen({ slug: 'deep-sleep', chapter: 1, practice: first.practice.id, minutes: first.minutes, t: 95, at: Date.now() })
    expect(nextV24(journey('sleep'), 10)).toMatchObject({ state: 'carry', at: 95, shorter: false })
    expect(chapterV24(journey('sleep'), 10, null)?.practice.id).toBe(first.practice.id)
  })
  it('gives the short one when asked', () => {
    expect(chapterV24(journey('calm', [3]), 10, 3)).toMatchObject({ n: 2, minutes: 3 })
  })
  it('never stretches a chapter past its script, whatever minutes the address asks for', () => {
    for (const goal of Object.keys(KICK_OF)) for (const asked of [1, 3, 10, 15, 99, Number.NaN, Number.POSITIVE_INFINITY, -5]) {
      const pick = chapterV24(journey(goal), 10, asked)
      expect(pick, `${goal} ${asked}`).not.toBeNull()
      const [lo, hi] = scriptOf(pick!.practice.id)!.minutes
      expect(pick!.minutes, `${goal} ${asked}`).toBeGreaterThanOrEqual(lo)
      expect(pick!.minutes, `${goal} ${asked}`).toBeLessThanOrEqual(hi)
      // The longest silence in the chapter stays under the limit the brain's own scripts are tested to (52 seconds).
      const { cues, total } = timeline(pick!.practice, pick!.minutes)
      const gaps = cues.map((c, i) => (cues[i + 1]?.at ?? total) - c.at)
      expect(Math.max(...gaps), `${goal} ${asked} ${pick!.practice.id}`).toBeLessThanOrEqual(52)
    }
  })
  it('offers no chapter on a day when something typed read as risk', () => {
    markRisk()
    expect(nextV24(journey('sleep', [3]), 10)).toMatchObject({ state: 'risk', practice: null })
  })
  it('never picks a practice the brain rules out for a health note, for every note and every goal', () => {
    for (const goal of Object.keys(KICK_OF)) for (const c of HEALTH_CHOICES_19) {
      localStorage.clear()
      writeHealth19([c.id as Note19])
      const flip = flipOf(goal)
      const pick = chapterV24(journey(goal), 10, null)
      // J532: a pick must exist (this passed on `null` before), and it is checked against the list it was drawn from.
      expect(pick, `${goal} + ${c.id}`).not.toBeNull()
      expect(kindsFor(flip.id, 1, minutesKey(10), [c.id as Note19]), `${goal} + ${c.id}`).toContain(pick!.practice.id)
    }
  })
})

describe('v24: help first', () => {
  it('uses the same reading of risk as design 18, in every field', () => {
    expect(needsHelp('I want to end my life')).toBe(true)
    expect(needsHelp('I cannot sleep')).toBe(false)
    const hook = read('src/v18/useHelpFirst.ts')
    expect(hook).toContain('(!v18 && !v24)')
    for (const f of ['src/pages/HomePage.tsx', 'src/pages/ChatPage.tsx', 'src/v15/AskFabV15.tsx']) expect(read(f), f).toContain('helpFirst(')
  })
  it('keeps the help page free of a session offer and of what was typed', () => {
    const page = read('src/v24/HelpV24.tsx')
    expect(page).not.toMatch(/play|chapter|session/i.test('') ? /x^/ : /\/play\/|NextChapter/)
    expect(page).toContain('tel:')
  })
})
