const R = '/home/user/aureliamobile/.claude/worktrees/agent-aca4d632ebebf8a08/docs/simulation/board/series-b/'
const { E, C } = await import(R + 'audit/seedArms.mjs')
const A2 = await import(R + 'iteration5b/attempt2.mjs')
const tot = {}
for (let s = 1; s <= 20; s++) {
  E.setSeed(`it5b-${String(s).padStart(3, '0')}`)
  for (const k of ['fifth', 'dayOnly']) {
    const ps = C.arm(A2.ARM_HOOKS[k](), false).ps
    const t = (tot[k] ??= { ch: 0, evCh: 0, missQ: 0, unans: 0, played: 0, drop: 0, attempts: 0, shiftWeek: 0 })
    for (const p of ps) { if (p.end.outcome === 'drop') t.drop++; for (const c of p.chapters) { t.ch++; if ((c.life ?? []).some((l) => l.play < 0)) t.evCh++; if (c.play.ok) t.played++; t.attempts += c.play.attempts.length; for (const e of c.log) { if (e.id === 'DS-missing') t.missQ++; if (e.window === 'Before' && e.reply?.kind === 'none' && e.ui !== 'confirm') t.unans++ } } }
  }
}
console.log(JSON.stringify(tot))
