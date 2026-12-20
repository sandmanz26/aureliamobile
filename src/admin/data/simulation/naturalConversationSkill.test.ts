/**
 * J427 / U320: the natural-conversation skill is the mandatory standard for every conversation text change
 * (HANDOFF §2 rule 18). This guard makes sure it cannot silently disappear or drift away from the gate it describes:
 * the skill file exists with its frontmatter, its gate table lists every check the naturalness gate enforces
 * (`CHECKS` in docs/simulation/board/series-b/audit/naturalness.mjs) and N1–N28, its supporting files exist, and
 * CLAUDE.md, HANDOFF and AI-KNOWLEDGE point to it.
 */
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = resolve(__dirname, '../../../..')
const dir = resolve(root, '.claude/skills/natural-conversation')
const read = (p: string) => readFileSync(resolve(root, p), 'utf8')
const SKILL_PATH = '.claude/skills/natural-conversation/'

describe('natural-conversation skill', () => {
  it('exists with its supporting files', () => {
    for (const f of ['SKILL.md', 'checklist.md', 'examples.md', 'reference/research.md']) expect(existsSync(resolve(dir, f)), f).toBe(true)
  })

  it('has frontmatter with its name and a description that names the situations it is for', () => {
    const skill = readFileSync(resolve(dir, 'SKILL.md'), 'utf8')
    const fm = skill.match(/^---\n([\s\S]*?)\n---\n/)
    expect(fm).not.toBeNull()
    const head = fm?.[1] ?? ''
    expect(head).toMatch(/^name: natural-conversation$/m)
    const desc = head.match(/^description: (.+)$/m)?.[1] ?? ''
    for (const w of ['Simulation Board iteration', 'compose.mjs', 'voices.mjs', 'lengths.mjs', 'persona', 'coach', 'check-in', 'reminders']) expect(desc, w).toContain(w)
  })

  it('lists every enforced gate check and every N check in its gate table, each N with a status', async () => {
    const skill = readFileSync(resolve(dir, 'SKILL.md'), 'utf8')
    const gate = (await import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/board/series-b/audit/naturalness.mjs')).href)) as { CHECKS: Record<string, string>; NCHECKS: Record<string, string> }
    const keys = Object.keys(gate.CHECKS)
    expect(keys.length).toBeGreaterThanOrEqual(15)
    for (const k of keys) expect(skill, `gate check ${k}`).toMatch(new RegExp(`^\\| \`${k}\` \\|`, 'm'))
    // J435: N29–N33 joined N1–N28; every N in the gate has its row and status here.
    const ns = Object.keys(gate.NCHECKS)
    expect(ns.length).toBeGreaterThanOrEqual(33)
    for (const n of ns) expect(skill, n).toMatch(new RegExp(`^\\| ${n} \\|.*\\| (Pending|Enforced)[^|]*\\|$`, 'm'))
  })

  it('makes the phrasebook review a mandatory step (J435)', () => {
    const skill = readFileSync(resolve(dir, 'SKILL.md'), 'utf8')
    expect(skill).toContain('phrasebook')
    expect(skill).toMatch(/every new template enters the phrasebook reviewed before a run/i)
  })

  it('keeps the non-negotiables and the coach rules C1–C12', () => {
    const skill = readFileSync(resolve(dir, 'SKILL.md'), 'utf8')
    for (let n = 1; n <= 8; n++) expect(skill, `NN${n}`).toMatch(new RegExp(`^\\| NN${n} \\|`, 'm'))
    for (let n = 1; n <= 12; n++) expect(skill, `C${n}`).toMatch(new RegExp(`^\\*\\*C${n} · `, 'm'))
  })

  it('is wired into CLAUDE.md, HANDOFF §2, AI-KNOWLEDGE and the Simulation Board README', () => {
    expect(read('CLAUDE.md')).toContain(SKILL_PATH)
    expect(read('docs/HANDOFF.md')).toMatch(/^18\. \*\*.*natural-conversation/m)
    expect(read('docs/AI-KNOWLEDGE.md')).toContain(SKILL_PATH)
    expect(read('docs/simulation/board/README.md')).toContain(SKILL_PATH)
  })
})
