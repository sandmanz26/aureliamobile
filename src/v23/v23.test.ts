import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Journey } from '../lib/journey'
import { storyData } from '../lib/journeyStory'
import { lineOn } from '../versions/inherits'
import { isV9Branch } from '../versions/useUiVersion'
import { v12VariantOf } from '../versions/v12Variants'
import { progressV23, rowsV23, sourcesHintV23 } from './progress'

const root = resolve(__dirname, '../..')
const read = (p: string) => readFileSync(resolve(root, p), 'utf8')

describe('design v23 is design 8, not one of 9 to 22', () => {
  it('answers every version helper the way design 8 does', () => {
    expect(lineOn(23, 23)).toBe(true)
    for (let n = 13; n <= 22; n++) expect(lineOn(23, n), `carries v${n}`).toBe(false)
    for (let n = 13; n <= 22; n++) expect(lineOn(n, 23), `v${n} carries v23`).toBe(false)
    expect(isV9Branch(23)).toBe(isV9Branch(8))
    expect(v12VariantOf(23)).toBe(v12VariantOf(8))
    // The numeric checks of designs 2 to 8 (`useUiVersion() >= N`) are all true at 23, as at 8.
    for (let n = 2; n <= 8; n++) expect(23 >= n).toBe(8 >= n)
  })

  it('gets every CSS rule design 8 gets', () => {
    for (const f of ['src/styles/versions.css', 'src/styles/motion.css', 'src/styles/desktop.css', 'src/index.css']) {
      const css = read(f)
      for (const m of css.matchAll(/:is\(([^()]*)\)/g)) if (m[1].includes("[data-ui-version='8']")) expect(m[1], f).toContain("[data-ui-version='23']")
      expect(css, f).not.toMatch(/:root\[data-ui-version='8'\]/)
    }
  })
})

describe('standing rule: the style and the design system of v23 stay with design 8', () => {
  const files = readdirSync(resolve(root, 'src/v23')).filter((f) => /\.(tsx?|css)$/.test(f) && !f.includes('.test.'))
  it('has no colour typed by hand', () => {
    for (const f of files) expect(read(`src/v23/${f}`), f).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
  })
  it('has no text size or line height outside the type scale', () => {
    for (const f of files) expect(read(`src/v23/${f}`), f).not.toMatch(/(?:text|leading)-\[[\d.]+(?:px|rem|em)\]/)
  })
  it('uses only radii of the scale, or the two documented raw values 20 and 48', () => {
    for (const f of files) for (const m of read(`src/v23/${f}`).matchAll(/rounded(?:-[a-z]{1,2})?-\[(\d+)px\]/g)) expect(['20', '48'], `${f}: ${m[0]}`).toContain(m[1])
  })
})

describe('v23 Progress: filled from the person’s own check-ins, nothing invented', () => {
  const journey = (moods: number[]): Journey => ({ goal: 'sleep', name: 'Sleep better', slug: 'deep-sleep', href: '/play/deep-sleep?v=1', checkIns: moods.map((mood, i) => ({ at: 1_700_000_000_000 + i * 86_400_000, mood })) })
  const p = (j: Journey | null) => progressV23(j, storyData(j?.checkIns ?? []))

  it('says it starts with one chat and draws no line before the first check-in', () => {
    const x = p(null)
    expect(x).toMatchObject({ first: true, sentence: 'It starts with one chat.', curve: [], start: false, title: 'Tell Aurelia how you feel', minutes: null })
    expect(x.caption).toBeUndefined()
  })
  it('marks the first check-in as a start, with no line yet', () => {
    expect(p(journey([3]))).toMatchObject({ first: false, sentence: 'Chapter 1 done. It’s a start.', curve: [], start: true, title: 'Chapter 2 · Sleep better' })
  })
  it('draws their own check-ins and reads the trend in plain words', () => {
    expect(p(journey([2, 3, 4, 4]))).toMatchObject({ sentence: 'It feels easier lately.', curve: [40, 60, 80, 80], dip: false, caption: { from: 'Chapter 1', to: 'Chapter 4' } })
    expect(p(journey([4, 4, 2, 2]))).toMatchObject({ sentence: 'A heavy stretch. You’re still here.', dip: true, why: 'Take it gently tonight' })
  })
  it('keeps the rows quiet and in words', () => {
    expect(rowsV23(0, true, 0)).toEqual([{ view: 'Analytics', label: 'Your journey', value: 'Starts with chapter 1' }, { view: 'Connect', label: 'Data sources', value: 'None yet' }])
    expect(rowsV23(1, false, 2)[0].value).toBe('1 chapter')
    expect(sourcesHintV23(0)).toBe('None connected yet')
    expect(sourcesHintV23(2)).toBe('2 connected')
  })
  it('never says StateFlip', () => {
    for (const j of [null, journey([3]), journey([2, 4])]) expect(JSON.stringify(p(j))).not.toMatch(/stateflip/i)
  })
})
