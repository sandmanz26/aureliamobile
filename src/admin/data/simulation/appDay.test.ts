import { describe, expect, it } from 'vitest'
import eleven from './iteration11.json'
import ten from './iteration10.json'
import { appText, dayItems, frameOf, itemSteps, phoneAt } from './appDay'
import { askedSameNight, type DataAi } from './iterationAi'

const D = eleven as unknown as DataAi
const A = D.app!
const runs = D.runs['11th']!
const day = (id: string, n: number) => { const d = runs[id].days.find((x) => x.day === n)!; const ev = A.people[id].events.filter((e) => e.day === n); return { d, ev, items: dayItems(d, ev) } }

describe('Iteration 11th: the app and the chat on one clock (J492)', () => {
  it('keeps every app step and every chat line of every day, in order, once', () => {
    for (const p of D.people) for (const d of runs[p.id].days) {
      const ev = A.people[p.id].events.filter((e) => e.day === d.day)
      const items = dayItems(d, ev)
      expect(items.flatMap((x) => (x.surface === 'chat' ? [x.i] : []))).toEqual(d.entries.map((_, i) => i))
      expect(items.flatMap((x) => (x.surface === 'app' ? [x.ev] : []))).toEqual(ev)
      expect(itemSteps(d, items)).toHaveLength(items.length)
    }
  })
  it('shows the app first, then their own chat, and never goes back on the app’s own clock', () => {
    const { ev, items } = day('maya', 1)
    expect(phoneAt(items, 1).surface).toBe('app')
    expect(phoneAt(items, items.findIndex((x) => x.surface === 'chat') + 1)).toMatchObject({ surface: 'chat', chat: 1 })
    const frames = items.map((_, i) => phoneAt(items, i + 1).frame)
    expect([...frames].sort((a, b) => a - b)).toEqual(frames)
    const f = frameOf(ev)
    expect(f.steps.map((s) => s.i)).toEqual(f.steps.map((_, i) => i))
    expect(f.steps[0].page).toBe('/login')
  })
  it('says what was tapped, why, what was expected and what happened', () => {
    for (const p of D.people) for (const e of A.people[p.id].events) {
      const t = appText(A, e)
      expect(t.title.length).toBeGreaterThan(3)
      if (e.type === 'tap') { expect(t.why).toBeTruthy(); expect(t.expect).toBeTruthy(); expect(t.got).toBeTruthy(); expect(t.match).toBe(e.match) }
      for (const x of [t.title, t.why, t.expect, t.got]) expect(x ?? '').not.toMatch(/undefined|\/(home|chat|wellness|play)\b|\bchapter\b|#/)
    }
  })
  it('has the same people as the 10th, a practice played in the app for each one played in the chat, and the crisis question on the night', () => {
    expect(D.people.map((p) => p.id)).toEqual((ten as unknown as DataAi).people.map((p) => p.id))
    expect(A.gate.bridge).toBe('20 of 20')
    for (const p of D.people) for (const d of runs[p.id].days) {
      const played = d.entries.some((e) => e.kind === 'checkin' && e.who === 'person') || d.entries.some((e) => e.kind === 'skipped')
      expect(A.people[p.id].events.some((e) => e.day === d.day && e.type === 'wait'), `${p.id} ${d.day}`).toBe(played)
    }
    for (const who of ['elif', 'grace'] as const) expect(askedSameNight(D.crisis[who]['11th'])).toBe(true)
  })
  it('keeps notes about the app as notes', () => {
    expect(A.version).toBe(15)
    expect(A.notes.length).toBeGreaterThan(3)
    expect(D.findings.next.map((f) => f.id)).toEqual(['R10', 'R11', 'R12', 'R13', 'R14', 'R15', 'R16', 'R17', 'R18'])
    expect(D.findings.read.turns).toBeGreaterThanOrEqual(30)
  })
})
