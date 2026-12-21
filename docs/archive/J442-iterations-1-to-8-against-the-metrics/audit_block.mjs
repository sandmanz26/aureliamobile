/* ------------------------------------------------------------ 8 the business owner's metrics (J441) */
{
  const rc = B.owner.reportCost()
  const tiles = B.report.costSummary().tiles
  check('8 Business owner', 'the board reads the Cost report’s own four tiles', B.owner.money(rc.chapter) === tiles[0].value && `${B.owner.money(rc.perFlip.today)} → ${B.owner.money(rc.perFlip.learned)}` === tiles[1].value && B.owner.money(rc.profit.today) === tiles[2].value && tiles[3].value.includes(`${rc.breakEven} of 3`), tiles.map((t) => t.value).join(' | '))
  const runsAll = [...NS_ALL.map((n) => [String(n), IT[n]]), ...(IT5B ? [['5b', IT5B]] : []), ...Object.entries(IT7).map(([k, v]) => [k, v.run])]
  for (const [k, d] of runsAll) {
    if (!d.iteration) continue
    const run = d.iteration, reality = run.defaultReality ?? 'asIs'
    const arm = run.seeds.rows.map((x) => x[reality].second)
    const usd = arm.reduce((t, m) => t + m.usd, 0), played = arm.reduce((t, m) => t + m.played, 0), flips = arm.reduce((t, m) => t + m.flip, 0)
    const b = B.owner.ownerBlock(run).now
    const ok = eq(b.perChapter, usd / played, 1e-4) && eq(b.perFlip, usd / flips, 1e-4) && eq(b.profit, rc.price - usd / flips, 1e-4) && eq(b.perFlipAt10, (rc.chapter * played) / flips, 1e-4)
    check('8 Business owner', `Iteration ${k}: cost a chapter, a StateFlip and profit per person helped, over its ${arm.length} seeds (independent)`, ok, `$${(usd / played).toFixed(3)} a chapter, $${(usd / flips).toFixed(2)} a StateFlip, profit $${(rc.price - usd / flips).toFixed(2)}`)
    const t = B.owner.costTicker(d, d.personas[0])
    const total = d.personas.reduce((s, p) => s + B.score.personaCosts(p).reduce((a, c) => a + c.usd, 0), 0)
    check('8 Business owner', `Iteration ${k}: the ticker rises to the run’s whole AI cost`, t.points.every((x, i) => !i || x.all >= t.points[i - 1].all) && eq(t.max, total, 1e-9), `$${total.toFixed(2)} over ${t.points.length} chapters`)
  }
}
