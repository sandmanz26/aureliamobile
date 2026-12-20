import { LANES, PHASES, PHASE_METRICS, PRO_METRICS, milestones, schedule, BARS } from './roadmap'

/**
 * Roadmap exports for a spreadsheet (Roadmap → Milestones and Metrics, and the
 * report's twin tables). Plain CSV, comma separated, every field quoted, CRLF
 * line ends and a UTF-8 byte-order mark so Excel opens dashes and symbols
 * correctly. Both read the live roadmap data; nothing is typed in here.
 */

export const MILESTONES_HEADER = ['Month', 'Workstream', 'Item', 'Blocked by', 'Phase'] as const
export const METRICS_HEADER = ['Group', 'Metric', ...PHASES.map((p) => `Phase ${p.n} · ${p.name}`)] as const

const cell = (v: string) => `"${v.replace(/"/g, '""')}"`
const line = (cells: readonly string[]) => cells.map(cell).join(',')
export const toCsv = (header: readonly string[], rows: string[][]) => `﻿${[header, ...rows].map(line).join('\r\n')}\r\n`

/** The phase a week falls in (the end of a phase belongs to that phase). */
function phaseAt(week: number) {
  const s = schedule()
  const i = s.findIndex((x) => week <= x.end)
  const phase = PHASES[i === -1 ? PHASES.length - 1 : i]
  return `Phase ${phase.n} · ${phase.name}`
}

/** One row per item that ships, plus one per gate: month, workstream, item, blocked by, phase. */
export function milestoneRows(): string[][] {
  const laneLabel = (id: string) => LANES.find((l) => l.id === id)!.label
  const end = new Map(BARS.map((b) => [b.id, b.to]))
  const out: string[][] = []
  for (const m of milestones()) {
    m.gates.forEach((g) => {
      const i = PHASES.findIndex((p) => g.startsWith(p.gate.name))
      out.push([m.month, 'Gate', g, '', `Phase ${PHASES[i].n} · ${PHASES[i].name}`])
    })
    for (const s of m.ships) out.push([m.month, laneLabel(s.lane), s.label, s.blockedBy.join('; '), phaseAt(end.get(s.id)!)])
  }
  return out
}

export const milestonesCsv = () => toCsv(MILESTONES_HEADER, milestoneRows())

/** One row per metric target, consumer first and then Aurelia Pro. */
export function metricRows(): string[][] {
  return [
    ...PHASE_METRICS.map((m) => ['Consumer', m.label, ...PHASES.map((p) => m.values[p.id])]),
    ...PRO_METRICS.map((m) => ['Aurelia Pro', m.label, ...PHASES.map((p) => m.values[p.id])]),
  ]
}

export const metricsCsv = () => toCsv(METRICS_HEADER, metricRows())

/** Saves a CSV in the browser. Not used in tests (no download in jsdom). */
export function downloadCsv(name: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
