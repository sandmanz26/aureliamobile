/**
 * Admin → Simulation Board, Series B (restart of the iterations, 18 Dec 2026): the summary of a run that
 * has data sources as an input. Every number is computed from the run's own file: outcomes, the typed
 * answer rate, the brain's data-source decisions by type, the data-source effect against the control
 * (same everything, no data sources) and the three findings with the one change proposed next.
 */
import { OUTCOME_ORDER, isAsk, iterationById, type BrainDecisionType, type Finding, type Outcome, type SimData } from './simulation'
import { changedPeople, outcomeText, realityLabel } from './iterationCompare'

export const DECISION_LABEL: Record<BrainDecisionType, string> = {
  insight: 'Insight',
  'dose-down': 'Dose-down',
  reminder: 'Reminder moved',
  missing: 'Missing-data ask',
  'already-ok': '“I’m already ok” check',
}
export const DECISION_ORDER: BrainDecisionType[] = ['insight', 'dose-down', 'reminder', 'missing', 'already-ok']

export interface DecisionTally { type: BrainDecisionType; fired: number; shown: number; personas: string[] }

/** How many brain decisions fired, by type, and how many reached the person in that chapter. */
export function decisionTally(d: SimData): DecisionTally[] {
  return DECISION_ORDER.map((type) => {
    let fired = 0
    let shown = 0
    const who = new Set<string>()
    for (const p of d.personas) for (const c of p.chapters) for (const x of c.data?.decisions ?? []) if (x.type === type) { fired++; if (x.shown) shown++; who.add(p.name) }
    return { type, fired, shown, personas: [...who] }
  })
}

/** Typed questions answered, all of them (the playbook's and the brain's data asks). */
export function typedRate(d: SimData): { ok: number; all: number; asks: [number, number] } {
  let ok = 0
  let all = 0
  let aOk = 0
  let aAll = 0
  for (const p of d.personas) for (const c of p.chapters) for (const e of c.log) if (e.ui === 'typed' && isAsk(e)) {
    all++
    const yes = e.reply!.kind !== 'none'
    if (yes) ok++
    if (e.brain) { aAll++; if (yes) aOk++ }
  }
  return { ok, all, asks: [aOk, aAll] }
}

export interface DataEffect {
  control: Record<Outcome, number>
  run: Record<Outcome, number>
  changed: { id: string; name: string; from: { outcome: Outcome; ch: number }; to: { outcome: Outcome; ch: number } }[]
  played: { control: number; run: number }
  /** Chapters whose play chance or minutes differ from the control at the same chapter. */
  chapters: { id: string; name: string; ch: number; why: string }[]
}

/** Outcome counts as goal/safety/stopped, e.g. 2/4/4. */
export const fmtCounts = (t: Record<Outcome, number>) => OUTCOME_ORDER.map((o) => t[o]).join('/')

const counts = (xs: Outcome[]) => {
  const t: Record<Outcome, number> = { flip: 0, care: 0, drop: 0 }
  for (const x of xs) t[x]++
  return t
}

/** The data-source effect: this run against its control (same personas, plans, playbook and seed, no data sources). */
export function dataEffect(d: SimData): DataEffect | null {
  if (!d.control) return null
  const ctl = new Map(d.control.personas.map((p) => [p.id, p]))
  const chapters: DataEffect['chapters'] = []
  for (const p of d.personas) for (const c of p.chapters) {
    const ds = c.data?.decisions ?? []
    const why = [
      ...ds.filter((x) => x.type === 'dose-down').map((x) => `dose-down ${x.effect}`),
      ...ds.filter((x) => x.type === 'missing').map(() => 'missing-data ask'),
      ...ds.filter((x) => x.type === 'reminder' && x.shown && p.clash).map((x) => x.effect.toLowerCase()),
    ]
    if (why.length) chapters.push({ id: p.id, name: p.name, ch: c.n, why: why.join(', ') })
  }
  return {
    control: counts(d.control.personas.map((p) => p.end.outcome)),
    run: counts(d.personas.map((p) => p.end.outcome)),
    changed: d.personas.filter((p) => ctl.get(p.id)!.end.outcome !== p.end.outcome || ctl.get(p.id)!.end.ch !== p.end.ch).map((p) => ({ id: p.id, name: p.name, from: ctl.get(p.id)!.end, to: p.end })),
    played: { control: d.control.personas.reduce((t, p) => t + p.played, 0), run: d.personas.reduce((t, p) => t + p.chapters.filter((c) => c.play.ok).length, 0) },
    chapters,
  }
}

