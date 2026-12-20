/**
 * Admin → Simulation Board (U294): a chapter's replay steps turned into the consumer chat's own
 * shapes, so the phone can render the real Aurelia chat components (ChatMessageItem,
 * SessionProgressCardV2, SessionReasoningCard, ThinkingV13, ChatComposer) instead of look-alikes.
 * Pure: no React, no storage. Nothing here changes a simulated outcome; build events are derived
 * only where they are certain (chapter 1 is created, every tweak with a `swap` rebuilds, every later
 * chapter is prepared before it is offered).
 */
import type { Message } from '../../../chat/thread'
import type { Akp, Card, ChangeSheet, Chapter, Dim, Persona, Step } from './simulation'
import { dayLabel, gapDays, hhmm, offerDay, reminderBody, routineOf, stampChapter, type Stamp } from './timeline'

export type BuildReason = 'create' | 'tweak' | 'prepare'
export type SimStep =
  | Step
  | { k: 'build'; reason: BuildReason; title: string; minutes: number; akps: Akp[]; swap?: { id: string; name: string; dim: Dim }; label?: string }

/** Which agents a build involves, for Behind the scenes. */
export const BUILD_AGENTS: Record<BuildReason, string[]> = {
  create: ['AKP & Lego', 'Audio & Cache'],
  prepare: ['AKP & Lego', 'Audio & Cache'],
  tweak: ['AKP & Lego', 'Audio & Cache'],
}
export const BUILD_LABEL: Record<BuildReason, string> = { create: 'Creates chapter', prepare: 'Prepares chapter', tweak: 'Rebuilds with the tweak' }

/** The replay steps plus the derived build events, in order. */
export function withBuilds(c: Chapter, steps: Step[]): SimStep[] {
  const out: SimStep[] = []
  const lead = c.steered.lead ?? c.brain.lead
  const minutes = c.play.minutes
  const firstConfirm = steps.findIndex((s) => s.k === 'ai' && s.e.ui === 'confirm')
  // J435: a chapter the way back shortened is shown at its new length when it plays (one tap from the way back), not
  // beside the first offer, which named the length it had then ("Tonight’s 5-minute breather" over a "3 min" card).
  const shortened = c.reminders.some((r) => r.kind === 'wayback') && c.brain.minutes !== c.play.minutes
  const at = firstConfirm >= 0 && !shortened ? firstConfirm : steps.findIndex((s) => s.k === 'player')
  steps.forEach((s, i) => {
    // J429: the person sees the chapter's label ("Tonight · 3 min wind-down"), never the practice's catalogue title.
    if (i === at) out.push({ k: 'build', reason: c.n === 1 ? 'create' : 'prepare', title: lead, minutes, akps: c.akps, ...(c.label ? { label: c.label } : {}) })
    out.push(s)
    const prev = steps[i - 1]
    if (s.k === 'user' && !s.part && prev?.k === 'ai' && prev.e.swap) out.push({ k: 'build', reason: 'tweak', title: lead, minutes, akps: prev.e.trial ?? [], swap: prev.e.swap, ...(c.label ? { label: c.label } : {}) })
  })
  return out
}

/** One thing in the phone. Every kind but `day`, `gap`, `notice` and `card` is a real chat component. */
export type SimItem =
  | { type: 'day'; key: string; label: string }
  | { type: 'gap'; key: string; label: string }
  | { type: 'chapter'; key: string; ch: number; label: string }
  | { type: 'time'; key: string; label: string }
  | { type: 'message'; key: string; message: Message; n?: number; hint?: string }
  | { type: 'build'; key: string; state: 'building' | 'ready'; title: string; status: string; plain?: boolean }
  | { type: 'card'; key: string; card: Card }
  /** U311: the app's own Apply / Review changes card (ChapterCard) under a change message; `open` until answered. */
  | { type: 'apply'; key: string; title: string; offer: { id: string; label: string; dim: Dim }[]; open: boolean }
  | { type: 'notice'; key: string; icon: 'play' | 'pause' | 'bell' | 'end'; text: string; tone?: 'clash' }
  /**
   * J435: an answer the person TAPPED in a widget, not typed: the before/now check-in scale, or picks on the change
   * sheet. Shown as the app shows a tapped answer (small pills on the person's side), never as notation in a typed
   * bubble ("low → low"). `text` is the same answer in words, for the gate and the phrasebook.
   */
  | { type: 'answer'; key: string; kind: 'checkin' | 'picks'; pills: { label?: string; value: string }[]; text: string }

