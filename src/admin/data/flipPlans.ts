/**
 * Chapter plans beyond sleep (U260, J349; What's next feature "A StateFlip for
 * every brief"). Stress, anxiety and low mood get a plan built exactly like the
 * sleep chapter template (sleepChapterPlan.ts): the one model's trajectory from
 * 25 to good, each chapter's layer (mood → habit → skill), the step it reaches,
 * and five drivers per chapter (a lead practice, a support, a voice, a music and
 * an image AKP), spread over the layer's chapters in teaching order.
 *
 * What is ours (a draft for the wellness reviewer, labelled on the pages):
 *   - which AKP leads which layer. Leads are AKP 3.0 core where a core AKP
 *     exists for the role; the three exceptions are named in `EXTENDED_USED`.
 *     The media drivers are the StateFlip's champions (champions.ts) where the
 *     champion suits the layer, else a core voice, music or image AKP;
 *   - the first-pick reasons. Anxiety used to open on “Sensual bliss”
 *     (WL-MET-CON-021), the top-ranked core practice serving the StateFlip:
 *     an arousal practice is a poor first step for someone on edge, so it is
 *     marked unfit for that StateFlip (`UNFIT`) and the plan opens on a
 *     grounding practice instead.
 * Repetition: listens per chapter and spaced revisits come from the chapter
 * model and chapterRepetition.ts (`repeatsByLead`), unchanged.
 */
import { baseAkpById } from './akps'
import { akp3ByLegacy } from './akp3/akp3'
import { listensFor, SLEEP_FLIP_ID, DEFAULT_MINUTES_PER_DAY, chapterMinutes, PLANNED_FLIP_IDS } from './chapters'
import { repeatsByLead } from './chapterRepetition'
import { sleepChapterPlan, type ChapterDriver, type PlannedChapter } from './sleepChapterPlan'
import { trajectory } from './stateFlipFormulas'
import { BAD_SCORE, GOOD_SCORE, layerAt, milestoneOf, type Layer } from './stateFlipSleep'

export const STRESS_FLIP_ID = 'SF-EMO-11'
export const ANXIETY_FLIP_ID = 'SF-EMO-02'
export const LOW_MOOD_FLIP_ID = 'SF-EMO-01'
/** Design v11 round, drafts: the StateFlips most agents meet without a plan. */
export const LONELINESS_FLIP_ID = 'SF-REL-01'
export const RECOVERY_FLIP_ID = 'SF-PHY-09'
export const BODY_STRESS_FLIP_ID = 'SF-PHY-07'

export interface PlanTemplate {
  flip: string
  goal: 'sleep' | 'stress' | 'anxiety' | 'low-mood' | 'loneliness' | 'recovery' | 'body-stress'
  /** Script AKPs that lead each layer's chapters, in teaching order. */
  lead: Record<Layer, string[]>
  /** The AKP that supports the lead in every chapter of the layer. */
  support: Record<Layer, string>
  media: Record<Layer, { voice: string; music: string; image: string }>
  /** Why chapter 1 opens on its lead (shown on the pages and in the first chapter). */
  firstPick: { id: string; reasons: string[] }
  /** Safe alternates per layer, used when a lead is contraindicated for the person (safetyScreen.ts). */
  alternates: Record<Layer, string[]>
}

