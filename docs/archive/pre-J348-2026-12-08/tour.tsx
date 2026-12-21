function Tournament() {
  const [w, setW] = useState(DEFAULT_QUALITY_WEIGHT)
  const effect = useMemo(() => tournamentEffect(w), [w])
  const pct = Math.round(w * 100)
  const delta = (a: number, b: number) => {
    const d = (a - b) / b
    return `${d >= 0 ? '+' : ''}${Math.round(d * 100)}% vs Balanced`
  }
  return (
    <div className="flex flex-col gap-24">
      <div className="rounded-16 border border-adm-s2/45 bg-adm-s2/10 p-20">
        <p className="flex items-center gap-6 text-15 font-semibold text-adm-serious-ink"><Swords size={16} aria-hidden /> What it is</p>
        <p className={`mt-8 ${READ.body} text-adm-ink`}>
          For each task, the candidate suppliers compete on real chapters. Each one is scored on quality (what people do and say after a chapter) and on cost; the best score is the <b>champion</b> and gets most of the traffic, the others keep a small share so they can still win. This is separate from the AKP tournaments, which compete content, not suppliers.
        </p>
        <p className="mt-10 text-15 font-semibold leading-[1.6] text-adm-ink">This page is a simulation. A real tournament needs the backend and real users.</p>
      </div>

      <div className={READ.card}>
        <label htmlFor="hub-weight" className="flex flex-wrap items-center justify-between gap-8 text-15 font-semibold text-adm-ink">
          <span>Quality vs cost weight</span>
          <span className="tabular-nums text-adm-ink-2">quality {pct}% · cost {100 - pct}%</span>
        </label>
        <input id="hub-weight" type="range" min={0} max={100} step={5} value={pct} onChange={(e) => setW(Number(e.target.value) / 100)} className="mt-12 w-full accent-adm-s2" />
        <div className="mt-4 flex justify-between text-13 text-adm-muted"><span>Cheapest wins</span><span>Best quality wins</span></div>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        <div className="rounded-16 border border-adm-s3/45 bg-adm-s3/10 p-20">
          <p className="text-13 text-adm-good-ink">Cost per chapter (10 min) <Tag l="computed" /></p>
          <p className="mt-6 text-28 font-semibold tabular-nums text-adm-ink">{usd(effect.perChapter)}</p>
          <p className="mt-4 text-13 leading-[1.5] text-adm-ink-2">Today's estimate (Balanced option) {usd(effect.balancedPerChapter)} · {delta(effect.perChapter, effect.balancedPerChapter)}</p>
        </div>
        <div className="rounded-16 border border-adm-s5/40 bg-adm-s5/10 p-20">
          <p className="text-13 text-adm-s5">Cost per StateFlip (sleep model) <Tag l="computed" /></p>
          <p className="mt-6 text-28 font-semibold tabular-nums text-adm-ink">{usd(effect.perFlip)}</p>
          <p className="mt-4 text-13 leading-[1.5] text-adm-ink-2">Today's estimate (Balanced option) {usd(effect.balancedPerFlip)} · {delta(effect.perFlip, effect.balancedPerFlip)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {MEDIA.map((m) => {
          const list = arms(m, w)
          return (
            <div key={m} data-task={m} className={`min-w-0 ${READ.card}`}>
              <h3 className={READ.h3}>{TASK_LABEL[m]}</h3>
              <ol className="mt-14 flex flex-col gap-14">
                {list.map((a, i) => (
                  <li key={a.id} className="text-14">
                    <div className="flex items-center justify-between gap-8">
                      <span className={`flex min-w-0 items-center gap-6 ${i === 0 ? 'font-semibold text-adm-serious-ink' : 'text-adm-ink-2'}`}>
                        {i === 0 && <Trophy size={14} aria-label="Champion" />}
                        <span className="truncate">{a.name}</span>
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums text-adm-ink">{Math.round(a.score)}</span>
                    </div>
                    <div className="mt-6 h-6 overflow-hidden rounded-full bg-adm-line" aria-hidden>
                      <div className={`h-full rounded-full ${i === 0 ? 'bg-adm-s2' : 'bg-adm-s2/40'}`} style={{ width: `${Math.max(2, a.score)}%` }} />
                    </div>
                    <p className="mt-6 text-12 text-adm-muted tabular-nums">quality {a.quality} (assumption) · {usd(a.cost)} a chapter (computed)</p>
                  </li>
                ))}
              </ol>
            </div>
          )
        })}
      </div>
      <p className={READ.body}>
        Champions at this weight: {MEDIA.map((m) => `${TASK_LABEL[m]}: ${supplier(effect.champions[m]).name}`).join(' · ')}.
      </p>

      <Disclosure label="Scoring criteria and limits" hint="How the score is made">
        <div className="flex flex-col gap-10">
          <h3 className={READ.h3}>Quality score (0–100), from four signals</h3>
          <ul className="flex flex-col gap-12">
            {QUALITY_SIGNALS.map((s) => (
              <li key={s.id} className="flex items-start justify-between gap-12 text-14 leading-[1.55] text-adm-ink-2">
                <span><b className="text-adm-ink">{s.name}</b>: {s.how}</span>
                <span className="flex shrink-0 items-center gap-4 tabular-nums">{Math.round(s.weight * 100)}% <Tag l="assumption" /></span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-10 border-t border-adm-line pt-16">
          <h3 className={READ.h3}>Cost score (0–100)</h3>
          <p className={READ.body}>Cost of the task in one 10-minute chapter, from the list price × the cost model’s usage <Tag l="computed" />. The cheapest candidate scores 100, the others (cheapest + 1¢) ÷ (their cost + 1¢); the 1¢ keeps a free option from zeroing every paid one <Tag l="assumption" />.</p>
          <p className="text-15 font-semibold text-adm-ink">Score = w × quality + (1 − w) × cost score</p>
          <p className={READ.caption}>{SPEC_RULE}</p>
        </div>
        <div className="flex flex-col gap-10 border-t border-adm-line pt-16">
          <h3 className={READ.h3}>Limits</h3>
          <ul className="flex list-disc flex-col gap-8 pl-20 text-14 leading-[1.55] text-adm-ink-2">
            {TOURNAMENT_LIMITS.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </div>
      </Disclosure>
    </div>
  )
}

