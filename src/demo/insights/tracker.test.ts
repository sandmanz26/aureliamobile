import { describe, expect, it } from 'vitest'
import { labelFor } from './tracker'

describe('click insights never record a person’s own words (U276)', () => {
  it('uses the fixed name on, inside and around a private element', () => {
    document.body.innerHTML =
      '<div id="bubble"><p id="words" data-insights-label="Chat message">I feel <b id="in">restless</b></p></div><button id="b">Save</button>'
    for (const id of ['bubble', 'words', 'in']) expect(labelFor(document.getElementById(id)!)).toBe('Chat message')
    expect(labelFor(document.getElementById('b')!)).toBe('Save')
  })
})
