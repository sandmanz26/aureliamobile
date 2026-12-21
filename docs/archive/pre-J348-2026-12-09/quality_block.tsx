/* ---------------------------------------------------- Simulation quality */

function QualityMark() {
  return (
    <span aria-hidden="true" className="flex size-40 items-center justify-center rounded-12 text-white" style={{ background: 'var(--color-adm-s5)' }}>
      <Users size={20} strokeWidth={2} />
    </span>
  )
}

const CRIT_SHORT: Record<CriterionId, string> = { fit: 'Fit', effort: 'Effort', safety: 'Safety', progress: 'Progress', continue: 'Continue' }

/** How simulation quality is reached: five criteria per agent, per persona type, the weakest and the levers. */
function QualityBreakdown({ q }: { q: SimulationQuality }) {
  const name = (id: CriterionId) => q.criteria.find((c) => c.id === id)!.name.toLowerCase()
  return (
    <div data-quality-breakdown="" className="flex flex-col gap-20">
      <p className="text-[16px] leading-[1.6] text-adm-ink-2">
        Each of the {fmt(q.agents)} persona agents is run through the StateFlip its cluster is recommended and the chapters for it, then scored 0–100 on five criteria from its own situation. Satisfaction is the weighted sum; the headline is the mean over the agents, <b className="font-semibold text-adm-ink tabular-nums">{q.score}</b>. {q.satisfied}% score 70 or more, {q.unsatisfied}% under 50. These are simulated agents following our rules, not real users, and the number counts in neither readiness number.
      </p>

      <section aria-labelledby="q-crit" className="flex flex-col gap-8">
        <h3 id="q-crit" className={`${label12} text-adm-muted`}>The criteria</h3>
        <ul className="flex flex-col">
          {q.criteria.map((c) => (
            <li key={c.id} data-quality-criterion={c.id} className="flex flex-col gap-4 border-b border-adm-line py-10 last:border-0">
              <span className="flex items-baseline justify-between gap-12">
                <span className="min-w-0 text-[16px] font-semibold text-adm-ink">{c.name}</span>
                <span className="shrink-0 text-[14px] tabular-nums text-adm-muted">weight {Math.round(c.weight * 100)}% · mean <b className="font-semibold text-adm-ink">{c.mean}</b></span>
              </span>
              <Bar value={c.mean} color="var(--color-adm-s5)" />
              <span className="text-[14px] leading-[1.5] text-adm-ink-2">{c.rule}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="q-weak" className="flex flex-col gap-8">
        <h3 id="q-weak" className={`${label12} text-adm-muted`}>The weakest persona types</h3>
        <ul className="flex flex-col gap-8">
          {q.weakest.map((t) => (
            <li key={t.type} data-quality-weakest={t.type} className="flex flex-col gap-2 rounded-12 border border-adm-line p-12">
              <span className="flex items-baseline justify-between gap-12">
                <span className="min-w-0 text-[15px] font-semibold text-adm-ink">{t.type}</span>
                <span className="shrink-0 text-[18px] font-semibold tabular-nums text-adm-ink">{t.satisfaction}</span>
              </span>
              <span className="text-[14px] leading-[1.5] text-adm-ink-2">{t.segment} · {t.agents} agents · held back most by {name(t.weakest)} ({t.scores[t.weakest]})</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="q-raise" className="flex flex-col gap-8">
        <h3 id="q-raise" className={`${label12} text-adm-muted`}>What would raise it</h3>
        <ul className="flex flex-col">
          {q.levers.map((l) => (
            <li key={l.id} data-quality-lever={l.id} className="flex items-start justify-between gap-12 border-b border-adm-line py-10 last:border-0">
              <span className="flex min-w-0 flex-col gap-2">
                <span className="text-[15px] font-semibold text-adm-ink">{l.title}</span>
                <span className="text-[14px] leading-[1.5] text-adm-ink-2">{l.line}</span>
              </span>
              <span className="shrink-0 text-[15px] font-semibold tabular-nums text-adm-ink">+{l.gain} → {l.score}</span>
            </li>
          ))}
        </ul>
        <p className="text-[14px] leading-[1.5] text-adm-muted">Each lever is the same simulation rerun with that one change made. Perceived progress is the lowest criterion; only real check-ins can tell whether the model’s chances hold.</p>
      </section>

      <section aria-labelledby="q-types" className="flex flex-col gap-8">
        <h3 id="q-types" className={`${label12} text-adm-muted`}>Every persona type</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-[14px]">
            <caption className="sr-only">Satisfaction per persona type and criterion</caption>
            <thead>
              <tr className="border-b border-adm-line">
                <th scope="col" className={`py-6 pr-8 ${label12} text-adm-muted`}>Type</th>
                <th scope="col" className={`px-6 py-6 text-right ${label12} text-adm-muted`}>Agents</th>
                {q.criteria.map((c) => <th key={c.id} scope="col" className={`px-6 py-6 text-right ${label12} text-adm-muted`}>{CRIT_SHORT[c.id]}</th>)}
                <th scope="col" className={`py-6 pl-6 text-right ${label12} text-adm-muted`}>Score</th>
              </tr>
            </thead>
            <tbody>
              {q.types.map((t) => (
                <tr key={t.type} data-quality-type={t.type} className="border-b border-adm-line">
                  <th scope="row" className="py-6 pr-8 font-normal text-adm-ink">{t.type}</th>
                  <td className="px-6 py-6 text-right tabular-nums text-adm-ink-2">{t.agents}</td>
                  {q.criteria.map((c) => <td key={c.id} className={`px-6 py-6 text-right tabular-nums ${c.id === t.weakest ? 'font-semibold text-adm-serious-ink' : 'text-adm-ink-2'}`}>{t.scores[c.id]}</td>)}
                  <td className="py-6 pl-6 text-right font-semibold tabular-nums text-adm-ink">{t.satisfaction}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
