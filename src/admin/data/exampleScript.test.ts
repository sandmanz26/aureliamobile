import { describe, expect, it } from 'vitest'
import { baseAkps } from './akps'
import { exampleScript, parseLine } from './exampleScript'
import { exampleBrief } from './mediaFrameworks'

describe('example script, sleep chapter 7 (U201)', () => {
  const s = exampleScript()
  it('has the brief’s phases, in order', () => {
    expect(s.textPhases).toEqual(exampleBrief().timeline.map((t) => t.phase))
  })
  it('is within ±10% of the brief’s word count', () => {
    expect(Math.abs(s.words - s.targetWords) / s.targetWords).toBeLessThanOrEqual(0.1)
  })
  it('names only AKPs that exist, and the chapter’s lead and support', () => {
    const ids = new Set(baseAkps().map((a) => a.id))
    for (const id of s.akpIds) expect(ids.has(id), id).toBe(true)
    expect(s.akpIds).toEqual(expect.arrayContaining(['WS-BL-02', 'WS-F11']))
  })
  it('parses pauses and cues out of the spoken words', () => {
    expect(parseLine('{slower} Hello. [pause 2s] Bye.')).toEqual([{ kind: 'cue', text: 'slower' }, { kind: 'text', text: 'Hello.' }, { kind: 'pause', seconds: 2 }, { kind: 'text', text: 'Bye.' }])
  })
})
