import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { akps } from '../akps'

/**
 * The simulation's knowledge graph (J452): series-b/graph/graph.json is generated, normalised (typed nodes and edges),
 * passes every integrity check, and its catalogue snapshot equals the admin's akps() today (the drift check).
 */
const root = resolve(__dirname, '../../../..')
// oxlint-disable-next-line no-explicit-any
type Any = any
const lib = async (p: string): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/board/series-b/lib/world', p)).href)
const read = (p: string) => readFileSync(resolve(root, 'docs/simulation/board/series-b/graph', p), 'utf8')

describe('the knowledge graph (J452)', () => {
  it('the catalogue snapshot equals the admin catalogue (no drift): 4,058 AKPs, 1,680 wellness strategies', async () => {
    const S = await lib('catalogue-snapshot.mjs')
    expect(read('admin-catalogue.json'), 'graph/admin-catalogue.json drifted: run lib/world/catalogue-snapshot.mjs --write, then graph.mjs --write').toBe(S.snapshotJson(akps()))
    const c = S.loadCatalogue()
    expect([c.total, c.wellness]).toEqual([4058, 1680])
  })
  it('graph.json and health.json are what the builder writes today, and every integrity check passes', async () => {
    const G = await lib('graph.mjs')
    const g = await G.buildGraph()
    expect(read('graph.json'), 'graph/graph.json is stale: run lib/world/graph.mjs --write').toBe(G.graphJson(g))
    expect(read('health.json')).toBe(G.healthJson(g))
    expect(g.integrity.passed).toBe(g.integrity.of)
    expect(g.integrity.reach.unreachable).toEqual([])
  })
  it('the loader needs no vite and the hot path is a Map get: low mood has at least 12 named practices', async () => {
    const G = await lib('graph.mjs')
    const g = G.loadGraph()
    for (const need of ['sleep', 'stress', 'anxiety', 'low-mood']) expect(g.poolForNeed(need, 99).length).toBeGreaterThanOrEqual(8)
    expect(g.poolForNeed('low-mood', 99).length).toBeGreaterThanOrEqual(12)
    expect(g.poolForNeed('low-mood', 99).every((id: string) => g.plain.has(id))).toBe(true)
    const ids = new Set(g.byId.keys())
    expect(ids.size).toBe(g.counts.nodes)
  })
})
