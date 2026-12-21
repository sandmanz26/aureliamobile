import sys
p = sys.argv[1] + '/src/admin/pages/BrainDashboardPage.tsx'
s = open(p).read()


def r(a, b):
    global s
    assert a in s, a
    s = s.replace(a, b, 1)


r("""  READINESS_CONFIG,
  READINESS_HISTORY,
  STAGES,
  brainFacts,
  readiness,""", """  READINESS_CONFIG,
  READINESS_HISTORY,
  STAGES,
  akpReadiness,
  brainFacts,
  readiness,
  type AkpReadiness,""")
r(""" * method behind the "i".
 */""", """ * method behind the "i".
 *
 * U231 (J320), v2: the admin type scale; one line under the gauge that says
 * what the real number counts, with an "i" that opens how it is reached
 * (weight × real score per dimension); and "AKP readiness" right after the
 * hero, from AKP 3.0 and the Explorer, sharing its score with the Knowledge
 * base dimension so it is shown twice and counted once.
 */""")
r("const label12 = 'text-12 font-semibold uppercase tracking-[0.08em]'", "const label12 = 'text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em]'")
# Hero
r("function Hero({ r }: { r: Readiness }) {", "function Hero({ r, onExplain }: { r: Readiness; onExplain: () => void }) {")
r("""        <Gauge value={r.real} color="var(--color-adm-s2)">
          <span className="text-[56px] font-semibold leading-none tabular-nums text-adm-ink" data-real-score="">{r.real}</span>
          <span className="mt-4 text-13 text-adm-muted">/ 100</span>
        </Gauge>""", """        <div className="flex shrink-0 flex-col items-center gap-12 sm:w-[200px]">
          <Gauge value={r.real} color="var(--color-adm-s2)">
            <span className="text-[56px] font-semibold leading-none tabular-nums text-adm-ink" data-real-score="">{r.real}</span>
            <span className="mt-4 text-[14px] text-adm-muted">/ 100</span>
          </Gauge>
          <p data-real-meaning="" className="flex items-start gap-6 text-center text-[14px] leading-[1.45] text-adm-ink-2">
            <span>Counts only what works with real people, suppliers and backend today.</span>
            <button type="button" data-real-explain="" onClick={onExplain} aria-label={`How ${r.real} is reached`} className={`-mt-2 flex size-24 shrink-0 items-center justify-center rounded-full border border-adm-line bg-adm-surface text-adm-ink-2 hover:bg-adm-hover ${focusCls}`}>
              <Info size={14} aria-hidden="true" />
            </button>
          </p>
        </div>""")
r("""            <span className="text-15 leading-[1.5] text-adm-ink-2">{r.stage.line}</span>""", """            <span className="text-[16px] leading-[1.6] text-adm-ink-2">{r.stage.line}</span>""")
r("""              <span className="text-15 font-normal text-adm-muted"> / 100</span>""", """              <span className="text-[16px] font-normal text-adm-muted"> / 100</span>""")
r("""      <p className="text-15 leading-[1.6] text-adm-ink-2">Well designed and simulated;""", """      <p className="text-[16px] leading-[1.6] text-adm-ink-2">Well designed and simulated;""")
r("""          <span key={s.id} aria-current={i === at ? 'step' : undefined} className={`text-12 leading-[1.3]""", """          <span key={s.id} aria-current={i === at ? 'step' : undefined} className={`text-[13px] leading-[1.3]""")