/** The plans beyond sleep (three from U260, three drafts from the v11 round). Sleep keeps its own template in sleepChapterPlan.ts. */
export const PLAN_TEMPLATES: PlanTemplate[] = [
  {
    flip: STRESS_FLIP_ID,
    goal: 'stress',
    lead: { mood: ['WS-F11', 'WS-H5', 'WS-H1'], habit: ['WS-SK9', 'WS-LI-12', 'WS-M2'], skill: ['WS-S4', 'WS-SK2', 'WS-SK3'] },
    support: { mood: 'WS-M2', habit: 'WS-F11', skill: 'WS-SK9' },
    media: {
      mood: { voice: 'WN-PZ18', music: 'WM-RIH4', image: 'WI-VM104' },
      habit: { voice: 'WN-PC04', music: 'WM-MO102', image: 'WI-LFT109' },
      skill: { voice: 'WN-PE05', music: 'WM-MES1', image: 'WI-VST108' },
    },
    firstPick: { id: 'WS-F11', reasons: ['Core AKP, the StateFlip’s practice champion', 'A slow out-breath lowers arousal within minutes, so a 3-minute first chapter can be felt', 'Needs nothing but a seat; no skill to learn first'] },
    alternates: { mood: ['WS-H1', 'WS-H4'], habit: ['WS-M2', 'WS-SK1'], skill: ['WS-SK3', 'WS-S4'] },
  },
  {
    flip: ANXIETY_FLIP_ID,
    goal: 'anxiety',
    lead: { mood: ['WS-H1', 'WS-F11', 'WS-H4'], habit: ['WS-M2', 'WS-SK1', 'WS-H5'], skill: ['WS-SK2', 'WS-S2', 'WS-S4'] },
    support: { mood: 'WS-M2', habit: 'WS-F11', skill: 'WS-SK1' },
    media: {
      mood: { voice: 'WN-PZ03', music: 'WM-MES1', image: 'WI-VST108' },
      habit: { voice: 'WN-WA02', music: 'WM-SST2', image: 'WI-VT106' },
      skill: { voice: 'WN-PE05', music: 'WM-MO102', image: 'WI-LFT109' },
    },
    firstPick: { id: 'WS-H1', reasons: ['Core AKP for grounding (Physical grounding ritual)', 'Grounding through the senses brings attention to the present when someone is on edge, without asking them to change their breath', 'Eyes can stay open; safe with asthma and a trauma history', 'Replaces “Sensual bliss” (WL-MET-CON-021), an arousal practice that is unfit as a first step for anxiety'] },
    alternates: { mood: ['WS-H4', 'WS-M2'], habit: ['WS-SK1', 'WS-M2'], skill: ['WS-S2', 'WS-SK2'] },
  },
  {
    flip: LOW_MOOD_FLIP_ID,
    goal: 'low-mood',
    lead: { mood: ['WS-TQ016', 'WS-C3-03', 'WS-F26'], habit: ['WS-F27', 'WS-H3', 'WS-S9'], skill: ['WS-SK2', 'WS-C1-09', 'WS-SK3'] },
    support: { mood: 'WS-TQ040', habit: 'WS-TQ016', skill: 'WS-F27' },
    media: {
      mood: { voice: 'WN-PZ07', music: 'WM-MO3', image: 'WI-VST108' },
      habit: { voice: 'WN-TB01', music: 'WM-MO3', image: 'WI-LFT1' },
      skill: { voice: 'WN-PE04', music: 'WM-RIH4', image: 'WI-VM104' },
    },
    firstPick: { id: 'WS-TQ016', reasons: ['Core AKP (Three good things), already in the sleep template', 'Noticing three small good things is short, concrete and asks for no energy the person may not have', 'Positive-activity practices are among the best-studied self-help steps for low mood'] },
    alternates: { mood: ['WS-F26', 'WS-C3-03'], habit: ['WS-H3', 'WS-F27'], skill: ['WS-SK3', 'WS-SK2'] },
  },
  // Drafts for the wellness reviewer (design v11 round): the three StateFlips persona agents meet most
  // often without a plan (loneliness 53, slow recovery 45, stress in the body 45 of 1,000 agents).
  {
    flip: LONELINESS_FLIP_ID,
    goal: 'loneliness',
    lead: { mood: ['WS-SK1', 'WS-C4-01', 'WS-M10'], habit: ['WS-F22', 'WS-HT-02', 'WS-C4-04'], skill: ['WS-HT-05', 'WS-C4-06', 'WS-HT-08'] },
    support: { mood: 'WS-SP-01', habit: 'WS-SK1', skill: 'WS-F22' },
    media: {
      mood: { voice: 'WN-PZ07', music: 'WM-MES2', image: 'WI-VO2' },
      habit: { voice: 'WN-PE04', music: 'WM-RIH109', image: 'WI-VMS114' },
      skill: { voice: 'WN-PZ12', music: 'WM-SST1', image: 'WI-VST3' },
    },
    firstPick: { id: 'WS-SK1', reasons: ['Core AKP that serves this StateFlip (Grounding and centering), one of its practice champions', 'Loneliness often comes with a restless, on-guard body; settling first makes reaching out feel possible', 'Asks nothing of other people yet: the first chapter is safe to do alone, tonight'] },
    alternates: { mood: ['WS-SP-01', 'WS-M10'], habit: ['WS-HT-02', 'WS-C4-04'], skill: ['WS-C4-06', 'WS-HT-05'] },
  },
  {
    flip: RECOVERY_FLIP_ID,
    goal: 'recovery',
    lead: { mood: ['WS-SK7', 'WS-M9', 'WS-LU-01'], habit: ['WS-LU-02', 'WS-SK3', 'WS-M1'], skill: ['WS-SK10', 'WS-KI-01', 'WS-M1'] },
    support: { mood: 'WS-M2', habit: 'WS-SK7', skill: 'WS-SK3' },
    media: {
      mood: { voice: 'WN-PE10', music: 'WM-MM4', image: 'WI-LFT106' },
      habit: { voice: 'WN-ST05', music: 'WM-MES1', image: 'WI-VE1' },
      skill: { voice: 'WN-PE02', music: 'WM-MO3', image: 'WI-VO3' },
    },
    firstPick: { id: 'WS-SK7', reasons: ['Core AKP that serves this StateFlip (Body awareness), one of its practice champions', 'Noticing the body without asking it to do more suits someone still low on strength', 'No exertion and no breath holds: safe alongside a heart condition or asthma, and it can be done lying down'] },
    alternates: { mood: ['WS-LU-01', 'WS-M2'], habit: ['WS-M1', 'WS-SK3'], skill: ['WS-KI-01', 'WS-SK10'] },
  },
  {
    flip: BODY_STRESS_FLIP_ID,
    goal: 'body-stress',
    lead: { mood: ['WS-SK9', 'WS-LU-01', 'WS-SK7'], habit: ['WS-BL-05', 'WS-LU-02', 'WS-PC-03'], skill: ['WS-SK10', 'WS-PC-09', 'WS-LU-06'] },
    support: { mood: 'WS-M2', habit: 'WS-SK9', skill: 'WS-SK7' },
    media: {
      mood: { voice: 'WN-BR03', music: 'WM-MO102', image: 'WI-LFT109' },
      habit: { voice: 'WN-BR01', music: 'WM-RIH104', image: 'WI-VE2' },
      skill: { voice: 'WN-PE05', music: 'WM-MES1', image: 'WI-VMS2' },
    },
    firstPick: { id: 'WS-SK9', reasons: ['Core AKP that serves this StateFlip (Stress recovery), one of its practice champions', 'A racing heart and shallow breath settle fastest with a longer out-breath, which a 3-minute first chapter can show', 'Paired with the voice paced to the breath (4 in, 6 out) and music that lowers the heart rate'] },
    alternates: { mood: ['WS-M2', 'WS-LU-01'], habit: ['WS-PC-03', 'WS-LU-02'], skill: ['WS-PC-09', 'WS-SK7'] },
  },
]

