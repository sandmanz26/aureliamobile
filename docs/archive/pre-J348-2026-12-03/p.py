p='src/admin/pages/lab/AkpProposal2Page.tsx'
s=open(p).read()
s=s.replace("  businessDimensions,\n","  APPROVAL,\n  BUSINESS_BRANCHES,\n  BUSINESS_MODELS,\n  businessSegments,\n  segmentsOf,\n  type AskStatus,\n")
s=s.replace("  const biz = businessDimensions()\n","  const biz = businessSegments()\n")
i=s.index('          <div className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-16" data-testid="p2-business">')
j=s.index('      </Compare>',i)
s=s[:i]+'''          <div className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-16" data-testid="p2-business">
            <h3 className="text-14 font-semibold text-adm-ink">Business is business: B2C, B2B and B2B2C inside every branch</h3>
            <div className="min-w-0 overflow-x-auto">
              <table className="w-full min-w-[360px] text-left text-12">
                <thead className="text-adm-muted"><tr className="border-b border-adm-line"><th className="py-4 pr-8 font-medium">Branch</th>{BUSINESS_MODELS.map((m) => <th key={m} className="py-4 pr-8 text-right font-medium">{m}</th>)}</tr></thead>
                <tbody>
                  {BUSINESS_BRANCHES.map((b) => {
                    const seg = segmentsOf(b.name)
                    return (
                      <tr key={b.name} className="border-b border-adm-line">
                        <td className="py-4 pr-8 font-medium text-adm-ink">{b.name}</td>
                        {BUSINESS_MODELS.map((m) => <td key={m} className="py-4 pr-8 text-right tabular-nums text-adm-ink-2">{seg.find((x) => x.segment === m)?.count ?? '–'}</td>)}
                      </tr>
                    )
                  })}
                  <tr><td className="py-4 pr-8 font-semibold text-adm-ink">All</td>{biz.map((d) => <td key={d.model} className="py-4 pr-8 text-right font-semibold tabular-nums text-adm-ink">{n(d.count)}</td>)}</tr>
                </tbody>
              </table>
            </div>
            <p className="text-12 text-adm-ink-2">The branches you liked stay; the model is the level inside them, because it cuts across them (Channels holds all three, Pricing has an employer seat and a retreat box). A channel and its 8 plays share one model; employer, clinician or seat → B2B, retreat → B2B2C; the rest by layer. Our draft rule, yours to correct.</p>
          </div>
        </div>
'''+s[j:]
s=s.replace('''      <p className="rounded-12 border border-adm-line bg-adm-surface p-16 text-13 text-adm-ink-2">
        <strong className="font-semibold text-adm-ink">How to read the numbers.</strong>''','''      <section id="p2-approval" aria-label="Ready for your approval" className="flex min-w-0 flex-col gap-12" data-testid="p2-approval">
        <h2 className="text-19 font-semibold text-adm-ink">Ready for your approval</h2>
        <ul className="flex flex-col divide-y divide-adm-line rounded-12 border border-adm-line bg-adm-surface">
          {APPROVAL.map((a) => (
            <li key={a.ask} className="flex min-w-0 flex-col gap-4 px-16 py-10 text-13 sm:flex-row sm:items-baseline sm:gap-12">
              <span className="w-72 shrink-0"><Badge tone={STATUS_TONE[a.status]}>{STATUS_TEXT[a.status]}</Badge></span>
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="font-medium text-adm-ink">{a.ask} <span className="font-mono text-11 font-normal text-adm-ink-2">{a.ref}</span></span>
                <span className="text-12 text-adm-ink-2">{a.note}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="text-13 text-adm-ink-2">{APPROVAL.filter((a) => a.status === 'done').length} done, {APPROVAL.filter((a) => a.status === 'partly').length} partly, {APPROVAL.filter((a) => a.status === 'open').length} open, {APPROVAL.filter((a) => a.status === 'next').length} next. Then tick D1–D11 under <a className={link} href="#p2-decisions">Your decisions</a>.</p>
      </section>

      <p className="rounded-12 border border-adm-line bg-adm-surface p-16 text-13 text-adm-ink-2">
        <strong className="font-semibold text-adm-ink">How to read the numbers.</strong>''')
s=s.replace("const BEFORE = 'Before · 1.0'","const STATUS_TEXT: Record<AskStatus, string> = { done: 'Done', partly: 'Partly', open: 'Open', next: 'Next' }\nconst STATUS_TONE: Record<AskStatus, 'success' | 'warning' | 'neutral' | 'info'> = { done: 'success', partly: 'warning', open: 'neutral', next: 'info' }\nconst BEFORE = 'Before · 1.0'")
open(p,'w').write(s)
