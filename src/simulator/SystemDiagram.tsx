import { CONCEPT_VAR, EDGES, LAYERS, NODE_H, NODE_W, NODES, VIEW_H, VIEW_W, type EdgeId, type NodeId } from './system'

const ROW_Y: Record<string, number> = { experience: 60, intelligence: 190, production: 320, learning: 450 }

/** Rounded orthogonal polyline. */
function pathOf(points: [number, number][], r = 10): string {
  if (points.length < 3) return `M${points.map((p) => p.join(' ')).join(' L')}`
  let d = `M${points[0][0]} ${points[0][1]}`
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1]
    const [x, y] = points[i]
    const [nx, ny] = points[i + 1]
    const inLen = Math.hypot(x - px, y - py)
    const outLen = Math.hypot(nx - x, ny - y)
    const k = Math.min(r, inLen / 2, outLen / 2)
    const ax = x - ((x - px) / (inLen || 1)) * k
    const ay = y - ((y - py) / (inLen || 1)) * k
    const bx = x + ((nx - x) / (outLen || 1)) * k
    const by = y + ((ny - y) / (outLen || 1)) * k
    d += ` L${ax} ${ay} Q${x} ${y} ${bx} ${by}`
  }
  const last = points[points.length - 1]
  return `${d} L${last[0]} ${last[1]}`
}

interface Props {
  /** Highlighted nodes and edges; `null` shows the whole system evenly. */
  active: { nodes: NodeId[]; edges: EdgeId[] } | null
  reduceMotion: boolean
  title: string
}

/**
 * The system as one SVG: four layer bands, eighteen components, the edges
 * between them. A step lights its nodes and edges; the rest steps back.
 */
export function SystemDiagram({ active, reduceMotion, title }: Props) {
  const on = new Set<string>(active?.nodes ?? [])
  const lit = new Set<string>(active?.edges ?? [])
  const focus = active !== null
  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={title} className="block h-auto w-full">
      <defs>
        <marker id="sim-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L8 4 L0 8 z" fill="var(--color-border-default)" />
        </marker>
        <marker id="sim-arrow-on" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L8 4 L0 8 z" fill="var(--color-brand-emphasis)" />
        </marker>
      </defs>
      {LAYERS.map((l, i) => (
        <g key={l.id}>
          <rect x={0} y={ROW_Y[l.id] - 62} width={VIEW_W} height={124} rx={16} fill={i % 2 ? 'var(--color-surface-default)' : 'var(--color-surface-sunken)'} />
          <text x={12} y={ROW_Y[l.id] - 44} className="fill-text-secondary" style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1.2 }}>
            {l.name.toUpperCase()}
          </text>
        </g>
      ))}
      {EDGES.map((e) => {
        const hot = lit.has(e.id)
        return (
          <path
            key={e.id}
            d={pathOf(e.points)}
            fill="none"
            stroke={hot ? 'var(--color-brand-emphasis)' : 'var(--color-border-default)'}
            strokeWidth={hot ? 2.5 : 1.25}
            strokeDasharray={hot && !reduceMotion ? '6 6' : e.future ? '4 4' : undefined}
            opacity={focus && !hot ? 0.45 : 1}
            markerEnd={`url(#${hot ? 'sim-arrow-on' : 'sim-arrow'})`}
            className={hot && !reduceMotion ? 'sim-flow' : undefined}
          />
        )
      })}
      {NODES.map((n) => {
        const hot = on.has(n.id)
        const colour = CONCEPT_VAR[n.concept]
        const dim = focus && !hot
        return (
          <g key={n.id} transform={`translate(${n.x - NODE_W / 2} ${n.y - NODE_H / 2})`} opacity={dim ? 0.4 : 1} className={reduceMotion ? undefined : 'sim-node'}>
            <rect width={NODE_W} height={NODE_H} rx={12} fill="var(--color-surface-default)" stroke={hot ? colour : 'var(--color-border-subtle)'} strokeWidth={hot ? 2 : 1} strokeDasharray={n.future ? '4 3' : undefined} />
            {hot && <rect width={NODE_W} height={NODE_H} rx={12} fill={colour} opacity={0.12} />}
            <circle cx={NODE_W - 10} cy={NODE_H - 10} r={3.5} fill={colour} />
            <text x={10} y={NODE_H / 2 - 3} className="fill-text-primary" style={{ fontSize: 13, fontWeight: hot ? 800 : 700 }}>
              {n.label}
            </text>
            <text x={10} y={NODE_H / 2 + 12} className="fill-text-secondary" style={{ fontSize: 10.5 }}>
              {n.future ? 'future' : n.sub}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
