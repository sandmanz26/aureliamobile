// J449: fast checks for the app explorer's pure code (docs/simulation/app-explore/graph.mjs) and its
// committed outputs (app-map.json, the dry run's event log). The browser scripts themselves are slow and
// run on their own (map.mjs --check, dry-run.mjs --check); nothing here starts a browser.
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { clickEvent } from '../../../api/clicks'

const dir = resolve(__dirname, '../../../../docs/simulation/app-explore')
type El = { role: string; name: string; href?: string; w: number; h: number; state?: string }
type Persona = { traits: Record<string, number>; needWords?: string[]; wpm?: number }
type Map_ = { screens: { id: string; auth: string; pattern: string; elements: { role: string; name: string; href?: string }[] }[]; edges: { from: string; to: string; via: string; kind: string; auth: string }[]; counts: Record<string, number> }
type G = {
  ROUTES: { pattern: string; sample: string }[]
  toPattern: (p: string) => string
  normName: (s: string) => string
  rng: (seed: number) => () => number
  seedOf: (...p: string[]) => number
  chooseAction: (els: El[], o: { goal?: RegExp; persona: Persona; rand: () => number; visited?: Set<string>; tried?: Map<string, number> }) => { element: El; why: string } | null
  dwellMs: (words: number, p: Persona, r: () => number) => number
  diffMaps: (a: Map_, b: Map_) => string[]
  deadEnds: (m: Map_, auth?: string) => string[]
}
const load = async () => (await import(/* @vite-ignore */ pathToFileURL(resolve(dir, 'graph.mjs')).href)) as G
const persona: Persona = { traits: { openness: 0.4, conscientiousness: 0.7, patience: 0.35, need: 1 }, needWords: ['sleep'] }
const els: El[] = [
  { role: 'button', name: 'Sign in', w: 78, h: 44 },
  { role: 'link', name: 'Play Night Rain Sleep', href: '/play/:slug', w: 300, h: 200 },
  { role: 'button', name: 'Continue', w: 360, h: 48, state: 'disabled' },
  { role: 'button', name: 'Skip', w: 60, h: 44 },
]

describe('app explorer: graph and policy (J449)', () => {
  it('maps concrete addresses to route patterns and strips volatile numbers from names', async () => {
    const g = await load()
    expect(g.toPattern('/play/dolphins-frequency')).toBe('/play/:slug')
    expect(g.toPattern('/journeys/x')).toBe('/explore')
    expect(g.toPattern('/home/')).toBe('/home')
    expect(g.normName('Recreate 432 Hz  Reset')).toBe('Recreate # Hz Reset')
    for (const r of g.ROUTES) expect(g.toPattern(r.sample)).toBe(r.pattern)
  })
  it('is deterministic for a seed and different across seeds', async () => {
    const g = await load()
    const a = g.rng(g.seedOf('J449', 'p1')), b = g.rng(g.seedOf('J449', 'p1')), c = g.rng(g.seedOf('J449', 'p2'))
    const sa = [a(), a(), a()], sb = [b(), b(), b()], sc = [c(), c(), c()]
    expect(sa).toEqual(sb)
    expect(sa).not.toEqual(sc)
  })
  it('the goal wins; disabled and already-tried elements are never picked', async () => {
    const g = await load()
    const r = g.rng(1)
    expect(g.chooseAction(els, { goal: /^button:Sign in$/, persona, rand: r })?.element.name).toBe('Sign in')
    const noGoal = g.chooseAction(els, { persona, rand: r })
    expect(noGoal?.element.name).toBe('Play Night Rain Sleep')
    expect(noGoal?.why).toContain('need:sleep')
    expect(g.chooseAction(els, { goal: /Continue/, persona, rand: r })?.element.name).not.toBe('Continue')
    const tried = new Map([['link:Play Night Rain Sleep', 1], ['button:Sign in', 1], ['button:Skip', 1]])
    expect(g.chooseAction(els, { persona, rand: r, tried })).toBeNull()
  })
  it('reading time grows with words and stays bounded', async () => {
    const g = await load()
    const r = g.rng(7)
    const short = g.dwellMs(10, persona, r), long = g.dwellMs(300, persona, r)
    expect(short).toBeGreaterThanOrEqual(900)
    expect(long).toBeGreaterThan(short)
    expect(g.dwellMs(100000, persona, r)).toBeLessThanOrEqual(54000)
  })
})

describe('app explorer: committed outputs (J449)', () => {
  it('app-map.json is well formed: every edge joins known patterns, diffMaps of itself is empty', async () => {
    const g = await load()
    const map = JSON.parse(readFileSync(resolve(dir, 'app-map.json'), 'utf8')) as Map_
    expect(map.counts.screens).toBe(map.screens.length)
    expect(map.counts.edges).toBe(map.edges.length)
    expect(map.counts.elements).toBe(map.screens.reduce((n, s) => n + s.elements.length, 0))
    const patterns = new Set(g.ROUTES.map((r) => r.pattern))
    // J458: a real-state step (`/home#new`, `/start#time`) is its route's own screen.
    for (const e of map.edges) expect(patterns.has(e.from.split('#')[0]), `edge from ${e.from}`).toBe(true)
    expect(g.diffMaps(map, map)).toEqual([])
    expect(map.screens.some((s) => s.id === 'in:/home')).toBe(true)
  })
  it('the dry run log follows the click-insights schema', () => {
    const f = resolve(__dirname, '../../../../docs/reports/app-explore/dry-run/events.json')
    expect(existsSync(f)).toBe(true)
    const log = JSON.parse(readFileSync(f, 'utf8')) as { events: unknown[]; shots: string[]; metrics: { views: number; taps: number } }
    for (const e of log.events) expect(clickEvent.safeParse(e).success, JSON.stringify(e)).toBe(true)
    expect(log.events.filter((e) => (e as { type: string }).type === 'view').length).toBe(log.metrics.views)
    for (const s of log.shots) expect(existsSync(resolve(f, '..', s)), s).toBe(true)
  })
})
