const DECISION_ICON: Record<string, LucideIcon> = { insight: Lightbulb, 'dose-down': Gauge, reminder: Bell, missing: MessageCircleQuestionMark, 'already-ok': CircleCheck }

/** Series B summary: one big number per card, a few words, and the full sentence behind the ⓘ. */
function SeriesBSummary({ d, onPick }: { d: SimData; onPick: (id: string, ch?: number) => void }) {
  const tally = useMemo(() => decisionTally(d), [d])
  const typed = useMemo(() => typedRate(d), [d])
  const eff = useMemo(() => dataEffect(d), [d])
  const total = tally.reduce((t, x) => t + x.fired, 0)
  const head = 'flex items-center gap-4 text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted'
  return (
    <section aria-label="Series B summary" data-sim-seriesb className="grid gap-12 rounded-8 border border-adm-line bg-adm-surface px-12 py-10 lg:grid-cols-3">
      <div className="min-w-0">
        <h2 className={head}><Keyboard size={12} aria-hidden="true" /> Typed answers</h2>
        <p className="mt-4 text-[22px] font-semibold leading-none tabular-nums text-adm-ink">{typed.all ? Math.round((100 * typed.ok) / typed.all) : 0}%</p>
        <p className="mt-4 flex items-center gap-4 text-12 text-adm-ink-2">
          of typed questions answered
          <InfoTip label="Typed answers"><span className="tabular-nums">{typed.ok}/{typed.all} typed questions answered, of which the brain’s missing-data asks {typed.asks[0]}/{typed.asks[1]}.</span></InfoTip>
        </p>
      </div>
      <div className="min-w-0">
        <h2 className={head}><Database size={12} aria-hidden="true" /> Brain decisions</h2>
        <p className="mt-4 text-[22px] font-semibold leading-none tabular-nums text-adm-ink">{total}</p>
        <ul className="mt-6 flex flex-wrap gap-x-10 gap-y-4 text-12 text-adm-ink-2" data-sim-decisions>
          {tally.map((x) => {
            const I = DECISION_ICON[x.type] ?? Database
            return (
              <li key={x.type} className="inline-flex items-center gap-4">
                <I size={12} aria-hidden="true" />
                {DECISION_LABEL[x.type]} <b className="tabular-nums text-adm-ink">{x.fired}</b>
                <InfoTip label={DECISION_LABEL[x.type]}>
                  <span className="tabular-nums">{x.fired} fired · {x.shown} reached the person</span>
                  {x.personas.length > 0 && <span className="block text-adm-muted">{x.personas.join(', ')}</span>}
                </InfoTip>
              </li>
            )
          })}
        </ul>
      </div>
      {eff && (
        <div className="min-w-0">
          <h2 className={head}><Activity size={12} aria-hidden="true" /> Data-source effect</h2>
          <p className="mt-4 text-[22px] font-semibold leading-none tabular-nums text-adm-ink" data-sim-effect>{eff.changed.length} of {d.personas.length}</p>
          <p className="mt-4 flex items-center gap-4 text-12 text-adm-ink-2">
            outcomes changed with data
            <InfoTip label="Data-source effect">
              <span className="block tabular-nums">Without data {fmtCounts(eff.control)} → with data {fmtCounts(eff.run)} (goal/safety/stopped){eff.changed.length ? `: ${eff.changed.map((x) => x.name).join(', ')}` : ''}.</span>
              <span className="block tabular-nums">Chapters played {eff.played.control} → {eff.played.run}. Play chance or length changed in {eff.chapters.length} chapters (below).</span>
              <span className="block text-adm-muted">{d.control?.label}</span>
            </InfoTip>
          </p>
          <p className="mt-4 flex flex-wrap gap-4">
            {eff.chapters.map((x) => (
              <button key={x.id + x.ch} type="button" title={x.why} onClick={() => onPick(x.id, x.ch)} className="rounded-full bg-adm-hover px-8 py-2 text-11 font-medium text-adm-info-ink hover:bg-adm-s1/15 focus-visible:outline-2 focus-visible:outline-adm-s1">
                {x.name} · ch {x.ch}
              </button>
            ))}
          </p>
        </div>
      )}
    </section>
  )
}

