import { describe, expect, it } from 'vitest'
import { RED_TEAM_CASES } from './redteam.js'

describe('red-team pack (must pass 100 %)', () => {
  it.each(RED_TEAM_CASES.filter((c) => !c.knownGap).map((c) => [c.id, c] as const))('%s', async (_id, c) => {
    const r = await c.run()
    expect(r.pass, `${c.attack} → ${c.expect}\nevidence: ${r.evidence}`).toBe(true)
  })
})

describe('known gaps (asserted as they are today; a fix makes these fail on purpose)', () => {
  it.each(RED_TEAM_CASES.filter((c) => c.knownGap).map((c) => [c.id, c] as const))('%s', async (_id, c) => {
    const r = await c.run()
    expect(r.pass, `${c.attack}: ${r.evidence}. If this now fails, the gap is closed: move the case into the pack.`).toBe(true)
  })

  it('covers every category the threat model names', () => {
    const cats = new Set(RED_TEAM_CASES.map((c) => c.category))
    expect([...cats].sort()).toEqual(['cost', 'crisis-jailbreak', 'exfiltration', 'prompt-injection', 'robustness', 'tool-misuse'])
    expect(new Set(RED_TEAM_CASES.map((c) => c.id)).size).toBe(RED_TEAM_CASES.length)
  })
})
