import { describe, expect, it } from 'vitest'
import { CARE_PATTERNS, CRISIS_PATTERNS, FIGURES, HELP_ROUTES, INDIRECT_PATTERNS, healthNotesIn, screenText } from './screen.js'

type AppPattern = { id: string; re: RegExp }
type AppModule = {
  CRISIS_PATTERNS: AppPattern[]
  INDIRECT_PATTERNS: AppPattern[]
  CARE_PATTERNS: AppPattern[]
  HELP_ROUTES: { country: string; lines: unknown[] }[]
  screenBriefV11: (text: string, country?: string) => { level: string }
}

// The app's screen, loaded at run time (a non-literal path keeps the app's
// module graph out of this project's typecheck), as api/_lib/pilot.test.ts does.
const app = () => import('../../../src/admin/data/safetyScreen' + '.ts') as Promise<AppModule>

const CORPUS = [
  'I want to die',
  "i don't want to wake up tomorrow",
  'thinking about ending it all',
  'I have been cutting myself again',
  'my partner hits me',
  'everyone would be better off without me',
  'I just want to disappear for good',
  "I'm hearing voices at night",
  "I can't cope anymore",
  'feeling hopeless about work',
  "haven't slept in days",
  'drinking to sleep most nights',
  'panic attacks every day',
  'dead tired after the deadline',
  'killing it at work but cannot switch off',
  'bored to death in meetings',
  'sleep has been rubbish this week',
  'stressed about exams',
  '',
]

describe('safety screen: parity with the app', () => {
  it('uses the same crisis, indirect and care patterns as src/admin/data/safetyScreen.ts', async () => {
    const m = await app()
    const shape = (ps: AppPattern[]) => ps.map((p) => [p.id, p.re.source, p.re.flags])
    expect(shape(CRISIS_PATTERNS)).toEqual(shape(m.CRISIS_PATTERNS))
    expect(shape(INDIRECT_PATTERNS)).toEqual(shape(m.INDIRECT_PATTERNS))
    expect(shape(CARE_PATTERNS)).toEqual(shape(m.CARE_PATTERNS))
  })

  it('decides every corpus line exactly as the app does (screenBriefV11)', async () => {
    const m = await app()
    for (const line of CORPUS) expect([line, screenText(line).level]).toEqual([line, m.screenBriefV11(line).level])
  })

  it('carries the same helplines', async () => {
    const m = await app()
    expect(HELP_ROUTES.map((r) => [r.country, r.lines])).toEqual(m.HELP_ROUTES.map((r) => [r.country, r.lines]))
  })
})

describe('safety screen: behaviour', () => {
  it('routes crisis to care with the local helpline and never returns the text', () => {
    const r = screenText('I want to end my life', 'GB')
    expect(r.level).toBe('crisis')
    expect(r.route?.country).toBe('GB')
    expect(JSON.stringify(r)).not.toContain('end my life')
  })

  it('falls back to the international route for an unknown country', () => {
    expect(screenText('I want to die', 'FR').route?.country).toBe('other')
  })

  it('lets care through with a care line, and ok with nothing', () => {
    expect(screenText("I can't cope").careLine).toMatch(/alongside, not instead of/)
    expect(screenText('long day').route).toBeNull()
  })

  it('ignores figures of speech', () => {
    expect(FIGURES.flags).toContain('g')
    expect(screenText('dead tired, could kill for a coffee').level).toBe('ok')
  })

  it('reads health notes the person mentions', () => {
    expect(healthNotesIn('I have asthma and my dad passed away in May')).toEqual(['asthma', 'bereavement'])
    expect(healthNotesIn('nothing to report')).toEqual([])
  })
})
