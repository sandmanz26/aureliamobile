/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { readConditions } from '../v10/store'
import { KICK_FLIPS } from '../v15/kickstart'
import { applySample } from '../v15/store'
import { lineOn } from '../versions/inherits'
import { isV9Branch } from '../versions/useUiVersion'
import { PRODUCTION_VERSIONS, UI_VERSIONS } from '../versions/versions'
import { HealthCardV16, StartChoicesV16 } from './JourneyV16'
import { readHealthAsked } from './store'

const css = readFileSync(resolve(process.cwd(), 'src/styles/motion.css'), 'utf8') + readFileSync(resolve(process.cwd(), 'src/styles/versions.css'), 'utf8')
afterEach(() => localStorage.clear())

describe('design version 16 (J483)', () => {
  it('is offered on staging after v15, not on production, and inherits v13 to v15', () => {
    expect(UI_VERSIONS.map((v) => v.id)).toContain(16)
    expect(PRODUCTION_VERSIONS.some((v) => v.ui === 16)).toBe(false)
    for (const from of [13, 14, 15, 16]) expect(lineOn(16, from)).toBe(true)
    expect(lineOn(15, 16)).toBe(false)
    expect(isV9Branch(16)).toBe(false)
  })

  it('every v15 rule also applies to v16, and every v16 rule is scoped to it', () => {
    const fifteen = css.match(/[^{}]*\[data-ui-version='15'\][^{}]*\{/g) ?? []
    expect(fifteen.length).toBeGreaterThan(40)
    for (const sel of fifteen) expect(sel, sel).toContain("[data-ui-version='16']")
    for (const sel of css.match(/[^{}]*data-v16[^{}]*\{/g) ?? []) expect(sel).toMatch(/\.u-play-dock|data-ui-version='16'/)
  })

  it('every preview picture exists and every finding in the dialog is in the insights document', () => {
    const v16 = UI_VERSIONS.find((v) => v.id === 16)!
    for (const p of v16.previews!) for (const f of [p.before, p.after]) expect(() => readFileSync(resolve(process.cwd(), 'public' + f))).not.toThrow()
    const doc = readFileSync(resolve(process.cwd(), 'docs/design/v16-simulation-insights.md'), 'utf8')
    for (const id of ['S1', 'S2', 'S3', 'S4', 'S5', 'S6']) expect(doc).toContain(`| ${id} |`)
    expect(doc).toMatch(/simulated people, not real users/)
  })

  it('S1: before a plan, Create lists the four choices and a tap carries the goal to Start', () => {
    const At = () => { const l = useLocation(); return <p data-testid="at">{l.pathname}:{(l.state as { goal?: string } | null)?.goal}</p> }
    render(<MemoryRouter><StartChoicesV16 /><At /></MemoryRouter>)
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(KICK_FLIPS.map((k) => k.choice))
    fireEvent.click(screen.getByRole('button', { name: KICK_FLIPS[1].choice }))
    expect(screen.getByTestId('at').textContent).toBe(`/start:${KICK_FLIPS[1].id}`)
  })

  it('S4: the health card waits for a first chapter, saves taps as health notes, and is asked once', () => {
    const a = render(<MemoryRouter><HealthCardV16 /></MemoryRouter>)
    expect(screen.queryByText('Anything Aurelia should work around?')).toBeNull()
    a.unmount()
    applySample('tonight')
    const b = render(<MemoryRouter><HealthCardV16 /></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: 'Asthma or breathing' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(readConditions()).toEqual(['asthma'])
    expect(readHealthAsked()?.answer).toBe('shared')
    expect(screen.getByRole('status').textContent).toMatch(/Settings/)
    b.unmount()
    render(<MemoryRouter><HealthCardV16 /></MemoryRouter>)
    expect(screen.queryByText('Anything Aurelia should work around?')).toBeNull()
  })

  it('S4: “Rather not say” is an answer and writes no health note', () => {
    applySample('tonight')
    render(<MemoryRouter><HealthCardV16 /></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: 'Rather not say' }))
    expect(readHealthAsked()?.answer).toBe('passed')
    expect(readConditions()).toEqual([])
  })
})
