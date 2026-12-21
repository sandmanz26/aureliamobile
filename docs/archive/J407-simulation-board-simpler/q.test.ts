import data from '/home/user/aureliamobile/.claude/worktrees/agent-a941c99116b0bdf3b/src/admin/data/simulation/seriesB-iteration1.json'
import { timeline, type SimData } from '/home/user/aureliamobile/.claude/worktrees/agent-a941c99116b0bdf3b/src/admin/data/simulation/simulation'
import { it } from 'vitest'
it('x', () => { const d = data as unknown as SimData; for (const id of ['lina','hana']) console.log(id, timeline(d.personas.find(p=>p.id===id)!).join(',')) })
