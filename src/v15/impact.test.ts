import { describe, expect, it } from 'vitest'
import { progressFor } from '../lib/progress'
import { CURRENT_USER } from '../lib/people'
import { SESSIONS, isPublished } from '../lib/sessions'
import { EARNINGS_PER_SESSION, fmtCount, impactFor, impactSentence, parseCount } from './impact'

const pub = (slug: string) => isPublished(SESSIONS.find((s) => s.slug === slug)!)

describe('v15 Progress: Others', () => {
  it('reads and writes the catalogue’s counts', () => {
    expect(parseCount('124k')).toBe(124000)
    expect(parseCount('9.8k')).toBe(9800)
    expect(parseCount('980')).toBe(980)
    expect(parseCount('1.2m')).toBe(1200000)
    expect(parseCount('n/a')).toBe(0)
    expect(fmtCount(164400)).toBe('164k')
    expect(fmtCount(12920)).toBe('12.9k')
    expect(fmtCount(980)).toBe('980')
  })

  it('sums only the sessions you made and published, so it agrees with each About page', () => {
    const i = impactFor(SESSIONS, { author: CURRENT_USER, isPublished: pub, firstTime: false })
    expect(i.state).toBe('example')
    const mine = SESSIONS.filter((s) => s.author === CURRENT_USER && isPublished(s))
    expect(i.sessions.map((s) => s.slug).sort()).toEqual(mine.map((s) => s.slug).sort())
    expect(i.sessions.every((s) => s.slug !== 'evening-unwind-v3' && s.slug !== 'monday-reset')).toBe(true)
    expect(i.plays).toBe(mine.reduce((t, s) => t + parseCount(s.plays), 0))
    // The About page's earnings per published session is the figure summed here.
    expect(progressFor(mine[0]).earnings).toBe(EARNINGS_PER_SESSION.toLocaleString('en-US'))
    expect(i.coins).toBe(mine.length * EARNINGS_PER_SESSION)
    expect(impactSentence(i)).toMatch(/^Your sessions were played \d/)
  })

  it('community without ranks: what one person did, never a position', () => {
    const i = impactFor(SESSIONS, { author: CURRENT_USER, isPublished: pub, firstTime: false })
    for (const l of i.lines) expect(`${l.person} ${l.did} ${l.session} ${l.after ?? ''}`).not.toMatch(/\b(top|rank|#\d|first place|leader|best)\b/i)
  })

  it('is empty for someone new, or with nothing published', () => {
    expect(impactFor(SESSIONS, { author: CURRENT_USER, isPublished: pub, firstTime: true }).state).toBe('empty')
    const none = impactFor(SESSIONS, { author: CURRENT_USER, isPublished: () => false, firstTime: false })
    expect(none).toMatchObject({ state: 'empty', plays: 0, lines: [] })
    expect(impactSentence(none)).toBe('Share a session and see who it helps.')
  })
})
