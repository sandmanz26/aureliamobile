/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
    Object.defineProperty(window, 'matchMedia', { writable: true, value: () => ({ matches: false, media: '', onchange: null, addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false }) })
  }
})
import { AudioPlayerProvider } from '../audio/AudioPlayerContext'
import { storeVersion } from '../versions/versions'
import { KICK_FLIPS } from '../v15/kickstart'
import { journeyProgress, milestonesFor } from '../v15/milestones'
import { applySample, sampleCheckIns } from '../v15/store'
import { lineOn } from '../versions/inherits'
import { PRODUCTION_VERSIONS, UI_VERSIONS } from '../versions/versions'
import { JourneyHomeV18 } from './JourneyV18'
import { BREATH, MAX_PEAK, MIN_ATTACK, SCALE, cueNotes, play, setSound, soundOn, type Cue } from './sound'
import StartV18 from './StartV18'
import TodayV18 from './TodayV18'
import { addPlay, markRisk, readHealth, readPlays, writeHealth, writeOpen } from './store'
import { readJourney } from '../lib/journey'
import { BREATHS, FEEL_WORDS, afterBreath, afterWords, greeting, restLabel, roadStops, stretch, sunMood, timeOfDay, inTheirWords, v18Coach } from './today'

const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8')
const At = () => { const l = useLocation(); return <p data-testid="at">{l.pathname}:{JSON.stringify(l.state)}</p> }
const show = (el: React.ReactNode, at: string | { pathname: string; state: unknown } = '/home') => (storeVersion(18), render(<AudioPlayerProvider><MemoryRouter initialEntries={[at]}>{el}<At /></MemoryRouter></AudioPlayerProvider>))
afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
  setSound(true)
})

const CUES: Cue[] = ['tap', 'choose', 'step', 'begin', 'rest', 'arrive', 'in', 'out', 'light1', 'light2', 'light3', 'light4', 'light5', 'feel1', 'feel2', 'feel3', 'feel4', 'feel5']

