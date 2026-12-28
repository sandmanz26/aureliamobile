import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { NextV22 } from './NextV22'
import { nextWords } from './next'

describe('design v22: the next thing to do says what it does', () => {
  it('names the chapter, carries on a half-played one, and puts help first on a day with risk', () => {
    const base = { risk: false, half: false, play: true, n: 4, label: 'Begin' }
    expect(nextWords(base)).toBe('Play chapter 4')
    expect(nextWords({ ...base, half: true })).toBe('Carry on with chapter 4')
    expect(nextWords({ ...base, play: false, label: 'See your path' })).toBe('See your path')
    expect(nextWords({ ...base, risk: true })).toBe('Talk to someone now')
  })

  it('is a real button with words, at least 52px tall, in design-system colours and text size', () => {
    const onPress = vi.fn()
    render(<NextV22 at="today" kind="play" onPress={onPress}>Play chapter 4</NextV22>)
    const b = screen.getByRole('button', { name: 'Play chapter 4' })
    fireEvent.click(b)
    expect(onPress).toHaveBeenCalledOnce()
    expect(b.className).toContain('min-h-[52px]')
    expect(b.className).toContain('bg-dusk-ink')
    expect(b.className).toContain('text-style-body')
    expect(b.className).not.toMatch(/#[0-9a-fA-F]{3,8}/)
  })
})

describe('the dusk colours are design-system tokens', () => {
  const read = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8')
  it('are in the Figma snapshot and in the generated tokens', () => {
    const brand = JSON.parse(read('design-tokens/figma-export.json')).collections['Aurelia Brand']
    expect(brand.dusk).toEqual({ ink: '#331B04', muted: '#6B5A49', line: '#EADFCF', sand: '#E7DEC9' })
    for (const name of ['ink', 'muted', 'line', 'sand']) expect(read('src/styles/tokens.css')).toContain(`--color-dusk-${name}:`)
  })
  it('are never typed by hand again in the designs that use them (18 to 22)', () => {
    const files = ['src/v18/v18.css', 'src/v21/v21.css', 'src/v18/TodayV18.tsx', 'src/v18/JourneyV18.tsx', 'src/v18/PlayerV18.tsx', 'src/v18/StartV18.tsx', 'src/v18/HelpV18.tsx', 'src/v18/MomentV18.tsx', 'src/v18/RoadV18.tsx', 'src/v18/AskV18.tsx', 'src/v19/StandingV19.tsx', 'src/v19/HealthNotesV19.tsx', 'src/v20/CareV20.tsx', 'src/v20/MeV20.tsx', 'src/v22/NextV22.tsx']
    for (const f of files) expect(read(f), f).not.toMatch(/#(331B04|6B5A49|EADFCF|E7DEC9)\b/i)
  })
})
