import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { VALIDITY } from './validity'

const ROOT = resolve(__dirname, '../../../..')

describe('the validity line on Loop & math (J422)', () => {
  it('quotes the audit file’s own summary, and the file exists', () => {
    const a = JSON.parse(readFileSync(resolve(ROOT, 'docs/simulation/board/series-b/audit/audit.json'), 'utf8'))
    expect(a.summary).toEqual(VALIDITY.automated)
    expect(existsSync(resolve(ROOT, VALIDITY.file))).toBe(true)
    expect(VALIDITY.url.endsWith(VALIDITY.file)).toBe(true)
  })
})
