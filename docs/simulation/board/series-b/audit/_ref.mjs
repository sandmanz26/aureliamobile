const { E, ARMS } = await import('./seedArms.mjs')
const want = process.argv.slice(2).map((x) => x.split(':'))
for (const [seed, pid, ch] of want) {
  E.setSeed(seed)
  const p = ARMS['7a1']().find((x) => x.id === pid)
  const c = p.chapters.find((x) => x.n === Number(ch))
  for (const e of c.log) if (e.window === 'After' || e.ui === 'rating') console.log(seed, pid, ch, e.id, e.ui, '|', e.text, '|', e.reply?.t ?? '')
  console.log(seed, pid, ch, 'steer', c.steer?.change)
}
