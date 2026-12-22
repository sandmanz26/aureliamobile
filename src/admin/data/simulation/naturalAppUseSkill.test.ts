/**
 * J459 / U352: the natural-app-use skill is the mandatory standard for every persona that uses or tests the app
 * (HANDOFF §2 rule 19). This guard makes sure it cannot silently disappear or drift from what it describes: the skill
 * file exists with its frontmatter, its gate table lists every check the use gate enforces (`UCHECKS` in
 * docs/simulation/app-explore/use-gate.mjs) with a status, it names every J459 policy formula (`FORMULAS` in
 * series-b/lib/app/policy.mjs) and every app metric (`APP_METRICS`), keeps NA1–NA9 and its sections, and CLAUDE.md,
 * HANDOFF, NATURAL-USE.md and the natural-conversation skill point to it.
 */
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = resolve(__dirname, '../../../..')
const dir = resolve(root, '.claude/skills/natural-app-use')
const read = (p: string) => readFileSync(resolve(root, p), 'utf8')
const SKILL_PATH = '.claude/skills/natural-app-use/'
const imp = async <T,>(p: string) => (await import(/* @vite-ignore */ pathToFileURL(resolve(root, p)).href)) as T

describe('natural-app-use skill', () => {
  it('exists with its reference file', () => {
    for (const f of ['SKILL.md', 'reference/gaps.md']) expect(existsSync(resolve(dir, f)), f).toBe(true)
  })

  it('has frontmatter with its name and a description that names what it is for', () => {
    const fm = readFileSync(resolve(dir, 'SKILL.md'), 'utf8').match(/^---\n([\s\S]*?)\n---\n/)
    expect(fm).not.toBeNull()
    const head = fm?.[1] ?? ''
    expect(head).toMatch(/^name: natural-app-use$/m)
    const desc = head.match(/^description: (.+)$/m)?.[1] ?? ''
    for (const w of ['persona', 'runner.mjs', 'policy.mjs', 'use-gate.mjs', 'natural-use.mjs', 'Simulation Board', 'held-notes']) expect(desc, w).toContain(w)
  })

  it('lists every use-gate check in its gate table with a status', async () => {
    const skill = readFileSync(resolve(dir, 'SKILL.md'), 'utf8')
    const { UCHECKS } = await imp<{ UCHECKS: Record<string, string> }>('docs/simulation/app-explore/use-gate.mjs')
    const ks = Object.keys(UCHECKS)
    expect(ks.length).toBeGreaterThanOrEqual(13)
    for (const k of ks) expect(skill, k).toMatch(new RegExp(`^\\| ${k} \\|.*\\| (Enforced|Pending)[^|]*\\|$`, 'm'))
  })

  it('names every J459 policy formula and every app metric', async () => {
    const skill = readFileSync(resolve(dir, 'SKILL.md'), 'utf8')
    const { FORMULAS } = await imp<{ FORMULAS: Record<string, string> }>('docs/simulation/board/series-b/lib/app/policy.mjs')
    const human = Object.entries(FORMULAS).filter(([, v]) => v.startsWith('J459')).map(([k]) => k)
    expect(human).toEqual(['expectation', 'familiarity', 'ambiguity', 'confusion', 'interruption', 'frustration', 'nightStress', 'feel'])
    expect(skill).toContain('fam(k) = max(learnFloor, (1 + k)^(−learnAlpha))')
    expect(skill).toContain('ambiguity × confuseK × (1 − readShare) × fam(k)')
    expect(skill).toContain('min(0.6, abandonPerFlowStep × (1 + 4·F ÷ tolerance))')
    const { APP_METRICS } = await imp<{ APP_METRICS: Record<string, { request: string }> }>('docs/simulation/board/series-b/lib/metrics/app/index.mjs')
    for (const [id, m] of Object.entries(APP_METRICS)) if (m.request === 'J459') expect(skill, id).toContain(`\`${id}\``)
  })

  it('keeps the non-negotiables, the per-action record, the reading process, the held-notes rule and a changelog', () => {
    const skill = readFileSync(resolve(dir, 'SKILL.md'), 'utf8')
    for (let n = 1; n <= 9; n++) expect(skill, `NA${n}`).toMatch(new RegExp(`^\\| NA${n} \\|`, 'm'))
    for (const f of ['why', 'expect', 'got', 'match', 'feel', 'confused']) expect(skill, f).toMatch(new RegExp(`^\\| \`${f}\` \\|`, 'm'))
    expect(skill).toMatch(/^## 7 · The reading process/m)
    expect(skill).toMatch(/Read 10 sessions like a human/)
    expect(skill).toMatch(/^## 8 · Held notes, never changes/m)
    expect(skill).toMatch(/^## 10 · Changelog/m)
  })

  it('is wired into CLAUDE.md, HANDOFF §2, NATURAL-USE.md and the natural-conversation skill', () => {
    expect(read('CLAUDE.md')).toContain(SKILL_PATH)
    expect(read('docs/HANDOFF.md')).toMatch(/^19\. \*\*The natural-app-use skill/m)
    expect(read('docs/simulation/app-explore/NATURAL-USE.md')).toContain(SKILL_PATH)
    expect(read('.claude/skills/natural-conversation/SKILL.md')).toContain(SKILL_PATH)
    expect(read('docs/AI-KNOWLEDGE.md')).toContain(SKILL_PATH)
  })
})
