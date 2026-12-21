p='src/admin/pages/BrainDashboardPage.tsx'
s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(s.count(a),a[:70])
    s=s.replace(a,b)
start=s.index('function Hero(')
end=s.index('/* --------------------------------------------------------- AKP readiness */')
new_hero='''/** A dashboard block heading: small-caps eyebrow, a strong title and a short note, over a rule. */
function DashHead({ id, eyebrow, title, note }: { id: string; eyebrow: string; title: string; note?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-2 border-b border-adm-line pb-6">
      <div className="flex min-w-0 flex-col">
        <span className={`${label12} text-adm-muted`}>{eyebrow}</span>
        <h2 id={id} className="text-[18px] font-semibold leading-[26px] text-adm-ink">{title}</h2>
      </div>
      {note && <span className="text-[13px] text-adm-muted">{note}</span>}
    </div>
  )
}

function HeadlineCard({ kind, value, label, line, color, onExplain, children }: { kind: 'thinking' | 'production'; value: number; label: string; line: string; color: string; onExplain: () => void; children?: ReactNode }) {
  return (
    <div data-headline={kind} className="flex min-w-0 items-center gap-16 rounded-16 border p-16" style={{ background: tint(color, 6), borderColor: tint(color, 30) }}>
      <Gauge value={value} size={104} stroke={10} color={color}>
        <span className="text-[36px] font-semibold leading-none tabular-nums text-adm-ink" data-headline-score={kind}>{value}</span>
        <span className="text-[13px] text-adm-muted">/ 100</span>
      </Gauge>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <span className="flex items-center gap-6">
          <span className={`${label12} text-adm-ink-2`}>{label}</span>
          <button type="button" data-headline-explain={kind} onClick={onExplain} aria-label={`How ${label.toLowerCase()} ${value} is reached`} className={`flex size-24 shrink-0 items-center justify-center rounded-full border border-adm-line bg-adm-surface text-adm-ink-2 hover:bg-adm-hover ${focusCls}`}>
            <Info size={14} aria-hidden="true" />
          </button>
        </span>
        <p className="text-[14px] leading-[1.45] text-adm-ink-2">{line}</p>
        {children}
      </div>
    </div>
  )
}

function Hero({ r, onExplain }: { r: Readiness; onExplain: (k: 'thinking' | 'real') => void }) {
  return (
    <section aria-labelledby="hero-h" data-readiness-hero="" className="flex flex-col gap-12">
      <div className="flex flex-wrap items-baseline justify-between gap-x-16 gap-y-4 border-b border-adm-line pb-8">
        <h2 id="hero-h" className={READ.h3}>How ready is the Aurelia AI brain?</h2>
        <span className="text-[13px] text-adm-muted">Two numbers that share no part</span>
      </div>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        <HeadlineCard kind="thinking" value={r.thinking} label="Model thinking readiness" line="How ready the brain’s reasoning and knowledge are: AKP base, StateFlips, personas, AI Judge, recommendation, simulator." color="var(--color-adm-s1)" onExplain={() => onExplain('thinking')} />
        <HeadlineCard kind="production" value={r.real} label="Production readiness" line="What works with real people, suppliers, backend and safety today." color="var(--color-adm-s2)" onExplain={() => onExplain('real')}>
          <span className="text-[13px] font-semibold text-adm-serious-ink" data-real-score="">{r.stage.label} · {r.stage.line}</span>
        </HeadlineCard>
      </div>
      <div className="grid grid-cols-1 items-center gap-12 rounded-16 border border-adm-line bg-adm-surface px-16 py-12 lg:grid-cols-[1fr_auto] lg:gap-24">
        <StageTrack r={r} />
        <div className="flex items-center gap-10 lg:border-l lg:border-adm-line lg:pl-24">
          <span className={`${label12} text-adm-muted`}>Design maturity</span>
          <span className="h-6 w-80 overflow-hidden rounded-full bg-adm-line" aria-hidden="true"><span className="block h-full rounded-full bg-adm-s1" style={{ width: `${r.built}%` }} /></span>
          <span className="text-[18px] font-semibold tabular-nums text-adm-ink" data-built-score="">{r.built}</span>
        </div>
      </div>
    </section>
  )
}

/** How production readiness is reached: production weight × real score per dimension, largest first. */
function RealBreakdown({ r }: { r: Readiness }) {
  const rows = r.dimensions.filter((d) => productionWeight(d.id) > 0).map((d) => ({ d, w: productionWeight(d.id), pts: productionWeight(d.id) * d.real })).sort((a, b) => b.pts - a.pts || b.w - a.w)
  const sum = rows.reduce((t, x) => t + x.pts, 0)
  const left = r.dimensions.filter((d) => productionWeight(d.id) === 0)
  return (
    <div data-real-breakdown="" className="flex flex-col gap-16">
      <p className="text-[16px] leading-[1.6] text-adm-ink-2">
        Each dimension’s real score (0–100) times its weight. The weights are the readiness weights re-scaled to 100% without {left.map((d) => d.name).join(', ')}, whose real score is AKP readiness for the backend and counts in model thinking readiness instead. They add up to <b className="font-semibold text-adm-ink tabular-nums">{sum.toFixed(1)}</b>, shown as <b className="font-semibold text-adm-ink tabular-nums">{r.real}</b>.
      </p>
      <table className="w-full text-left text-[15px]">
        <caption className="sr-only">Contribution of each dimension to production readiness</caption>
        <thead>
          <tr className="border-b border-adm-line">
            <th scope="col" className={`py-6 pr-8 ${label12} text-adm-muted`}>Dimension</th>
            <th scope="col" className={`px-8 py-6 text-right ${label12} text-adm-muted`}>Weight</th>
            <th scope="col" className={`px-8 py-6 text-right ${label12} text-adm-muted`}>Real</th>
            <th scope="col" className={`py-6 pl-8 text-right ${label12} text-adm-muted`}>Points</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ d, w, pts }) => (
            <tr key={d.id} data-contribution={d.id} className="border-b border-adm-line">
              <th scope="row" className="py-8 pr-8 font-normal">
                <span className="flex items-center gap-10 text-adm-ink"><DimIcon id={d.id} size="sm" />{d.name}</span>
              </th>
              <td className="px-8 py-8 text-right text-adm-ink-2">{Math.round(w * 100)}%</td>
              <td className="px-8 py-8 text-right text-adm-ink-2">{d.real}</td>
              <td className="py-8 pl-8 text-right font-semibold text-adm-ink">{pts.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className="pt-10 font-semibold text-adm-ink">Total</th>
            <td className="px-8 pt-10 text-right text-adm-ink-2">100%</td>
            <td />
            <td className="pt-10 pl-8 text-right text-[18px] font-semibold text-adm-ink">{sum.toFixed(1)} → {r.real}</td>
          </tr>
        </tfoot>
      </table>
      <p className="text-[14px] leading-[1.5] text-adm-muted">Model {READINESS_CONFIG.version}. Open a dimension below for its indicators.</p>
    </div>
  )
}

/** How model thinking readiness is reached: weight × score per part. */
function ThinkingBreakdown({ r }: { r: Readiness }) {
  const sum = r.thinkingParts.reduce((t, p) => t + p.weight * p.score, 0)
  return (
    <div data-thinking-breakdown="" className="flex flex-col gap-16">
      <p className="text-[16px] leading-[1.6] text-adm-ink-2">
        Seven parts of the brain that reason, each scored 0–100 from the live data, times its weight. They add up to <b className="font-semibold text-adm-ink tabular-nums">{sum.toFixed(1)}</b>, shown as <b className="font-semibold text-adm-ink tabular-nums">{r.thinking}</b>. Nothing that needs real people, suppliers or a backend counts here; that is production readiness.
      </p>
      <ul className="flex flex-col">
        {r.thinkingParts.map((p) => (
          <li key={p.id} data-thinking-part={p.id} className="flex flex-col gap-4 border-b border-adm-line py-10 last:border-0">
            <span className="flex items-baseline justify-between gap-12">
              <span className="min-w-0 text-[16px] font-semibold text-adm-ink">{p.name}</span>
              <span className="shrink-0 text-[14px] tabular-nums text-adm-muted">{Math.round(p.weight * 100)}% × {p.score} = <b className="font-semibold text-adm-ink">{(p.weight * p.score).toFixed(1)}</b></span>
            </span>
            <Bar value={p.score} color="var(--color-adm-s1)" />
            <span className="text-[14px] leading-[1.5] text-adm-ink-2">{p.source}</span>
          </li>
        ))}
      </ul>
      <p className="text-[14px] leading-[1.5] text-adm-muted">Model {READINESS_CONFIG.version}, reviewed {shortDate(READINESS_CONFIG.lastReviewed)}.</p>
    </div>
  )
}

'''
s=s[:start]+new_hero+s[end:]
rep("  akpReadiness,\n  brainFacts,\n","  akpReadiness,\n  brainFacts,\n  productionWeight,\n")
rep('className="flex flex-col gap-24 rounded-24 border border-adm-line bg-adm-surface p-20 lg:p-28"','className="flex min-w-0 flex-col gap-16 rounded-16 border border-adm-line bg-adm-surface p-16"')
rep("It is the Knowledge base real score, counted once in the total ({Math.round(a.weight * 100)}%).","It counts in model thinking readiness, nowhere else.")
rep('<span className="text-[44px] font-semibold leading-none tabular-nums text-adm-ink" data-akp-score="">','<span className="text-[36px] font-semibold leading-none tabular-nums text-adm-ink" data-akp-score="">')
rep('<div className="grid grid-cols-1 gap-24 lg:grid-cols-2 lg:gap-32">','<div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-24">')
rep('className="flex min-w-0 flex-col gap-6 border-b border-adm-line py-10 last:border-0"','className="flex min-w-0 flex-col gap-4 border-b border-adm-line py-8 last:border-0"')
rep('<li key={x.id} data-akp-lever={x.id} className="flex items-start gap-12 rounded-16 border border-adm-line p-16">','<li key={x.id} data-akp-lever={x.id} className="flex items-start gap-12 rounded-12 border border-adm-line px-12 py-10">')
rep('<ol className="flex flex-col gap-10">\n      {items','<ol className="flex flex-col gap-8">\n      {items')
rep('className="flex flex-col gap-16 rounded-16 border border-adm-line p-16 lg:p-20"','className="flex flex-col gap-12 rounded-12 border border-adm-line p-12 lg:p-16"')
rep('<div data-akp-stat={label} className="flex min-w-0 flex-col gap-6 rounded-16 border border-adm-line bg-adm-surface p-16">','<div data-akp-stat={label} className="flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-12">')
rep('<span className="text-[28px] font-semibold leading-none tabular-nums text-adm-ink">{value}</span>\n      <span className="text-[15px]','<span className="text-[24px] font-semibold leading-none tabular-nums text-adm-ink">{value}</span>\n      <span className="text-[15px]')
rep('<div key={x.name} className="flex flex-col gap-2 border-b border-adm-line py-10">','<div key={x.name} className="flex flex-col gap-2 border-b border-adm-line py-8">')
rep("The score is the Knowledge base real score and weighs {Math.round(a.weight * 100)}% of the total.","The score is the AKP knowledge base part of model thinking readiness.")
rep('className={`group flex min-w-0 flex-col gap-16 rounded-24 border p-16 text-left transition-colors lg:p-20 ${focusCls}`}','className={`group flex min-w-0 flex-col gap-8 rounded-12 border p-12 text-left transition-colors ${focusCls}`}')
rep('''      <span className="flex items-start justify-between gap-8">
        <DimIcon id={d.id} />
        <ChevronRight size={18} aria-hidden="true" className="mt-4 text-adm-muted transition-transform group-hover:translate-x-2" />
      </span>
      <span className="flex min-w-0 flex-col gap-8">
        <span className="text-[17px] font-semibold leading-[1.3] text-adm-ink">{d.name}</span>
        <span className="flex items-baseline gap-8">
          <span className="text-40 font-semibold leading-none tabular-nums text-adm-ink">{d.real}</span>''','''      <span className="flex items-center gap-8">
        <DimIcon id={d.id} size="sm" />
        <span className="min-w-0 flex-1 text-[15px] font-semibold leading-[1.3] text-adm-ink">{d.name}</span>
        <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-adm-muted transition-transform group-hover:translate-x-2" />
      </span>
      <span className="flex min-w-0 flex-col gap-6">
        <span className="flex items-baseline gap-8">
          <span className="text-28 font-semibold leading-none tabular-nums text-adm-ink">{d.real}</span>''')
