const { h } = await import('/home/user/aureliamobile/.claude/worktrees/agent-a41dbc9d9c57ca824/docs/simulation/board/series-b/audit/seedArms.mjs')
const { readFileSync, writeFileSync } = await import('node:fs')
for (const k of ['1','8a1']) {
  const d = JSON.parse(readFileSync(`/home/user/aureliamobile/.claude/worktrees/agent-a41dbc9d9c57ca824/src/admin/data/simulation/seriesB-iteration${k}.json`,'utf8'))
  let out=''
  for (const p of d.personas) for (const c of p.chapters) {
    const steps = h.withBuilds(c, h.thread(p, c)); const st = h.stampChapter(p, c, steps)
    const items = h.toItems(p, c, steps, steps.length, false, st)
    out += `--- ${p.id} ch ${c.n}\n`
    for (const it of items) {
      if (it.type === 'day') out+=`  [${it.label}]\n`
      else if (it.type === 'time') out+=`  ${it.label}\n`
      else if (it.type === 'message') out+=`    ${it.message.from === 'user' ? 'YOU' : 'AUR'}: ${it.message.text}${it.message.prompts ? `  {${it.message.prompts.join(' | ')}}` : ''}\n`
      else if (it.type === 'card') out+=`    [card]\n`
      else if (it.type === 'notice') out+=`    (${it.text})\n`
      else out+=`    <${it.type}${it.text ? ': ' + it.text : ''}${it.label ? ': ' + it.label : ''}>\n`
    }
  }
  writeFileSync(`/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/read-${k}.txt`, out)
}
