import { describe, expect, it } from 'vitest'
import data from './seriesB-iteration1.json'
import type { Persona, SimData, Step } from './simulation'
import { thread } from './simulation'
import { awakeText, clockAt, laterDayBridge, toAllScreen, toItems, toScreen, withBuilds, type SimItem, type SimStep } from './toThread'
import { stampChapter } from './timeline'

const d = data as unknown as SimData
const by = (id: string) => d.personas.find((p) => p.id === id) as Persona
const all = (p: Persona) => p.chapters.map((c) => ({ c, steps: withBuilds(c, thread(p, c)) }))

describe('withBuilds', () => {
  it('creates chapter 1, prepares every later chapter, and rebuilds after a swap', () => {
    for (const p of d.personas) {
      for (const { c, steps } of all(p)) {
        const b = steps.filter((s) => s.k === 'build')
        expect(b.filter((s) => s.k === 'build' && s.reason !== 'tweak')).toHaveLength(1)
        expect(b.find((s) => s.k === 'build' && s.reason !== 'tweak')).toMatchObject({ reason: c.n === 1 ? 'create' : 'prepare' })
        const swaps = thread(p, c).filter((s, i, a) => s.k === 'user' && a[i - 1]?.k === 'ai' && (a[i - 1] as Extract<Step, { k: 'ai' }>).e.swap).length
        expect(b.filter((s) => s.k === 'build' && s.reason === 'tweak')).toHaveLength(swaps)
      }
    }
  })

  it('keeps every original step, in order', () => {
    const p = by('maya')
    const c = p.chapters[0]
    expect(withBuilds(c, thread(p, c)).filter((s) => s.k !== 'build')).toEqual(thread(p, c))
  })
})

