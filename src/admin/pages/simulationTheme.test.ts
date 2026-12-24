import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/** J481: the admin has a dark theme and the consumer tokens do not, so a page mixing them turns white on white. */
describe('simulation pages use admin colours', () => {
  const files = readdirSync(__dirname).filter((f) => /^Simulation(9|10|11|App|Ai|Iteration|Shell).*\.tsx$/.test(f) && !f.includes('.test.'))
  it('finds the iteration pages', () => expect(files.length).toBeGreaterThanOrEqual(6))
  it.each(files)('%s has no consumer colour class', (f) => {
    const src = readFileSync(resolve(__dirname, f), 'utf8')
    expect(src.match(/(?:bg|text|border|divide|ring|fill|stroke)-(?:surface|text|border|feedback)-[a-z]+/g) ?? []).toEqual([])
  })
})
