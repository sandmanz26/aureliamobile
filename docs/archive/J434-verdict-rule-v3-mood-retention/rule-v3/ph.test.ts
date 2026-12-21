import { it } from 'vitest'
import { iterationVerdict, judge3, pairsOf } from '../../../../../../home/user/aureliamobile/.claude/worktrees/agent-a446209fd4726a45e/src/admin/data/simulation/verdict'
import R5 from '../../../../../../home/user/aureliamobile/.claude/worktrees/agent-a446209fd4726a45e/src/admin/data/simulation/seriesB-iteration5.json'
import R6 from '../../../../../../home/user/aureliamobile/.claude/worktrees/agent-a446209fd4726a45e/src/admin/data/simulation/seriesB-iteration6.json'
it('ph', () => {
  for (const d of [R5, R6] as any[]) {
    const run = d.iteration
    const v = iterationVerdict(run)
    for (const r of ['asIs', 'assumed'] as const) { const j = judge3(pairsOf(run, r)); console.log(run.n, r, 'v2', r === v.reality ? v.judgement.verdict : v.other?.verdict, 'v3', j.verdict, j.checks.map((c) => `${c.id} ${c.t.better}/${c.t.worse} md${c.t.median} p${c.t.p} adj${c.pAdj} ok${c.ok} held${c.held} w${c.worse}`).join(' | ')) }
  }
})
