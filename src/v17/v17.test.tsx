/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { KICK_FLIPS } from '../v15/kickstart'
import { applySample } from '../v15/store'
import { lineOn } from '../versions/inherits'
import { PRODUCTION_VERSIONS, UI_VERSIONS } from '../versions/versions'
import { JourneyHomeV17 } from './JourneyV17'
import MeV17 from './MeV17'
import TonightV17 from './TonightV17'
import { LIGHTER_ASK, greeting, lightCaption } from './tonight'

const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8')
const At = () => { const l = useLocation(); return <p data-testid="at">{l.pathname}:{JSON.stringify(l.state)}</p> }
const show = () => render(<MemoryRouter initialEntries={['/home']}><TonightV17 /><At /></MemoryRouter>)
afterEach(() => localStorage.clear())

describe('design version 17 (J484)', () => {
  it('is on staging, not on production, and inherits v13 to v16', () => {
    expect(UI_VERSIONS.some((v) => v.id === 17)).toBe(true)
    expect(PRODUCTION_VERSIONS.some((v) => v.ui === 17)).toBe(false)
    for (const from of [13, 14, 15, 16, 17]) expect(lineOn(17, from)).toBe(true)
    expect(lineOn(16, 17)).toBe(false)
  })

  it('every v16 rule also applies to v17; every preview exists; the audit lists what the dialog claims', () => {
    const css = read('src/styles/motion.css') + read('src/styles/versions.css')
    for (const sel of css.match(/[^{}]*\[data-ui-version='16'\][^{}]*\{/g) ?? []) expect(sel, sel).toContain("[data-ui-version='17']")
    const v17 = UI_VERSIONS.find((v) => v.id === 17)!
    for (const p of v17.previews!) for (const f of [p.before, p.after]) expect(() => readFileSync(resolve(process.cwd(), 'public' + f))).not.toThrow()
    const audit = read('docs/design/v17-ux-audit.md')
    for (const id of ['A1', 'A2', 'A3', 'A4', 'A6', 'A8']) expect(audit).toContain(`| ${id} |`)
    expect(audit).toMatch(/No real user was observed/)
    expect(audit).toContain('| Create, with a plan | 1,757 | 18 | 116 |')
  })

  it('before a plan: one question, four choices, and a tap carries the goal to Start', () => {
    show()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('What would you like to change?')
    expect(document.querySelectorAll('[data-v17-goal]')).toHaveLength(KICK_FLIPS.length)
    expect(document.querySelector('[data-v17-primary]')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: KICK_FLIPS[2].choice }))
    expect(screen.getByTestId('at').textContent).toBe(`/start:{"goal":"${KICK_FLIPS[2].id}"}`)
  })

  it('with a plan: one primary action that plays tonight’s chapter, and no sample history', () => {
    applySample('tonight')
    show()
    expect(document.querySelector('[data-v17-tonight]')?.getAttribute('data-v17-tonight')).toBe('plan')
    expect(document.querySelectorAll('[data-v17-primary]')).toHaveLength(1)
    expect(screen.queryByText('Example')).toBeNull()
    expect(screen.queryByText('Recent')).toBeNull()
    fireEvent.click(document.querySelector('[data-v17-primary="play"]')!)
    expect(screen.getByTestId('at').textContent).toMatch(/^\/play\//)
  })

  it('asking is a field: Send opens the chat with the words, and is off while empty', () => {
    show()
    const send = screen.getByRole('button', { name: 'Send' }) as HTMLButtonElement
    expect(send.disabled).toBe(true)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '  my neck hurts at night ' } })
    fireEvent.click(send)
    expect(screen.getByTestId('at').textContent).toBe('/chat:{"ask":"my neck hurts at night"}')
  })

  it('the words fit the hour and the person: awake at 3am is met, not corrected; "not tonight" is offered', () => {
    expect([3, 8, 14, 21].map(greeting)).toEqual(['Still awake. That is okay.', 'Good morning', 'Good afternoon', 'Good evening'])
    expect(lightCaption(false)).toMatch(/Breathe with the light/)
    expect(lightCaption(true)).not.toMatch(/Breathe/)
    applySample('tonight')
    show()
    const lighter = screen.getByRole('link', { name: 'Not up to it tonight?' })
    expect(decodeURIComponent(lighter.getAttribute('href')!.replace(/\+/g, ' '))).toContain(LIGHTER_ASK)
    // The light is the one action, named for a screen reader with the chapter.
    expect(document.querySelector('[data-v17-primary]')?.getAttribute('aria-label')).toMatch(/chapter \d+ of \d+/)
    for (const w of ['streak', 'great job', 'well done', '!']) expect(document.querySelector('[data-v17-tonight]')!.textContent!.toLowerCase()).not.toContain(w)
  })

  it('help is always one tap away, and the library is a link, not a tab', () => {
    show()
    expect(screen.getByRole('link', { name: 'Need someone now?' }).getAttribute('href')).toBe('/help-now')
    expect(screen.getByRole('link', { name: 'Library' }).getAttribute('href')).toBe('/explore')
    expect(read('src/components/ui/TabBar.tsx')).toMatch(/label: 'Tonight'[\s\S]*label: 'Journey'[\s\S]*label: 'Me'/)
  })

  it('Journey: five lights, the first lit and the next marked; tonight’s chapter and other people are not repeated here', () => {
    const journey = () => render(<MemoryRouter><JourneyHomeV17 works={null} first={false} journeys={1} sources={0} onOpen={() => {}} /><At /></MemoryRouter>)
    const a = journey()
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Your journey starts with one question.')
    expect([...document.querySelectorAll('[data-v17-light]')].map((x) => x.getAttribute('data-v17-light'))).toEqual(['ahead', 'ahead', 'ahead', 'ahead', 'ahead'])
    fireEvent.click(screen.getByRole('button', { name: /Start on Tonight/ }))
    expect(screen.getByTestId('at').textContent).toMatch(/^\/home:/)
    a.unmount()
    applySample('tonight')
    journey()
    expect([...document.querySelectorAll('[data-v17-light]')].map((x) => x.getAttribute('data-v17-light'))).toEqual(['lit', 'next', 'ahead', 'ahead', 'ahead'])
    expect(screen.queryByText('Others')).toBeNull()
    expect(screen.queryByRole('button', { name: /^Play/ })).toBeNull()
  })

  it('Me: help comes first, what you are working on is said, and nothing is counted', () => {
    applySample('tonight')
    render(<MemoryRouter><MeV17 name="Adam Nilson" photo="" sources="None connected yet" show={{ notifications: true, invite: true, help: true }} /></MemoryRouter>)
    expect(screen.getAllByRole('link')[0].getAttribute('href')).toBe('/help-now')
    expect(document.querySelector('[data-v17-working-on]')?.textContent).toBe('Working on: from bad sleep to good sleep')
    const text = document.querySelector('[data-v17-me]')!.textContent!
    for (const w of ['1,323', 'chapters', 'Credits', 'Dubai']) expect(text).not.toContain(w)
  })
})
