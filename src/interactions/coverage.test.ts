import { expect, it } from 'vitest'
import { COVERAGE, testsFor } from './planned'
import { REGISTRY } from './registry'
import cards from './cards.test.tsx?raw'
import intents from './intents.test.ts?raw'

/** Admin → Interaksi names the tests behind each answer. This keeps that list true. */
it('every answer names tests that exist, and says when, never and what it uses', () => {
  const code = `${cards}${intents}`
  expect(Object.keys(COVERAGE).sort()).toEqual(REGISTRY.map((e) => e.id).sort())
  for (const e of REGISTRY) {
    for (const t of testsFor(e.id)) expect(code, `${e.id}: ${t}`).toContain(`it('${t}'`)
    for (const s of [e.title, e.back, e.when, e.never, e.uses, ...e.says]) expect(s.trim().length, e.id).toBeGreaterThan(1)
  }
})
it('no answer promises, cheers, shouts or uses our own names', () => {
  for (const e of REGISTRY) {
    const shown = [e.title, e.reply.toString()].join(' ')
    expect(shown, e.id).not.toMatch(/StateFlip|AKP|great job|you’ve got this|I understand how|everything will be|(?<![=!(])!(?=')/i)
  }
})