describe('toItems: every action kind maps to the app’s own shapes', () => {
  const kinds = new Map<string, SimItem[]>()
  for (const p of d.personas) for (const { c, steps } of all(p)) {
    const items = toItems(p, c, steps, steps.length, false)
    steps.forEach((s) => {
      const k = s.k === 'ai' ? `ai:${s.e.ui}` : s.k === 'steer' ? `steer:${s.change === 'referral' ? 'referral' : 'other'}` : s.k
      if (!kinds.has(k)) kinds.set(k, items)
    })
  }

  it('covers asks, typed, confirm, rating, insight/data, player, reminder, safety, end and build', () => {
    // J439: the goal-reached news is said with the question after it (one message, chips 'Light version' / 'New goal'), so
    // no flip message stands alone any more; its words are in that question's message.
    for (const k of ['ai:typed', 'ai:chips', 'ai:confirm', 'ai:rating', 'ai:data', 'ai:insight', 'ai:change', 'user', 'silent', 'player', 'reminder', 'steer:referral', 'end', 'build']) {
      expect(kinds.has(k), k).toBe(true)
    }
    const flips = d.personas.flatMap((p) => p.chapters.flatMap((c) => c.log.filter((e) => e.ui === 'flip')))
    expect(flips.length).toBeGreaterThan(0)
    for (const p of d.personas) for (const c of p.chapters) { const f = c.log.find((e) => e.ui === 'flip'); const q = c.log.find((e) => e.id === '100'); if (f && q) { expect(f.quiet).toBe(true); expect(q.text.startsWith(f.text)).toBe(true) } }
  })

  it('asks carry their options as the chat’s tap-to-send prompts until answered', () => {
    const p = by('maya')
    for (const { c, steps } of all(p)) {
      const i = steps.findIndex((s) => s.k === 'ai' && s.e.ui === 'confirm')
      if (i < 0) continue
      const open = toItems(p, c, steps, i + 1, false).find((x) => x.type === 'message' && x.n === (steps[i] as Extract<Step, { k: 'ai' }>).n)
      expect(open?.type === 'message' && open.message.prompts).toEqual(['Ready', 'Not now'])
      return
    }
  })

  it('a reply is a user message; a silence shows nothing; a card follows its message', () => {
    const p = by('maya')
    // J435: a typed or quick-reply answer is the person's message; a check-in tapped on the scale is not (see below).
    const { c, steps } = all(p).find(({ steps }) => steps.some((s) => s.k === 'user' && !s.text.includes('→')))!
    const items = toItems(p, c, steps, steps.length, false)
    const u = steps.find((s) => s.k === 'user' && !s.text.includes('→')) as Extract<Step, { k: 'user' }>
    expect(items.some((x) => x.type === 'message' && x.message.from === 'user' && x.message.text === u.text)).toBe(true)
    const withCard = all(by('tomas')).find(({ steps }) => steps.some((s) => s.k === 'ai' && s.e.card))!
    const ci = toItems(by('tomas'), withCard.c, withCard.steps, withCard.steps.length, false)
    const k = ci.findIndex((x) => x.type === 'card')
    expect(ci[k - 1].type).toBe('message')
  })


  it('J435: a check-in tapped on the scale shows as what was tapped, never as notation in a typed bubble', () => {
    const p = by('maya')
    const { c, steps } = all(p).find(({ steps }) => steps.some((s) => s.k === 'user' && s.text.includes('→')))!
    const items = toItems(p, c, steps, steps.length, false)
    expect(items.some((x) => x.type === 'message' && x.message.from === 'user' && x.message.text.includes('→'))).toBe(false)
    const a = items.find((x) => x.type === 'answer')
    expect(a && a.type === 'answer' && a.kind).toBe('checkin')
    expect(a && a.type === 'answer' ? a.pills.map((x) => x.label) : []).toEqual(['Before', 'Now'])
  })
  it('safety offers the app’s own “Get help now”', () => {
    const p = by('maya')
    const c = p.chapters[p.end.ch - 1]
    const steps = withBuilds(c, thread(p, c))
    const items = toItems(p, c, steps, steps.length, false)
    expect(items.some((x) => x.type === 'message' && x.message.prompts?.includes('Get help now'))).toBe(true)
  })

  it('a live build is building, then ready; day separators and times appear', () => {
    const p = by('maya')
    const c = p.chapters[0]
    const steps = withBuilds(c, thread(p, c))
    const b = steps.findIndex((s) => s.k === 'build')
    const live = toItems(p, c, steps, b + 1, true)
    expect(live.find((x) => x.type === 'build')).toMatchObject({ state: 'building' })
    expect(toItems(p, c, steps, b + 2, true).find((x) => x.type === 'build')).toMatchObject({ state: 'ready' })
    expect(live[0]).toMatchObject({ type: 'day', label: 'Day 1 · Mon' })
    expect(live.some((x) => x.type === 'time' && /^Aurelia · 21:1\d$/.test(x.label))).toBe(true)
  })

  it('shows each missed day with its own day and reminder (J423: the chat is on the day it was offered)', () => {
    const p = by('siti')
    const hit = all(p).find(({ c }) => c.play.attempts.length > 2)
    if (!hit) return
    const items = toItems(p, hit.c, hit.steps, hit.steps.length, false)
    const days = items.filter((x) => x.type === 'day').map((x) => (x.type === 'day' ? x.label : ''))
    expect(days.length).toBeGreaterThanOrEqual(hit.c.play.attempts.length)
    expect(items.filter((x) => x.type === 'notice' && x.icon === 'bell').length).toBe(hit.c.play.attempts.length - 1)
  })
})

describe('toScreen and toAllScreen', () => {
  it('typing before Aurelia speaks, a banner on a fresh reminder, a typed reply in the composer', () => {
    const p = by('siti')
    for (const { c, steps } of all(p)) {
      const r = steps.findIndex((s) => s.k === 'reminder')
      if (r < 0) continue
      const sc = toScreen(p, c, steps, r + 1, true)
      expect(sc.banner).toBeTruthy()
      expect(toScreen(p, c, steps, r + 1, false).banner).toBeNull()
      break
    }
    const maya = by('maya')
    const c = maya.chapters[0]
    const steps = withBuilds(c, thread(maya, c))
    expect(toScreen(maya, c, steps, 0, true).typing).toBe(true)
    expect(clockAt(maya, c, steps, 1)).toMatch(/^Day 1 · Mon · 21:1\d$/)
  })

  it('the all-chapters history has one marker per chapter', () => {
    const p = by('tomas')
    const sc = toAllScreen(p, all(p).map((x) => x.steps))
    expect(sc.items.filter((x) => x.type === 'chapter')).toHaveLength(p.chapters.length)
  })
})

