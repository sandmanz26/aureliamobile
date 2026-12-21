p='/home/user/aureliamobile/.claude/worktrees/agent-a06cd73ce0f8c80d4/docs/simulation/board/series-b/audit/audit.mjs'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a))
    s=s.replace(a,b)
rep("""  const sumK = (k, arm) => IT[5].iteration.seeds.rows.reduce((t, r) => t + (r.asIs[arm][k] ?? 0), 0)
  check('2 Pairing', 'Iteration 5 over every seed: the control has no way back; the change has one per third day', sumK('wayBacks', 'first') === 0 && sumK('wayBacks', 'second') === sumK('thirdDays', 'second'), `control ${sumK('wayBacks', 'first')}, change ${sumK('wayBacks', 'second')} of ${sumK('thirdDays', 'second')} third days`)
}""","""  const sumK = (k, arm) => IT[5].iteration.seeds.rows.reduce((t, r) => t + (r.asIs[arm][k] ?? 0), 0)
  check('2 Pairing', 'Iteration 5 over every seed: the control has no way back; the change has one per third day', sumK('wayBacks', 'first') === 0 && sumK('wayBacks', 'second') === sumK('thirdDays', 'second'), `control ${sumK('wayBacks', 'first')}, change ${sumK('wayBacks', 'second')} of ${sumK('thirdDays', 'second')} third days`)
}
if (IT[6]) {
  // J432: 6th's control is 5th as committed; it reproduces 5th's row at it5-001 in the generator. Here: same people and
  // life events; the control keeps the way back on every third day; the change keeps told events in view, asks once.
  check('2 Pairing', 'Iteration 6 vs 5: same life events per person (A-life)', eq(IT[5].iteration.life, IT[6].iteration.life), 'iteration.life compared')
  const sumK = (k, arm) => IT[6].iteration.seeds.rows.reduce((t, r) => t + (r.asIs[arm][k] ?? 0), 0)
  check('2 Pairing', 'Iteration 6 over every seed: both arms keep the way back on every third day (5th is the control)', sumK('wayBacks', 'first') === sumK('thirdDays', 'first') && sumK('wayBacks', 'second') === sumK('thirdDays', 'second') && sumK('wayBacks', 'first') > 0, `control ${sumK('wayBacks', 'first')} of ${sumK('thirdDays', 'first')}, change ${sumK('wayBacks', 'second')} of ${sumK('thirdDays', 'second')}`)
  check('2 Pairing', 'Iteration 6 over every seed: only the change keeps events in view or asks how they went', sumK('keptChapters', 'first') === 0 && sumK('endAsked', 'first') === 0 && sumK('keptChapters', 'second') > 0 && sumK('endAsked', 'second') > 0, `kept ${sumK('keptChapters', 'first')} → ${sumK('keptChapters', 'second')}, asked ${sumK('endAsked', 'first')} → ${sumK('endAsked', 'second')}`)
  // Independent from the file: an end question only after a told event ended, once per event, never while it is on.
  const bad = []
  for (const p of IT[6].personas) {
    const told = []
    const asked = new Map()
    for (const c of p.chapters) {
      const day = c.play.attempts[0]?.day ?? c.brain.day
      for (const e of c.log) {
        if (e.id === 'LV-ask') {
          const t = told.find((x) => x.type === e.hook?.type && x.from === e.hook?.from)
          if (!t || day <= t.to || t.ch >= c.n) bad.push(`${p.id} ch${c.n} asked too early or untold`)
          const k = `${e.hook?.type}|${e.hook?.from}`; asked.set(k, (asked.get(k) ?? 0) + 1)
          if (e.text.split('?').length - 1 !== 1) bad.push(`${p.id} ch${c.n} not one question`)
        }
        if (e.id === 'LV-on' && e.text.includes('?')) bad.push(`${p.id} ch${c.n} a while-on line asks`)
      }
      for (const e of c.log) if (e.id === 'EV' && e.said && e.event) told.push({ ...e.event, ch: c.n })
    }
    for (const [k, n] of asked) if (n > 1) bad.push(`${p.id} ${k} asked ${n} times`)
  }
  check('2 Pairing', 'Iteration 6: each told event asked about once, only after its last day, one question; while-on lines ask nothing', !bad.length, bad.slice(0, 4).join('; ') || 'all')
}""")
rep("""  const pw = B.power.powerAt()""","""  if (IT[6]) {
    const j6 = myJudge(IT[6].iteration.seeds.rows.map((r) => r.asIs))
    check('8 Records', 'HANDOFF §4.8: 6th vs 5th as our rules are Not better (mood 1 / 2, end 1 / 0, played 2 / 1)', j6.verdict === 'not-better' && j6.checks.mood.better === 1 && j6.checks.mood.worse === 2 && j6.checks.end.better === 1 && j6.checks.end.worse === 0 && j6.checks.played.better === 2 && j6.checks.played.worse === 1 && B.verdict.iterationVerdict(IT[6].iteration).judgement.verdict === 'not-better', `${j6.verdict} mood ${j6.checks.mood.better}/${j6.checks.mood.worse}, end ${j6.checks.end.better}/${j6.checks.end.worse}, played ${j6.checks.played.better}/${j6.checks.played.worse}`)
  }
  const pw = B.power.powerAt()""")
open(p,'w').write(s)
print('ok')
