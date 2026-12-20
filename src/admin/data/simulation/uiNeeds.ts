import { applyAcross, confidenceOf, levelOf, onTop, priorityOf, toBuild, type AcrossNote, type FeatureNeedsReport, type Basis, type CodeRef, type Confidence, type PriorityLevel, type Severity } from './featureNeeds'
import type { LogEntry, SimData } from './simulation'

/**
 * Simulation Board → Next iteration → UI to work on (J428). The product owner: "In Next iteration I want there to be
 * features and UI that must be worked on, if there are any."
 *
 * A pure analyser over an iteration's own output, like featureNeeds.ts: it never re-runs or changes the run. Fixed
 * detectors read what the phone showed the person (the coach's messages, chips, check-ins, cards, reminders) and what
 * the person did. Each issue names the consumer screen and the files that draw it (`uiNeeds.test.ts` re-checks every file
 * and token), what is wrong in one line, a one-line fix, the evidence (counts, people, verbatim lines from the run) and
 * a priority by the same pre-written formula as feature needs. Nothing is invented: a detector with no evidence in the
 * run lists the issue under "checked, nothing found", and one the run cannot measure says so.
 *
 * Severity for a screen (written with the detectors, before the ranking was computed):
 *   3  the screen can change a safety reading or make a person stop (none of the detectors below claims this)
 *   2  the person cannot answer as asked, or is told something that is not true
 *   1  wording or polish: it reads oddly, but the person can still do the thing
 * Basis caps confidence as in featureNeeds.ts: `system` = what the product showed (up to high); `rule` = rests on our own
 * persona rules (low). Simulated people only: confirm with real users.
 */

export interface UiEvidence {
  /** Persona ids who saw it (reach). */
  people: string[]
  /** Moments counted. */
  instances: number
  /** The counts behind the ⓘ, one line. */
  line: string
  /** More, behind the ⓘ. */
  detail: string[]
  /** What the phone showed, verbatim from the run (never invented). */
  examples: string[]
}

interface UiDef {
  id: string
  /** What is wrong, one plain line. */
  what: string
  /** The consumer screen, in plain words. */
  where: string
  /** The suggested fix, one plain line. */
  fix: string
  code: CodeRef[]
  severity: Severity
  basis: Basis
  /** A feature need on the same problem, if any (shown as “Also a feature”). */
  feature?: string
  /** Returns the evidence, null for none, or a string when the run cannot measure it (the reason). */
  detect: (d: SimData) => UiEvidence | string | null
}

export interface UiNeed extends Omit<UiDef, 'detect'>, UiEvidence {
  reach: number
  confidence: Confidence
  priority: number
  level: PriorityLevel
  /** J430: the spread over every seed of the run (featureNeeds.ts `applyAcross`). */
  across?: AcrossNote
}

export interface UiNeedsReport {
  needs: UiNeed[]
  /** Detectors that found nothing in this run, or that the run cannot measure, and why. */
  checked: { id: string; what: string; why: string }[]
  people: number
}

export const UI_SEVERITY_LABEL: Record<Severity, string> = { 3: 'can change a safety reading or make a person stop', 2: 'the person cannot answer as asked, or is told something untrue', 1: 'wording or polish' }
export const NO_EVIDENCE = 'No evidence in this run'

/* ------------------------------------------------------------ reading the phone */

const aiRows = (d: SimData) => d.personas.flatMap((p) => p.chapters.flatMap((c) => c.log.map((e) => ({ p, c, e }))))
const uniq = <T>(xs: T[]) => [...new Set(xs)]
const nameOf = (d: SimData, id: string) => d.personas.find((p) => p.id === id)?.name ?? id
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const reach = (d: SimData, ids: string[]) => `${ids.length} of ${d.personas.length} people`