rep('<span className="text-[14px] leading-[1.45] text-adm-ink-2">{d.status}</span>\n      </span>\n    </button>','<span className="text-[13px] leading-[1.4] text-adm-ink-2">{d.status}</span>\n      </span>\n    </button>')
rep('className="flex flex-col gap-8 border-b border-adm-line py-16 last:border-0"','className="flex flex-col gap-6 border-b border-adm-line py-12 last:border-0"')
rep('<div data-dim-detail={d.id} className="flex flex-col gap-28">','<div data-dim-detail={d.id} className="flex flex-col gap-20">')
rep('<div data-akp-detail="" className="flex flex-col gap-28">','<div data-akp-detail="" className="flex flex-col gap-20">')
rep("Weight in the total: {Math.round(d.weight * 100)}%.","{productionWeight(d.id) > 0 ? `Weight in production readiness: ${Math.round(productionWeight(d.id) * 100)}%.` : 'Its real score counts in model thinking readiness.'}")
rep('''    <section aria-labelledby="blockers-h" className="flex flex-col gap-16">
      <div className="flex flex-col gap-4">
        <h2 id="blockers-h" className={READ.h2}>What blocks the market</h2>
        <p className={READ.body}>The gate to {r.next?.label ?? 'the market'}. Points each would add to real-market readiness, on its own.</p>
      </div>
      <ol className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-3">
        {r.blockers.map((b, n) => (
          <li key={b.id} data-blocker={b.id} className="flex min-w-0 flex-col gap-12 rounded-24 border border-adm-line bg-adm-surface p-20">
            <div className="flex items-start justify-between gap-12">
              <span className="flex items-center gap-10">
                <span className="text-13 font-semibold tabular-nums text-adm-muted">{n + 1}</span>
                <DimIcon id={b.dimension} size="sm" />
              </span>
              <span className="flex items-baseline gap-4">
                <span className="text-32 font-semibold leading-none tabular-nums text-adm-serious-ink">+{b.impact}</span>
                <span className="text-12 text-adm-muted">points</span>
              </span>
            </div>
            <h3 className={READ.h3}>{b.title}</h3>
            <p className="text-14 leading-[1.55] text-adm-ink-2">{b.line}</p>
          </li>
        ))}
      </ol>''','''    <section aria-labelledby="blockers-h" className="flex min-w-0 flex-col gap-10">
      <DashHead id="blockers-h" eyebrow={`Gate to ${r.next?.label ?? 'the market'}`} title="What blocks production" note="Points on production readiness, each on its own" />
      <ol className="flex flex-col overflow-hidden rounded-16 border border-adm-line bg-adm-surface">
        {r.blockers.map((b) => (
          <li key={b.id} data-blocker={b.id} className="flex min-w-0 items-start gap-12 border-b border-adm-line px-12 py-10 last:border-0">
            <span className="w-40 shrink-0 text-[22px] font-semibold leading-none tabular-nums text-adm-serious-ink">+{b.impact}</span>
            <span className="flex min-w-0 flex-col gap-2">
              <span className="flex items-center gap-8"><DimIcon id={b.dimension} size="sm" /><span className="text-[15px] font-semibold leading-[1.3] text-adm-ink">{b.title}</span></span>
              <span className="text-[14px] leading-[1.45] text-adm-ink-2">{b.line}</span>
            </span>
          </li>
        ))}
      </ol>''')