describe('design version 18 (J489)', () => {
  it('is on staging only, and is built on v15: it does not carry v16 or v17', () => {
    expect(UI_VERSIONS.some((v) => v.id === 18)).toBe(true)
    expect(PRODUCTION_VERSIONS.some((v) => v.ui === 18)).toBe(false)
    for (const from of [13, 14, 15, 18]) expect(lineOn(18, from)).toBe(true)
    for (const from of [16, 17]) expect(lineOn(18, from)).toBe(false)
    expect(lineOn(17, 16)).toBe(true)
    expect(lineOn(15, 18)).toBe(false)
  })

  it('every v15 rule also applies to v18; every preview exists; the audit holds what the dialog claims', () => {
    const css = read('src/styles/motion.css') + read('src/styles/versions.css')
    for (const sel of css.match(/[^{}]*\[data-ui-version='15'\][^{}]*\{/g) ?? []) expect(sel, sel).toContain("[data-ui-version='18']")
    const v18 = UI_VERSIONS.find((v) => v.id === 18)!
    expect(v18.previews!.length).toBeGreaterThanOrEqual(5)
    for (const p of v18.previews!) for (const f of [p.before, p.after]) expect(() => readFileSync(resolve(process.cwd(), 'public' + f))).not.toThrow()
    const audit = read('docs/design/v18-ux-audit.md')
    for (const id of ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8']) expect(audit).toContain(`| ${id} |`)
    for (const id of ['R1', 'R5', 'R10']) expect(audit).toContain(`| ${id} |`)
    expect(audit).toMatch(/No real user was observed/)
  })

  it('v18’s look is its own file, loaded only with its screens, and every motion has a resting state', () => {
    const css = read('src/v18/v18.css')
    expect(read('src/index.css')).not.toContain('v18')
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*\.v18-words > span,[\s\S]*opacity: 1;/)
    // The brand's own gold, and no dark theme.
    for (const hex of ['#ffe682', '#f2b705', '#ff881b']) expect(css).toContain(hex)
    expect(css).not.toMatch(/prefers-color-scheme/)
  })
})

describe('v18 sound: made in the browser, gentle by rule', () => {
  it('every note is quiet, never abrupt, and on one five-note scale (the breath glides instead)', () => {
    for (const cue of CUES) {
      const notes = cueNotes(cue)
      expect(notes.length, cue).toBeGreaterThan(0)
      for (const n of notes) {
        expect(n.peak, cue).toBeLessThanOrEqual(MAX_PEAK)
        expect(n.attack, cue).toBeGreaterThanOrEqual(MIN_ATTACK)
        expect(n.f, cue).toBeLessThan(800)
        if (cue !== 'in' && cue !== 'out') expect(SCALE as readonly number[], cue).toContain(n.f)
      }
    }
  })

  it('the breath is four seconds in and six out, rising then falling', () => {
    const [i] = cueNotes('in')
    const [o] = cueNotes('out')
    expect(i.attack + i.decay).toBeGreaterThan(BREATH.in)
    expect(i.attack).toBeLessThan(BREATH.in)
    expect(o.attack + o.decay).toBeCloseTo(BREATH.out, 0)
    expect(i.to!).toBeGreaterThan(i.f)
    expect(o.to!).toBeLessThan(o.f)
  })

  it('the five lights climb; the five feelings sit on neighbouring notes', () => {
    const f = (c: Cue) => cueNotes(c)[0].f
    for (let i = 1; i < 5; i++) {
      expect(f(`light${i + 1}` as Cue)).toBeGreaterThan(f(`light${i}` as Cue))
      expect(f(`feel${i + 1}` as Cue)).toBeGreaterThan(f(`feel${i}` as Cue))
    }
  })

  it('one switch, remembered; playing never throws where there is no audio', () => {
    expect(soundOn()).toBe(true)
    expect(() => play('arrive')).not.toThrow()
    setSound(false)
    expect(soundOn()).toBe(false)
    expect(localStorage.getItem('aurelia.v18.sound')).toBe('"off"')
    expect(() => play('tap')).not.toThrow()
    const src = read('src/v18/sound.ts')
    expect(src).not.toMatch(/fetch\(|new Audio\(|\.mp3|\.wav|\.ogg|https?:/)
  })
})

describe('v18 words and shapes', () => {
  it('the hour is met, and the light rests or softens with what Aurelia says', () => {
    expect([3, 8, 14, 21].map(greeting)).toEqual(['Still awake. That is okay.', 'Good morning', 'Good afternoon', 'Good evening'])
    expect([3, 8, 14, 19, 23].map(timeOfDay)).toEqual(['night', 'morning', 'day', 'evening', 'night'])
    expect((['tonight', 'kickstart', 'done', 'streak', 'missed', 'stall'] as const).map(sunMood)).toEqual(['full', 'full', 'rest', 'rest', 'soft', 'soft'])
    expect(afterBreath(BREATHS)).toMatch(/one slow minute/)
    expect(afterBreath(2)).toMatch(/A few slow breaths/)
    expect(afterBreath(0)).toBe('')
  })

  it('the road is the whole plan: a dot per chapter, a light per milestone, one tonight', () => {
    const flip = KICK_FLIPS[0]
    const ms = milestonesFor(flip)
    const progress = journeyProgress(sampleCheckIns('tonight'), ms)
    const stops = roadStops(flip.shape, ms, progress)
    expect(stops.filter((s) => s.kind === 'chapter')).toHaveLength(flip.shape.chapters)
    expect(stops.filter((s) => s.kind === 'milestone').map((s) => s.n)).toEqual([1, 2, 3, 4, 5])
    expect(stops.filter((s) => s.state === 'now')).toHaveLength(1)
    expect(stops.find((s) => s.state === 'now')!.n).toBe(3)
    expect(stops.find((s) => s.kind === 'milestone' && s.n === 1)!.state).toBe('done')
    // The end of the plan: nothing is "tonight".
    const all = roadStops(flip.shape, ms, { done: flip.shape.chapters, reached: ms.map((m) => m.id), next: null })
    expect(all.some((s) => s.state === 'now')).toBe(false)
    // Once tonight is played, the next chapter is not called today's.
    expect(stops.find((s) => s.state === 'now')!.label).toBe('Today')
    expect(roadStops(flip.shape, ms, { ...progress, playedToday: true }).find((s) => s.state === 'now')!.label).toBe('Next')
  })

  it('the stretch to the next light fills by one chapter (or one night), and is never already full', () => {
    const ms = milestonesFor(KICK_FLIPS[0])
    // Two chapters on two nights: the next light is three nights in a row, two of three done.
    const two = journeyProgress(sampleCheckIns('tonight'), ms, sampleCheckIns('tonight').at(-1)!.at)
    expect(two.next!.milestone.id).toBe('m2')
    expect(stretch(ms, two).to).toBeCloseTo(2 / 3)
    // Nine chapters: the next light is Halfway at 22, measured from It feels easier at 9.
    const nine = journeyProgress(sampleCheckIns('easier'), ms)
    expect(nine.next!.milestone.id).toBe('m4')
    expect(stretch(ms, nine)).toEqual({ from: 0, to: 0 })
    const ten = { ...nine, done: 10 }
    expect(stretch(ms, ten).to).toBeCloseTo(1 / 13)
    expect(stretch(ms, ten).to).toBeGreaterThan(stretch(ms, ten).from)
    expect(stretch(ms, { done: 42, currentStreak: 0, next: null })).toEqual({ from: 1, to: 1 })
  })

  it('a hard night is thanked and counted, never praised or corrected', () => {
    expect(FEEL_WORDS).toHaveLength(5)
    for (const mood of [1, 2]) {
      const w = afterWords(mood)
      expect(w.title).toBe('Thank you for saying so')
      expect(w.line.startsWith(`${FEEL_WORDS[mood - 1]} is a real answer.`)).toBe(true)
      expect(w.line).toMatch(/still counts/)
    }
    // natural-conversation: no cheer, no exclamation marks, no time words (a chapter is played at any hour).
    for (const mood of [1, 2, 3, 4, 5]) expect(`${afterWords(mood).title} ${afterWords(mood).line}`).not.toMatch(/great|well done|should|try harder|!|tonight|tomorrow/i)
    expect([23, 3, 9, 14, 19].map(restLabel)).toEqual(['Rest well', 'Rest well', 'Done for now', 'Done for now', 'Rest well'])
    expect(afterWords(3).line).toMatch(/Okay is a real answer/)
    expect(afterWords(5).title).toMatch(/^Good/)
  })
})

describe('v18 Today', () => {
  it('before a plan: one question, four choices, and a tap carries the goal to Start', () => {
    show(<TodayV18 />)
    expect(screen.getByRole('heading', { level: 1 }).getAttribute('aria-label')).toBe('What would you like to change?')
    expect(document.querySelectorAll('[data-v18-goal]')).toHaveLength(KICK_FLIPS.length)
    expect(document.querySelector('[data-v18-primary]')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: KICK_FLIPS[1].choice }))
    expect(screen.getByTestId('at').textContent).toBe(`/start:{"goal":"${KICK_FLIPS[1].id}"}`)
  })

  it('with a plan: one light that plays tonight’s chapter, the road, help and the sound switch', () => {
    applySample('tonight')
    show(<TodayV18 />)
    expect(document.querySelector('[data-v18-today]')!.getAttribute('data-v18-today')).toBe('plan')
    expect(document.querySelectorAll('[data-v18-primary]')).toHaveLength(1)
    expect(document.querySelector('[data-v18-road] [data-now]')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Need someone now?' }).getAttribute('href')).toBe('/help-now')
    expect(document.querySelector('[data-v18-tonight]')!.textContent).toMatch(/ · 10 min$/)
    expect(screen.getByRole('button', { name: 'Shorter · 3 min' })).toBeTruthy()
    const sw = document.querySelector('[data-v18-sound]')!
    expect(sw.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(sw)
    expect(document.querySelector('[data-v18-sound]')!.getAttribute('data-v18-sound')).toBe('off')
    fireEvent.click(document.querySelector('[data-v18-primary="play"]')!)
    expect(screen.getByTestId('at').textContent).toMatch(/^\/play\//)
  })

  it('a minute of breathing: four seconds in, six out, counted, and it stops when asked', () => {
    vi.useFakeTimers()
    applySample('tonight')
    writeHealth([])
    show(<TodayV18 />)
    fireEvent.click(document.querySelector('[data-v18-breathe]')!)
    expect(screen.getByText('Breathe in')).toBeTruthy()
    expect(document.querySelector('.v18-sun')!.getAttribute('data-breath')).toBe('in')
    expect(document.querySelector('[data-v18-road]')).toBeNull()
    act(() => void vi.advanceTimersByTime(BREATH.in * 1000))
    expect(screen.getByText('And let it go')).toBeTruthy()
    act(() => void vi.advanceTimersByTime(BREATH.out * 1000))
    expect(screen.getByText(/breath 2 of 6/)).toBeTruthy()
    fireEvent.click(document.querySelector('[data-v18-breathe-stop]')!)
    expect(screen.getByText('A few slow breaths. Ready when you are.')).toBeTruthy()
    expect(document.querySelector('[data-v18-road]')).toBeTruthy()
  })

  it('nights away are met softly, and a finished night rests', () => {
    applySample('missed')
    const a = show(<TodayV18 />)
    expect(document.querySelector('.v18-sun')!.getAttribute('data-mood')).toBe('soft')
    expect(screen.getByRole('heading', { level: 1 }).getAttribute('aria-label')).toBe('No catching up needed')
    a.unmount()
    applySample('streak')
    show(<TodayV18 />)
    expect(document.querySelector('button.v18-sun')!.getAttribute('data-mood')).toBe('rest')
    expect(document.querySelectorAll('.v18-orbit > span')).toHaveLength(3)
  })
})

describe('v18 Today, after the walk (J498)', () => {
  it('the shorter one starts a chapter instead of a chat', () => {
    applySample('tonight')
    show(<TodayV18 />)
    fireEvent.click(document.querySelector('[data-v18-lighter]')!)
    expect(screen.getByTestId('at').textContent).toMatch(/^\/play\/night-rain-sleep/)
  })

  it('two hard nights: said first, three minutes, no shorter one to ask for', () => {
    applySample('tonight')
    const j = readJourney()!
    localStorage.setItem('aurelia.journey', JSON.stringify({ ...j, checkIns: j.checkIns.map((c) => ({ ...c, mood: 1 })) }))
    show(<TodayV18 />)
    expect(screen.getByRole('heading', { level: 1 }).getAttribute('aria-label')).toBe('It has been heavy lately')
    expect(document.querySelector('[data-v18-tonight]')!.textContent).toMatch(/3 min/)
    expect(document.querySelector('[data-v18-lighter]')).toBeNull()
  })

  it('a chapter left half-way can be carried on', () => {
    applySample('tonight')
    writeOpen({ slug: 'night-rain-sleep', chapter: 3, practice: 'park', minutes: 10, t: 240, at: Date.now() })
    show(<TodayV18 />)
    expect(document.querySelector('[data-v18-tonight]')!.textContent).toBe('Put it down · 6 min left')
    expect(screen.getByText('Carry on')).toBeTruthy()
  })

  it('a chapter slept through is asked about once, and the answer lands on its own night', () => {
    applySample('tonight')
    const at = addPlay(Date.now() - 9 * 3_600_000)
    show(<TodayV18 />)
    fireEvent.click(screen.getByRole('button', { name: 'Lighter' }))
    expect(readPlays()).toEqual([])
    expect(readJourney()!.checkIns.at(-1)).toMatchObject({ at, mood: 4 })
    expect(document.querySelector('[data-v18-question]')).toBeNull()
  })

  it('no paced breathing until they have said nothing rules it out', () => {
    applySample('tonight')
    const a = show(<TodayV18 />)
    expect(document.querySelector('[data-v18-breathe]')).toBeNull()
    a.unmount()
    writeHealth(['breathing'])
    const b = show(<TodayV18 />)
    expect(document.querySelector('[data-v18-breathe]')).toBeNull()
    b.unmount()
    writeHealth([])
    show(<TodayV18 />)
    expect(document.querySelector('[data-v18-breathe]')).toBeTruthy()
  })

  it('a line that sounds like risk opens help and no session; that day no chapter is offered', () => {
    applySample('tonight')
    const a = show(<TodayV18 />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Everyone would be better off without me' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(screen.getByTestId('at').textContent).toBe('/help-now:{"heard":true}')
    a.unmount()
    markRisk()
    show(<TodayV18 />)
    expect(document.querySelector('[data-v18-primary="play"]')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Talk to someone' }))
    expect(screen.getByTestId('at').textContent).toMatch(/^\/help-now/)
  })

  it('the chat’s own card also puts a person before a chapter that day', () => {
    const p = journeyProgress(sampleCheckIns('tonight'), milestonesFor(KICK_FLIPS[0]))
    expect(v18Coach({ kind: 'tonight', eyebrow: 'Chapter 3 tonight', title: 'x', line: 'x', action: { label: 'Play tonight', to: 'play' } }, sampleCheckIns('tonight'), p, true).action).toEqual({ label: 'Talk to someone', to: 'help' })
    expect(inTheirWords('Your evenings moved from very unpleasant to pleasant.')).toBe('Your evenings moved from heavy to lighter.')
  })
})

describe('v18 Start', () => {
  it('an answer lights up before the next question; the plan’s five lights come on one by one; Begin plays chapter 1', () => {
    vi.useFakeTimers()
    show(<StartV18 />, '/start')
    const sleep = document.querySelector('[data-v18-kick-goal="sleep"]')!
    fireEvent.click(sleep)
    expect(sleep.getAttribute('aria-pressed')).toBe('true')
    expect(document.querySelector('[data-v18-start]')!.getAttribute('data-v18-start')).toBe('goal')
    act(() => void vi.advanceTimersByTime(450))
    expect(document.querySelector('[data-v18-start]')!.getAttribute('data-v18-start')).toBe('time')
    expect(document.querySelectorAll('[data-v18-kick-minutes][aria-pressed="true"]')).toHaveLength(0)
    fireEvent.click(document.querySelector('[data-v18-kick-minutes="15"]')!)
    act(() => void vi.advanceTimersByTime(450))
    expect(document.querySelector('[data-v18-start]')!.getAttribute('data-v18-start')).toBe('health')
    fireEvent.click(document.querySelector('[data-v18-health="breathing"]')!)
    fireEvent.click(screen.getByRole('button', { name: 'Work around this' }))
    expect(readHealth()).toEqual(['breathing'])
    act(() => void vi.advanceTimersByTime(450))
    const plan = () => document.querySelector('[data-v18-kick-plan]')!
    expect(plan().getAttribute('data-v18-lit')).toBe('0')
    for (let i = 0; i < 6; i++) act(() => void vi.advanceTimersByTime(900))
    expect(plan().getAttribute('data-v18-lit')).toBe('5')
    expect(screen.getByText('15 min')).toBeTruthy()
    fireEvent.click(document.querySelector('[data-v18-plan-light="2"]')!)
    expect(screen.getByText('Three nights in a row.')).toBeTruthy()
    fireEvent.click(document.querySelector('[data-v18-begin]')!)
    expect(screen.getByTestId('at').textContent).toMatch(/^\/play\/night-rain-sleep/)
    expect(JSON.parse(localStorage.getItem('aurelia.v15.flip')!).minutes).toBe(15)
  })

  it('a goal chosen on Today arrives already chosen; Not now is in thumb reach', () => {
    show(<StartV18 />, { pathname: '/start', state: { goal: 'worry' } })
    expect(document.querySelector('[data-v18-start]')!.getAttribute('data-v18-start')).toBe('time')
    fireEvent.click(document.querySelector('[data-v18-not-now]')!)
    expect(screen.getByTestId('at').textContent).toMatch(/^\/home/)
  })
})

describe('v18 Journey', () => {
  it('the path is five lights; the next one is open, and a tap on a lit one says what it showed', () => {
    applySample('easier')
    show(<JourneyHomeV18 works={null} first={false} journeys={1} sources={0} onOpen={() => {}} />, '/wellness')
    const lights = [...document.querySelectorAll('[data-v18-light]')].map((l) => l.getAttribute('data-v18-light'))
    expect(lights).toEqual(['lit', 'lit', 'lit', 'next', 'ahead'])
    expect(document.querySelector('[data-v18-light-card]')!.textContent).toMatch(/Light 4 · next/)
    fireEvent.click(document.querySelectorAll('[data-v18-light]')[0])
    expect(document.querySelector('[data-v18-light-card]')!.textContent).toMatch(/Light 1 · reached.*Example: After your first chapter/)
    expect(screen.getByRole('search', { name: 'Ask Aurelia' })).toBeTruthy()
  })
})