describe('message ids', () => {
  it('are unique across the whole all-chapters history', () => {
    const p = by('maya')
    const ids = toAllScreen(p, all(p).map((x) => x.steps)).items.flatMap((x) => (x.type === 'message' ? [x.message.id] : []))
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('J436: the pause after a question left unanswered, and sleep words in the morning', () => {
  it('waits after a question nobody answered, and shows the time on the bubble after the wait', () => {
    let seen = 0
    for (const p of d.personas) for (const c of p.chapters) {
      const steps = withBuilds(c, thread(p, c))
      const stamps = stampChapter(p, c, steps)
      steps.forEach((s, i) => {
        if (s.k !== 'silent' || !s.wait) return
        const q = steps.slice(0, i).reverse().find((x) => x.k === 'ai')
        const nx = steps.findIndex((x, j) => j > i && x.k === 'ai')
        if (!q || nx < 0 || !stamps[nx] || !stamps[i - 1]) return
        seen++
        const gap = (stamps[nx].day - stamps[i - 1].day) * 1440 + stamps[nx].at - stamps[i - 1].at
        expect(gap).toBeGreaterThanOrEqual(10)
        const items = toItems(p, c, steps, steps.length, false, stamps)
        const at = items.findIndex((x) => x.key === `${c.n}-${nx}`)
        // the item before the bubble (or before its chapter card) is its own time label
        const before = items.slice(0, at).reverse().find((x) => x.type === 'time' || x.type === 'message')
        expect(before?.type).toBe('time')
      })
    }
    expect(seen).toBeGreaterThan(10)
  })

  it('drops the words that send someone to sleep from a message read just after they wake, not at night', () => {
    const maya = by('maya') // wakes 07:10, in bed 23:45
    expect(awakeText(maya, { day: 3, at: 7 * 60 + 21 }, 'A dip, then. Sleep if you can.')).toBe('A dip, then.')
    expect(awakeText(maya, { day: 3, at: 23 * 60 + 20 }, 'A dip, then. Sleep if you can.')).toBe('A dip, then. Sleep if you can.')
    // J438: not in the middle of the person's day either: Lina at 19:04, her night shift starting, bed at 09:15.
    expect(awakeText({ id: 'lina' }, { day: 14, at: 19 * 60 + 4 }, 'Still heavy, then. Sleep if you can.')).toBe('Still heavy, then.')
    expect(awakeText({ id: 'lina' }, { day: 14, at: 8 * 60 + 20 }, 'Still heavy, then. Sleep if you can.')).toBe('Still heavy, then. Sleep if you can.')
    // just past bed is still night: the words stay
    expect(awakeText({ id: 'ken' }, { day: 3, at: 22 * 60 + 3 }, 'Still hard. Rest if you can.')).toBe('Still hard. Rest if you can.')
    expect(awakeText(maya, { day: 3, at: 18 * 60 + 58 }, 'Sorry it went the other way. Get some sleep if you can.')).toBe('Sorry it went the other way.')
    expect(awakeText(maya, { day: 3, at: 7 * 60 + 21 }, 'Sleep well.')).toBe('Sleep well.')
  })
})

describe('laterDayBridge (J440: the bridge before a referral the morning after)', () => {
  const steps = [
    { k: 'user', text: 'Hard to tell. The house is very quiet after six.' },
    { k: 'ai', n: 1, e: { text: 'x' } },
    { k: 'steer', text: 'referral', change: 'referral' },
  ] as unknown as SimStep[]
  const bridge = 'The house going quiet after six. That’s a long stretch of evening.'
  it('says which message it is about when shown on a later day', () => {
    expect(laterDayBridge(steps, [{ day: 34, at: 21 * 60 + 13 }, { day: 35, at: 6 * 60 + 2 }], 1, bridge)).toBe(`About last night. ${bridge}`)
    expect(laterDayBridge(steps, [{ day: 34, at: 9 * 60 }, { day: 35, at: 15 * 60 }], 1, bridge)).toBe(`About yesterday. ${bridge}`)
  })
  it('leaves a same-day bridge, a line not before a referral and a long bridge as they are', () => {
    expect(laterDayBridge(steps, [{ day: 34, at: 21 * 60 }, { day: 34, at: 21 * 60 + 1 }], 1, bridge)).toBe(bridge)
    expect(laterDayBridge(steps.slice(0, 2), [{ day: 34, at: 21 * 60 }, { day: 35, at: 6 * 60 }], 1, bridge)).toBe(bridge)
    expect(laterDayBridge(steps, [{ day: 34, at: 21 * 60 }, { day: 35, at: 6 * 60 }], 1, 'One. Two. Three.')).toBe('One. Two. Three.')
  })
})