/** What the phone shows at one moment of the replay; posted to the iframe as is. */
export interface SimScreen {
  title: string
  items: SimItem[]
  /** Aurelia is about to speak: the app's own thinking state. */
  typing: boolean
  /** The newest step is a typed reply being written: shown in the composer first. */
  typedLive: string | null
  /** A reminder that just fired: shown as a notification over the chat. */
  banner: { text: string; time: string; clash?: string } | null
  /** Keep the newest item in view. */
  follow: boolean
  /** Scroll to the message with this Behind-the-scenes number. */
  focus: number | null
  /** J408: the change sheet open over the chat, with what is picked so far. */
  sheet?: { sheet: ChangeSheet; added: string[] } | null
}

/** The sheet to show at this step: open on the change message (nothing picked), then with the picks on the reply. */
export function sheetAt(steps: SimStep[], shown: number): { sheet: ChangeSheet; added: string[] } | null {
  const last = steps[shown - 1]
  if (last?.k === 'ai' && last.e.sheet?.opened) return { sheet: last.e.sheet, added: [] }
  const prev = steps[shown - 2]
  if (last?.k === 'user' && prev?.k === 'ai' && prev.e.sheet?.opened) return { sheet: prev.e.sheet, added: [...prev.e.sheet.added.diagnosis, ...prev.e.sheet.added.experiments] }
  return null
}

/** The question a reply answers: the nearest Aurelia step above it (a silent step or a build card in between is skipped). */
const askOf = (steps: SimStep[], i: number) => {
  for (let j = i - 1; j >= 0; j--) { const x = steps[j]; if (x.k === 'silent' || x.k === 'build') continue; return x.k === 'ai' ? x : null }
  return null
}
const capFirst = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
/**
 * J435: a reply that was a tap in a widget, as the pills the app shows for it: the check-in's before and now (a face,
 * a word or a number, as tapped), or the change sheet's picks. Null for anything typed or tapped as a quick reply.
 */
export function tappedAnswer(steps: SimStep[], i: number, text: string): { kind: 'checkin' | 'picks'; pills: { label?: string; value: string }[]; text: string } | null {
  const q = askOf(steps, i)
  if (q?.k !== 'ai') return null
  const m = /^(\S+) → (\S+)$/.exec(text.split(' · ')[0])
  if (q.e.ui === 'rating' && m) {
    const [b, a] = [m[1], m[2]].map((x) => (/^[a-z]+$/.test(x) ? capFirst(x) : x))
    return { kind: 'checkin', pills: [{ label: 'Before', value: b }, { label: 'Now', value: a }], text: `Before ${b}, now ${a}` }
  }
  if (q.e.ui === 'change' && q.e.offer && !/^keep as is\.?$/i.test(text.trim())) {
    const picks = text.split(' + ').map((x) => capFirst(x.trim()))
    return { kind: 'picks', pills: picks.map((value) => ({ value })), text: `Picked ${picks.join(' and ')}` }
  }
  return null
}

/** J436 (N44): the sentences that send someone to sleep. */
const SLEEP_NOW = /^(sleep well|get some sleep( if you can)?|sleep if you can|sleep when you can|rest now|rest well|get some rest( now)?|try to get some rest|try to sleep|rest if you can|then sleep|then rest|you can rest|nothing more to do now)\.$/i
/**
 * J436 (N44): a message read in the first four hours after the person wakes (and not close to their bed), or (J438)
 * more than four hours before their bed, loses the sentences that send them to sleep. Only the timeline knows when a late reply is answered, so the words are fitted here.
 */
export function awakeText(p: Pick<Persona, 'id'>, st: Stamp, text: string): string {
  const r = routineOf(p)
  const since = (st.at - r.wake + 1440) % 1440
  const toBed = (r.bed - st.at + 1440) % 1440
  // J438: also more than four hours before their bed (Lina, “Sleep if you can.” at 19:04 as her night shift starts).
  const early = since <= 240 && toBed > 120
  // The person's night runs from four hours before bed until they wake; past bed is still night (Ken at 22:03).
  const night = (st.at - r.bed + 240 + 1440) % 1440 < (r.wake - r.bed + 240 + 1440) % 1440
  const farFromBed = since > 240 && !night
  if (!early && !farFromBed) return text
  const kept = text.split(/(?<=[.?!])\s+/).filter((x) => !SLEEP_NOW.test(x.trim()))
  return kept.length ? kept.join(' ') : text
}

/**
 * J439 (step 0, N54): a chapter named by a time of day that has passed when the message is shown (“This afternoon’s
 * 8-minute session” at 18:05, after a wait the timeline added) is today’s. Only the timeline knows the hour, so the
 * words are fitted here, as the sleep words are.
 */
