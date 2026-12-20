/**
 * Sleep, chapter by chapter (U165, J221): the business owner asked "how each
 * chapter makes the user close to target, and what AKPs drive it". For the
 * calibration person (start 25, 3 chapters a week) this lists every chapter
 * from 1 to the flip: the score before and after, the uplift, how far along
 * the way to 85 it is, the layer and step, and the AKPs that drive it.
 *
 * The uplift comes from the one model (`trajectory` in stateFlipFormulas), so
 * the chapter count here is the same 42 the rest of the admin shows. Which
 * AKP leads which chapter is our draft (to review): the script AKPs follow
 * the DOJO concepts for that step in order, and the voice, music and image
 * AKPs are the ones chapter 1's graph uses, changed as the layer changes.
 */
import { baseAkpById } from './akps'
import { BAD_SCORE, GOOD_SCORE, layerAt, milestoneOf, type Layer, type MilestoneId } from './stateFlipSleep'
import { trajectory } from './stateFlipFormulas'

export type DriverRole = 'Leads' | 'Supports' | 'Voice' | 'Music' | 'Image'

export interface ChapterDriver {
  id: string
  name: string
  role: DriverRole
}

export interface PlannedChapter {
  chapter: number
  layer: Layer
  before: number
  after: number
  uplift: number
  /** Share of the way from 25 to 85 reached after this chapter, 0–1. */
  progress: number
  /** The step this chapter reaches, if it crosses one. */
  reaches: MilestoneId | null
  drivers: ChapterDriver[]
}

/** Script AKPs that lead each layer's chapters, in teaching order (DOJO links). */
const LEAD: Record<Layer, string[]> = {
  mood: ['WS-LU-01', 'WS-LU-02', 'WS-BL-02'],
  habit: ['WS-HT-03', 'WS-TQ030', 'WS-HT-06'],
  skill: ['WS-HT-06', 'WS-HT-09', 'WS-SK9', 'WS-SK10'],
}

/** The AKP that supports the lead in every chapter of the layer. */
const SUPPORT: Record<Layer, string> = { mood: 'WS-F11', habit: 'WS-BL-02', skill: 'WS-TQ016' }

const MEDIA: Record<Layer, { voice: string; music: string; image: string }> = {
  mood: { voice: 'WN-PC03', music: 'WM-MM4', image: 'WI-LFT1' },
  habit: { voice: 'WN-PS05', music: 'WM-MO101', image: 'WI-VMS2' },
  skill: { voice: 'WN-TB01', music: 'WM-SE3', image: 'WI-LFT115' },
}

const driver = (id: string, role: DriverRole): ChapterDriver => ({ id, role, name: baseAkpById(id)?.name ?? id })

const r2 = (n: number) => Math.round(n * 100) / 100

let PLAN: PlannedChapter[] | undefined

/** Option B (U296): a start (severity band) and a lead to put first in a layer (trigger). No options = the plan as it always was. */
export interface SleepPlanOptions { start?: number; first?: { layer: Layer; lead: string } }

export function sleepChapterPlan(opts: SleepPlanOptions = {}): PlannedChapter[] {
  const plain = opts.start === undefined && !opts.first
  if (plain && PLAN) return PLAN
  const t = trajectory(opts.start ?? BAD_SCORE)
  const rows: PlannedChapter[] = []
  for (let k = 1; k < t.length; k++) {
    const before = t[k - 1]
    const after = Math.min(t[k], 100)
    const layer = layerAt(before)
    const m0 = milestoneOf(before)
    const m1 = milestoneOf(after)
    rows.push({ chapter: k, layer, before: r2(before), after: r2(after), uplift: r2(after - before), progress: Math.min(1, (after - t[0]) / (GOOD_SCORE - t[0])), reaches: m1 !== m0 ? m1 : null, drivers: [] })
  }
  // Spread each layer's lead AKPs evenly over that layer's chapters, in order.
  for (const layer of ['mood', 'habit', 'skill'] as Layer[]) {
    const mine = rows.filter((r) => r.layer === layer)
    const own = LEAD[layer]
    const leads = opts.first?.layer === layer ? [opts.first.lead, ...own.filter((id) => id !== opts.first!.lead)] : own
    mine.forEach((r, i) => {
      const lead = leads[Math.min(leads.length - 1, Math.floor((i * leads.length) / mine.length))]
      const m = MEDIA[layer]
      r.drivers = [driver(lead, 'Leads'), driver(SUPPORT[layer], 'Supports'), driver(m.voice, 'Voice'), driver(m.music, 'Music'), driver(m.image, 'Image')]
    })
  }
  if (plain) PLAN = rows
  return rows
}

/** Every AKP id the plan uses, for the test that they are all in the catalogue. */
export const PLAN_AKP_IDS = [...new Set([...Object.values(LEAD).flat(), ...Object.values(SUPPORT), ...Object.values(MEDIA).flatMap((m) => [m.voice, m.music, m.image])])]
