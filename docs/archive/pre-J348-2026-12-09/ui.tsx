function tierParts(a: AkpReadiness) {
  return [
    { label: 'Core', value: a.covers.tiers.core, color: 'var(--color-adm-s1)' },
    { label: 'Extended', value: a.covers.tiers.extended, color: tint('var(--color-adm-s1)', 45) },
    { label: 'Dormant', value: a.covers.tiers.dormant, color: 'var(--color-adm-axis)' },
  ]
}

const passColor = (score: number) => (score >= 100 ? 'var(--color-adm-s3)' : score >= 50 ? 'var(--color-adm-s4)' : 'var(--color-adm-serious-ink)')

/** One backend criterion: name, figure and a thin bar. */
function CriterionRow({ c }: { c: AkpReadiness['criteria'][number] }) {
  return (
    <li data-akp-criterion={c.id} className="flex min-w-0 flex-col gap-6 border-b border-adm-line py-10 last:border-0">
      <span className="flex items-baseline justify-between gap-12">
        <span className="min-w-0 text-[15px] font-semibold text-adm-ink">{c.label}</span>
        <span className="shrink-0 text-[15px] font-semibold tabular-nums text-adm-ink">{c.score}</span>
      </span>
      <Bar value={c.score} color={passColor(c.score)} />
      <span className="text-[14px] leading-[1.45] text-adm-muted">{c.value}</span>
    </li>
  )
}

