import { LANES, PHASES, PHASE_PLANS, PRO_TRACK, weekDate, type LaneId, type Phase } from '../../data/roadmap'

/** Shared by the Roadmap page and its printable report. */

export const LANE_COLOR: Record<LaneId, string> = {
  product: 'var(--color-adm-s1)',
  brain: 'var(--color-adm-s5)',
  content: 'var(--color-adm-s3)',
  growth: 'var(--color-adm-s2)',
  pro: 'var(--color-adm-s6)',
}
export const laneLabel = (id: LaneId) => LANES.find((l) => l.id === id)!.label

export const weeksText = (w: [number, number]) => `${w[0]}–${w[1]} weeks`
export const fmtDate = (w: number) => weekDate(w).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
export const fmtMonth = (w: number) => weekDate(w).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })
export const money = (k: number) => (k >= 1000 ? `$${(k / 1000).toFixed(k % 1000 ? 1 : 0)}M` : `$${k}k`)
export const moneyRange = (r: [number, number]) => `${money(r[0])}–${money(r[1])}`
export const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
export const gateIndex = (id: string) => PHASES.findIndex((p) => p.gate.id === id)
export const planOf = (id: Phase['id']) => PHASE_PLANS.find((x) => x.phase === id)!
export const proOf = (id: Phase['id']) => PRO_TRACK.find((x) => x.phase === id)!
