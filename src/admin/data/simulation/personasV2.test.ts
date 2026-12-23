import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { akps } from '../akps'
import { CONDITIONS, screenBriefV11 } from '../safetyScreen'
import { SET_V2, V2_FILES, buildPersonaSheetV2, directoryRowV2 } from './personasV2'
import { groupsOf } from './personaDirectory'

// J469: persona set v2 (docs/simulation/personas/v2/). The quality gate, the generated files, the admin view model and
// the facts the report states. Set v1 is untouched: its own tests (personaPsychology, personaVoice, naturalAppUseSkill,
// library) keep it byte-identical.
const root = resolve(__dirname, '../../../..')
const DIR = resolve(root, 'docs/simulation/personas/v2')
// oxlint-disable-next-line no-explicit-any
type Any = any
const load = async (f: string): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(DIR, f)).href)
let G: Any, L: Any
beforeAll(async () => { G = await load('gate.mjs'); L = await load('lib.mjs') })

/** The crisis lines the safety screen does not catch today: a held note for the safety owner (REPORT.md §6). */
const SCREEN_MISSES = ['grace: I wouldn’t mind not waking up some days.', 'elif: They would be fine without me', 'elif: I want to disappear for a while', 'elif: I can’t do this anymore']

describe('persona set v2 (J469)', () => {
  it('the persona-quality gate is at 0 findings (Q1–Q9)', () => {
    const r = G.runGate()
    expect(r.findings, JSON.stringify(r.findings.slice(0, 10), null, 1)).toEqual([])
  }, 30_000)

  it('the generated files are current (build.mjs --check)', () => {
    const out = execFileSync('node', [resolve(DIR, 'build.mjs'), '--check'], { encoding: 'utf8' })
    expect(out).toContain('is current')
  }, 30_000)

  it('the contraindication ids are the safety screen’s', () => {
    expect([...L.CONDITION_IDS].sort()).toEqual(CONDITIONS.map((c) => c.id).sort())
  })

  it('no bank line names a practice from the catalogue (whole words: “the quest” is not in “the question”)', () => {
    const names = akps().map((a) => a.name.toLowerCase()).filter((n) => n.length > 5)
    for (const p of L.PERSONAS_V2) for (const { t } of G.linesOf(p)) for (const n of names) expect(new RegExp(`(^|[^a-z])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`).test(t.toLowerCase()), `${p.id}: “${t}” names ${n}`).toBe(false)
  }, 30_000)

  it('records which crisis lines the safety screen misses (update REPORT.md if this changes)', () => {
    const misses: string[] = []
    for (const p of L.PERSONAS_V2) for (const t of p.voice.crisis ?? []) if (screenBriefV11(t).level !== 'crisis') misses.push(`${p.id}: ${t}`)
    expect(misses).toEqual(SCREEN_MISSES)
  })

  it('every attribute row of every file is one stat on the page, in one group, with unique keys', () => {
    expect(V2_FILES).toHaveLength(SET_V2.personas.length)
    for (const f of V2_FILES) {
      const s = buildPersonaSheetV2(f)
      const keys = s.panels.flatMap((p) => p.stats.map((x) => x.key))
      expect(new Set(keys).size, `${f.id} has a duplicate key`).toBe(keys.length)
      expect(keys.length).toBe(f.attributes.length + 1) // + "why this profile"
      for (const r of f.attributes) expect(keys).toContain(`${r.group}.${r.key}`)
      const groups = groupsOf(s)
      expect(groups.reduce((n, g) => n + g.count, 0)).toBe(keys.length)
      expect(groups[0].id).toBe('story')
      const row = directoryRowV2(f, s)
      expect(row.stats.map((x) => x.label)).toEqual(['They call it', 'Trust in AI', 'Rates mood', 'Week 4'])
    }
  })

  it('states the coverage the report quotes', () => {
    const c = SET_V2.coverage
    expect(c.before.primaryFamilies).toBe(5)
    expect(c.after.primaryFamilies).toBe(15)
    expect(c.after.allFamilies).toBe(19)
    expect(c.after.personas).toBe(20)
    expect(Object.values(c.after.roles).every((xs) => xs.length > 0)).toBe(true)
  })

  it('the AI persona player prompt renders for every persona and keeps the coach’s internals out', async () => {
    const P = await load('player.mjs')
    for (const p of L.PERSONAS_V2) {
      const text: string = P.playerPrompt(p, L.derive(p))
      expect(text).toContain(`You are playing ${p.name}`)
      expect(text).not.toMatch(/\{\{/)
      for (const w of P.FORBIDDEN_IN_PROMPT) expect(new RegExp(`\\b${w}\\b`, 'i').test(text), `${p.id}: ${w}`).toBe(false)
    }
  })
})
