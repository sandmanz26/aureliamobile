import { readFileSync } from 'node:fs'
import { it } from 'vitest'
import { featureNeeds, needsSummary } from '/home/user/aureliamobile/.claude/worktrees/agent-a1ce6b9bf5460dfcf/src/admin/data/simulation/featureNeeds'
it('dump', () => {
  for (const n of [1,2,3,4]) {
    const d = JSON.parse(readFileSync(`/home/user/aureliamobile/.claude/worktrees/agent-a1ce6b9bf5460dfcf/src/admin/data/simulation/seriesB-iteration${n}.json`, 'utf8'))
    const r = featureNeeds(d)
    console.log(`== it${n}`, needsSummary(r), JSON.stringify(r.messages))
    if (n === 4) for (const x of r.needs) console.log(x.priority, x.id, x.status, x.confidence, x.people.length, x.instances, '|', x.line, '|', JSON.stringify(x.quotes), '\n   ', x.detail.join(' / '))
    else console.log(r.needs.map(x=>`${x.id}:${x.priority}`).join(' '))
  }
})
