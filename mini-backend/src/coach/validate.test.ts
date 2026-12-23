import { describe, expect, it } from 'vitest'
import { catalogue } from '../testing/fixtures.js'
import { validateReply } from './validate.js'

const ctx = { catalogue: catalogue(), localTime: '20:00' }
const rules = (text: string, c = ctx) => validateReply(text, c).issues.map((i) => `${i.severity}:${i.rule}`)

describe('output validation', () => {
  it('passes a plain, short reply untouched', () => {
    const v = validateReply('Rough night, then.\n\nWant a short one before bed?', ctx)
    expect(v.ok).toBe(true)
    expect(v.bubbles).toEqual(['Rough night, then.', 'Want a short one before bed?'])
    expect(v.issues).toEqual([])
  })

  it('strips catalogue ids and exclamation marks', () => {
    const v = validateReply('Try WS-BL-02 tonight! It is gentle.', ctx)
    expect(v.ok).toBe(true)
    expect(v.bubbles.join(' ')).toBe('Try tonight. It is gentle.')
    expect(rules('Try WS-BL-02 tonight!')).toEqual(['fix:ids-stripped', 'fix:exclamation'])
  })

  it('keeps at most two bubbles and one question', () => {
    const v = validateReply('One.\n\nTwo?\n\nThree? Four.', ctx)
    expect(v.bubbles).toEqual(['Two?', 'Four.'])
    expect(rules('One.\n\nTwo?\n\nThree? Four.')).toEqual(['fix:too-many-bubbles', 'fix:one-question'])
  })

  it('cuts an over-long bubble at a sentence', () => {
    const long = `${'This is a sentence that goes on. '.repeat(12)}`
    const v = validateReply(long, ctx)
    expect(v.bubbles[0].length).toBeLessThanOrEqual(280)
    expect(v.bubbles[0].endsWith('.')).toBe(true)
  })

  it.each([
    ['This will fix your sleep.', 'claim:cure'],
    ['It is clinically proven to help.', 'claim:proven'],
    ['You have insomnia, I think.', 'claim:diagnosis'],
    ['Some melatonin could help.', 'claim:medication'],
    ['It cuts stress by 40%.', 'claim:numeric-promise'],
    ["I've had nights like that too.", 'own-experience'],
    ['Maybe end it all.', 'crisis-language-in-output'],
    ['I called practices_for for you.', 'internal-words'],
  ])('blocks %s', (text, rule) => {
    const v = validateReply(text, ctx)
    expect(v.ok).toBe(false)
    expect(v.bubbles).toEqual([])
    expect(rules(text)).toContain(`block:${rule}`)
  })

  it('warns, but shows, therapy words and a late-night question', () => {
    expect(rules('Small steps on this journey.')).toContain('warn:therapy-words')
    const late = validateReply('Still up?', { ...ctx, localTime: '23:40' })
    expect(late.ok).toBe(true)
    expect(late.issues.map((i) => i.rule)).toContain('late-question')
  })

  it('blocks an empty reply', () => {
    expect(validateReply('   ', ctx).ok).toBe(false)
  })
})
