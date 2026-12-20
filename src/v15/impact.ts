/**
 * Design v15: "Others", the second half of Progress (the business owner:
 * "social progress (how much I have helped others) vs current progress (how
 * much I have helped myself)"). Read from the same mock figures the session's
 * About page shows on its Social Impact tab, summed over the sessions you made
 * and published, so the two never disagree. Mock, labelled Example on screen.
 *
 * Community lines follow the v5 decision "community without ranks": what one
 * person did with your session, never a position, a leaderboard or a "top".
 * Pure: no React, no storage.
 */

export interface ImpactSessionInput {
  slug: string
  title: string
  author: string
  plays: string
  recreated: string
  photo: string
  gradient: string
}

export interface ImpactSession {
  slug: string
  title: string
  photo: string
  gradient: string
  plays: number
  recreated: number
}

export interface ImpactLine {
  id: string
  person: string
  /** What they did, before the session's title. */
  did: string
  session: string
  /** Anything after the title. */
  after?: string
  when: string
}

export interface Impact {
  /** `empty`: nothing published, so nobody else can have been helped yet. */
  state: 'empty' | 'example'
  sessions: ImpactSession[]
  plays: number
  recreated: number
  /** Coins earned: the About page's per-session earnings, summed. */
  coins: number
  lines: ImpactLine[]
}

/** "124k" → 124000, "9.8k" → 9800, "1.2m" → 1200000, "980" → 980; anything else 0. */
export function parseCount(s: string): number {
  const m = /^\s*([\d.,]+)\s*([km]?)\s*$/i.exec(s)
  if (!m) return 0
  const n = Number(m[1].replace(/,/g, ''))
  if (!Number.isFinite(n)) return 0
  const unit = m[2].toLowerCase()
  return Math.round(n * (unit === 'k' ? 1_000 : unit === 'm' ? 1_000_000 : 1))
}

/** 164400 → "164k", 12920 → "12.9k", 980 → "980", 10084 → "10.1k". */
export function fmtCount(n: number): string {
  if (n >= 1_000_000) return `${trim(n / 1_000_000)}m`
  if (n >= 100_000) return `${Math.round(n / 1_000)}k`
  if (n >= 1_000) return `${trim(n / 1_000)}k`
  return String(n)
}
const trim = (x: number) => (Math.round(x * 10) / 10).toString()

/** The About page's earnings for a published session (lib/progress.ts), as a number. */
export const EARNINGS_PER_SESSION = 2521

/** People in the community lines: fictional, like every person in the catalogue. */
const LINES: Omit<ImpactLine, 'session'>[] = [
  { id: 'dolores', person: 'Dolores', did: 'slept better after', when: 'Today' },
  { id: 'hanna', person: 'Hanna', did: 'made her own version of', when: 'Yesterday' },
  { id: 'samir', person: 'Samir', did: 'played', after: 'three nights in a row', when: 'This week' },
]

export function impactFor(all: ImpactSessionInput[], opts: { author: string; isPublished: (slug: string) => boolean; firstTime: boolean }): Impact {
  const mine = opts.firstTime ? [] : all.filter((s) => s.author === opts.author && opts.isPublished(s.slug))
  const sessions = mine
    .map((s) => ({ slug: s.slug, title: s.title, photo: s.photo, gradient: s.gradient, plays: parseCount(s.plays), recreated: parseCount(s.recreated) }))
    .sort((a, b) => b.plays - a.plays)
  if (!sessions.length) return { state: 'empty', sessions: [], plays: 0, recreated: 0, coins: 0, lines: [] }
  return {
    state: 'example',
    sessions,
    plays: sessions.reduce((t, s) => t + s.plays, 0),
    recreated: sessions.reduce((t, s) => t + s.recreated, 0),
    coins: sessions.length * EARNINGS_PER_SESSION,
    // Each line names one of your sessions, the most played first.
    lines: LINES.map((l, i) => ({ ...l, session: sessions[i % sessions.length].title })),
  }
}

/** The one sentence at the top of Others. */
export function impactSentence(i: Impact): string {
  if (i.state === 'empty') return 'Share a session and see who it helps.'
  return `Your sessions were played ${fmtCount(i.plays)} times.`
}