# Explain + AKP section before Tiles marker
r("""/* ----------------------------------------------------------------- Tiles */""", """/** How the real number is reached: weight × real score per dimension, largest first. */
function RealBreakdown({ r }: { r: Readiness }) {
  const rows = r.dimensions.map((d) => ({ d, pts: d.weight * d.real })).sort((a, b) => b.pts - a.pts || b.d.weight - a.d.weight)
  const sum = rows.reduce((t, x) => t + x.pts, 0)
  return (
    <div data-real-breakdown="" className="flex flex-col gap-20">
      <p className="text-[16px] leading-[1.6] text-adm-ink-2">
        Each dimension’s real score (0–100) times its weight. They add up to <b className="font-semibold text-adm-ink tabular-nums">{sum.toFixed(1)}</b>, shown rounded as <b className="font-semibold text-adm-ink tabular-nums">{r.real}</b>. Design maturity is the same sum over the design scores.
      </p>
      <table className="w-full text-left text-[15px]">
        <caption className="sr-only">Contribution of each dimension to real-market readiness</caption>
        <thead>
          <tr className="border-b border-adm-line">
            <th scope="col" className={`py-8 pr-8 ${label12} text-adm-muted`}>Dimension</th>
            <th scope="col" className={`px-8 py-8 text-right ${label12} text-adm-muted`}>Weight</th>
            <th scope="col" className={`px-8 py-8 text-right ${label12} text-adm-muted`}>Real</th>
            <th scope="col" className={`py-8 pl-8 text-right ${label12} text-adm-muted`}>Points</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ d, pts }) => (
            <tr key={d.id} data-contribution={d.id} className="border-b border-adm-line">
              <th scope="row" className="py-10 pr-8 font-normal">
                <span className="flex items-center gap-10 text-adm-ink"><DimIcon id={d.id} size="sm" />{d.name}</span>
              </th>
              <td className="px-8 py-10 text-right text-adm-ink-2">{Math.round(d.weight * 100)}%</td>
              <td className="px-8 py-10 text-right text-adm-ink-2">{d.real}</td>
              <td className="py-10 pl-8 text-right font-semibold text-adm-ink">{pts.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className="pt-12 font-semibold text-adm-ink">Total</th>
            <td className="px-8 pt-12 text-right text-adm-ink-2">100%</td>
            <td />
            <td className="pt-12 pl-8 text-right text-[18px] font-semibold text-adm-ink">{sum.toFixed(1)} → {r.real}</td>
          </tr>
        </tfoot>
      </table>
      <p className="text-[14px] leading-[1.5] text-adm-muted">The method is unchanged (model {READINESS_CONFIG.version}). Open a dimension below for its indicators.</p>
    </div>
  )
}

/* --------------------------------------------------------- AKP readiness */

const pct = (n: number, d: number) => (d > 0 ? Math.round((n / d) * 100) : 0)

/** One horizontal bar split into labelled parts. */
function SplitBar({ parts, label }: { parts: { label: string; value: number; color: string }[]; label: string }) {
  const total = parts.reduce((t, x) => t + x.value, 0)
  return (
    <div className="flex flex-col gap-10">
      <div role="img" aria-label={`${label}: ${parts.map((x) => `${x.label} ${fmt(x.value)}`).join(', ')}`} className="flex h-12 gap-2 overflow-hidden rounded-full bg-adm-line">
        {parts.map((x) => (x.value > 0 ? <span key={x.label} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${(x.value / Math.max(1, total)) * 100}%`, background: x.color }} /> : null))}
      </div>
      <ul className="flex flex-wrap gap-x-20 gap-y-6">
        {parts.map((x) => (
          <li key={x.label} className="flex items-center gap-8 text-[14px] text-adm-ink-2">
            <span aria-hidden="true" className="size-10 rounded-full" style={{ background: x.color }} />
            {x.label} <b className="font-semibold tabular-nums text-adm-ink">{fmt(x.value)}</b>
            <span className="tabular-nums text-adm-muted">{pct(x.value, total)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function tierParts(a: AkpReadiness) {
  return [
    { label: 'Core', value: a.tiers.core, color: 'var(--color-adm-s1)' },
    { label: 'Extended', value: a.tiers.extended, color: tint('var(--color-adm-s1)', 45) },
    { label: 'Dormant', value: a.tiers.dormant, color: 'var(--color-adm-axis)' },
  ]
}
function evidenceParts(a: AkpReadiness) {
  return [
    { label: 'Evidence-backed', value: a.evidence.backed, color: 'var(--color-adm-s3)' },
    { label: 'Practice-based', value: a.evidence.practice, color: 'var(--color-adm-s4)' },
    { label: 'Draft', value: a.evidence.draft, color: 'var(--color-adm-axis)' },
  ]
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
  return (
    <section aria-labelledby="akp-ready-h" data-akp-readiness="" className="flex flex-col gap-24 rounded-24 border border-adm-line bg-adm-surface p-20 lg:p-28">
      <div className="flex flex-wrap items-start justify-between gap-16">
        <div className="flex min-w-0 items-start gap-14">
          <DimIcon id="knowledge" />
          <div className="flex min-w-0 flex-col gap-4">
            <span className={`${label12} text-adm-muted`}>AKP 3.0 · AKP Explorer</span>
            <h2 id="akp-ready-h" className={READ.h2}>AKP readiness</h2>
            <p className="max-w-[60ch] text-[15px] leading-[1.55] text-adm-ink-2">The same score as the Knowledge base dimension below, read closely: counted once in the total ({Math.round(a.weight * 100)}%).</p>
          </div>
        </div>
        <div className="flex items-end gap-20">
          <div className="flex flex-col items-end gap-4">
            <span className={`${label12} text-adm-serious-ink`}>Real</span>
            <span className="text-[44px] font-semibold leading-none tabular-nums text-adm-ink" data-akp-real="">{a.real}</span>
          </div>
          <div className="flex flex-col items-end gap-4">
            <span className={`${label12} text-adm-muted`}>Design</span>
            <span className="text-[44px] font-semibold leading-none tabular-nums text-adm-ink-2" data-akp-built="">{a.built}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-24 lg:grid-cols-2 lg:gap-32">
        <div className="flex flex-col gap-10">
          <h3 className="text-[16px] font-semibold text-adm-ink">{fmt(a.total)} AKPs by tier</h3>
          <SplitBar label="AKPs by tier" parts={tierParts(a)} />
        </div>
        <div className="flex flex-col gap-10">
          <h3 className="text-[16px] font-semibold text-adm-ink">By evidence</h3>
          <SplitBar label="AKPs by evidence" parts={evidenceParts(a)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-12 lg:grid-cols-4">
        <AkpStat value={`${a.reviewedShare}%`} label="Core reviewed" note={`${fmt(a.reviewed)} of ${fmt(a.tiers.core)}`} />
        <AkpStat value={`${a.kit.ready}/${a.kit.of}`} label="StateFlips the core can fill" note="Script, voice, music and image" />
        <AkpStat value={`${a.plans.ready}/${a.plans.of}`} label="With a chapter plan" note="Sleep only" />
        <AkpStat value={fmt(a.orphans)} label="Orphans" note="No link in or out; dormant" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-12 border-t border-adm-line pt-16">
        <p className="text-[15px] leading-[1.5] text-adm-ink-2">
          Naming: <b className="font-semibold text-adm-ink tabular-nums">{pct(a.naming.compliant, a.total)}%</b> pass every rule ({fmt(a.naming.fixed)} names fixed). Biggest lift: <b className="font-semibold text-adm-ink">{a.raise[0].title.toLowerCase()}</b>, +{a.raise[0].points}.
        </p>
        <button type="button" data-open-akp="" onClick={onOpen} className={`inline-flex shrink-0 items-center gap-6 rounded-full border border-adm-line px-14 py-8 text-[15px] font-semibold text-adm-ink hover:bg-adm-hover ${focusCls}`}>
          Details <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}

function AkpDetail({ a }: { a: AkpReadiness }) {
  return (
    <div data-akp-detail="" className="flex flex-col gap-28">
      <div className="grid grid-cols-2 gap-12">
        <div className="flex flex-col gap-6 rounded-16 p-16" style={{ background: tint('var(--color-adm-s1)', 10) }}>
          <span className={`${label12} text-adm-muted`}>Real</span>
          <span className="text-40 font-semibold leading-none tabular-nums text-adm-ink">{a.real}</span>
        </div>
        <div className="flex flex-col gap-6 rounded-16 border border-adm-line p-16">
          <span className={`${label12} text-adm-muted`}>Design</span>
          <span className="text-40 font-semibold leading-none tabular-nums text-adm-ink">{a.built}</span>
        </div>
      </div>
      <p className="text-[16px] leading-[1.6] text-adm-ink-2">
        The Knowledge base dimension’s score, from the same indicators: real is review and evidence, design is the chapter kit, the health checks and what is not dormant. It weighs {Math.round(a.weight * 100)}% of the total and is counted there once.
      </p>
      <div className="flex flex-col gap-10">
        <h3 className={READ.eyebrow}>Tiers</h3>
        <SplitBar label="AKPs by tier" parts={tierParts(a)} />
      </div>
      <div className="flex flex-col gap-10">
        <h3 className={READ.eyebrow}>Evidence</h3>
        <SplitBar label="AKPs by evidence" parts={evidenceParts(a)} />
      </div>
      <dl className="flex flex-col">
        {[
          ['Core reviewed', `${a.reviewedShare}% · ${fmt(a.reviewed)} of ${fmt(a.tiers.core)}`],
          ['Naming compliance', `${pct(a.naming.compliant, a.total)}% · ${fmt(a.naming.fixed)} names fixed, ${fmt(a.naming.idsChanged)} ids changed`],
          ['Orphans', `${fmt(a.orphans)} with no link in or out, kept as dormant`],
          ['StateFlips the core can fill', `${a.kit.ready} of ${a.kit.of}: a script, voice, music and image AKP each`],
          ['Chapter-plan coverage', `${a.plans.ready} of ${a.plans.of}: only sleep names its AKPs chapter by chapter`],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col gap-2 border-b border-adm-line py-12 last:border-0">
            <dt className="text-[14px] text-adm-muted">{k}</dt>
            <dd className="text-[16px] text-adm-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-12">
        <h3 className={READ.eyebrow}>What raises it (knowledge-base points)</h3>
        <ul className="flex flex-col gap-10">
          {a.raise.map((x) => (
            <li key={x.title} className="flex items-start gap-12 rounded-16 border border-adm-line p-16">
              <span className="text-[24px] font-semibold leading-none tabular-nums text-adm-serious-ink">+{x.points}</span>
              <span className="flex min-w-0 flex-col gap-2">
                <span className="text-[16px] font-semibold text-adm-ink">{x.title}</span>
                <span className="text-[14px] leading-[1.5] text-adm-ink-2">{x.line}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap gap-8">
        <Link to="/admin/akp-3" className={`inline-flex items-center gap-6 rounded-full border border-adm-line px-14 py-8 text-[15px] font-semibold text-adm-ink hover:bg-adm-hover ${focusCls}`}>Open AKP 3.0 <ChevronRight size={16} aria-hidden="true" /></Link>
        <Link to="/admin/akp-explorer" className={`inline-flex items-center gap-6 rounded-full border border-adm-line px-14 py-8 text-[15px] font-semibold text-adm-ink hover:bg-adm-hover ${focusCls}`}>Open AKP Explorer <ChevronRight size={16} aria-hidden="true" /></Link>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- Tiles */""")
