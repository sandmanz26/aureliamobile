/**
 * Small pure helpers design v10 needs on top of the seven features' modules
 * (part 2, U261). They only combine what the brain already exports; nothing
 * here is a new model.
 */
import { CONDITIONS, CONTRA_RULES, type Condition } from '../admin/data/safetyScreen'
import { flipChapterPlan, hasPlan } from '../admin/data/flipPlans'
import { DEFAULT_CRITERIA, simulate, type Goal } from '../admin/data/wellnessSim'
import { monthlyRecap, recapFromPlan, type Recap } from '../admin/data/wrapped'
import { baseAkpById } from '../admin/data/akps'
import { akp3ByLegacy } from '../admin/data/akp3/akp3'

/** An AKP's name by its legacy id (design v12's "what helped you"); the id itself when unknown. */
export const akpName = (id: string) => akp3ByLegacy(id)?.name ?? baseAkpById(id)?.name ?? id

export interface SessionCaution {
  condition: Condition
  label: string
  /** What the person should leave out, in plain words. */
  avoid: string
  /** The words in the session's own text that fired the rule, if any. */
  found: string | null
}

/**
 * The person's flagged conditions against a session's own words (title,
 * description, tags), with the same AI-labelled rules the AKP list uses. A
 * condition with no matching words still returns its general note.
 */
export function sessionCautions(text: string, conditions: readonly Condition[]): SessionCaution[] {
  return CONDITIONS.filter((c) => conditions.includes(c.id)).map((c) => {
    const m = text.match(CONTRA_RULES[c.id])
    return { condition: c.id, label: c.label, avoid: c.avoid, found: m ? m[0].toLowerCase() : null }
  })
}

/** StateFlip id → the simulator goal its example month is drawn from. */
const GOAL_OF: Record<string, Goal> = { 'SF-PHY-01': 'sleep', 'SF-EMO-11': 'stress', 'SF-EMO-02': 'anxiety', 'SF-EMO-01': 'low-mood' }

/**
 * An example month for the recap while there are no accounts: the
 * simulator's plan for the person's StateFlip, played for 30 days, as
 * `monthlyRecap` reads it. Labelled "Example" wherever it is shown.
 */
export function exampleRecap(flip: string, month = '2026-11'): Recap {
  const goal = GOAL_OF[flip] ?? 'sleep'
  const r = simulate({ ...DEFAULT_CRITERIA, goal, minutes: 15 })
  return monthlyRecap(recapFromPlan(r.plans[0], `${month}-01`), month)
}

const leadOf = (drivers: { id: string; name: string; role: string }[]) => drivers.find((d) => d.role === 'Leads') ?? drivers[0]

/**
 * The plan in plain words: how many chapters, and its first few practices,
 * each with the chapters it leads ("Ch. 1–3"), since a practice repeats
 * before the next one starts.
 */
export function planOutline(flip: string, take = 3): { chapters: number; first: { from: number; to: number; lead: string }[] } | null {
  if (!hasPlan(flip)) return null
  const plan = flipChapterPlan(flip)
  const runs: { from: number; to: number; lead: string }[] = []
  for (const c of plan) {
    const lead = leadOf(c.drivers).name
    const last = runs.at(-1)
    if (last && last.lead === lead) last.to = c.chapter
    else if (runs.length < take) runs.push({ from: c.chapter, to: c.chapter, lead })
    else break
  }
  return { chapters: plan.length, first: runs }
}

/** The lead practice of a planned chapter (1-based), the other leads to swap to, and every lead's name. */
export function planLead(flip: string, chapter: number): { lead: string; name: string; alternates: string[]; names: Record<string, string> } | null {
  const plan = flipChapterPlan(flip)
  if (!plan.length) return null
  const names: Record<string, string> = {}
  for (const c of plan) for (const d of c.drivers) names[d.id] = d.name
  const row = plan[Math.min(plan.length, Math.max(1, chapter)) - 1]
  const lead = leadOf(row.drivers).id
  const alternates = [...new Set(plan.flatMap((c) => c.drivers.filter((d) => d.role === 'Leads').map((d) => d.id)))].filter((id) => id !== lead)
  return { lead, name: names[lead], alternates, names }
}
