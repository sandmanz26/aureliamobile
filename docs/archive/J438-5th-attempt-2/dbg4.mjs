const R = '/home/user/aureliamobile/.claude/worktrees/agent-aca4d632ebebf8a08/docs/simulation/board/series-b/audit/seedArms.mjs'
const { E, ARMS, h, seedsOf } = await import(R)
const [n, pid] = process.argv.slice(2)
const lens = [], tx = new Map()
for (const seed of seedsOf(n)) {
  E.setSeed(seed)
  const ps = JSON.parse(JSON.stringify(ARMS[n]()))
  const p = ps.find((x) => x.id === pid)
  for (const c of p.chapters) for (const s of h.withBuilds(c, h.thread(p, c))) if (s.k === 'ai' || s.k === 'steer') { const t = s.k === 'ai' ? s.e.text : s.text; const w = t.trim().split(/\s+/).filter((x) => /[a-z0-9]/i.test(x)).length; lens.push(w); const k = t.replace(/\d+/g, 'N'); tx.set(k, (tx.get(k) ?? 0) + 1) }
}
lens.sort((a, b) => a - b)
console.log('n', lens.length, 'median', lens[lens.length >> 1], (lens[(lens.length - 1) >> 1] + lens[lens.length >> 1]) / 2)
console.log([...tx].filter(([k]) => k.split(/\s+/).length > 14).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `${v} ${k.slice(0, 150)}`).join('\n'))
