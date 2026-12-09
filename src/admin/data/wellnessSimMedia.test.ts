import { describe, expect, it } from 'vitest'
import { DEFAULT_CRITERIA, MINUTES_OPTIONS, simulate, type Criteria } from './wellnessSim'
import { practicePhrase, scriptText, segmentsFor, simulateMedia } from './wellnessSimMedia'

const run = (c: Partial<Criteria>) => simulateMedia(simulate({ ...DEFAULT_CRITERIA, ...c }))

describe('wellness simulator media', () => {
  it('segment times sum to the session minutes', () => {
    for (const m of [3, 4, 5, 6, 8, ...MINUTES_OPTIONS]) {
      const s = segmentsFor(m)
      expect(s.map((x) => x.kind)).toEqual(['arrival', 'core', 'integration', 'close'])
      expect(s.reduce((t, x) => t + x.end - x.start, 0)).toBe(m * 60)
      s.forEach((x, i) => {
        expect(x.end).toBeGreaterThan(x.start)
        if (i) expect(x.start).toBe(s[i - 1].end)
      })
    }
    for (const ch of run({ minutes: 20 }).chapters) {
      expect(ch.segments.at(-1)!.end).toBe(ch.minutes * 60)
      for (const l of ch.script) expect(l.at).toBeLessThan(ch.minutes * 60)
    }
  })

  it('safety flags remove contraindicated lines', () => {
    const free = run({ modality: 'breath' }).chapters[0]
    expect(free.script.some((l) => /hold (it|for)/i.test(l.text))).toBe(true)
    const asthma = run({ modality: 'breath', flags: ['asthma'] }).chapters[0]
    expect(asthma.script.some((l) => /hold (it|for)/i.test(l.text))).toBe(false)
    expect(asthma.script.some((l) => /on its own|nothing to hold/i.test(l.text))).toBe(true)
    expect(asthma.removed.length).toBeGreaterThan(0)
    const trauma = run({ flags: ['trauma'] }).chapters[0]
    expect(trauma.script.some((l) => /eyes close|scan slowly/i.test(l.text))).toBe(false)
    expect(trauma.script.some((l) => /feet on the floor/i.test(l.text))).toBe(true)
    expect(run({ flags: ['epilepsy'] }).chapters[0].image.direction).toMatch(/still image/)
  })

  it('is deterministic', () => {
    const c: Partial<Criteria> = { goal: 'stress', minutes: 15, flags: ['trauma', 'asthma'] }
    expect(run(c)).toEqual(run(c))
    const a = run(c).chapters[0]
    expect(scriptText(a, { ...DEFAULT_CRITERIA, ...c }, 'X')).toBe(scriptText(run(c).chapters[0], { ...DEFAULT_CRITERIA, ...c }, 'X'))
  })

  it('reads the real media AKPs and labels the script as a draft', () => {
    const m = run({})
    const ch = m.chapters[0]
    expect(ch.voice.akp).toMatch(/\S/)
    expect(ch.music.bpm[0]).toBeLessThan(ch.music.bpm[1])
    expect(m.reference?.src).toBe('/audio/session-bed.wav')
    expect(scriptText(ch, DEFAULT_CRITERIA, m.title)).toMatch(/^DRAFT TEMPLATE SCRIPT/)
    expect(practicePhrase('Sleep hygiene', 'To establish a healthy sleep pattern (Chronic Insomnia → Heart Palpitations, frame 0-3)')).toBe('to establish a healthy sleep pattern')
  })
})
