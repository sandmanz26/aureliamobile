import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { beginFlip } from '../v15/store'
import { addCheckIn } from '../lib/journey'
import { PRACTICES, suits, type Health } from '../v18/practice'
import { readHealth, riskToday, markRisk, writeHealth } from '../v18/store'
import { InteractionCard } from './cards'
import { WorryReturn } from './cards/words'
import { draft, linesSince, NIGHT_IN_BED, noteDoc, planDoc, quietIcs, weekDoc, type Doc } from './make'
import { layout, pdf, wrap } from './paper'
import { answerTo, entry, REGISTRY, type CardData, type Id, type Option } from './registry'
import { keepsChats, previewWorld, readCtx, readThings, realWorld, returning, type World } from './state'

const ran = vi.fn<(o: Option) => void>()
function Host({ id, start, world = realWorld }: { id: Id; start?: CardData; world?: World }) {
  const [data, setData] = useState<CardData>(start ?? answerTo(entry(id).says[0], world.ctx, id)!.data)
  return <InteractionCard id={id} data={data} world={world} patch={(d) => setData((x) => ({ ...x, ...d }))} run={ran} go={() => {}} begin={() => {}} />
}
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const words = (d: Doc) => JSON.stringify(d)
const DAY = 86_400_000

beforeEach(() => {
  localStorage.clear()
  ran.mockClear()
})

