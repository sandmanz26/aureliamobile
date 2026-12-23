import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { z } from 'zod'
import { REPO_ROOT } from '../testing/fixtures.js'
import * as contracts from './index.js'

const yaml = readFileSync(resolve(REPO_ROOT, 'mini-backend/api/openapi.yaml'), 'utf8')
const lines = yaml.split('\n')

/** `METHOD /path` for every operation, in file order (two-space paths, four-space methods). */
function routesInYaml(): string[] {
  const out: string[] = []
  let path = ''
  let inPaths = false
  for (const line of lines) {
    if (/^paths:\s*$/.test(line)) inPaths = true
    else if (/^\S/.test(line)) inPaths = false
    if (!inPaths) continue
    const p = /^ {2}(\/\S+):\s*$/.exec(line)
    if (p) path = p[1]
    const m = /^ {4}(get|post|put|patch|delete):\s*$/.exec(line)
    if (m && path) out.push(`${m[1].toUpperCase()} ${path}`)
  }
  return out
}

/** components.schemas: name → its top-level property names (eight-space keys under a six-space `properties:`). */
function schemasInYaml(): Map<string, string[] | null> {
  const out = new Map<string, string[] | null>()
  let inSchemas = false
  let current = ''
  let inProps = false
  for (const line of lines) {
    if (/^ {2}schemas:\s*$/.test(line)) {
      inSchemas = true
      continue
    }
    if (inSchemas && /^ {0,2}\S/.test(line)) inSchemas = false
    if (!inSchemas) continue
    const s = /^ {4}([A-Z]\w+):\s*$/.exec(line)
    if (s) {
      current = s[1]
      out.set(current, null)
      inProps = false
      continue
    }
    if (/^ {6}properties:\s*$/.test(line)) {
      inProps = true
      out.set(current, [])
      continue
    }
    if (/^ {6}\S/.test(line)) inProps = false
    const k = inProps ? /^ {8}(\w+):/.exec(line) : null
    if (k) out.get(current)?.push(k[1])
  }
  return out
}

describe('openapi.yaml and the Zod contracts agree', () => {
  it('has the same routes, in the same order', () => {
    expect(routesInYaml()).toEqual([...contracts.ROUTES])
  })

  it('names every schema the Zod mirror maps, and nothing else', () => {
    expect([...schemasInYaml().keys()].sort()).toEqual(Object.keys(contracts.OPENAPI_SCHEMA_MAP).sort())
  })

  it('gives every object schema the same top-level properties as its Zod twin', () => {
    const all = contracts as unknown as Record<string, z.ZodType & { shape?: Record<string, unknown> }>
    let compared = 0
    for (const [name, props] of schemasInYaml()) {
      const zod = all[contracts.OPENAPI_SCHEMA_MAP[name as keyof typeof contracts.OPENAPI_SCHEMA_MAP]]
      expect(zod, name).toBeTruthy()
      if (!props || !zod.shape) continue
      expect([name, [...props].sort()]).toEqual([name, Object.keys(zod.shape).sort()])
      compared++
    }
    expect(compared).toBeGreaterThan(20)
  })

  it('never names a vendor or a model', () => {
    expect(yaml).not.toMatch(/claude|anthropic|openai|gpt|gemini|sonnet|haiku|opus|llama|mistral|higgsfield/i)
  })
})

describe('the Zod contracts', () => {
  it('accept a valid chat turn and reject extra fields', () => {
    const ok = { text: 'rough night', clientTurnId: '6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b', localTime: '22:15' }
    expect(contracts.chatTurnRequest.parse(ok).country).toBe('other')
    expect(contracts.chatTurnRequest.safeParse({ ...ok, email: 'x@y.z' }).success).toBe(false)
    expect(contracts.chatTurnRequest.safeParse({ ...ok, localTime: '25:00' }).success).toBe(false)
  })

  it('accept both check-in kinds', () => {
    const base = { chapterId: 'chp_abcdefgh', clientCheckInId: '6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b' }
    expect(contracts.checkInRequest.safeParse({ ...base, kind: 'after', format: 'face', score: 8 }).success).toBe(true)
    expect(contracts.checkInRequest.safeParse({ ...base, kind: 'morning', sleep: { latency: '15_30', wakings: 1, hours: 6.5, energy: 3 } }).success).toBe(true)
    expect(contracts.checkInRequest.safeParse({ ...base, kind: 'after', format: 'face', score: 11 }).success).toBe(false)
  })

  it('build problem details with the client retry rule', () => {
    const p = contracts.makeProblem('rate_limited', 'Too many', 'req_1')
    expect(contracts.problem.parse(p)).toMatchObject({ status: 429, retryable: true, type: 'https://api.aurelia.care/problems/rate-limited' })
    expect(contracts.makeProblem('consent_required', 'x', 'req_2').retryable).toBe(false)
  })

  it('map chapters to the three plan stages', () => {
    expect([1, 2, 3, 14, 15, 30].map(contracts.stageOf)).toEqual(['feel_better', 'feel_better', 'habit', 'habit', 'own', 'own'])
  })
})