/** AKPs a StateFlip must never open on, with the reason (ours). The simulator excludes them for that StateFlip. */
export const UNFIT: Record<string, Record<string, string>> = {
  [ANXIETY_FLIP_ID]: { 'WS-C2-09': 'An arousal practice (sensual ecstasy) is a poor step for someone on edge' },
}

/** Extended-tier AKPs the plans use on purpose, because no core AKP holds the role. */
export const EXTENDED_USED: Record<string, string> = {
  'WS-TQ040': 'Behavioural activation micro-step: the best-studied self-help step for low mood has no core AKP',
}

/** StateFlips with a chapter plan: sleep and the three above (the list lives in chapters.ts so the depth model can read it without a cycle). */
export { PLANNED_FLIP_IDS }
export const hasPlan = (flip: string) => PLANNED_FLIP_IDS.includes(flip)
export const templateOf = (flip: string): PlanTemplate | undefined => PLAN_TEMPLATES.find((t) => t.flip === flip)

const driver = (id: string, role: ChapterDriver['role']): ChapterDriver => ({ id, role, name: akp3ByLegacy(id)?.name ?? baseAkpById(id)?.name ?? id })
const r2 = (n: number) => Math.round(n * 100) / 100

/** Every AKP id a template uses (leads, supports, media, alternates). */
export const templateAkpIds = (t: PlanTemplate) => [...new Set([...Object.values(t.lead).flat(), ...Object.values(t.support), ...Object.values(t.media).flatMap((m) => [m.voice, m.music, m.image]), ...Object.values(t.alternates).flat()])]

/**
 * A plan's chapters, built like the sleep template. `avoid` drops leads and
 * supports (e.g. contraindicated for the person, safetyScreen.ts) and puts the
 * layer's first safe alternate in their place.
 */
