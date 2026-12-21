const R = '/home/user/aureliamobile/.claude/worktrees/agent-aca4d632ebebf8a08/docs/simulation/board/series-b/audit/seedArms.mjs'
const { E, ARMS, h } = await import(R)
const [n, seed, pid, ch] = process.argv.slice(2)
E.setSeed(seed)
const ps = JSON.parse(JSON.stringify(ARMS[n]()))
const p = ps.find((x) => x.id === pid)
const c = p.chapters.find((x) => String(x.n) === ch)
const steps = h.withBuilds(c, h.thread(p, c)); const st = h.stampChapter(p, c, steps)
const items = h.toItems(p, c, steps, steps.length, false, st)
for (const it of items) { const k = Number(it.key.split('-').at(-1)); const t = st[k] ? `d${st[k].day} ${Math.floor(st[k].at/60)}:${String(st[k].at%60).padStart(2,'0')}` : ''; console.log(t, it.type, it.message ? `${it.message.from}: ${it.message.text}` : it.text ?? it.label ?? it.title ?? '') }
for (const e of c.log) console.log('LOG', e.id, e.text?.slice(0, 120))
process.exit(0)