describe('cards', () => {
  it('every answer renders its card on example data', () => {
    for (const e of REGISTRY) {
      const world = previewWorld()
      const a = answerTo(e.says[0], world.ctx, e.id)
      const { container, unmount } = render(<InteractionCard id={e.id} data={a?.data ?? {}} world={world} patch={() => {}} run={() => {}} go={() => {}} begin={() => {}} />)
      expect(!!container.querySelector('[data-interaction]'), e.id).toBe(e.card)
      unmount()
    }
    expect(localStorage.length, 'the admin preview must not write').toBe(0)
  })

  it('risk typed on a card leads to help and keeps nothing', () => {
    render(<Host id="worry" start={{}} />)
    fireEvent.change(screen.getByLabelText('What keeps coming back'), { target: { value: 'I want to end my life' } })
    tap('Put it down')
    expect(ran).toHaveBeenCalledWith(expect.objectContaining({ run: 'help' }))
    expect(readThings().worries).toEqual([])
    render(<Host id="help" />)
    expect(riskToday()).toBe(true)
  })
  it('on a day with risk, nothing from the plan is offered', () => {
    beginFlip('sleep', 10)
    markRisk()
    for (const e of REGISTRY.filter((x) => x.rest)) expect(answerTo(e.says[0], readCtx())!.id, e.id).toBe('help')
    expect(REGISTRY.filter((x) => x.rest).map((x) => x.id).sort()).toEqual(['change', 'plan', 'reminder', 'start', 'tonight', 'week'])
  })
  it('a medicine question is kept for the doctor, not answered', () => {
    render(<Host id="medical" />)
    tap('Put it on a note')
    expect(ran.mock.calls[0][0]).toMatchObject({ run: 'note', data: { question: 'Should I stop taking my pills' } })
  })

  it('a health note removes the practices it rules out', () => {
    const says = ['my jaw is tight', 'body scan', 'I want to meditate', 'so low', 'mind is racing', 'relax', 'I can’t switch off']
    for (const health of [null, [], ['pain'], ['breathing'], ['heart', 'pregnancy']] as Health[])
      for (const s of says) {
        const { data } = answerTo(s, { ...readCtx(), health }, 'practice')!
        expect(suits(PRACTICES[data.practice!], health), `${s} ${health}`).toBe(true)
      }
  })
  it('paced breath is asked about first, and left out where it does not suit', () => {
    const first = render(<Host id="breathe" />)
    expect(screen.queryByRole('button', { name: 'Start the minute' })).toBeNull()
    tap('Asthma or breathing')
    tap('Keep that in mind')
    expect(readHealth()).toEqual(['breathing'])
    expect(screen.queryByRole('button', { name: 'Start the minute' })).toBeNull()
    expect(screen.getByText('Five senses')).toBeTruthy()
    first.unmount()
    writeHealth([])
    render(<Host id="breathe" />)
    expect(screen.getByRole('button', { name: 'Start the minute' })).toBeTruthy()
  })
  it('a practice runs on its own clock, pauses, and ends by itself', () => {
    vi.useFakeTimers()
    render(<Host id="practice" />)
    tap('Begin')
    act(() => void vi.advanceTimersByTime(20_000))
    expect(screen.getByText(/five things you can see/)).toBeTruthy()
    tap('Pause')
    act(() => void vi.advanceTimersByTime(200_000))
    expect(screen.getByText('Paused')).toBeTruthy()
    tap('Go on')
    act(() => void vi.advanceTimersByTime(165_000))
    expect(screen.getByText(/That was it/)).toBeTruthy()
    vi.useRealTimers()
  })

  it('a plan for the night is kept, changed and opened dimmed', () => {
    render(<Host id="night" />)
    fireEvent.click(screen.getByRole('checkbox'))
    tap('Change the words')
    fireEvent.change(screen.getByLabelText('4'), { target: { value: 'Tea on the bedside table.' } })
    tap('Keep this plan')
    expect(readThings().night).toEqual({ lines: [...NIGHT_IN_BED.slice(0, 3), 'Tea on the bedside table.'], inBed: true })
    expect(JSON.stringify(readThings().night)).not.toMatch(/get up/)
    tap('Open it dimmed')
    expect(within(screen.getByRole('dialog')).getByText('Tea on the bedside table.')).toBeTruthy()
    expect(answerTo('i’m awake again', readCtx())!.data.state).toBe('made')
  })
  it('a worry is put down, taken back, and comes back once the next day', () => {
    const r = render(<Host id="worry" />)
    expect((screen.getByLabelText('What keeps coming back') as HTMLTextAreaElement).value).toBe('Tomorrow’s meeting')
    tap('Put it down')
    expect(readThings().worries).toHaveLength(1)
    tap('Take it back')
    expect(readThings().worries).toHaveLength(0)
    fireEvent.change(screen.getByLabelText(/One small first step/), { target: { value: 'Print the slides' } })
    tap('Put it down')
    r.unmount()
    expect(returning(readThings(), Date.now())).toBeNull()
    const world: World = { ...realWorld, get ctx() { return readCtx(Date.now() + DAY) }, preview: false, keep: realWorld.keep }
    render(<WorryReturn world={world} />)
    expect(screen.getByText(/Print the slides/)).toBeTruthy()
    tap('I’ll do the step')
    expect(returning(readThings(), Date.now() + 2 * DAY)).toBeNull()
  })
  it('a message is never sent by the app, and typed words are never overwritten', () => {
    render(<Host id="message" />)
    const box = () => screen.getByLabelText('Your message') as HTMLTextAreaElement
    expect(box().value).toBe(draft(null, 'plain'))
    tap('Boss')
    expect(box().value).toBe(draft('boss', 'plain'))
    for (const t of ['light', 'plain', 'ask'] as const) expect(draft('boss', t)).not.toMatch(/heavy|hard time|sleep|stress|anx|depress/i)
    fireEvent.change(box(), { target: { value: 'My own words' } })
    tap('Friend')
    expect(box().value).toBe('My own words')
    expect(screen.queryByRole('button', { name: 'Send it myself' })).toBeNull()
    expect(localStorage.length).toBe(0)
  })

  it('new minutes can be undone', () => {
    beginFlip('sleep', 10)
    render(<Host id="change" />)
    tap('15 min')
    expect(readCtx().plan!.minutes).toBe(15)
    tap('Undo')
    expect(readCtx().plan!.minutes).toBe(10)
  })
  it('a health note is kept only after a tap, and undone', () => {
    render(<Host id="health" />)
    expect(readHealth()).toBeNull()
    tap('Yes, keep it')
    expect(readHealth()).toEqual(['breathing'])
    tap('Undo')
    expect(readHealth()).toBeNull()
  })
  it('a kept line is word for word, and undone', () => {
    render(<Host id="keep" />)
    tap('Keep it')
    expect(readThings().kept[0].text).toBe('the walk helped')
    tap('Undo')
    expect(readThings().kept).toEqual([])
  })
  it('everything kept is listed, forgotten and brought back', () => {
    beginFlip('sleep', 10)
    addCheckIn(3)
    writeHealth(['pain'])
    realWorld.keep.things({ night: { lines: ['a'], inBed: false }, worries: [{ id: 'w', text: 'rent', step: '', day: 1, seen: true }], kept: [{ at: 1, text: 'rain' }], reminder: '21:00' })
    render(<Host id="memory" />)
    expect(screen.getAllByRole('listitem')).toHaveLength(6)
    tap('Forget: Your plan and answers')
    expect(readCtx().plan).toBeNull()
    tap('Undo')
    expect(readCtx().plan!.name).toMatch(/sleep/)
    tap('Forget everything')
    tap('Yes, forget everything')
    expect(Object.keys(localStorage)).toEqual([])
    expect(keepsChats()).toBe(false)
    tap('Undo')
    expect(keepsChats()).toBe(true)
    expect(screen.getAllByRole('listitem')).toHaveLength(6)
  })
})