export function buildPlan(t: PlanTemplate, avoid: (legacyId: string) => boolean = () => false): PlannedChapter[] {
  const path = trajectory(BAD_SCORE)
  const rows: PlannedChapter[] = []
  for (let k = 1; k < path.length; k++) {
    const before = path[k - 1]
    const after = Math.min(path[k], 100)
    const m0 = milestoneOf(before)
    const m1 = milestoneOf(after)
    rows.push({ chapter: k, layer: layerAt(before), before: r2(before), after: r2(after), uplift: r2(after - before), progress: Math.min(1, (after - BAD_SCORE) / (GOOD_SCORE - BAD_SCORE)), reaches: m1 !== m0 ? m1 : null, drivers: [] })
  }
  for (const layer of ['mood', 'habit', 'skill'] as Layer[]) {
    const safe = (ids: string[]) => ids.filter((id) => !avoid(id))
    const leads = safe(t.lead[layer]).length ? safe(t.lead[layer]) : safe(t.alternates[layer])
    const support = [t.support[layer], ...t.alternates[layer]].find((id) => !avoid(id) && !leads.includes(id)) ?? null
    const mine = rows.filter((r) => r.layer === layer)
    mine.forEach((r, i) => {
      const lead = leads[Math.min(leads.length - 1, Math.floor((i * leads.length) / mine.length))]
      const m = t.media[layer]
      r.drivers = [
        ...(lead ? [driver(lead, 'Leads')] : []),
        ...(support ? [driver(support, 'Supports')] : []),
        ...(avoid(m.voice) ? [] : [driver(m.voice, 'Voice')]),
        ...(avoid(m.music) ? [] : [driver(m.music, 'Music')]),
        ...(avoid(m.image) ? [] : [driver(m.image, 'Image')]),
      ]
    })
  }
  return rows
}

const CACHE = new Map<string, PlannedChapter[]>()

/** The chapter plan of any planned StateFlip (sleep reads its own template); [] when it has none. */
export function flipChapterPlan(flip: string): PlannedChapter[] {
  if (flip === SLEEP_FLIP_ID) return sleepChapterPlan()
  const t = templateOf(flip)
  if (!t) return []
  let p = CACHE.get(flip)
  if (!p) CACHE.set(flip, (p = buildPlan(t)))
  return p
}

export interface PlanSummaryRow {
  flip: string
  goal: PlanTemplate['goal']
  chapters: number
  minutes: number
  phases: { layer: Layer; chapters: number; leads: string[] }[]
  first: { id: string; name: string; reasons: string[] }
  /** Spaced revisits per lead under the repetition schedule (chapterRepetition.ts). */
  revisits: number
  /** Leads and supports that are AKP 3.0 core, of all of them. */
  core: { core: number; all: number }
}

/** One line per new plan, for the admin pages and the report. */
export function planSummaries(minutesPerDay = DEFAULT_MINUTES_PER_DAY): PlanSummaryRow[] {
  return PLAN_TEMPLATES.map((t) => {
    const rows = flipChapterPlan(t.flip)
    const minutes = rows.reduce((s, r) => s + chapterMinutes(r.layer, r.chapter) * listensFor(r.layer, r.before), 0)
    const leadRows = rows.map((r) => ({ layer: r.layer, scoreBefore: r.before, lead: { id: r.drivers[0].id, name: r.drivers[0].name } }))
    const rep = repeatsByLead(leadRows, BAD_SCORE, minutesPerDay)
    const ids = [...new Set(rows.flatMap((r) => r.drivers.filter((d) => d.role === 'Leads' || d.role === 'Supports').map((d) => d.id)))]
    return {
      flip: t.flip,
      goal: t.goal,
      chapters: rows.length,
      minutes,
      phases: (['mood', 'habit', 'skill'] as Layer[]).map((layer) => ({ layer, chapters: rows.filter((r) => r.layer === layer).length, leads: [...new Set(rows.filter((r) => r.layer === layer).map((r) => r.drivers[0].name))] })),
      first: { id: t.firstPick.id, name: driver(t.firstPick.id, 'Leads').name, reasons: t.firstPick.reasons },
      revisits: [...rep.values()].reduce((a, b) => a + b, 0),
      core: { core: ids.filter((id) => akp3ByLegacy(id)?.tier === 'core').length, all: ids.length },
    }
  })
}