/** The question a message asks: its last sentence ending in “?” (the clause after a lead-in such as “Quick check:”). */
export function questionOf(text: string): string | null {
  const parts = text.split('?')
  if (parts.length < 2) return null
  const before = parts[parts.length - 2]
  const clause = before.split(/[:.!]\s+/).pop()!.trim()
  return clause || null
}
const YES_NO = new Set(['did', 'does', 'do', 'is', 'are', 'was', 'were', 'any', 'anything', 'can', 'could', 'will', 'would', 'has', 'have', 'should'])
const OPEN = new Set(['what', 'where', 'which', 'who', 'when', 'why'])
/** The question's first question word, skipping a lead-in phrase before a comma (“Looking back over the arc, what …”). */
export function questionWord(q: string): string | null {
  const first = (s: string) => s.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') ?? ''
  const w = first(q)
  if (w === 'how' || YES_NO.has(w) || OPEN.has(w)) return w
  const i = q.indexOf(', ')
  if (i < 0) return null
  const w2 = first(q.slice(i + 2))
  return w2 === 'how' || YES_NO.has(w2) || OPEN.has(w2) ? w2 : null
}
/** A before / now scale answers a “how” question only: yes-no and open questions need another answer. */
export const scaleFits = (q: string) => { const w = questionWord(q); return w === null || w === 'how' }
const YES_NO_OPT = /^(yes|no|not really|sometimes|a bit|a little|kind of|maybe|not sure)\b/i
/** Chips answer a yes-no question only if one says yes or no, or the question offers its own options (“A or B?”). */
export const chipsFit = (q: string, opts: string[]) => {
  const w = questionWord(q)
  if (!w || !YES_NO.has(w) || / or /i.test(q)) return true
  return opts.some((o) => YES_NO_OPT.test(o.trim()))
}
/** An offer made in words (“a lighter rhythm is yours to choose any time”): the button that takes it. */
const OFFER = /(lighter rhythm|lighter version|maintenance)[^.;]*(any time|if you want it|yours to (pick|choose)|whenever you want)|(switch|choose|pick)[^.;]*(lighter rhythm|lighter version|maintenance)/i
const TAKES_OFFER = /light|maintenance|switch/i
const isPersonFacing = (e: LogEntry) => !e.quiet

/* ------------------------------------------------------------ the detectors */