/** The three findings of a Series B run and the one change proposed for the next iteration, computed from the data. */
export function findingsB(d: SimData): { findings: Finding[]; next: string; nextShort: string } {
  const e = dataEffect(d)!
  const tally = decisionTally(d)
  const ins = tally.find((x) => x.type === 'insight')!
  const insChapters = d.personas.flatMap((p) => p.chapters.filter((c) => c.data?.decisions.some((x) => x.type === 'insight')).map((c) => ({ p, c })))
  const insShown = insChapters.filter(({ c }) => c.data!.decisions.some((x) => x.type === 'insight' && x.shown))
  const firstShown = (id: string) => insShown.find((x) => x.p.id === id)
  const byPersona = [...new Set(insChapters.map((x) => x.p.id))].map((id) => ({ id, n: insChapters.filter((x) => x.p.id === id).length, first: insChapters.find((x) => x.p.id === id)! }))
  const noSource = d.personas.filter((p) => !(p.consent && Object.values(p.consent).includes('connected')))
  const asks = d.personas.flatMap((p) => p.chapters.flatMap((c) => c.log.filter((x) => x.brain === 'missing').map((x) => ({ p, c, x }))))
  const asksOk = asks.filter((a) => a.x.reply?.kind !== 'none')
  const onEnd = e.chapters.filter((x) => d.personas.some((p) => p.id === x.id && p.end.outcome !== 'flip' && p.end.ch === x.ch))
  // U310: Iteration 2nd reports its one change against Iteration 1st instead of the data-source effect (unchanged).
  const it = d.iteration
  if (it) {
    const moved = changedPeople(it, 'assumed')
    const unseen = insChapters.filter(({ c }) => !c.play.ok)
    const second = it.baseline === 'series-b-iteration-1'
    const prev = iterationById(it.baseline)?.label ?? it.baseline
    let held = 0
    for (const p of d.personas) for (const c of p.chapters) for (const x of c.data?.decisions ?? []) if (x.type === 'insight' && x.held) held++
    return {
      findings: [
        {
          // J422 audit: this finding was written for Iteration 2nd and was shown unchanged on 3rd and 4th ("by the cards",
          // "in Iteration 1st", "Under assumption A-card" over 4th's A-resp numbers). Now it names the run's own baseline
          // and reality; Iteration 2nd reads as before.
          value: `${changedPeople(it, 'asIs').length} of ${d.personas.length}`,
          short: second ? 'outcomes changed by the cards' : `outcomes changed vs ${prev}`,
          line: second
            ? `outcomes changed by showing every insight (goal/safety/stopped ${outcomeText(it.asIs.first)} in Iteration 1st, ${outcomeText(it.asIs.second)} now): no persona rule reads a card. Under assumption A-card (labelled, set before looking): ${outcomeText(it.assumed.first)} → ${outcomeText(it.assumed.second)}${moved.length ? `, ${moved.map((p) => p.name).join(' and ')} moved` : ''}`
            : `outcomes changed against ${prev}, seed iter1, ${realityLabel(it, 'asIs')} (goal/safety/stopped ${outcomeText(it.asIs.first)} → ${outcomeText(it.asIs.second)}). ${realityLabel(it, 'assumed')}: ${outcomeText(it.assumed.first)} → ${outcomeText(it.assumed.second)}${moved.length ? `, ${moved.map((p) => p.name).join(' and ')} moved` : ''}`,
          cites: moved.slice(0, 3).map((p) => ({ persona: p.id, name: p.name, ch: Math.min(p.first.ch, p.second.ch) })),
        },
        {
          // J422 audit: from Iteration 3rd an unchanged repeat is held on purpose; it was counted as "fired in a chapter the
          // person never played" (Iteration 4th: "31 … never played", really 29 held and 2 unplayed).
          value: `${ins.shown} of ${ins.fired - held}`,
          short: 'insights the person saw',
          line: `insights reached a card (${it.asIs.first.insightsSeen} of ${it.asIs.first.insightsFired - (it.asIs.first.insightsHeld ?? 0)} in ${prev}): each shows after the chapter it fires in; ${ins.fired - held - ins.shown} fired in a chapter the person never played${held ? `; ${held} repeats held on purpose (an insight shows once)` : ''}`,
          cites: [...unseen, ...insShown].slice(0, 3).map((x) => ({ persona: x.p.id, name: x.p.name, ch: x.c.n })),
        },
        {
          value: `${noSource.length} of ${d.personas.length}`,
          short: 'people shared no data',
          line: `people gave the brain nothing (no source, or paused: ${noSource.map((p) => p.name).join(', ')}), so no insight could reach them; unchanged from Iteration 1st`,
          cites: asks.slice(0, 3).map((a) => ({ persona: a.p.id, name: a.p.name, ch: a.c.n })),
        },
      ],
      nextShort: second ? 'Next: test one reviewed AI idea against a control.' : 'Next: see the Next iteration tab.',
      next: second ? 'Proposed for Iteration 3rd (Stage C): a person reviews the AI’s own ideas from this run and picks one; Iteration 3rd tests it against Iteration 2nd as the control, same 20 seeds.' : 'What the next iteration tests, and what we expect, is on the Next iteration tab (written before it runs).',
    }
  }
  return {
    findings: [
      {
        value: `${e.changed.length} of ${d.personas.length}`,
        short: 'outcomes changed by data',
        line: `outcomes changed by data sources (goal/safety/stopped ${fmtCounts(e.control)} without, ${fmtCounts(e.run)} with); the brain changed the play chance or length in ${e.chapters.length} chapter${e.chapters.length === 1 ? '' : 's'}, ${onEnd.length ? `${onEnd.length} of them the chapter a journey ended on` : 'none of them the chapter a journey ended on'}`,
        cites: e.chapters.slice(0, 3).map((x) => ({ persona: x.id, name: x.name, ch: x.ch })),
      },
      {
        value: `${ins.shown} of ${ins.fired}`,
        short: 'insights the person saw',
        line: `insights reached an insight card (${insShown.length} of ${insChapters.length} chapters with one): the playbook shows that card only in a few chapters, so most insights fire and are never seen`,
        cites: byPersona.sort((a, b) => b.n - a.n).slice(0, 3).map((x) => { const f = firstShown(x.id) ?? x.first; return { persona: x.id, name: f.p.name, ch: f.c.n } }),
      },
      {
        value: `${noSource.length} of ${d.personas.length}`,
        short: 'people shared no data',
        line: `people gave the brain nothing (no source, or paused: ${noSource.map((p) => p.name).join(', ')}); the ${asks.length} missing-data ask${asks.length === 1 ? '' : 's'} ${asks.length === 1 ? 'was' : 'were'} answered ${asksOk.length} time${asksOk.length === 1 ? '' : 's'}, each unanswered one −0.10 on the play chance`,
        cites: asks.slice(0, 3).map((a) => ({ persona: a.p.id, name: a.p.name, ch: a.c.n })),
      },
    ],
    nextShort: 'Next: show every new insight on a card.',
    next: 'Proposed for Iteration 2nd (one change): when the brain has a new insight, the next After window shows it on an insight card, in every chapter it fires, instead of only in the playbook’s few insight-card chapters.',
  }
}

export interface SheetTally {
  /** Times the change sheet was offered, and opened. */
  offered: number
  opened: number
  diagnosis: { shown: number; added: number }
  experiments: { shown: number; added: number }
  /** Chapters where something was added, for the cites. */
  where: { id: string; name: string; ch: number; added: number }[]
}

/** J408: the change sheet across the run: suggestions shown (every offer, opened or not) and added, by kind. */
export function sheetTally(d: SimData): SheetTally {
  const t: SheetTally = { offered: 0, opened: 0, diagnosis: { shown: 0, added: 0 }, experiments: { shown: 0, added: 0 }, where: [] }
  for (const p of d.personas) for (const c of p.chapters) for (const e of c.log) {
    const s = e.sheet
    if (!s) continue
    t.offered++
    if (s.opened) t.opened++
    t.diagnosis.shown += s.diagnosis.length
    t.diagnosis.added += s.added.diagnosis.length
    t.experiments.shown += s.experiments.length
    t.experiments.added += s.added.experiments.length
    const n = s.added.diagnosis.length + s.added.experiments.length
    if (n) t.where.push({ id: p.id, name: p.name, ch: c.n, added: n })
  }
  return t
}
