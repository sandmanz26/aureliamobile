import { it } from 'vitest'
import { funnelMetrics } from '../../../../../home/user/aureliamobile/.claude/worktrees/agent-ac7b24af9382621b0/src/admin/data/businessFunnel'
it('cmp', () => {
  for (const d of [3, 10] as const) console.log(d, JSON.stringify(funnelMetrics(3, d, 1).map((m) => [m.id, Math.round(m.agent * 1000) / 10])))
})