rep('''      <span className="text-28 font-semibold leading-none tabular-nums text-adm-ink">{value}</span>
      <span className="text-14 font-semibold leading-[1.35] text-adm-ink">{label}</span>''','''      <span className="text-24 font-semibold leading-none tabular-nums text-adm-ink">{value}</span>
      <span className="text-14 font-semibold leading-[1.35] text-adm-ink">{label}</span>''')
rep("const cls = 'flex min-w-0 flex-col gap-6 rounded-16 border border-adm-line bg-adm-surface p-16 lg:p-20'","const cls = 'flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-12'")
rep('''    <section aria-labelledby="overview-h" className="flex flex-col gap-16">
      <div className="flex flex-col gap-4">
        <h2 id="overview-h" className={READ.h2}>Everything at a glance</h2>
        <p className={READ.body}>Each tile opens its page.</p>
      </div>
      <div className="grid grid-cols-2 gap-12 lg:grid-cols-4">''','''    <section aria-labelledby="overview-h" className="flex flex-col gap-10">
      <DashHead id="overview-h" eyebrow="Overview" title="Everything at a glance" note="Each tile opens its page" />
      <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">''')
rep('''    <section aria-labelledby="trend-h" className="flex flex-col gap-16">
      <div className="flex flex-col gap-4">
        <h2 id="trend-h" className={READ.h2}>The trend</h2>
        <p className={READ.body}>One point per review of the model. {pts.length === 1 ? 'The first review is today’s.' : ''}</p>
      </div>
      <div className="flex flex-col gap-16 rounded-24 border border-adm-line bg-adm-surface p-20 sm:flex-row sm:items-center lg:p-24">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-[120px] w-full max-w-[420px]"''','''    <section aria-labelledby="trend-h" className="flex min-w-0 flex-col gap-10">
      <DashHead id="trend-h" eyebrow="History" title="The trend" note="One point per review" />
      <div className="flex flex-col gap-12 rounded-16 border border-adm-line bg-adm-surface p-12">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-[96px] w-full"''')