# Page
r("""  const r = useMemo(() => readiness(), [])
  const [open, setOpen] = useState<DimensionId | null>(null)
  const d = r.dimensions.find((x) => x.id === open)""", """  const r = useMemo(() => readiness(), [])
  const akp = useMemo(() => akpReadiness(), [])
  const [open, setOpen] = useState<DimensionId | 'akp' | 'real' | null>(null)
  const d = r.dimensions.find((x) => x.id === open)""")
r("""          <h1 className="text-32 font-semibold leading-[1.15] tracking-[-0.015em] text-adm-ink">Dashboard</h1>""", """          <h1 className={READ.h1}>Dashboard</h1>""")
r("""        <p className="text-15 leading-[1.5] text-adm-ink-2">The AI brain in one view""", """        <p className={READ.body}>The AI brain in one view""")
r("""      <Hero r={r} />
""", """      <Hero r={r} onExplain={() => setOpen('real')} />
      <AkpReadinessCard a={akp} onOpen={() => setOpen('akp')} />
""")
r("""      <DetailDrawer open={!!d} kicker={d ? `Weight ${Math.round(d.weight * 100)}%` : ''} title={d?.name ?? ''} onClose={() => setOpen(null)}>
        {d && <DimDetail d={d} />}
      </DetailDrawer>""", """      <DetailDrawer open={!!d} kicker={d ? `Weight ${Math.round(d.weight * 100)}%` : ''} title={d?.name ?? ''} icon={d ? <DimIcon id={d.id} size="md" /> : null} onClose={() => setOpen(null)}>
        {d && <DimDetail d={d} />}
      </DetailDrawer>
      <DetailDrawer open={open === 'akp'} kicker="AKP 3.0 · shares the Knowledge base score" title="AKP readiness" icon={<DimIcon id="knowledge" size="md" />} onClose={() => setOpen(null)}>
        <AkpDetail a={akp} />
      </DetailDrawer>
      <DetailDrawer open={open === 'real'} kicker="Real-market readiness" title={`How ${r.real} is reached`} icon={<DrawerMark />} onClose={() => setOpen(null)}>
        <RealBreakdown r={r} />
      </DetailDrawer>""")
