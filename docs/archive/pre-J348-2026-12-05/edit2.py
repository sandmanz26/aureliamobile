p = '/home/user/aureliamobile/.claude/worktrees/agent-aaab6a572fd4a5b70/src/admin/data/akpExplorer.ts'
s = open(p).read()
a0 = s.index("/**\n * The AKPs drawn, so that what is drawn hangs together")
a1 = s.index("/* =========================================================== Snapshots */")
new = '''/** A drawn AKP pulls in at most this many neighbours, so one hub (a StateFlip, Wellness Outcomes) cannot fill the picture with its leaves. */
export const SLICE_FANOUT = 6

/**
 * The AKPs drawn, so that what is drawn hangs together and reaches more than
 * one level: start from the most linked AKP inside the filter, then keep
 * adding a neighbour of what is drawn (the one with the most links into the
 * drawing, then the most linked), each drawn AKP pulling in at most
 * SLICE_FANOUT; when nothing more can be added, start again from the next
 * most linked. Ties go by universal id, so the same filter always draws the
 * same graph.
 */
export function graphSlice(r: FilterResult, max = GRAPH_MAX): { nodes: ExplorerNode[]; links: ExplorerLink[] } {
  const deg = new Map<string, number>()
  const adj = new Map<string, string[]>()
  for (const l of r.links) {
    deg.set(l.from, (deg.get(l.from) ?? 0) + 1)
    deg.set(l.to, (deg.get(l.to) ?? 0) + 1)
    adj.set(l.from, [...(adj.get(l.from) ?? []), l.to])
    adj.set(l.to, [...(adj.get(l.to) ?? []), l.from])
  }
  const rank = (a: ExplorerNode, b: ExplorerNode) => (deg.get(b.id) ?? 0) - (deg.get(a.id) ?? 0) || b.degree - a.degree || a.uId.localeCompare(b.uId)
  const order = [...r.nodes].sort(rank)
  const by = new Map(r.nodes.map((n) => [n.id, n]))
  const picked = new Set<string>()
  const pulled = new Map<string, number>()
  const out: ExplorerNode[] = []
  const take = (n: ExplorerNode, from?: string) => {
    picked.add(n.id)
    out.push(n)
    if (from) pulled.set(from, (pulled.get(from) ?? 0) + 1)
  }
  const into = (id: string) => (adj.get(id) ?? []).filter((m) => picked.has(m)).length
  let next = 0
  const want = Math.min(max, order.length)
  while (out.length < want) {
    let best: { n: ExplorerNode; from: string; into: number } | undefined
    for (const p of out) {
      if ((pulled.get(p.id) ?? 0) >= SLICE_FANOUT) continue
      for (const m of adj.get(p.id) ?? []) {
        if (picked.has(m)) continue
        const n = by.get(m)!
        const k = into(m)
        if (!best || k > best.into || (k === best.into && rank(n, best.n) < 0)) best = { n, from: p.id, into: k }
      }
    }
    if (best) {
      take(best.n, best.from)
      continue
    }
    while (picked.has(order[next].id)) next++
    take(order[next])
  }
  return { nodes: out, links: r.links.filter((l) => picked.has(l.from) && picked.has(l.to)) }
}

'''
s = s[:a0] + new + s[a1:]
open(p, 'w').write(s)
