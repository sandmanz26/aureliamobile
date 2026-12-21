const R = '/home/user/aureliamobile/.claude/worktrees/agent-aca4d632ebebf8a08/docs/simulation/board/series-b/audit/seedArms.mjs'
const { E, ARMS } = await import(R)
const [n, seed, pid, ch, ...rest] = process.argv.slice(2)
E.setSeed(seed)
const ps = JSON.parse(JSON.stringify(ARMS[n]()))
const p = ps.find((x) => x.id === pid)
const c = p.chapters.find((x) => x.n === Number(ch))
for (const e of c.log) console.log(JSON.stringify({ id: e.id, ui: e.ui, w: e.window, text: e.text, quiet: e.quiet, reply: e.reply && { t: e.reply.t, base: e.reply.base, core: e.reply.core, kind: e.reply.kind, lat: e.reply.lat, wait: e.reply.wait } }).slice(0, 400))
console.log('steer', JSON.stringify(c.steer)?.slice(0, 300))
