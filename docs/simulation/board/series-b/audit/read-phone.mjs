// J439: read a chapter as the board's phone shows it (thread → stamps → toItems: the words, times and cards a person
// would see), for the per-iteration read (natural-conversation skill §6). Read-only.
//   node docs/simulation/board/series-b/audit/read-phone.mjs <file key, e.g. 7a1> <persona> <ch,ch> [seed]
// Without a seed it reads the committed file (seed iter1); with one it rebuilds that seed's shown arm (seedArms.mjs).
const { E, ARMS, h } = await import('./seedArms.mjs')
const { readFileSync } = await import('node:fs')
const [k, pid, chs, seed] = process.argv.slice(2)
let ps
if (seed) { E.setSeed(seed); ps = ARMS[k]() } else ps = JSON.parse(readFileSync(new URL(`../../../../../src/admin/data/simulation/seriesB-iteration${k}.json`, import.meta.url), 'utf8')).personas
const p = ps.find((x) => x.id === pid)
for (const c of p.chapters) {
  if (!chs.split(',').map(Number).includes(c.n)) continue
  const steps = h.withBuilds(c, h.thread(p, c)); const st = h.stampChapter(p, c, steps)
  const items = h.toItems(p, c, steps, steps.length, false, st)
  console.log(`--- ${p.name} ch ${c.n} · ${c.label ?? ''} · lead ${c.akps.find((a) => a.src === 'lead')?.name ?? ''}`)
  for (const it of items) {
    if (it.type === 'day') console.log(`  [${it.label}]`)
    else if (it.type === 'time') console.log(`  ${it.label}`)
    else if (it.type === 'message') console.log(`    ${it.message.from === 'user' ? 'YOU' : 'AUR'}: ${it.message.text}${it.message.prompts ? `  {${it.message.prompts.join(' | ')}}` : ''}`)
    else if (it.type === 'card') console.log(`    [card: ${it.card.title ?? ''}${(it.card.lines ?? []).length ? ' · ' + it.card.lines.join(' / ') : ''}]`)
    else if (it.type === 'notice') console.log(`    (${it.text})`)
    else console.log(`    <${it.type}${it.text ? ': ' + it.text : ''}${it.label ? ': ' + it.label : ''}>`)
  }
}