r("""function DimIcon({ id, size = 'lg' }: { id: DimensionId; size?: 'lg' | 'sm' }) {
  const { color, Icon } = DIM_STYLE[id]
  const box = size === 'lg' ? 'size-44 rounded-12' : 'size-28 rounded-8'""", """function DimIcon({ id, size = 'lg' }: { id: DimensionId; size?: 'lg' | 'md' | 'sm' }) {
  const { color, Icon } = DIM_STYLE[id]
  const box = size === 'lg' ? 'size-44 rounded-12' : size === 'md' ? 'size-40 rounded-12' : 'size-28 rounded-8'""")
r("""      <Icon size={size === 'lg' ? 22 : 15} strokeWidth={2} />
    </span>
  )
}""", """      <Icon size={size === 'sm' ? 15 : 20} strokeWidth={2} />
    </span>
  )
}

/** The real score's mark in a drawer header. */
function DrawerMark() {
  return (
    <span aria-hidden="true" className="flex size-40 items-center justify-center rounded-12 text-white" style={{ background: 'var(--color-adm-s2)' }}>
      <Gauge2 size={20} strokeWidth={2} />
    </span>
  )
}""")
r("  Info,\n", "  Gauge as Gauge2,\n  Info,\n")
# sizes in tiles / sections
s = s.replace('<p className="text-15 leading-[1.5] text-adm-ink-2">', '<p className={READ.body}>')
s = s.replace('<span className="text-16 font-semibold leading-[1.25] text-adm-ink">{d.name}</span>', '<span className="text-[17px] font-semibold leading-[1.3] text-adm-ink">{d.name}</span>')
s = s.replace('<span className="line-clamp-2 text-13 leading-[1.4] text-adm-ink-2">{d.status}</span>', '<span className="text-[14px] leading-[1.45] text-adm-ink-2">{d.status}</span>')
open(p, 'w').write(s)