rep('''<dl className="flex shrink-0 gap-24 sm:flex-col sm:gap-12">''','''<dl className="flex flex-wrap gap-x-20 gap-y-8">''')
rep('''<dd className="text-28 font-semibold leading-none tabular-nums text-adm-ink">{last.real}</dd>''','''<dd className="text-24 font-semibold leading-none tabular-nums text-adm-ink">{last.real}</dd>''')
rep('''<dd className="text-28 font-semibold leading-none tabular-nums text-adm-ink">{last.built}</dd>''','''<dd className="text-24 font-semibold leading-none tabular-nums text-adm-ink">{last.built}</dd>''')
rep('''>Real</dt>''','''>Production</dt>''')
pstart=s.index('  return (\n    <div className={`${READ.page} flex flex-col gap-40 lg:gap-48`}>')
pend=s.index('      <DetailDrawer open={!!d}')
s=s[:pstart]+'''  return (
    <div className={`${READ.page} flex flex-col gap-20 lg:gap-24`}>
      <header className="flex flex-col gap-4 border-b border-adm-line pb-12">
        <div className="flex items-center gap-10">
          <h1 className={READ.h1}>Dashboard</h1>
          <RouteVersionTag />
          <MethodPop />
        </div>
        <p className={READ.caption}>The AI brain in one view: how ready it is, what blocks it, and everything behind it.</p>
      </header>

      <Hero r={r} onExplain={(k) => setOpen(k)} />

      <section aria-labelledby="dims-h" className="flex flex-col gap-10">
        <DashHead id="dims-h" eyebrow="Ten dimensions" title="Where each part stands" note="Big number: real. Faint bar: design. Tap for how it is scored" />
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {r.dimensions.map((x) => <DimTile key={x.id} d={x} onOpen={() => setOpen(x.id)} />)}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-20 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-24">
        <AkpReadinessCard a={akp} onOpen={() => setOpen('akp')} />
        <div className="flex min-w-0 flex-col gap-20">
          <Blockers r={r} />
          <Trend />
          <Overview />
        </div>
      </div>

'''+s[pend:]
rep('''      <DetailDrawer open={open === 'real'} kicker="Real-market readiness" title={`How ${r.real} is reached`} icon={<DrawerMark />} onClose={() => setOpen(null)}>
        <RealBreakdown r={r} />
      </DetailDrawer>''','''      <DetailDrawer open={open === 'real'} kicker="Production readiness" title={`How ${r.real} is reached`} icon={<DrawerMark />} onClose={() => setOpen(null)}>
        <RealBreakdown r={r} />
      </DetailDrawer>
      <DetailDrawer open={open === 'thinking'} kicker="Model thinking readiness" title={`How ${r.thinking} is reached`} icon={<DrawerMark />} onClose={() => setOpen(null)}>
        <ThinkingBreakdown r={r} />
      </DetailDrawer>''')
rep("useState<DimensionId | 'akp' | 'real' | null>(null)","useState<DimensionId | 'akp' | 'real' | 'thinking' | null>(null)")
rep('kicker="For the backend team · the Knowledge base real score"','kicker="For the backend team · part of model thinking readiness"')
rep(" * checklist (review, evidence, safety list, chapter content), not counted.\n */"," * checklist (review, evidence, safety list, chapter content), not counted.\n *\n * U234 (J323), v4: dense ops layout; two headline numbers side by side, model\n * thinking readiness and production readiness, each with its own breakdown.\n */")
open(p,'w').write(s)
