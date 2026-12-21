const R = '/home/user/aureliamobile/.claude/worktrees/agent-aca4d632ebebf8a08/docs/simulation/board/series-b/audit/seedArms.mjs'
const { E, ARMS } = await import(R)
const [n, seed, pid] = process.argv.slice(2)
E.setSeed(seed)
const ps = JSON.parse(JSON.stringify(ARMS[n]()))
const p = ps.find((x) => x.id === pid)
for (const c of p.chapters) for (const e of c.log) { const r = e.reply; if (r?.parts) console.log(c.n, e.id, JSON.stringify(r.parts.map((x) => x.t)), r.base ? 'BASE:' + r.base.slice(0, 40) : '') }
