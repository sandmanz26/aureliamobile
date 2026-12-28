import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/styles/desktop.css', 'utf8')

/** Every style rule with the at-rules around it. Small on purpose: the file holds plain rules in media queries. */
function rules(source: string): { at: string[]; selector: string }[] {
  const text = source.replace(/\/\*[\s\S]*?\*\//g, '')
  const open: string[] = []
  const out: { at: string[]; selector: string }[] = []
  let from = 0
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{') {
      const head = text.slice(from, i).split(';').pop()!.trim()
      if (!head.startsWith('@')) out.push({ at: open.filter((x) => x.startsWith('@')), selector: head })
      open.push(head)
      from = i + 1
    } else if (text[i] === '}') {
      open.pop()
      from = i + 1
    }
  }
  return out
}

const wide = (at: string[]) => at.some((x) => Number(/^@media \(min-width: (\d+)px\)$/.exec(x)?.[1] ?? 0) >= 1024)
const named = /^:root(:is\((\[data-ui-version='(1[789]|2[012])'\](, )?)+\)|\[data-ui-version='(1[789]|2[012])'\])/

/** One selector list into its members, without cutting inside `:is(…)`. */
function members(selector: string): string[] {
  const out = ['']
  let depth = 0
  for (const c of selector) {
    if (c === '(') depth++
    if (c === ')') depth--
    if (c === ',' && depth === 0) out.push('')
    else out[out.length - 1] += c
  }
  return out.map((s) => s.trim())
}

describe('the desktop layout of v17 and v18 cannot reach a phone (J503)', () => {
  const all = rules(css)

  it('has rules to check', () => {
    expect(all.length).toBeGreaterThan(80)
  })

  it('keeps every rule inside a min-width query of at least 1024px', () => {
    expect(all.filter((r) => !wide(r.at)).map((r) => r.selector)).toEqual([])
  })

  it('names version 17 or 18 at the front of every selector', () => {
    expect(all.flatMap((r) => members(r.selector)).filter((s) => !named.test(s))).toEqual([])
  })

  it('would catch a rule written outside the query', () => {
    const [bad] = rules(":root[data-ui-version='17'] .x { color: red; }")
    expect(wide(bad.at)).toBe(false)
    expect(wide(rules('@media (min-width: 640px) { .x { color: red } }')[0].at)).toBe(false)
  })
})
