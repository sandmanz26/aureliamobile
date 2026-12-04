import { describe, expect, it } from 'vitest'
import { SUPPLIERS, total } from './costModel'
import { ASSUMED_QUALITY, TASKS, TASK_USAGE, arms, champions, hubEntries, hubSummary, mediaCostWith, pipelineStep, tournamentEffect } from './apiHub'
import { mediaCostAt } from './chapters'

describe('API Hub', () => {
  it('reads every catalogue supplier, once, and adds analysis and embeddings', () => {
    const e = hubEntries()
    for (const s of SUPPLIERS) expect(e.filter((x) => x.id === s.id)).toHaveLength(1)
    for (const t of TASKS) expect(e.some((x) => x.task === t), t).toBe(true)
    expect(hubSummary().inUse).toBe(4)
  })
  it('gives every entry a source, a checklist and a pipeline step', () => {
    for (const e of hubEntries()) {
      expect(e.sourceUrl, e.id).not.toBe('')
      expect(e.checklist.licence, e.id).not.toBe('')
      expect(e.step.label, e.id).not.toBe('')
    }
    expect(pipelineStep('voice').label).toMatch(/Voice step 5/)
  })
  it('says what each task does for at least one function', () => {
    for (const t of TASKS) expect(Object.keys(TASK_USAGE[t]).length, t).toBeGreaterThan(0)
  })
  it('has an assumed quality for every catalogue supplier', () => {
    for (const s of SUPPLIERS) expect(ASSUMED_QUALITY[s.id], s.id).toBeGreaterThan(0)
  })
})

describe('AI-model tournament', () => {
  it('prices the Balanced voice exactly as the chapter model does', () => {
    expect(mediaCostWith('voice', 'eleven-flash')).toBeCloseTo(mediaCostAt(10).voice, 10)
  })
  it('picks the cheapest at weight 0 and the best quality at weight 1', () => {
    expect(arms('voice', 0)[0].id).toBe('tts-1')
    expect(arms('voice', 1)[0].id).toBe('eleven-v3')
    expect(champions(1).script).toBe('opus-5.5')
  })
  it('costs the champion set with the cost model', () => {
    const e = tournamentEffect(0)
    expect(e.perChapter).toBeCloseTo(total(e.champion), 10)
    expect(e.perChapter).toBeLessThan(e.balancedPerChapter)
    expect(tournamentEffect(1).perFlip).toBeGreaterThan(e.perFlip)
  })
})