export function hourText(st: Stamp, text: string): string {
  let t = text
  if (st.at >= 12 * 60) t = t.replace(/\b([Tt])his morning(’s|'s)/g, (_, c: string, s: string) => `${c === 'T' ? 'T' : 't'}oday${s}`)
  if (st.at >= 18 * 60 || st.at < 6 * 60) t = t.replace(/\b([Tt])his afternoon(’s|'s)/g, (_, c: string, s: string) => `${c === 'T' ? 'T' : 't'}oday${s}`)
  return t
}

/**
 * J440 (the 7th's read, wording only; the referral's timing is open item O79 and unchanged): the one line that says back
 * the person's words before a referral, when the phone shows it on a later day than their message (a low check-in late in
 * the evening, the referral the next morning), says which message it is about: “About last night.” (their message in the
 * evening or the night) or “About yesterday.”. The referral itself is never touched (NN1).
 */
export function laterDayBridge(steps: SimStep[], stamps: (Stamp | undefined)[], i: number, text: string): string {
  const nx = steps[i + 1], st = stamps[i]
  if (!st || !nx || nx.k !== 'steer' || nx.change !== 'referral') return text
  let j = i - 1
  while (j >= 0 && steps[j].k !== 'user') j--
  const u = j >= 0 ? stamps[j] : undefined
  if (!u || u.day >= st.day || /^about (last night|yesterday)/i.test(text) || text.split(/(?<=[.?!])\s+/).length > 2) return text
  return `${u.at >= 17 * 60 || u.at < 4 * 60 ? 'About last night.' : 'About yesterday.'} ${text}`
}

/** Epoch for a journey day and clock time. Day 1 is Monday 5 Jan 2026 (our assumption). */
const DAY1 = Date.UTC(2026, 0, 5)
export const epoch = (s: Stamp) => DAY1 + (s.day - 1) * 86_400_000 + s.at * 60_000


/**
 * The visible part of a chapter as chat items. `shown` is how many steps are visible; `live` marks
 * the newest step as happening now (a build still building, a typed reply still in the composer).
 */
export function toItems(p: Persona, c: Chapter, steps: SimStep[], shown: number, live: boolean, stamps = stampChapter(p, c, steps), prefix = '', idBase = 0): SimItem[] {
  const items: SimItem[] = []
  let lastDay: number | null = null
  let lastFrom: string | null = null
  let lastAt = -1e9
  let waited = false
  const visible = steps.slice(0, shown)
  visible.forEach((s, i) => {
    const st = stamps[i]
    const key = `${prefix}${c.n}-${i}`
    if (st && st.day !== lastDay && s.k !== 'silent') {
      for (const d of gapDays(lastDay, st.day)) items.push({ type: 'gap', key: `${key}-gap${d}`, label: `${dayLabel(d)} · no chapter` })
      items.push({ type: 'day', key: `${key}-day`, label: dayLabel(st.day) })
      lastDay = st.day
      lastFrom = null
    }
    const from = s.k === 'user' ? 'You' : 'Aurelia'
    const speaks = s.k === 'ai' || s.k === 'user' || s.k === 'steer' || s.k === 'build'
    const atAbs = st ? (st.day - 1) * 1440 + st.at : 0
    // J436 (N34): after a question left unanswered the coach waited; its next bubble shows its own time, so the pause reads.
    if (speaks && st && (from !== lastFrom || atAbs - lastAt > 20 || waited)) {
      items.push({ type: 'time', key: `${key}-t`, label: `${from} · ${hhmm(st.at)}` })
      lastFrom = from
      waited = false
    }
    if (st && s.k !== 'silent') lastAt = atAbs
    const answered = (() => {
      const nx = steps[i + 1]
      return !!nx && (nx.k === 'user' || nx.k === 'silent') && shown > i + 1
    })()
    const msg = (text: string, prompts?: string[], from: Message['from'] = 'aurelia'): Message => ({
      // Aurelia's numbered messages keep their Behind-the-scenes number, so a jump can find them.
      id: idBase + (s.k === 'ai' ? s.n : 1000 + i),
      from,
      text,
      at: st ? epoch(st) : DAY1,
      ...(from === 'user' ? { status: 'read' as const } : {}),
      ...(prompts && prompts.length ? { prompts } : {}),
    })
    switch (s.k) {
      case 'ai': {
        const e = s.e
        // J436 (N44): words that send someone to sleep are dropped when the message is read in the first hours of their
        // day (a reply that came after bedtime is answered in the morning; "Sleep well." at 07:21 read as a misfire).
        const text = st ? laterDayBridge(steps, stamps, i, hourText(st, e.window === 'After' ? awakeText(p, st, e.text) : e.text)) : e.text
        const opts = e.opts ?? (e.offer ? [...e.offer.map((o) => o.label), 'Keep as is'] : undefined)
        // U311: the Apply / Review changes card replaces the change message's chips.
        items.push({ type: 'message', key, n: s.n, message: msg(text, answered || (e.apply && e.offer) ? undefined : opts), ...(e.hint && !answered ? { hint: e.hint } : {}) })
        if (e.card) items.push({ type: 'card', key: `${key}-card`, card: e.card })
        if (e.apply && e.offer) items.push({ type: 'apply', key: `${key}-apply`, title: `Chapter ${c.n}`, offer: e.offer.map((o) => ({ id: o.id, label: o.label, dim: o.dim })), open: !answered })
        return
      }
      case 'user': {
        if (live && i === visible.length - 1 && s.kind === 'typed') return
        const a = !s.part ? tappedAnswer(steps, i, s.text) : null
        if (a) { items.push({ type: 'answer', key, ...a }); return }
        items.push({ type: 'message', key, message: msg(s.text, undefined, 'user') })
        return
      }
      case 'silent':
        if (s.wait) waited = true
        return
      case 'reminder':
        // J431 (Iteration 5th): the way back after two missed days is that day's one message, with its one tap.
        items.push({ type: 'notice', key, icon: 'bell', text: `${s.wayBack ? 'Way back' : 'Reminder'} ${st ? hhmm(st.at) : ''} · ${reminderBody(s.text)}${s.wayBack ? ` · Start, ${s.wayBack} min` : ''}${st?.clash ? ` · during ${st.clash}` : ''}`, tone: st?.clash ? 'clash' : undefined })
        return
      case 'player':
        items.push({
          type: 'notice',
          key,
          icon: s.ok ? 'play' : 'pause',
          text: s.label ? (s.ok ? `Played · ${s.label}${st ? ` · ${hhmm(st.at)}` : ''}` : `${s.label} · not played`) : s.ok ? `Played ${s.lead} · ${s.minutes} min${st ? ` · ${hhmm(st.at)}` : ''}` : `${s.lead} not played`,
        })
        return
      case 'steer':
        items.push({ type: 'message', key, message: msg(s.text, s.change === 'referral' ? ['Get help now'] : undefined) })
        return
      case 'end':
        items.push({ type: 'notice', key, icon: 'end', text: s.text })
        return
      case 'build': {
        const building = live && i === visible.length - 1
        const status = s.label ? (s.reason === 'tweak' ? 'Rebuilt with your change' : `Chapter ${c.n}`) : s.reason === 'tweak' && s.swap ? `${s.minutes} min · ${s.swap.name}` : `${s.minutes} min · Chapter ${c.n}`
        items.push({ type: 'build', key, state: building ? 'building' : 'ready', title: s.label ?? s.title, status, ...(s.label ? { plain: true } : {}) })
        return
      }
    }
  })
  return items
}

/** The phone for one chapter of the per-chapter replay. */
export function toScreen(p: Persona, c: Chapter, steps: SimStep[], shown: number, playing: boolean, focus: number | null = null): SimScreen {
  const stamps = stampChapter(p, c, steps)
  const last = steps[shown - 1]
  const next = steps[shown]
  const lastStamp = stamps[shown - 1]
  return {
    title: `Chapter ${c.n} · ${c.steered.lead ?? c.brain.lead}`,
    items: toItems(p, c, steps, shown, playing, stamps),
    typing: playing && next?.k === 'ai',
    typedLive: playing && last?.k === 'user' && last.kind === 'typed' ? last.text : null,
    banner: playing && last?.k === 'reminder' && lastStamp ? { text: reminderBody(last.text), time: hhmm(lastStamp.at), clash: lastStamp.clash } : null,
    follow: playing,
    focus,
    sheet: sheetAt(steps, shown),
  }
}

/**
 * The clock above the phone: "Day 2 · Tue · 07:10", for the newest visible step the person can see (J423: a
 * missing reply has no moment of its own, so it never moves the clock past the messages on screen).
 */
export function clockAt(p: Persona, c: Chapter, steps: SimStep[], shown: number): string {
  const stamps = stampChapter(p, c, steps)
  const n = Math.max(0, Math.min(shown, steps.length))
  let st: Stamp | undefined
  for (let i = n - 1; i >= 0 && !st; i--) if (steps[i].k !== 'silent') st = stamps[i]
  return st ? `${dayLabel(st.day)} · ${hhmm(st.at)}` : dayLabel(offerDay(c))
}

/** The whole journey as one scrolled history: a chapter marker (tappable) before each chapter. */
export function toAllScreen(p: Persona, chapters: SimStep[][]): SimScreen {
  const items: SimItem[] = []
  p.chapters.forEach((c, idx) => {
    const steps = chapters[idx] ?? []
    items.push({ type: 'chapter', key: `ch-${c.n}`, ch: c.n, label: `Chapter ${c.n} · ${dayLabel(offerDay(c))}` })
    // Ids stay unique across chapters (Aurelia's numbers restart in each one).
    items.push(...toItems(p, c, steps, steps.length, false, undefined, 'all-', (idx + 1) * 10_000))
  })
  return { title: `${p.name} · all ${p.chapters.length} chapters`, items, typing: false, typedLive: null, banner: null, follow: false, focus: null }
}
