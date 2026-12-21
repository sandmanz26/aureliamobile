import { it } from 'vitest'
import { akps } from '../../../../../../home/user/aureliamobile/.claude/worktrees/agent-a15fe57bd06547ea7/src/admin/data/akps'
it('x', async () => {
  const L = await import('/home/user/aureliamobile/.claude/worktrees/agent-a15fe57bd06547ea7/docs/simulation/board/series-b/iteration1/lengths.mjs')
  const names = akps().map((a) => a.name.toLowerCase()).filter((n) => n.length > 5)
  const all = Object.keys(L.RATE).flatMap((id) => [...Object.values(L.MORE[id]).flat(), ...L.QMORE[id], ...Object.values(L.LONG[id]).flat(), ...Object.values(L.STORY[id] ?? {}).flat()].map((x) => [id, x]))
  for (const [id, x] of all) for (const n of names) if ((x as string).toLowerCase().includes(n)) console.log(id, '|', n, '|', x)
})
