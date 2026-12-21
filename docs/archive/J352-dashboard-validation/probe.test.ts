import { it } from 'vitest'
import { runAgents } from '../../../../home/user/aureliamobile/.claude/worktrees/agent-adc87e0fa94831a9a/src/admin/data/simulationQuality'
import { generatePersonasV5 } from '../../../../home/user/aureliamobile/.claude/worktrees/agent-adc87e0fa94831a9a/src/admin/data/personasV5'
it('p', () => {
  const ps = generatePersonasV5()
  const seg = new Map<string, number>(), ty = new Set<string>()
  for (const p of ps) { seg.set(p.cluster.segment, (seg.get(p.cluster.segment) ?? 0) + 1); ty.add(p.cluster.type) }
  console.log(seg, ty.size, JSON.stringify(ps[0].buyer), ps[0].baseId)
  const a = runAgents({ design: 10 }); console.log(a.reduce((s, x) => s + x.satisfaction, 0) / a.length)
})
