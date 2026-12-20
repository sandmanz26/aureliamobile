/**
 * Monthly recap, Wrapped style (U260, J349; What's next feature "A monthly
 * recap in the Wrapped style"). Pure and deterministic: five cards built only
 * from the person's own chapters and check-ins for one month. No rank, no
 * comparison with anyone else, and the shareable card names no condition
 * unless the person chooses to (acceptance criteria).
 *
 * Input is a journey: the chapters played, each with its StateFlip, minutes,
 * lead AKP and the check-in before and after. `recapFromPlan` turns a
 * simulator plan into such a journey for the admin demo; the app passes the
 * person's own history once accounts keep it.
 */
import { akp3, akp3ByLegacy } from './akp3/akp3'
import { championIdsFor } from './champions'
import { stateFlipById } from './stateFlips'

export interface PlayedChapter {
  /** ISO date, YYYY-MM-DD. */
  date: string
  flip: string
  chapter: number
  minutes: number
  /** Lead AKP, legacy or 3.0 id. */
  lead: string
  /** Check-in score before and after, on the StateFlip's 0–100 scale (or null when skipped). */
  before: number | null
  after: number | null
}

export interface RecapCard { n: 1 | 2 | 3 | 4 | 5; title: string; value: string; line: string; shareable: boolean }

export interface Recap {
  month: string
  minutes: number
  chapters: number
  /** Per StateFlip: first and last check-in in the month. */
  shifts: { flip: string; title: string; from: number; to: number }[]
  /** Leads played most, champions first: what helped. */
  helped: { id: string; name: string; plays: number; champion: boolean }[]
  /** True when the month is too thin for a recap (fewer than 3 chapters): the app skips it. */
  thin: boolean
  cards: RecapCard[]
}

let BY_ID: Map<string, string> | null = null
const nameOf = (id: string) => akp3ByLegacy(id)?.name ?? (BY_ID ??= new Map(akp3().map((r) => [r.id, r.name]))).get(id) ?? id

/** The recap of one month (`month` as YYYY-MM) from a journey. */
export function monthlyRecap(journey: PlayedChapter[], month: string, opts: { showCondition?: boolean } = {}): Recap {
  const mine = journey.filter((c) => c.date.startsWith(month)).sort((a, b) => a.date.localeCompare(b.date) || a.chapter - b.chapter)
  const minutes = mine.reduce((t, c) => t + c.minutes, 0)
  const flips = [...new Set(mine.map((c) => c.flip))]
  const shifts = flips.map((flip) => {
    const xs = mine.filter((c) => c.flip === flip)
    const first = xs.find((c) => c.before !== null)?.before ?? null
    const last = [...xs].reverse().find((c) => c.after !== null)?.after ?? null
    return first !== null && last !== null ? { flip, title: stateFlipById(flip)?.title ?? flip, from: Math.round(first), to: Math.round(last) } : null
  }).filter((x): x is NonNullable<typeof x> => x !== null)
  const plays = new Map<string, { flip: string; n: number }>()
  for (const c of mine) plays.set(c.lead, { flip: c.flip, n: (plays.get(c.lead)?.n ?? 0) + 1 })
  const helped = [...plays.entries()].map(([id, x]) => ({ id, name: nameOf(id), plays: x.n, champion: [...championIdsFor(x.flip).values()].some((ch) => ch.legacyId === id || ch.id === id) }))
    .sort((a, b) => Number(b.champion) - Number(a.champion) || b.plays - a.plays || a.id.localeCompare(b.id)).slice(0, 3)
  const main = shifts[0]
  const better = mine.filter((c) => c.before !== null && c.after !== null && c.after > c.before).length
  const cards: RecapCard[] = [
    { n: 1, title: 'Your month', value: `${minutes} min`, line: `You listened for ${minutes} minutes across ${mine.length} chapters.`, shareable: false },
    { n: 2, title: 'The shift', value: main ? `${main.from} → ${main.to}` : '—', line: main ? `${opts.showCondition ? main.title.split(' → ')[0] : 'Your check-ins'} moved from ${main.from} to ${main.to}.` : 'Check in after a chapter to see your shift next month.', shareable: false },
    { n: 3, title: 'What helped', value: helped[0]?.name ?? '—', line: helped.length ? `What helped most: ${helped.map((h) => h.name.toLowerCase()).join(', ')}.` : 'Play a few chapters and this fills in.', shareable: false },
    { n: 4, title: 'Better after', value: `${better}`, line: `${better} of your chapters ended better than they started.`, shareable: false },
    { n: 5, title: 'Next month', value: `${mine.length} chapters`, line: opts.showCondition && main ? `Next: keep going on “${main.title}”.` : 'Next month: keep the habit, one chapter at a time.', shareable: true },
  ]
  return { month, minutes, chapters: mine.length, shifts, helped, thin: mine.length < 3, cards }
}

/** A journey from a simulator plan (first `days` days from `startDate`), for the admin demo. */
export function recapFromPlan(plan: { flip: string; chapters: { chapter: number; listenMinutes: number; scoreBefore: number; scoreAfter: number; lead: { id: string } }[]; schedule: { day: number; sittings: { chapter: number; listen: number }[] }[] }, startDate = '2026-11-01', days = 30): PlayedChapter[] {
  const out: PlayedChapter[] = []
  const t0 = Date.parse(`${startDate}T00:00:00Z`)
  for (const d of plan.schedule) {
    if (d.day > days) break
    for (const s of d.sittings) {
      if (s.listen !== 1) continue
      const c = plan.chapters[s.chapter - 1]
      const date = new Date(t0 + (d.day - 1) * 86400000).toISOString().slice(0, 10)
      out.push({ date, flip: plan.flip, chapter: c.chapter, minutes: c.listenMinutes, lead: c.lead.id, before: Math.round(c.scoreBefore), after: Math.round(c.scoreAfter) })
    }
  }
  return out
}
