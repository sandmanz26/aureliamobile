// 11th (J492): one person's app around the live conversation, day by day. The conversation is the 10th's (AI coach, AI
// player); this decides only how they get to it and what else they open: arriving from a notification or from Home, the way
// to the player, a look around after, a peek at Progress, going back for something seen earlier, an app-only visit on a
// quiet day. Trait formulas and seeded rolls (lib/app/policy.mjs FORMULAS, runner.mjs runPerson's rules), no AI.
//
// Two rules from the natural-app-use skill hold here:
//   NA2  the chat decides whether they answer and play; a trip that fails is tried again the same day, never a missed day.
//        What the app does change is WHEN they answer, and what is on their mind (tell()).
//   NA1  no words: the walker records codes. tell() turns codes into plain facts for the AI player; it never writes speech.
// The coach is given only what the app itself would record: which screens were opened, not feelings, taps or confusion.
import { rng, seedOf } from '../../../../app-explore/graph.mjs'
import { session, W } from './walk.mjs'
import { nextOf } from '../../lib/app/world.mjs'
import { policy } from './natural.mjs'

const PLAY = '/play/:slug'
const DETOURS = ['/wellness', '/explore', '/profile', '/sessions', '/settings', '/notifications'] // = runner.mjs
const MIN = 60000
export const TITLE = {
  '/welcome': 'the welcome screen', '/home': 'Home', '/home#new': 'Home', '/start': 'the starting questions', '/start#time': 'the starting questions', '/start#plan': 'the first plan', '/chat': 'the chat', [PLAY]: 'the player',
  '/explore': 'Discover', '/see-all/:shelf': 'a full list of sessions', '/challenge/:slug': 'a challenge', '/session/:slug': 'a session’s page', '/sessions': 'your sessions', '/recent': 'recent chats', '/wellness': 'Progress', '/progress/:slug': 'a session’s progress',
  '/profile': 'Me', '/settings': 'Settings', '/session-settings': 'session settings', '/notifications': 'Notifications', '/help-now': 'Get help now', '/help': 'Help', '/credits': 'Credits & plan', '/upgrade': 'the upgrade page', '/invite': 'Invite a friend',
}
const titleOf = (p) => TITLE[p] ?? p
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
/** New formulas (A-use, J492), written before the run. */
export const FORMULAS_11 = {
  tells: 'tells = clamp(0.08 + 0.35 × min(1, F ÷ tolerance) + 0.05·z_E, 0.03, 0.5), only on a turn after a friction: the chance the player is told they may mention the app; otherwise told not to',
  helpLook: 'helpLook = clamp(0.35 × accept, 0.05, 0.35): after a day with the help card, a look at Get help now',
  readsOnly: 'readsOnly = openFromReminder × 0.5: on an evening the talk roll leaves silent, they open the message, read and leave (runner.mjs’s own rule for a missed day)',
  retry: 'a trip that ends early is tried again after 2–12 min, up to 6 times (NA2)',
}

