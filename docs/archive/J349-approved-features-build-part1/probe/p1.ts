import { simulationQuality } from '/home/user/aureliamobile/.claude/worktrees/agent-aafea2a633bb27879/src/admin/data/simulationQuality'
import { readiness } from '/home/user/aureliamobile/.claude/worktrees/agent-aafea2a633bb27879/src/admin/data/brainReadiness'
const q = simulationQuality()
console.log(q.score, q.matching, q.criteria.map((c) => [c.id, c.mean]), q.levers.map((l) => [l.id, l.score]))
const r = readiness()
console.log(JSON.stringify(r).slice(0, 2500))
