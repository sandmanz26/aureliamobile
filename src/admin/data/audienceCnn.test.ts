import { describe, expect, it } from 'vitest'
import { CLUSTERS, STATES } from './generated/audienceSource'
import { SEGMENT_ORDER, audienceClusters, audienceSummary, audienceTree, orphanStates } from './audienceCnn'

describe('Audience CNN (his workbook)', () => {
  it('keeps every PersonaClusters row, merged by name', () => {
    expect(CLUSTERS.length).toBe(215)
    const ids = audienceClusters().flatMap((c) => c.ids)
    expect(new Set(ids).size).toBe(215)
    expect(audienceSummary().clusters).toBe(195)
  })
  it('attaches every behavioural state to a cluster', () => {
    expect(STATES.length).toBe(139)
    expect(orphanStates()).toEqual([])
    expect(audienceClusters().reduce((k, c) => k + c.states.length, 0)).toBe(139)
  })
  it('puts every cluster under one of his five segments', () => {
    const inTree = audienceTree().flatMap((s) => s.types.flatMap((t) => t.clusters)).length
    expect(inTree).toBe(195)
    for (const c of audienceClusters()) expect(SEGMENT_ORDER).toContain(c.segment)
  })
  it('gives every cluster our draft mapping', () => {
    for (const c of audienceClusters()) {
      expect(['MEN', 'EMO', 'REL', 'SPI', 'PHY']).toContain(c.ours.dimension)
      expect(['B2C', 'B2B', 'B2B2C']).toContain(c.ours.business)
      expect(c.ours.identity.length).toBeGreaterThan(0)
    }
    const grief = audienceClusters().find((c) => c.name === 'Grief Processors')!
    expect(grief.ours.dimension).toBe('EMO')
    expect(grief.ours.scenarios).toContain('grief')
    expect(grief.ours.v4People).toBeGreaterThan(0)
  })
})