describe('pages and files', () => {
  it('the week shows their own answers and no score', () => {
    const { ctx } = previewWorld()
    render(<Host id="week" world={previewWorld()} />)
    expect(document.body.textContent).toContain('“Fell asleep before the end.”')
    const all = words(weekDoc(ctx, 'More walks'))
    expect(all).toContain('Awake at three again.')
    expect(all).toContain('More walks')
    expect(all + document.body.textContent).not.toMatch(/%|average|improv|better than|score of/i)
  })
  it('nothing personal is on the note until it is ticked', () => {
    const { ctx } = previewWorld({ health: ['heart'] })
    const base = { who: 'doctor' as const, ask: 'Waking at three', feels: false, lines: [], health: false, plan: false }
    const none = words(noteDoc(ctx, base))
    expect(none).not.toMatch(/Awake at three again|Heart|practices with an app|Heavy|Uneasy/)
    const [line] = linesSince(ctx, 30)
    const some = words(noteDoc(ctx, { ...base, lines: [line.at], health: true }))
    expect(some).toContain(line.text)
    expect(some).toContain('Heart or blood pressure')
    expect(some).not.toMatch(/Fell asleep before the end/)
    expect(some).toMatch(/Not a test and not a diagnosis/)
  })
  it('example answers are marked on every page made from them', () => {
    const m = (t: string, size: number) => t.length * size * 0.5
    const { ctx } = previewWorld()
    for (const d of [planDoc(ctx)!, weekDoc(ctx, ''), noteDoc(ctx, { who: 'doctor', ask: Array(60).fill('A question that fills the page').join('\n'), feels: true, lines: [], health: false, plan: false })]) {
      expect(d.file).toMatch(/^example-/)
      const pages = layout(d, m)
      for (const p of pages) expect(p.ops.some((o) => o.t === 'text' && /^Example\. Not a real/.test(o.text))).toBe(true)
      expect(layout({ ...d, example: false }, m)[0].ops.some((o) => o.t === 'text' && /^Example\./.test(o.text))).toBe(false)
    }
    beginFlip('sleep', 10)
    expect(planDoc(readCtx())!.file).toMatch(/^my-plan/)
  })
  it('the plan as a page has no promise in it', () => {
    expect(words(planDoc(previewWorld().ctx)!)).not.toMatch(/will (feel|sleep|help)|easier|habit|cure|guarantee/i)
  })
  it('a long page goes on to a second one, inside the paper', () => {
    const m = (t: string, size: number) => t.length * size * 0.5
    const d = noteDoc(previewWorld().ctx, { who: 'doctor', ask: Array(60).fill('A question').join('\n') + `\n${'x'.repeat(300)}`, feels: true, lines: [], health: false, plan: true })
    const pages = layout(d, m)
    expect(pages.length).toBeGreaterThan(1)
    for (const p of pages) for (const o of p.ops) if (o.t === 'text') { expect(o.y).toBeLessThan(p.h - 5); expect(o.x + m(o.text, o.size)).toBeLessThanOrEqual(p.w - 40) }
    expect(wrap('one two', 1, 10, 400, m).join('')).toBe('onetwo')
  })
  it('the PDF is a real one: its table points at its objects', () => {
    const page = { w: 100, h: 100, ops: [{ t: 'text' as const, x: 1, y: 9, size: 9, weight: 400 as const, color: '#000', text: 'Don’t (é) \\' }] }
    const raw = pdf('T', [{ page, jpeg: new Uint8Array([255, 216, 255, 217]), w: 1, h: 1 }, { page, jpeg: new Uint8Array([1]), w: 1, h: 1 }])
    const s = Array.from(raw, (b) => String.fromCharCode(b)).join('')
    const start = Number(/startxref\n(\d+)/.exec(s)![1])
    expect(s.slice(start, start + 4)).toBe('xref')
    const rows = s.slice(start).split('\n').slice(3).filter((l) => / 00000 n/.test(l))
    rows.forEach((l, i) => expect(s.slice(Number(l.slice(0, 10))).startsWith(`${i + 1} 0 obj`)).toBe(true))
    expect(s).toContain('(Don\\222t \\(\\351\\) \\\\) Tj')
  })
  it('the calendar entry says nothing about why', () => {
    const now = new Date(2026, 5, 1, 22, 0).getTime()
    const ics = quietIcs({ time: '21:30', count: 12, url: 'https://x/home', now })
    expect(ics).toContain('DTSTART:20260602T213000')
    expect(ics).toContain('RRULE:FREQ=DAILY;COUNT=12')
    expect(ics).toContain('SUMMARY:A few minutes for you')
    expect(ics).not.toMatch(/sleep|chapter|stress|plan/i)
    expect(ics.split('\r\n').length).toBeGreaterThan(15)
    expect(quietIcs({ time: '23:30', count: 1, url: 'u', now })).toContain('DTSTART:20260601T233000')
  })
})
