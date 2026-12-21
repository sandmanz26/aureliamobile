describe('AKP readiness for the backend (U232)', () => {
  const a = akpReadiness()
  const b = akpBackendReadiness()
  const k = readiness().dimensions.find((d) => d.id === 'knowledge')!
  it('is the knowledge-base real score, so nothing is counted twice', () => {
    expect(a.score).toBe(k.real)
    expect(a.score).toBe(b.score)
    expect(a.built).toBe(k.built)
  })
  it('scores ten backend-consumable criteria from the AKP 3.0 records', () => {
    expect(b.criteria.map((c) => c.id)).toEqual(['schema', 'ids', 'naming', 'orphans', 'taxonomy', 'duplicates', 'coverage', 'contract', 'fingerprint', 'chapters'])
    expect(b.score).toBe(Math.round(b.criteria.reduce((t, c) => t + c.score, 0) / 10))
    expect(b.criteria.find((c) => c.id === 'orphans')!.failing).toBe(brainFacts().akpOrphan)
    expect(b.criteria.find((c) => c.id === 'contract')!.score).toBe(0)
  })
  it('review and evidence are never scored, never a blocker or a lever', () => {
    const words = /review|evidence/i
    expect(k.indicators.some((i) => words.test(i.label))).toBe(false)
    expect(b.criteria.some((c) => words.test(c.label))).toBe(false)
    expect(a.levers.some((l) => words.test(l.title))).toBe(false)
    expect(READINESS_CONFIG.blockers.some((x) => x.id === 'review' || words.test(x.title))).toBe(false)
    const f = brainFacts()
    expect(readiness({ ...f, akpReviewed: f.akpCore, akpEvidenceBacked: f.akpTotal }).real).toBe(readiness().real)
  })
  it('levers are engineering steps for the criteria that fail, biggest first', () => {
    expect(a.levers.length).toBe(b.criteria.filter((c) => c.score < 100).length)
    for (let i = 1; i < a.levers.length; i++) expect(a.levers[i - 1].points).toBeGreaterThanOrEqual(a.levers[i].points)
    expect(a.levers.some((l) => /orphans/.test(l.title))).toBe(true)
  })
  it('lists the validation checklist and what AKP covers as information', () => {
    expect(a.validation.map((v) => v.id)).toEqual(['review', 'evidence', 'safety', 'chapters'])
    expect(a.covers.tiers.core + a.covers.tiers.extended + a.covers.tiers.dormant).toBe(a.covers.total)
    expect(a.covers.flips).toBe(125)
    expect(a.covers.fields.length).toBeGreaterThan(5)
  })
})