function LeverList({ a, limit }: { a: AkpReadiness; limit?: number }) {
  const items = limit ? a.levers.slice(0, limit) : a.levers
  if (!items.length) return <p className={READ.body}>Every check passes.</p>
  return (
    <ol className="flex flex-col gap-10">
      {items.map((x) => (
        <li key={x.id} data-akp-lever={x.id} className="flex items-start gap-12 rounded-16 border border-adm-line p-16">
          <span className="w-40 shrink-0 text-[22px] font-semibold leading-none tabular-nums text-adm-serious-ink">+{x.points}</span>
          <span className="flex min-w-0 flex-col gap-2">
            <span className="text-[16px] font-semibold text-adm-ink">{x.title}</span>
            <span className="text-[14px] leading-[1.5] text-adm-ink-2">{x.line}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}

function AkpCovers({ a }: { a: AkpReadiness }) {
  const c = a.covers
  return (
    <div data-akp-covers="" className="flex flex-col gap-16 rounded-16 border border-adm-line p-16 lg:p-20">
      <div className="flex flex-wrap items-center gap-8">
        <h3 className={READ.h3}>What AKP covers</h3>
        <Chip>Information</Chip>
      </div>
      <div className="grid grid-cols-2 gap-12 lg:grid-cols-4">
        <AkpStat value={fmt(c.total)} label="AKPs" note={c.functions.map((x) => `${x.name} ${fmt(x.count)}`).join(' · ')} />
        <AkpStat value={fmt(c.subBranches)} label="Wellness sub-branches" note="The level below each wellness area" />
        <AkpStat value={fmt(c.flips)} label="StateFlips" note="Each from a bad state to a good one" />
        <AkpStat value={fmt(c.chapterPlans)} label="Chapter plans" note="StateFlips whose chapters name their AKPs" />
      </div>
      <div className="flex flex-col gap-10">
        <h4 className="text-[16px] font-semibold text-adm-ink">Tiers</h4>
        <SplitBar label="AKPs by tier" parts={tierParts(a)} />
      </div>
      <div className="flex flex-col gap-10">
        <h4 className="text-[16px] font-semibold text-adm-ink">One AKP record holds</h4>
        <dl className="grid grid-cols-1 gap-x-24 lg:grid-cols-2">
          {c.fields.map((x) => (
            <div key={x.name} className="flex flex-col gap-2 border-b border-adm-line py-10">
              <dt className="text-[15px] font-semibold text-adm-ink">{x.name}</dt>
              <dd className="text-[14px] leading-[1.5] text-adm-ink-2">{x.what}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}

function ValidationChecklist({ a }: { a: AkpReadiness }) {
  return (
    <div data-akp-validation="">
      <Disclosure label="Validation checklist" hint="Information only, not counted">
        <p className={READ.body}>These are tracked so nothing is forgotten. None of them counts toward the score, and none is a blocker.</p>
        <ul className="flex flex-col">
          {a.validation.map((v) => (
            <li key={v.id} data-akp-check={v.id} className="flex flex-col gap-4 border-b border-adm-line py-12 last:border-0">
              <span className="flex flex-wrap items-center justify-between gap-8">
                <span className="text-[16px] font-semibold text-adm-ink">{v.title}</span>
                <Chip dashed>{v.status}</Chip>
              </span>
              <span className="text-[14px] leading-[1.5] text-adm-ink-2">{v.line}</span>
            </li>
          ))}
        </ul>
      </Disclosure>
    </div>
  )
}

function AkpStat({ value, label, note }: { value: ReactNode; label: string; note: string }) {
  return (
    <div data-akp-stat={label} className="flex min-w-0 flex-col gap-6 rounded-16 border border-adm-line bg-adm-surface p-16">
      <span className="text-[28px] font-semibold leading-none tabular-nums text-adm-ink">{value}</span>
      <span className="text-[15px] font-semibold leading-[1.35] text-adm-ink">{label}</span>
      <span className="text-[14px] leading-[1.45] text-adm-muted">{note}</span>
    </div>
  )
}

function AkpReadinessCard({ a, onOpen }: { a: AkpReadiness; onOpen: () => void }) {
  const passing = a.criteria.filter((c) => c.score >= 100).length
  return (
    <section aria-labelledby="akp-ready-h" data-akp-readiness="" className="flex flex-col gap-24 rounded-24 border border-adm-line bg-adm-surface p-20 lg:p-28">
      <div className="flex flex-wrap items-start justify-between gap-16">
        <div className="flex min-w-0 items-start gap-14">
          <DimIcon id="knowledge" />
          <div className="flex min-w-0 flex-col gap-4">
            <span className={`${label12} text-adm-muted`}>For the backend team</span>
            <h2 id="akp-ready-h" className={READ.h2}>AKP readiness</h2>
            <p className="max-w-[60ch] text-[15px] leading-[1.55] text-adm-ink-2">Can the backend team load and use the AKP knowledge base as it is? Ten checks on the records; {passing} of {a.criteria.length} pass. It is the Knowledge base real score, counted once in the total ({Math.round(a.weight * 100)}%).</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-4">
          <span className={`${label12} text-adm-muted`}>Ready</span>
          <span className="text-[44px] font-semibold leading-none tabular-nums text-adm-ink" data-akp-score="">{a.score}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-24 lg:grid-cols-2 lg:gap-32">
        <div className="flex min-w-0 flex-col gap-4">
          <h3 className={READ.h3}>Checks</h3>
          <ul className="grid grid-cols-1 gap-x-24">
            {a.criteria.map((c) => <CriterionRow key={c.id} c={c} />)}
          </ul>
        </div>
        <div className="flex min-w-0 flex-col gap-12">
          <h3 className={READ.h3}>What to do next</h3>
          <p className={READ.caption}>Engineering steps, biggest gain first, in points on this score.</p>
          <LeverList a={a} />
          <button type="button" data-open-akp="" onClick={onOpen} className={`inline-flex shrink-0 items-center gap-6 self-start rounded-full border border-adm-line px-14 py-8 text-[15px] font-semibold text-adm-ink hover:bg-adm-hover ${focusCls}`}>
            How each check is scored <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <AkpCovers a={a} />
      <ValidationChecklist a={a} />
    </section>
  )
}

function AkpDetail({ a }: { a: AkpReadiness }) {
  return (
    <div data-akp-detail="" className="flex flex-col gap-28">
      <div className="flex flex-col gap-6 rounded-16 p-16" style={{ background: tint('var(--color-adm-s1)', 10) }}>
        <span className={`${label12} text-adm-muted`}>Ready for the backend</span>
        <span className="text-40 font-semibold leading-none tabular-nums text-adm-ink">{a.score}</span>
      </div>
      <p className="text-[16px] leading-[1.6] text-adm-ink-2">
        The mean of ten checks, each 0 to 100, computed from the AKP records. Review status and evidence level do not count; they sit in the validation checklist. The score is the Knowledge base real score and weighs {Math.round(a.weight * 100)}% of the total.
      </p>
      <ul className="flex flex-col">
        {a.criteria.map((c) => (
          <li key={c.id} className="flex flex-col gap-6 border-b border-adm-line py-12 last:border-0">
            <span className="flex items-baseline justify-between gap-12">
              <span className="text-[16px] font-semibold text-adm-ink">{c.label}</span>
              <span className="text-[16px] font-semibold tabular-nums text-adm-ink">{c.score}</span>
            </span>
            <span className="text-[15px] text-adm-ink">{c.value}</span>
            <span className="text-[14px] leading-[1.5] text-adm-muted">{c.how}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-12">
        <h3 className={READ.eyebrow}>What to do next</h3>
        <LeverList a={a} />
      </div>
      <div className="flex flex-wrap gap-8">
        <Link to="/admin/akp-3" className={`inline-flex items-center gap-6 rounded-full border border-adm-line px-14 py-8 text-[15px] font-semibold text-adm-ink hover:bg-adm-hover ${focusCls}`}>Open AKP 3.0 <ChevronRight size={16} aria-hidden="true" /></Link>
        <Link to="/admin/akp-explorer" className={`inline-flex items-center gap-6 rounded-full border border-adm-line px-14 py-8 text-[15px] font-semibold text-adm-ink hover:bg-adm-hover ${focusCls}`}>Open AKP Explorer <ChevronRight size={16} aria-hidden="true" /></Link>
      </div>
    </div>
  )
}