export const UI_DEFS: UiDef[] = [
  {
    id: 'checkin-format',
    what: 'Check-in questions that a before-and-now scale cannot answer',
    where: 'Check-in after a chapter',
    fix: 'Ask “How do you feel now?” on the scale. Ask other questions with chips.',
    code: [
      { path: 'src/components/wellness/ChapterCheckIn.tsx', has: 'FACES', note: 'The app’s check-in: five faces' },
      { path: 'docs/simulation/board/v4/templates.mjs', has: "'rating'", note: 'The check-in questions (playbook copy)' },
      { path: 'docs/simulation/board/series-b/iteration3/voices3.mjs', has: 'for before and now', note: 'The scale added to every check-in' },
    ],
    severity: 2, basis: 'system',
    detect: (d) => {
      const hits = aiRows(d).filter(({ e }) => e.ui === 'rating' && isPersonFacing(e) && (() => { const q = questionOf(e.text); return !!q && !scaleFits(q) })())
      if (!hits.length) return null
      const all = aiRows(d).filter(({ e }) => e.ui === 'rating' && isPersonFacing(e)).length
      const people = uniq(hits.map((h) => h.p.id))
      const texts = uniq(hits.map((h) => h.e.text))
      return {
        people, instances: hits.length,
        line: `${hits.length} of ${all} check-ins ask a yes-no or open question, then a scale for before and now (${reach(d, people)}).`,
        detail: [`${texts.length} different questions. The answer is read as mood, which the referral rule counts.`, ...texts.slice(0, 6).map((t) => `“${t}”`)],
        examples: texts.slice(0, 2),
      }
    },
  },
  {
    id: 'chips-fit',
    what: 'Tap answers that don’t answer the question',
    where: 'Chat · tap answers',
    fix: 'Rewrite the question so the chips answer it, or add Yes and No.',
    code: [
      { path: 'src/components/chat/ChatMessageItem.tsx', has: 'prompts', note: 'The chat’s tap answers' },
      { path: 'docs/simulation/board/v4/templates.mjs', has: "'chips'", note: 'The questions and their chips (playbook copy)' },
    ],
    severity: 2, basis: 'system',
    detect: (d) => {
      const hits = aiRows(d).filter(({ e }) => e.ui === 'chips' && isPersonFacing(e) && !!e.opts?.length && (() => { const q = questionOf(e.text); return !!q && !chipsFit(q, e.opts!) })())
      if (!hits.length) return null
      const people = uniq(hits.map((h) => h.p.id))
      const shown = uniq(hits.map((h) => `${questionOf(h.e.text)}? → ${h.e.opts!.join(' / ')}`))
      return {
        people, instances: hits.length,
        line: `${plural(hits.length, 'yes-no question')} offered chips with no yes or no (${reach(d, people)}).`,
        detail: shown.slice(0, 6),
        examples: shown.slice(0, 2),
      }
    },
  },
  {
    id: 'offer-no-button',
    what: 'An offer in words with no button to take it',
    where: 'Chat · weekly check of the plan',
    fix: 'Add a chip for the offer, like “Lighter rhythm”, or drop the offer.',
    code: [
      { path: 'src/components/chat/ChatMessageItem.tsx', has: 'prompts', note: 'The chat’s tap answers' },
      { path: 'docs/simulation/board/series-b/iteration1/compose.mjs', has: 'maintenance', note: 'The “already ok” line, made a statement (J423)' },
    ],
    severity: 2, basis: 'system',
    detect: (d) => {
      const hits = aiRows(d).filter(({ e }) => isPersonFacing(e) && OFFER.test(e.text) && !(e.opts ?? []).some((o) => TAKES_OFFER.test(o)))
      if (!hits.length) return null
      const people = uniq(hits.map((h) => h.p.id))
      const lines = uniq(hits.map((h) => h.e.text.split(/(?<=[.!?])\s+/).find((s) => OFFER.test(s)) ?? h.e.text))
      return {
        people, instances: hits.length,
        line: `${plural(hits.length, 'message')} offered a lighter rhythm in words, with no button for it (${reach(d, people)}).`,
        detail: [`With chips for another question: ${hits.filter((h) => h.e.opts?.length).length}.`, ...lines.slice(0, 4).map((t) => `“${t}”`)],
        examples: lines.slice(0, 2),
      }
    },
  },
  {
    id: 'plan-vs-played',
    what: 'The plan card names a practice, then a different one plays',
    where: 'Plan card',
    fix: 'Show the plan’s stages, or update the card when the practice changes.',
    code: [
      { path: 'src/v10/FlipPlanCardV10.tsx', has: '{c.lead}', note: 'The app’s plan card lists each chapter’s practice' },
      { path: 'src/sim/SimChatScreen.tsx', has: "card.kind === 'plan'", note: 'The plan card in the simulation phone' },
    ],
    severity: 2, basis: 'system',
    detect: (d) => {
      let listed = 0
      const hits: { who: string; ch: number; plan: string; played: string }[] = []
      for (const p of d.personas) {
        const plan = p.chapters.flatMap((c) => c.log).find((e) => e.card?.kind === 'plan')?.card?.plan
        if (!plan) continue
        for (const c of p.chapters) {
          const b = plan.blocks.find((x) => c.n >= x.from && c.n <= x.to)
          // J429: a plan card that lists the plan's stages names no practice, so nothing on it can disagree.
          if (!b || b.stage) continue
          listed++
          const played = c.steered.lead ?? c.brain.lead
          if (b.lead !== played) hits.push({ who: p.id, ch: c.n, plan: b.lead, played })
        }
      }
      if (!hits.length) return null
      const people = uniq(hits.map((h) => h.who))
      return {
        people, instances: hits.length,
        line: `${hits.length} of ${listed} chapters on a plan card played another practice (${reach(d, people)}).`,
        detail: hits.slice(0, 6).map((h) => `${nameOf(d, h.who)} ch ${h.ch}: card “${h.plan}”, played “${h.played}”`),
        examples: hits.slice(0, 2).map((h) => `Card: ${h.plan} · played: ${h.played}`),
      }
    },
  },
  {
    id: 'practice-names',
    what: 'Catalogue practice names shown as chapter titles',
    where: 'Plan card and chapter card',
    fix: 'Give each chapter a plain name. Keep the catalogue name inside.',
    code: [
      { path: 'src/v10/FlipPlanCardV10.tsx', has: '{c.lead}', note: 'Plan card: the practice name' },
      { path: 'src/components/chat/SessionProgressCardV2.tsx', has: '{title}', note: 'Chapter card: its title' },
      { path: 'src/admin/data/simulation/toThread.ts', has: 'title: lead', note: 'The simulation phone titles a build with the practice' },
    ],
    severity: 1, basis: 'system',
    detect: (d) => {
      const shown = new Map<string, Set<string>>()
      let n = 0
      for (const p of d.personas) for (const c of p.chapters) {
        const lead = c.steered.lead ?? c.brain.lead
        // J429: a chapter with a plain label shows that on its card and its played notice, not the catalogue name.
        if (!lead || c.label || !c.akps.some((a) => a.name === lead)) continue
        n++
        const s = shown.get(p.id) ?? new Set<string>()
        s.add(lead)
        shown.set(p.id, s)
      }
      if (!n) return null
      const people = [...shown.keys()]
      const names = uniq([...shown.values()].flatMap((s) => [...s]))
      return {
        people, instances: n,
        line: `${n} chapter cards titled with a catalogue name, ${names.length} different names (${reach(d, people)}).`,
        detail: [`Names shown: ${names.slice(0, 12).join(', ')}${names.length > 12 ? ', …' : ''}.`],
        examples: names.slice(0, 3),
      }
    },
  },
  {
    id: 'reminder-same',
    what: 'The same reminder line, again and again',
    where: 'Reminder notification',
    fix: 'Vary the reminder. After two misses, offer a shorter chapter instead.',
    code: [
      { path: 'docs/simulation/board/series-b/iteration1/simulate.mjs', has: 'Your chapter is waiting whenever you are.', note: 'The reminder line' },
      { path: 'src/v15/coach.ts', has: "kind: 'missed'", note: 'The app’s “welcome back” after missed days' },
    ],
    severity: 1, basis: 'system', feature: 'win-back',
    detect: (d) => {
      const rows: { who: string; text: string; n: number }[] = []
      for (const p of d.personas) {
        const by = new Map<string, number>()
        for (const c of p.chapters) for (const r of c.reminders) { const t = r.text.replace(/\s*\(.*\)\s*$/, ''); by.set(t, (by.get(t) ?? 0) + 1) }
        for (const [text, k] of by) if (k >= 3) rows.push({ who: p.id, text, n: k })
      }
      if (!rows.length) return null
      const people = uniq(rows.map((r) => r.who))
      return {
        people, instances: rows.reduce((s, r) => s + r.n, 0),
        line: `${reach(d, people)} got one reminder line 3 or more times (${rows.map((r) => `${nameOf(d, r.who)} ${r.n}×`).join(', ')}).`,
        detail: uniq(rows.map((r) => `“${r.text}”`)),
        examples: uniq(rows.map((r) => r.text)).slice(0, 1),
      }
    },
  },
  {
    id: 'typed-first',
    what: 'Typed questions where a tap would do',
    where: 'Chat · question before a chapter',
    fix: 'Offer chips first. Keep typing optional.',
    code: [
      { path: 'docs/simulation/board/v4/templates.mjs', has: "'typed'", note: 'Playbook questions asked as typing' },
      { path: 'src/v15/KickstartV15.tsx', has: 'data-v15-kick-goal', note: 'Kickstart already asks by taps' },
    ],
    severity: 2, basis: 'rule', feature: 'tap-first',
    detect: (d) => {
      const rows = aiRows(d).filter(({ e }) => isPersonFacing(e))
      const typed = rows.filter((r) => r.e.ui === 'typed'), taps = rows.filter((r) => r.e.ui === 'chips')
      if (!typed.length || !taps.length) return null
      const rate = (xs: typeof rows) => xs.filter((r) => !!r.e.reply?.t).length / xs.length
      const open = typed.filter((r) => !r.e.reply?.t)
      if (!open.length || rate(typed) >= rate(taps)) return null
      const people = uniq(open.map((r) => r.p.id))
      const pct = (x: number) => `${Math.round(x * 100)}%`
      return {
        people, instances: open.length,
        line: `Typed questions answered ${pct(rate(typed))} (${typed.length - open.length} of ${typed.length}), tap questions ${pct(rate(taps))}; ${reach(d, people)} left a typed one unanswered.`,
        detail: ['Rests on our persona rule: each person answers a typed question less often than a tap (talk vs tap).', ...uniq(open.map((r) => `“${r.e.text}”`)).slice(0, 3)],
        examples: uniq(open.map((r) => r.e.text)).slice(0, 1),
      }
    },
  },
  {
    id: 'internal-words',
    what: 'Internal words like StateFlip or AKP in the chat',
    where: 'Chat',
    fix: 'Use the person’s own words, like “better sleep”.',
    code: [{ path: 'src/v10/FlipPlanCardV10.tsx', has: 'No jargon on screen', note: 'The rule: no jargon on screen' }],
    severity: 1, basis: 'system',
    detect: (d) => {
      const JARGON = /\b(StateFlip|AKP|lead practice|playbook)\b/
      const hits = aiRows(d).filter(({ e }) => isPersonFacing(e) && [e.text, e.card?.title ?? '', ...(e.card?.lines ?? [])].some((t) => JARGON.test(t)))
      if (!hits.length) return null
      const people = uniq(hits.map((h) => h.p.id))
      const lines = uniq(hits.map((h) => h.e.text))
      return { people, instances: hits.length, line: `${plural(hits.length, 'message')} used an internal word (${reach(d, people)}).`, detail: lines.slice(0, 4).map((t) => `“${t}”`), examples: lines.slice(0, 2) }
    },
  },
  {
    id: 'older-faces',
    what: 'Face scale hard to use for older people',
    where: 'Check-in after a chapter',
    fix: 'Test the faces with people over 55 in the pilot.',
    code: [{ path: 'src/components/wellness/ChapterCheckIn.tsx', has: 'FACES', note: 'The app’s check-in: five faces' }],
    severity: 2, basis: 'rule',
    detect: (d) => {
      const rules = aiRows(d).filter(({ e }) => e.ui === 'rating').map(({ e }) => e.reply?.rule ?? '')
      // Measurable only if the run's answer rule reads the scale's format or the person's age.
      if (!rules.some((r) => /\b(face|format|age)\b/.test(r))) return 'Not measurable: the run’s answer rule ignores the scale and age. Needs real check-ins.'
      return null
    },
  },
]

