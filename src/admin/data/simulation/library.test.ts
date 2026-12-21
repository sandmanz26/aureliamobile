import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { reportCost } from './ownerMetrics'
import { akps } from '../akps'
import { tally, type Pair } from './verdict'
import { signTest, median } from './learning'
import { REPORT } from './libraryReport'
import TREND from './seriesB-trend.json'

const here = __dirname
const root = resolve(here, '../../../..')
// The library is plain JS under docs/ (not part of the app's build), loaded the way the other simulation tests load it.
// oxlint-disable-next-line no-explicit-any
type Any = any
const lib = async (p: string): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/board/series-b/lib', p)).href)
let librarySnapshot: Any, adminCatalogue: Any, ORDER: string[], COACH: Any, WORLD: Any, METRICS: Any, RULES: Any, REPORTS: Any, CONFIGS: Any, EXAMPLES: Any, resolveProduct: Any
let tallyJs: Any, signJs: Any, medianJs: Any, checkinsPerPractice: Any, akpGraph: Any, peopleOf: Any, mapSeeds: Any, buildHtml: Any, numbersOf: Any
beforeAll(async () => {
  ;({ librarySnapshot, adminCatalogue, ORDER } = await lib('snapshot.mjs'))
  ;({ COACH } = await lib('coach/index.mjs'))
  ;({ WORLD } = await lib('world/index.mjs'))
  ;({ METRICS } = await lib('metrics/index.mjs'))
  ;({ RULES } = await lib('rules/index.mjs'))
  ;({ REPORTS } = await lib('reports/index.mjs'))
  ;({ CONFIGS, EXAMPLES } = await lib('configs/index.mjs'))
  ;({ resolveProduct } = await lib('products.mjs'))
  ;({ tally: tallyJs, signTest: signJs, median: medianJs } = await lib('stats.mjs'))
  ;({ checkinsPerPractice } = await lib('reports/why.mjs'))
  ;({ akpGraph } = await lib('world/akp-graph.mjs'))
  ;({ peopleOf } = await lib('world/people.mjs'))
  ;({ mapSeeds } = await lib('parallel.mjs'))
  ;({ buildHtml, numbersOf } = (await import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/reports/simulation-iterations/build.mjs')).href)) as Any)
})
const json = (p: string) => JSON.parse(readFileSync(p, 'utf8'))
const runFile = (k: string) => json(resolve(here, `seriesB-iteration${k}.json`))

/**
 * The simulation library (J444): registries, configs, the one export (seriesB-report.json) that the board, the progress
 * summary and the PDF read, and the numbers its Coverage, Why and Headroom show, recomputed from the raw run files.
 */
describe('the simulation library (J444)', () => {
  it('every registry entry has an id, a one-line title, since, and a journal id where it names one', () => {
    for (const reg of [COACH, WORLD, METRICS, RULES, REPORTS]) {
      expect(Object.keys(reg).length).toBeGreaterThan(3)
      for (const e of Object.values(reg) as { id: string; title: string; since: string; request?: string }[]) {
        expect(e.title.length).toBeLessThanOrEqual(120)
        expect(e.since).toBeTruthy()
        if (e.request) expect(e.request).toMatch(/^J\d{3}$/)
      }
    }
  })

  it('every registered assumption about people has a world module, and every world assumption is registered', () => {
    const reg = json(resolve(root, 'docs/simulation/board/series-b/assumptions/ASSUMPTIONS.json')).assumptions.map((a: { id: string }) => a.id) as string[]
    const people = reg.filter((id) => id.startsWith('A-'))
    const worldAssumptions = (Object.values(WORLD) as { assumption?: string }[]).map((w) => w.assumption).filter(Boolean)
    for (const id of people) expect(worldAssumptions).toContain(id)
    for (const w of Object.values(WORLD) as { assumption?: string }[]) if (w.assumption) expect(reg).toContain(w.assumption)
    // Learners are coach behaviours, not assumptions about people.
    expect(reg.filter((id) => id.startsWith('L-')).map((id) => `learner-${id.slice(2).toLowerCase()}`).every((id) => id in COACH)).toBe(true)
  })

  it('every config resolves: its product, world, baseline, changed modules, power file and run file exist', () => {
    for (const c of [...Object.values(CONFIGS), ...Object.values(EXAMPLES)] as { key: string; product: string[]; world: string[]; baseline: string | null; changed: string[]; power?: string; dry?: boolean; template: string }[]) {
      const p = resolveProduct(c.product, c.world)
      expect(p.learner).toMatch(/^L-v\d$/)
      for (const id of c.changed) expect(c.product).toContain(id)
      if (c.baseline) expect(CONFIGS).toHaveProperty(c.baseline)
      if (c.power) expect(() => json(resolve(here, c.power!))).not.toThrow()
      if (!c.dry) expect(() => runFile(c.key)).not.toThrow()
    }
    expect(Object.keys(CONFIGS)).toEqual(['1', '2', '3', '4', '5', '6', '5b', '7a1', '8a1'])
    expect([...ORDER].sort()).toEqual(Object.keys(CONFIGS).sort())
  })

  it('a config’s product decides the engine mode: the 7th and the 8th run the 3rd’s product and reality', () => {
    const third = { every: true, cardEffect: false, life: true, real: true, formats: true, variety: true, once: true, agent: true }
    for (const k of ['7a1', '8a1', '5b']) expect(resolveProduct(CONFIGS[k].product, CONFIGS[k].world).mode).toEqual(third)
    expect(resolveProduct(CONFIGS['8a1'].product, CONFIGS['8a1'].world).cohorts).toBe(3)
    expect(resolveProduct(CONFIGS['7a1'].product, CONFIGS['7a1'].world).groups).toEqual({ wayback: { wayback: true }, 'chat-engine': { pace: true, oneADay: true } })
  })

  it('the library’s statistics are the board’s (tally, sign test, median)', () => {
    const rows = runFile('8a1').iteration.seeds.rows.map((r: { assumed: Pair }) => r.assumed) as Pair[]
    for (const f of ['moodPerPerson', 'played', 'care', 'endScore'] as const) {
      const a = tally(rows, (m) => m[f] as number, f !== 'care'), b = tallyJs(rows, (m: Record<string, number>) => m[f], f !== 'care')
      expect([b.better, b.worse, b.same, b.n, b.median, b.p]).toEqual([a.better, a.worse, a.same, a.n, a.median, a.p])
    }
    for (const [w, l] of [[27, 3], [12, 14], [0, 0], [100, 0]]) expect(signJs(w, l)).toBe(signTest(w, l))
    for (const xs of [[1, 2, 3], [0.1, -0.2, 0.3, 0.4], []]) expect(medianJs(xs)).toBe(median(xs))
  })
})

describe('the one export, seriesB-report.json (J444: one data source for the board, the summary and the PDF)', () => {
  let built: unknown
  beforeAll(() => { built = librarySnapshot({ reportCost: reportCost(), catalogue: adminCatalogue(akps()) }) })

  it('is exactly what the run files, the trend, the power files and the oracle readings give', () => {
    expect(REPORT).toEqual(JSON.parse(JSON.stringify(built)))
  })

  it('carries each step’s trend numbers verbatim (the header and the summary read the same numbers)', () => {
    for (const r of REPORT.runs) {
      const s = (TREND as { steps: { id: string }[] }).steps.find((x) => x.id === r.id) ?? null
      expect(r.step).toEqual(s)
    }
  })

  it('Coverage: denominators from the admin catalogue (akps.ts), counts recomputed from the run file', () => {
    const cat = json(resolve(root, 'docs/akp/akps.json'))
    const list = akps()
    const wellness = list.filter((a) => a.uFunction === 'Wellness' && a.kind === 'strategy')
    expect(REPORT.catalogue).toMatchObject({ wellness: wellness.length, all: list.length, stateflips: cat.stateflips.length, sources: 13 })
    expect([REPORT.catalogue.all, REPORT.catalogue.stateflips]).toEqual([4058, 125])
    // Context only, never ours: the business owner's figures, quoted from EUGENE-CONTEXT.
    expect(REPORT.context).toMatchObject({ prototype: 10087, talkedOf: 120000, fromWorkbooks: 637, reviewed: 0 })
    for (const k of ORDER) {
      const d = runFile(k), r = REPORT.runs.find((x) => x.key === k)!
      expect(r.coverage.personas.n).toBe(d.personas.length)
      const led = new Set(d.personas.flatMap((p: { chapters: { play: { ok: boolean }; akps: { src: string; id: string }[] }[] }) => p.chapters.filter((c) => c.play.ok).map((c) => c.akps.find((a) => a.src === 'lead')?.id)).filter(Boolean))
      expect(r.coverage.akps.leading).toBe(led.size)
      expect(r.coverage.needs.stateflips).toBe(new Set(d.personas.map((p: { plan: { flip: string } }) => p.plan.flip)).size)
      expect(r.coverage.coach.of).toBe(Object.keys(COACH).length)
      expect(r.coverage.coach.on).toBe(CONFIGS[k].product.length)
    }
    // The lead's interim figures (J445) are the export's: 60 / 184 / 63 practices named in the run, needs 4 of 5, 7 of 15 cells.
    expect(ORDER.map((k: string) => REPORT.runs.find((x) => x.key === k)!.coverage.akps.inRun)).toEqual([60, 60, 60, 184, 63, 63, 63, 63, 63])
    for (const r of REPORT.runs) expect([r.coverage.needs.goals, r.coverage.needs.goalsOf, r.coverage.needs.cells, r.coverage.needs.cellsOf, r.coverage.sources.used, r.coverage.sources.registry]).toEqual([4, 5, 7, 15, 4, 13])
    // The 4th offered the catalogue pool: many more practices than any run on the plan's own leads.
    const off = (k: string) => REPORT.runs.find((x) => x.key === k)!.coverage.akps.offeredWellness
    expect(off('4')).toBeGreaterThan(5 * off('3'))
  })

  it('Why (a) fired: 5th·2’s pace rule lifted no retry day on any seed and moved no reminder for Siti', () => {
    const r = REPORT.runs.find((x) => x.key === '5b')!
    const pace = r.why.readings.fired!.find((f) => f.id === 'pace-by-routine')!
    const rows = runFile('5b').iteration.seeds.rows
    expect(pace.acted!.seeds).toBe(rows.filter((x: { asIs: { second: { pacedDays: number } } }) => x.asIs.second.pacedDays > 0).length)
    expect(pace.acted!.seeds).toBe(0)
    expect(pace.per.siti).toBe(0)
    expect(pace.acted!.per.siti).toBe(0)
    expect(r.why.sentence).toContain('0 on Siti')
  })

  it('Why (b) can move: under our rules a coach change leaves mood identical (2nd: 20 of 20; the 7th and 8th’s null check)', () => {
    const two = REPORT.runs.find((x) => x.key === '2')!.why
    expect(two.readings.canMove).toMatchObject({ reality: 'asIs', identical: 20, n: 20 })
    for (const k of ['7a1', '8a1']) {
      const w = REPORT.runs.find((x) => x.key === k)!.why
      expect(w.readings.canMove!.otherReality).toBe('asIs')
      expect(w.readings.canMove!.otherIdentical).toBe(w.readings.canMove!.otherN)
      expect(runFile(k).iteration.discovery.nullChecked).toBe(runFile(k).iteration.seeds.rows.length)
    }
  })

  it('Why (c) power and (d) where it went, and the 8th’s sensitivity reading', () => {
    const w = (k: string) => REPORT.runs.find((x) => x.key === k)!.why
    expect(w('6').readings.power).toMatchObject({ underpowered: true, used: 20 })
    expect(w('8a1').readings.power).toMatchObject({ adopted: 30, used: 30, underpowered: false })
    expect(w('4').readings.went!.id).toBe('distinct')
    expect(w('4').readings.perPractice!.now).toBe(checkinsPerPractice(runFile('4').personas)!.now)
    expect(w('8a1').readings.sensitivity).toMatchObject({ assumption: 'A-cohort', verdict: 'not-better' })
    expect(w('8a1').sentence).toMatch(/A-cohort zero it is Not better/)
  })

  it('every number in a Why sentence is one of its readings', () => {
    for (const r of REPORT.runs) {
      if (r.why.baseline) continue
      const nums = new Set<string>()
      const walk = (x: unknown) => { if (typeof x === 'number') { nums.add(String(x)); nums.add(String(Math.abs(x))) } else if (x && typeof x === 'object') Object.values(x).forEach(walk) }
      walk(r.why.readings)
      const said = r.why.sentence.match(/\d+(?:\.\d+)?/g) ?? []
      for (const n of said) expect(nums.has(n), `${r.short}: ${n} in “${r.why.sentence}”`).toBe(true)
    }
  })

  it('Headroom: under our rules the mood ceiling is where the run is (checked by an oracle run); under A-resp it is an oracle arm', () => {
    for (const k of ['2', '3', '5', '6', '5b']) {
      const m = REPORT.runs.find((x) => x.key === k)!.headroom.metrics.find((x) => x.id === 'mood')!
      expect(m.ceiling).toBe(m.now)
      expect(m.remainingPct).toBe(0)
    }
    const oracle = json(resolve(root, 'docs/simulation/board/series-b/lib/reports/oracle.json'))
    for (const k of ['5', '6', '5b']) expect(oracle.runs[k].asIs.same).toBe(true)
    for (const k of ['4', '7a1', '8a1']) {
      const h = REPORT.runs.find((x) => x.key === k)!.headroom
      const m = h.metrics.find((x) => x.id === 'mood')!
      expect(m.ceiling).toBe(oracle.runs[k].mean.moodPerPerson)
      expect(m.ceiling!).toBeGreaterThan(m.now!)
      expect(oracle.runs[k].rows.map((r: { seed: string }) => r.seed)).toEqual(runFile(k).iteration.seeds.seeds)
    }
    for (const r of REPORT.runs.filter((x) => !x.headroom.baseline)) expect(r.headroom.metrics.find((x) => x.id === 'retention')!.notMeasured).toMatch(/Not measurable yet/)
    expect(REPORT.headroomNote).toMatch(/not the product’s real limit/)
  })
})

describe('the PDF report reads only the export (J445)', () => {
  it('the committed HTML is exactly what the export builds', () => {
    expect(readFileSync(resolve(root, 'docs/reports/simulation-iterations/report.html'), 'utf8')).toBe(buildHtml(REPORT))
  })
  it('every number printed in the HTML is a number the export holds (or a page number, a date, a count of ten)', () => {
    const html = buildHtml(REPORT)
    const text = html.replace(/<style[\s\S]*?<\/style>/, '').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ')
    const ok = numbersOf(REPORT)
    const printed = text.match(/\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g) ?? []
    const bad = printed.filter((n: string) => !ok.has(n))
    expect(bad).toEqual([])
    expect(printed.length).toBeGreaterThan(150)
  })
})

describe('scale: the AKP graph, people as a parameter and the runner (J444)', () => {
  it('the AKP graph indexes the admin catalogue once (J452: 1,680 wellness strategies of 4,058, no vite), pools without a scan', () => {
    const g = akpGraph()
    expect(g.wellnessTotal).toBe(1680)
    expect(g.total).toBe(4058)
    expect(g.stateflipsTotal).toBe(125)
    const p = g.poolFor('SF-PHY-01', 152)
    expect(p).toHaveLength(152)
    expect(new Set(p.map((x: { id: string }) => x.id)).size).toBe(152)
    expect(g.poolFor('SF-PHY-01', 1680)).toHaveLength(1680)
    expect(p.slice(0, g.byFlip.get('SF-PHY-01')?.length ?? 0).every((x: { flips: string[] }) => x.flips.includes('SF-PHY-01'))).toBe(true)
  })
  it('people come as records from the ten profiles: 10, 100 and 1,000 are a parameter', () => {
    expect(peopleOf(10).map((p: { id: string }) => p.id)).toEqual(['maya', 'tomas', 'siti', 'ken', 'lina', 'arjun', 'sofia', 'budi', 'grace', 'hana'])
    const k = peopleOf(1000)
    expect(k).toHaveLength(1000)
    expect(new Set(k.map((p: { id: string }) => p.id)).size).toBe(1000)
    expect(k[123]).toMatchObject({ profile: 'ken', cohort: 12, id: 'ken~p12' })
    expect(k[123].seedOf('s')).toBe('s~p12')
    expect(() => peopleOf(15)).toThrow()
  })
  it('the runner returns results in item order whatever the number of workers (determinism across cores)', async () => {
    const items = Array.from({ length: 24 }, (_, i) => ({ seed: `d-${i}` }))
    const run = (workers: number) => mapSeeds({ task: 'tasks/echo.mjs', fn: 'hash', items, args: { salt: 'x' }, workers })
    const serial = await run(0)
    expect(await run(1)).toEqual(serial)
    expect(await run(3)).toEqual(serial)
    expect(serial.map((r: { seed: string }) => r.seed)).toEqual(items.map((x) => x.seed))
  }, 60000)
})

describe('the gate on workers restates seeds.mjs’s cohort rules (J444)', () => {
  it('the rate checks and their thresholds are the same in both files', () => {
    const a = readFileSync(resolve(root, 'docs/simulation/board/series-b/audit/seeds.mjs'), 'utf8')
    const b = readFileSync(resolve(root, 'docs/simulation/board/series-b/lib/gate.mjs'), 'utf8')
    const rate = (s: string) => /const RATE = new Set\((\[[^\]]+\])\)/.exec(s)![1]
    const share = (s: string) => /const SHARE = (\{[^\n]+\})/.exec(s)![1]
    expect(rate(b)).toBe(rate(a))
    expect(share(b)).toBe(share(a))
  })
})
