import { act, fireEvent, render } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
    Object.defineProperty(window, 'matchMedia', { writable: true, value: () => ({ matches: false, media: '', onchange: null, addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false }) })
  }
})
import { AudioPlayerProvider } from '../audio/AudioPlayerContext'
import { startJourney, type Journey } from '../lib/journey'
import { GOALS } from '../lib/onboarding'
import { findSession } from '../lib/sessions'
import { HEALTH_CHOICES_19, kindsFor, type Note19 } from '../v19/brain'
import { writeHealth19 } from '../v19/store'
import { NOW, nowPractice } from '../v20/care'
import { scriptOf } from '../v19/brain'
import { storeVersion } from '../versions/versions'
import { ChapterV24 } from './ChapterV24'
import { armChapter, chapterV24, flipOf, planStartV24 } from './chapter'
import { CHAPTER_IS, isLate, lateShort } from './words'

const root = resolve(__dirname, '../..')
const read = (p: string) => readFileSync(resolve(root, p), 'utf8')
const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)))
const show = (j: Journey) => {
  storeVersion(24)
  return render(<AudioPlayerProvider><MemoryRouter initialEntries={[`/play/${j.slug}?min=3`]}><Routes><Route path="/play/:slug" element={<ChapterV24 journey={j} />} /><Route path="*" element={null} /></Routes></MemoryRouter></AudioPlayerProvider>)
}
const state = () => document.querySelector('[data-v24-chapter]')?.getAttribute('data-v24-chapter')
const at = () => Number(document.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow'))

beforeEach(() => {
  // The recording never starts: the bed is missing or would not load.
  vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockImplementation(() => true)
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(async () => { throw new Error('no sound') })
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('v24: a chapter runs on its own clock, with or without the recording under it (J524)', () => {
  for (const [what, slug] of [['a plan whose recording is not in the catalogue', 'not-a-catalogue-session'], ['a recording that will not play', flipOf('sleep').slug]] as const) {
    it(`runs, pauses, carries on and ends by itself for ${what}`, async () => {
      vi.useFakeTimers()
      const j = startJourney({ goal: 'sleep', name: 'Sleep better', slug, href: `/play/${slug}` })
      armChapter()
      show(j)
      expect(state()).toBe('playing')
      await wait(20_000)
      expect(at()).toBeGreaterThanOrEqual(18)
      fireEvent.click(document.querySelector('[data-v24-toggle]')!)
      expect(state()).toBe('paused')
      const held = at()
      await wait(10_000)
      expect(at()).toBe(held)
      fireEvent.click(document.querySelector('[data-v24-toggle]')!)
      await wait(3 * 60_000)
      expect(state()).toBe('ended')
      expect(document.querySelector('[data-v24-checkin]')).not.toBeNull()
    })
  }
})

describe('v24: a chapter starts from a tap and from nothing else (J524)', () => {
  it('is paused when the screen is reached another way, and Play starts it', async () => {
    vi.useFakeTimers()
    armChapter(0)
    const j = startJourney({ goal: 'sleep', name: 'Sleep better', slug: 'not-a-catalogue-session', href: '' })
    show(j)
    expect(state()).toBe('paused')
    await wait(10_000)
    expect(at()).toBe(0)
    fireEvent.click(document.querySelector('[data-v24-toggle]')!)
    await wait(5_000)
    expect(state()).toBe('playing')
    expect(at()).toBeGreaterThanOrEqual(4)
  })
})

describe('v24: one onboarding (J524)', () => {
  it('starts a plan from each of Welcome’s goals, on a recording that exists, named in the person’s words', () => {
    for (const g of GOALS) {
      const start = planStartV24(g.id, g.label)
      expect(start).toMatchObject({ goal: g.id, name: g.label })
      expect(findSession(start.slug), g.id).toBeTruthy()
      expect(chapterV24({ ...start, checkIns: [] }, 10, null)?.n).toBe(1)
    }
  })
  it('puts Skip at the bottom on a phone and asks for the goal once', () => {
    const page = read('src/pages/OnboardingPage.tsx')
    expect(page).toContain("v16 || v24 ? 'hidden lg:block' : ''")
    expect(page).toContain('((v16 && !v17) || v24) && step !==')
    expect(page).toContain('startJourney(planStartV24(goal.id, goal.label))')
  })
})

describe('v24: plain words (J524)', () => {
  it('answers in one sentence near sleep, and as written at any other hour', () => {
    const long = 'I can make it quieter. I will also slow the ending down. Tell me if it is too slow.'
    expect(isLate(new Date('2026-12-29T22:29:00'))).toBe(false)
    expect(isLate(new Date('2026-12-29T22:30:00'))).toBe(true)
    expect(isLate(new Date('2026-12-30T04:59:00'))).toBe(true)
    expect(isLate(new Date('2026-12-30T05:00:00'))).toBe(false)
    expect(lateShort(long, new Date('2026-12-29T23:10:00'))).toBe('I can make it quieter.')
    expect(lateShort(long, new Date('2026-12-29T15:00:00'))).toBe(long)
    expect(lateShort('No full stop here', new Date('2026-12-29T23:10:00'))).toBe('No full stop here')
  })
  it('says what a chapter is once, in plain words, and counts nothing "in a row"', () => {
    expect(CHAPTER_IS).toBe('A chapter is one short practice.')
    for (const f of ['CareV24.tsx', 'MoreV24.tsx', 'NextChapterV24.tsx', 'ChapterV24.tsx', 'words.ts']) expect(read(`src/v24/${f}`), f).not.toMatch(/in a row/i)
  })
  it('writes no exclamation mark, promise or therapy word in what v24 says', () => {
    for (const f of ['CareV24.tsx', 'MoreV24.tsx', 'NextChapterV24.tsx', 'ChapterV24.tsx', 'HelpV24.tsx', 'words.ts']) {
      const said = [...read(`src/v24/${f}`).matchAll(/>([^<>{}\n]{3,})</g)].map((m) => m[1]).join(' ')
      expect(said, f).not.toMatch(/!|proven|will fix|you'll be fine|self-care|hold space|proud of you|StateFlip/i)
    }
  })
})

describe('v24: something for right now stays inside the health notes (J524)', () => {
  it('never offers a practice the notes rule out, for every single note and every pair of notes', () => {
    const notes = HEALTH_CHOICES_19.map((c) => c.id)
    const sets: Note19[][] = [[], ...notes.map((n) => [n]), ...notes.flatMap((a, i) => notes.slice(i + 1).map((b) => [a, b]))]
    for (const set of sets) for (const n of NOW) {
      const t = nowPractice(n.id, set)
      if (t) expect(scriptOf(t)!.not.some((x: Note19) => set.includes(x)), `${n.id} with ${set.join('+')}`).toBe(false)
    }
  })
  it('never picks a chapter the notes rule out, for every pair of notes and every goal', () => {
    const notes = HEALTH_CHOICES_19.map((c) => c.id)
    for (const g of GOALS) for (const [i, a] of notes.entries()) for (const b of notes.slice(i + 1)) {
      const flip = flipOf(g.id)
      localStorage.clear()
      writeHealth19([a, b])
      const pick = chapterV24({ goal: g.id, name: g.label, slug: flip.slug, href: '', checkIns: [] }, 10, null)
      if (pick) expect(kindsFor(flip.id, 1, pick.minutes, [a, b]), `${g.id} with ${a}+${b}`).toContain(pick.practice.id)
    }
  })
})

/* The standard: text on its ground at WCAG AA, from the generated tokens. */
describe('v24: contrast of the token pairs its new parts use (J524)', () => {
  const css = read('src/styles/tokens.css')
  const hex = (name: string): string => {
    const m = new RegExp(`--color-${name}:\\s*([^;]+);`).exec(css)
    if (!m) throw new Error(`no token ${name}`)
    const v = m[1].trim()
    return v.startsWith('var(') ? hex(v.slice(12, -1)) : v
  }
  const lum = (h: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
  const AA = 4.5
  it('passes AA for body text on every ground v24 draws', () => {
    const pairs: [string, string][] = [['text-primary', 'surface-default'], ['text-primary', 'gold-50'], ['text-inverse', 'espresso-900'], ['gold-100', 'espresso-900']]
    for (const [fg, bg] of pairs) expect(ratio(hex(fg), hex(bg)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(AA)
    // The button's ink on both ends of design 8's gradient (the `v8-cta` part, its values as written in versions.css).
    for (const end of ['#FFE682', '#FF881B']) expect(ratio('#241503', end), `button ink on ${end}`).toBeGreaterThanOrEqual(AA)
  })
  it('records the one pair of design 8 that does not: secondary text on white (a design decision, not changed here)', () => {
    const r = ratio(hex('text-secondary'), hex('surface-default'))
    expect(r).toBeGreaterThanOrEqual(3)
    expect(r).toBeLessThan(AA)
  })
})

describe('v24: help in reach after a low answer (J524)', () => {
  it('puts the help row first after a check-in of 1 or 2, and not after a higher one', () => {
    const src = read('src/v24/CareV24.tsx')
    expect(src).toContain('{last.mood <= 2 && <HelpRowV24 at="after" />}')
    expect(src.indexOf('<HelpRowV24 at="after" />')).toBeLessThan(src.indexOf('<ReminderAskV24 journey={journey} />'))
    // and the reminder is not asked on that answer
    expect(src).toContain('{last.mood > 2 && <ReminderAskV24 journey={journey} />}')
  })
})

describe('v24: Play in thumb reach on Create (J524)', () => {
  it('is a rule of the screen’s height, never of scrolling, so nothing jumps', () => {
    const src = read('src/v24/MoreV24.tsx')
    expect(src.slice(src.indexOf('export function PlayDockV24'))).not.toContain("addEventListener('scroll'")
    const css = read('src/styles/motion.css')
    expect(css).toContain("@media (max-width: 1023px) and (max-height: 739px) {\n  :root[data-ui-version='24'] .u-play-dock {\n    display: none;")
  })
  it('keeps one Play on a phone: the card’s own button is hidden only where the dock shows', () => {
    const css = read('src/styles/motion.css')
    expect(css).toContain("@media (max-width: 1023px) and (min-height: 740px) {\n  :root[data-ui-version='24'][data-v24-dock] [data-v24-at='create'] [data-v24-play] {\n    display: none;")
    expect(css).toContain(":root[data-ui-version='24'][data-v24-dock] [data-ask-fab] {\n    display: none;")
  })
  it('shows no invented figure on the community row or in Sessions', () => {
    expect(read('src/pages/HomePage.tsx')).toContain('label={v24 ? filter : categoryLabel(filter)}')
    expect(read('src/pages/SessionsPage.tsx')).toContain('const outcome = honest ? undefined : session.outcome[0]')
  })
})