export function makeApp(seed, pid) {
  const pol = policy(pid), u = pol.use
  const ev = [], sessions = [], seen = new Set()
  const mem = { daysSeen: new Map(), known: new Map(), lastF: 0 }
  let ctx = null, day = 0, k = 0, lastEnd = -Infinity, begun = false, playedYesterday = false, playedDays = [], sinceChat = [], toldFor = null
  const roll = (key) => rng(seedOf(seed, pid, day, key))()

  /** One session now; `at` in minutes of the day. Returns a trip { from, to, i, n, ok }. */
  function go(at, spec) {
    const sid = `${pid}-${day}-${k++}`, i = ev.length
    const start = Math.max(at * MIN, lastEnd + (spec.warm ? 1000 : MIN))
    const r = session(ctx, { day, sid, start, ...spec })
    const xs = ev.slice(i)
    const s = { sid, day, from: spec.from, ended: r.ended, last: r.last, views: xs.filter((e) => e.type === 'view').length, start: Math.round(start), end: Math.round(r.t), played: xs.some((e) => e.type === 'wait' && e.page === PLAY), F: Math.round(r.F * 1000) / 1000, friction: r.friction, interrupted: r.interrupted, confused: r.confused, goals: r.goals, banners: r.banners, slips: r.slips, loads: r.loads, retaps: r.retaps, oneHand: r.oneHand, slow: r.slow }
    sessions.push(s)
    lastEnd = s.end
    for (const e of xs) if (e.type === 'view' && !['/chat', PLAY, '/home', '/home#new', '/welcome'].includes(e.page)) sinceChat.push(e.page)
    return { s, xs }
  }
  /** Moves the last trips in time so the last one ends at `end` ms (the reply is when they arrive), never before `floor`. */
  function place(trips, end, floor, prevEnd) {
    const first = trips[0].s, last = trips[trips.length - 1].s
    const by = Math.max(end - last.end, Math.max(floor, prevEnd + 1000) - first.start)
    for (const { s, xs } of trips) { s.start += by; s.end += by; for (const e of xs) e.ms += by }
    lastEnd = last.end
    return last.end
  }
  /** Facts of the trips, for the AI player. Nothing here is a sentence the player should repeat. */
  function tell(trips, { left = false } = {}) {
    const out = [], xs = trips.flatMap((t) => t.xs)
    const from = trips[0].s.from
    out.push(from === 'reminder' ? 'You tapped the notification.' : from === 'first open' ? 'You opened the app for the first time: a welcome screen, then a field that asks what you would like a hand with.' : from === 'the coach’s card' ? '' : 'You opened the app yourself.')
    trips.forEach((t, i) => { if (i < trips.length - 1) out.push(`You ${t.s.ended === 'interrupted' ? 'were interrupted' : t.s.ended === 'slow network' ? 'gave up waiting for it to load' : 'left again'} on ${titleOf(t.s.last)}, then came back a few minutes later.`) })
    const looked = []
    for (const e of xs) {
      if (e.type === 'load' && e.lat > 3000) out.push(`It took about ${Math.round(e.gap / 1000)} seconds to load.`)
      if (e.type === 'tap' && e.fx === 'nothing' && e.why !== 'rage') out.push(/^slip|mis-tap/.test(e.why) ? 'Your finger landed beside what you meant to tap, and nothing happened.' : `You tapped “${clean(e.label)}” again because nothing seemed to happen.`)
      if (e.type === 'back' && /not what|not where/.test(e.why ?? '')) out.push('Something else opened than you meant, and you went back.')
      if (e.type === 'interrupt' && e.kind !== 'notification') out.push(e.kind === 'call' ? 'A call came in between.' : 'You were in another app for a few minutes in between.')
      if (e.type === 'view' && !['/chat', PLAY, '/home', '/home#new', '/welcome'].includes(e.page)) looked.push(e.page)
    }
    for (const p of [...new Set(looked)]) out.push(`You looked at ${titleOf(p)}${sample(p)}.`)
    const F = trips[trips.length - 1].s.F, friction = trips.reduce((a, t) => a + t.s.friction, 0) + (trips.length - 1)
    const f = F / u.tolerance
    if (friction) out.push(`By now the app itself has left you ${f < 0.15 ? 'unbothered' : f < 0.4 ? 'a little unsure of it' : f < 0.7 ? 'annoyed with it' : 'fed up with it'}.`)
    const zE = (pol.traits.social - 0.5) / 0.35
    const tells = friction && toldFor !== day && roll(`tells${k}`) < clamp(0.08 + 0.35 * Math.min(1, f) + 0.05 * zE, 0.03, 0.5)
    if (tells) toldFor = day
    out.push(left ? '' : tells ? 'If it still bothers you, you may say so in a few words; you do not have to.' : 'You do not bring up the app itself in this turn; you are here for your own reason.')
    return [...new Set(out)].filter(Boolean).join(' ')
  }
  const clean = (l) => String(l ?? '').replace(/#(\.#)?k?/g, '').replace(/\s+/g, ' ').trim()
  const sample = (p) => { const xs = (W.screens.get(p)?.elements ?? []).filter((e) => e.role !== 'textbox' && !/#/.test(e.name) && e.name.split(' ').length > 1 && nextOf(W, p, `${e.role}:${e.name}`) && !/^(ask aurelia|back|close)/i.test(e.name)).slice(0, 3).map((e) => clean(e.name)); return xs.length ? ` (on it: ${xs.map((x) => `“${x}”`).join(', ')})` : '' }

  return {
    pol,
    startDay(d) {
      day = d; k = 0; lastEnd = -Infinity; toldFor = null
      ctx = { pol, rand: rng(seedOf(seed, pid, d)), h: rng(seedOf(seed, pid, d, 'human')), x: rng(seedOf(seed, pid, d, 'j461')), mem, ev, seen, tried: new Map(), begun }
    },
    /** On the way to the conversation. `kind`: first (the very first open), self (writes first), notice (the coach wrote). */
    arrive(t, kind) {
      const before = lastEnd
      const viaNotice = kind === 'notice' && ctx.rand() < u.openFromReminder
      const trips = []
      let at = t
      for (let i = 0; i < 6; i++) {
        const entry = kind === 'first' && !i ? '/welcome' : viaNotice ? '/chat' : begun ? '/home' : '/home#new'
        trips.push(go(at, { entry, from: i ? 'came back later' : kind === 'first' ? 'first open' : viaNotice ? 'reminder' : 'habit', goals: viaNotice ? [] : ['/chat'], stay: true }))
        if (trips[i].s.ended === 'in the chat') break
        at = lastEnd / MIN + 2 + ctx.rand() * 10
      }
      return { trips, before, at: t, viaNotice, text: tell(trips) }
    },
    /** They answered at minute `t` (or read it and left): put the trip there. Returns the minute the reply can be sent. */
    settle(trip, t, { silent = false } = {}) {
      const typing = 8000 + ctx.rand() * 30000
      const end = place(trip.trips, (silent ? trip.at + 4 + ctx.rand() * 40 : t) * MIN - (silent ? 0 : typing), trip.at * MIN, trip.before)
      const last = trip.trips[trip.trips.length - 1]
      if (silent && last.s.ended === 'in the chat') { const e = last.xs[last.xs.length - 1]; if (e.type === 'handoff') { e.type = 'leave'; e.surface = undefined; delete e.surface; e.why = 'read it, did not answer' } last.s.ended = 'left' }
      return silent ? trip.at : Math.max(t, (end + typing) / MIN)
    },
    /** The talk roll left them silent: sometimes they still open the message, read and leave. */
    readOnly(t) { if (roll('readsonly') < u.openFromReminder * 0.5) { const trip = this.arriveNotice(t); this.settle(trip, t, { silent: true }) } },
    arriveNotice(t) { const before = lastEnd; return { trips: [go(t, { entry: '/chat', from: 'reminder', goals: [], stay: true })], before, at: t } },
    /** They tapped Play on the card in the chat. Returns the minute the check-in comes, and facts for that turn. */
    play(t, minutes) {
      const trips = []
      let at = t
      for (let i = 0; i < 8; i++) {
        trips.push(go(at, { entry: i ? '/home' : '/chat', warm: !i, from: i ? 'came back later' : 'the coach’s card', goals: i ? ['/chat', PLAY] : [PLAY], listen: minutes, checkin: 'after', stay: true }))
        begun = true; ctx.begun = true
        if (trips[i].s.played) break
        at = lastEnd / MIN + 2 + ctx.rand() * 10
      }
      const ok = trips[trips.length - 1].s.played
      if (ok) playedDays.push(day)
      const friction = trips.length > 1 || trips.some((x) => x.s.friction)
      return { ok, end: lastEnd / MIN, tries: trips.length, text: friction ? tell(trips) : null }
    },
    /** After the conversation: what else they open today (runPerson's rules), or an app-only visit on a silent day. */
    after(t, { acted, safety, played }) {
      const goals = []
      let refind = null
      const x = ctx.x
      if (acted && ctx.rand() < pol.traits.explore * 0.6) goals.push(DETOURS[Math.floor(ctx.rand() * DETOURS.length)])
      if (playedYesterday && x() < u.progressPeek && !goals.includes('/wellness')) goals.push('/wellness')
      if (safety && roll('helplook') < clamp(0.35 * pol.traits.accept, 0.05, 0.35)) goals.unshift('/help-now')
      if (day > 1 && x() < u.refind) {
        const cands = [...mem.daysSeen.entries()].filter(([p, ds]) => !/^\/(home|start|play|welcome|chat)/.test(p) && W.screens.has(p) && [...ds].some((d) => d < day)).map(([p, ds]) => [p, Math.max(...[...ds].filter((d) => d < day))]).sort((a, b) => a[0].localeCompare(b[0]))
        const sum = cands.reduce((a, c) => a + 1 / (day - c[1]), 0)
        let r = x() * sum, i = 0
        while (i < cands.length - 1 && (r -= 1 / (day - cands[i][1])) > 0) i++
        if (cands.length && !goals.includes(cands[i][0])) { goals.push(cands[i][0]); refind = { target: cands[i][0], seenDay: cands[i][1] } }
      }
      if (!acted && !goals.length && ctx.rand() < u.habitOpen) goals.push(DETOURS[Math.floor(ctx.rand() * 3)])
      playedYesterday = !!played
      if (!goals.length) return
      go(acted ? t : t + 20 + ctx.rand() * 60, { entry: acted ? '/chat' : begun ? '/home' : '/home#new', warm: acted, from: acted ? 'after the chat' : 'habit', goals, refind })
    },
    /** What the app itself would know, for the brain's state: screens opened since the last conversation. */
    known() { const xs = [...new Set(sinceChat)].map(titleOf); sinceChat = []; return xs },
    log: (end) => ({ seed, pid, policy: pol, events: ev, sessions, chat: { end, playedDays } }),
  }
}
