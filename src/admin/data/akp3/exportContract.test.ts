import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { akp3, akp3Fingerprint } from './akp3'
import { AKP_CONTRACT } from './backendReadiness'
import { Akp3CatalogueSchema, Akp3RecordSchema, akp3Export, akp3JsonSchema, exportFiles } from './exportContract'

const file = (name: string) => readFileSync(resolve(__dirname, '../../../../public/data', name), 'utf8')

describe('AKP 3.0 JSON export contract (U240)', () => {
  const built = exportFiles()

  it('the export validates against its schema, every record too', () => {
    const parsed = Akp3CatalogueSchema.safeParse(JSON.parse(built['akp3.json']))
    expect(parsed.success ? [] : parsed.error.issues.slice(0, 3)).toEqual([])
    for (const r of akp3Export().records) expect(Akp3RecordSchema.safeParse(r).success).toBe(true)
  })

  it('a broken record fails the schema', () => {
    const r = akp3Export().records[0]
    expect(Akp3RecordSchema.safeParse({ ...r, tier: 'gold' }).success).toBe(false)
    expect(Akp3RecordSchema.safeParse({ ...r, extra: 1 }).success).toBe(false)
    expect(Akp3RecordSchema.safeParse({ ...r, id: '' }).success).toBe(false)
  })

  it('is deterministic: two builds give the same bytes', () => {
    const again = exportFiles()
    expect(again['akp3.json']).toBe(built['akp3.json'])
    expect(again['akp3.schema.json']).toBe(built['akp3.schema.json'])
    expect(JSON.stringify(akp3Export(akp3().slice()))).toBe(JSON.stringify(akp3Export()))
  })

  it('the committed files equal a fresh build (run npm run build:akp-export after a data change)', () => {
    expect(file('akp3.json') === built['akp3.json']).toBe(true)
    expect(file('akp3.schema.json')).toBe(built['akp3.schema.json'])
  })

  it('the envelope carries the fingerprint and counts that add up', () => {
    const e = akp3Export()
    expect(e.fingerprint).toBe(akp3Fingerprint())
    expect(e.records).toHaveLength(e.counts.total)
    expect(Object.values(e.counts.tiers).reduce((a, b) => a + b, 0)).toBe(e.counts.total)
    expect(Object.values(e.counts.reasons).reduce((a, b) => a + b, 0)).toBe(e.counts.total)
    expect(Object.values(e.counts.functions).reduce((a, b) => a + b, 0)).toBe(e.counts.total)
    expect(new Set(e.records.map((r) => r.id)).size).toBe(e.counts.total)
  })

  it('the JSON Schema describes the record and the envelope', () => {
    const s = akp3JsonSchema() as { type: string; required: string[]; $defs: { record: { required: string[] } } }
    expect(s.type).toBe('object')
    expect(s.required).toEqual(expect.arrayContaining(['version', 'fingerprint', 'generated', 'counts', 'records']))
    expect(s.$defs.record.required).toEqual(expect.arrayContaining(['id', 'name', 'legacyId', 'fn', 'tier', 'why']))
  })

  it('the backend readiness contract flags are on because both files exist', () => {
    expect(AKP_CONTRACT).toEqual({ jsonExport: true, jsonSchema: true })
  })
})