/** The analysis: every detector over the run, then the pre-written priority. */
export function uiNeeds(d: SimData): UiNeedsReport {
  const people = d.personas.length
  const needs: UiNeed[] = []
  const checked: UiNeedsReport['checked'] = []
  for (const def of UI_DEFS) {
    const { detect, ...meta } = def
    const ev = detect(d)
    if (!ev || typeof ev === 'string') { checked.push({ id: def.id, what: def.what, why: ev || NO_EVIDENCE }); continue }
    const r = people ? ev.people.length / people : 0
    const confidence = confidenceOf(ev.people.length, ev.instances, def.basis)
    const priority = priorityOf(r, def.severity, confidence)
    needs.push({ ...meta, ...ev, reach: r, confidence, priority, level: levelOf(priority) })
  }
  const ac = d.iteration?.needsAcross
  if (ac) {
    applyAcross(needs, checked.map((c) => ({ id: c.id, why: c.why, what: c.what })) as UiNeedsReport['checked'], ac.ui, ac.seeds, (id) => { const { detect: _d, ...m } = UI_DEFS.find((x) => x.id === id)!; void _d; return { ...m, people: [], instances: 0, line: '', detail: [], examples: [], reach: 0, confidence: 'low' as Confidence, priority: 0, level: 'Low' as PriorityLevel } })
    for (let i = checked.length - 1; i >= 0; i--) if (needs.some((n) => n.id === checked[i].id)) checked.splice(i, 1)
    for (const n of needs) n.level = levelOf(n.priority)
  }
  needs.sort((a, b) => b.priority - a.priority || UI_DEFS.findIndex((x) => x.id === a.id) - UI_DEFS.findIndex((x) => x.id === b.id))
  return { needs, checked, people }
}

/**
 * The Next tab's one-line summary counts the cards on top of each list (`onTop`: every High and Medium one, else the
 * first 3); `null` = not measured in this iteration. "Next: collect real check-ins. Then build 5 features and fix 4 UI issues."
 */
export function nextCounts(f: FeatureNeedsReport | null, u: UiNeedsReport | null): { features: number | null; ui: number | null } {
  return { features: f ? onTop(toBuild(f.needs).map((n) => levelOf(n.priority))) : null, ui: u ? onTop(u.needs.map((n) => n.level)) : null }
}

/** The summary's second sentence, or '' when nothing is measured or nothing is urgent. */
export function nextThen(c: { features: number | null; ui: number | null }): string {
  const parts = [c.features ? `build ${c.features} feature${c.features === 1 ? '' : 's'}` : '', c.ui ? `fix ${c.ui} UI issue${c.ui === 1 ? '' : 's'}` : ''].filter(Boolean)
  return parts.length ? `Then ${parts.join(' and ')}.` : ''
}
