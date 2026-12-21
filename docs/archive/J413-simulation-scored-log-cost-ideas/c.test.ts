import { it } from 'vitest'
import { mediaCostAt, costPerFlipAt, MODEL_MINUTES } from '/home/user/aureliamobile/.claude/worktrees/agent-aa6ab600d2fc045ad/src/admin/data/chapters'
import { total } from '/home/user/aureliamobile/.claude/worktrees/agent-aa6ab600d2fc045ad/src/admin/data/costModel'
it('x', () => { for (const m of [3,4,6,8,MODEL_MINUTES]) console.log(m, total(mediaCostAt(m)), mediaCostAt(m), costPerFlipAt(total(mediaCostAt(m))), costPerFlipAt(total(mediaCostAt(m)),3)) })
