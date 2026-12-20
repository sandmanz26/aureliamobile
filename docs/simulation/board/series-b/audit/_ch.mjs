const { E, ARMS } = await import('./seedArms.mjs')
for (const a of process.argv.slice(2)) {
  const [seed, pid, chs] = a.split(':')
  E.setSeed(seed)
  const p = ARMS['7a1']().find((x) => x.id === pid)
  for (const c of p.chapters) if (chs.split(',').map(Number).includes(c.n)) for (const e of c.log) console.log(seed, pid, c.n, e.id, '|', e.text, e.said ? `| said: ${e.said}` : '', e.reply?.t ? `| reply: ${e.reply.t}` : '')
}
