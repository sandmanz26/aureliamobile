// scratch (not committed): read several spots in one load. args: key persona chs seed ...
const { E, ARMS, h } = await import('./seedArms.mjs')
const a = process.argv.slice(2)
for (let i = 0; i < a.length; i += 4) {
  const [k, pid, chs, seed] = a.slice(i, i + 4)
  E.setSeed(seed); const ps = ARMS[k]()
  const p = ps.find((x) => x.id === pid)
  for (const c of p.chapters) {
    if (!chs.split(',').map(Number).includes(c.n)) continue
    const steps = h.withBuilds(c, h.thread(p, c)); const st = h.stampChapter(p, c, steps)
    const items = h.toItems(p, c, steps, steps.length, false, st)
    console.log(`--- ${seed} ${p.name} ch ${c.n}`)
    for (const it of items) {
      if (it.type === 'day') console.log(`  [${it.label}]`)
      else if (it.type === 'time') console.log(`  ${it.label}`)
      else if (it.type === 'message') console.log(`    ${it.message.from === 'user' ? 'YOU' : 'AUR'}: ${it.message.text}${it.message.prompts ? `  {${it.message.prompts.join(' | ')}}` : ''}`)
      else if (it.type === 'card') console.log(`    [card: ${it.card.title ?? ''}${(it.card.lines ?? []).length ? ' · ' + it.card.lines.join(' / ') : ''}]`)
      else if (it.type === 'notice') console.log(`    (${it.text})`)
      else console.log(`    <${it.type}${it.text ? ': ' + it.text : ''}${it.label ? ': ' + it.label : ''}>`)
    }
  }
}
