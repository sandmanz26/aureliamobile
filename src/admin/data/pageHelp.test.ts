import { describe, expect, it } from 'vitest'
import { PAGE_HELP, helpFor } from './pageHelp'

describe('admin page help', () => {
  it('finds a page, ignores a trailing slash, falls back to the hint', () => {
    expect(helpFor('/admin/akps/')?.what).toBe(PAGE_HELP['/admin/akps'].what)
    expect(helpFor('/admin/somewhere', 'A hint')).toEqual({ what: 'A hint' })
    expect(helpFor('/admin/somewhere')).toBeNull()
  })
  it('has no empty entries', () => {
    for (const [k, h] of Object.entries(PAGE_HELP)) expect(h.what.length, k).toBeGreaterThan(10)
  })
})

describe('sample-data note on operations pages (U204)', () => {
  it('says the operations modules are sample data', async () => {
    const { helpFor, SAMPLE_NOTE } = await import('./pageHelp')
    expect(helpFor('/admin/users', 'Every account and its activity')?.note).toBe(SAMPLE_NOTE)
    expect(helpFor('/admin/revenue/', 'Income')?.note).toBe(SAMPLE_NOTE)
    expect(helpFor('/admin/nowhere', 'x')?.note).toBeUndefined()
  })
})
