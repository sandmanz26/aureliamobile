import { edgesOf, scenarioGraph, type ScenarioGraph, type StageId } from './scenarioGraph'

/**
 * Where the admin's Journey graph (U290) draws each moment: the nine stages as
 * a 3 × 3 grid of blocks, read like a page (first visit top left, drop-off
 * bottom right), each block a column of its moments. Pure, so it is tested.
 */
export const STAGE_GRID: StageId[][] = [
  ['arrive', 'first', 'return'],
  ['build', 'coach', 'milestone'],
  ['setback', 'flip', 'exit'],
]

export const BOX = { w: 230, h: 38 }
const COL = 340
const ROW = 50
const HEAD = 34
const BAND_GAP = 30
const PAD = 16

export interface Placed { id: string; x: number; y: number; stage: StageId }
export interface StageBox { id: StageId; x: number; y: number; w: number; h: number }
export interface Edge { id: string; from: string; to: string; kind: 'choice' | 'route'; d: string }

export interface Layout { width: number; height: number; nodes: Placed[]; stages: StageBox[]; edges: Edge[] }

export function layoutGraph(graph: ScenarioGraph = scenarioGraph()): Layout {
  const nodes: Placed[] = []
  const stages: StageBox[] = []
  let y = PAD
  for (const row of STAGE_GRID) {
    const tallest = Math.max(...row.map((s) => graph.nodes.filter((n) => n.stage === s).length))
    const h = HEAD + tallest * ROW + 8
    row.forEach((stage, c) => {
      const x = PAD + c * COL
      stages.push({ id: stage, x, y, w: BOX.w + 24, h })
      graph.nodes.filter((n) => n.stage === stage).forEach((n, i) => nodes.push({ id: n.id, x: x + 12, y: y + HEAD + i * ROW, stage }))
    })
    y += h + BAND_GAP
  }
  const at = new Map(nodes.map((p) => [p.id, p]))
  const edges: Edge[] = []
  for (const n of graph.nodes) {
    for (const e of edgesOf(n)) {
      const a = at.get(n.id)!
      const b = at.get(e.to)!
      edges.push({ id: e.id, from: n.id, to: e.to, kind: e.kind, d: curve(a, b) })
    }
  }
  return { width: PAD * 2 + 2 * COL + BOX.w + 24 + 44, height: y - BAND_GAP + PAD, nodes, stages, edges }
}

/** A soft curve from one box to another: side to side across blocks, looping out to the right inside one. */
function curve(a: Placed, b: Placed): string {
  const ay = a.y + BOX.h / 2
  const by = b.y + BOX.h / 2
  if (Math.abs(a.x - b.x) < 1) {
    const x = a.x + BOX.w
    const bend = 26 + Math.min(60, Math.abs(by - ay) / 4)
    return `M ${x} ${ay} C ${x + bend} ${ay}, ${x + bend} ${by}, ${x} ${by}`
  }
  const right = b.x > a.x
  const x1 = right ? a.x + BOX.w : a.x
  const x2 = right ? b.x : b.x + BOX.w
  const dx = Math.max(40, Math.abs(x2 - x1) / 2)
  return `M ${x1} ${ay} C ${x1 + (right ? dx : -dx)} ${ay}, ${x2 + (right ? -dx : dx)} ${by}, ${x2} ${by}`
}
