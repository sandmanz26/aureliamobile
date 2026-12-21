/* ------------------------------------------------ Before → after, like-for-like (U205) */

type Mark = DiffMark | Tree21['mark']
const MARK_LABEL: Record<Mark, string> = { unchanged: 'unchanged', deeper: 'deeper', changed: 'changed', added: '+ added', draft: 'draft', empty: 'empty' }
const MARK_CLS: Record<Mark, string> = {
  unchanged: 'border-adm-line text-adm-muted',
  deeper: 'border-adm-good text-adm-good-ink',
  added: 'border-adm-good text-adm-good-ink',
  changed: 'border-adm-warning text-adm-serious-ink',
  draft: 'border-adm-warning text-adm-serious-ink',
  empty: 'border-dashed border-adm-ink-2 text-adm-muted',
}
const MarkTag = ({ m }: { m: Mark }) => <span className={`shrink-0 rounded-full border px-6 py-1 text-11 leading-none font-medium ${MARK_CLS[m]}`}>{MARK_LABEL[m]}</span>

const colHead = 'text-12 font-semibold tracking-wider text-adm-muted uppercase'
const cell = 'flex min-w-0 flex-col gap-8 rounded-12 border-t-4 bg-adm-hover p-12'

function Headline({ label, big, small }: { label: string; big: string; small: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <span className={colHead}>{label}</span>
      <span className="flex flex-wrap items-baseline gap-8"><span className="text-32 leading-none font-semibold tabular-nums text-adm-ink">{big}</span><span className="text-14 text-adm-ink-2">{small}</span></span>
    </div>
  )
}

function Chain({ items }: { items: { id: string; added: boolean }[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-6 text-12">
      {items.map((s, i) => (
        <li key={s.id} className="flex items-center gap-6">
          <span className={`rounded-full border px-10 py-4 text-adm-ink ${s.added ? 'border-adm-good bg-adm-surface font-semibold' : 'border-adm-line bg-adm-hover'}`}>{s.added ? `+ ${s.id}` : s.id}</span>
          {i < items.length - 1 && <ArrowRight size={14} className="text-adm-muted" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  )
}

function BeforeTree({ t }: { t: Tree }) {
  return (
    <div className={cell} style={{ borderTopColor: GROUP_FILL[t.fn] }}>
      <span className="flex flex-wrap items-baseline gap-8"><span className="text-14 font-semibold text-adm-ink">{t.name}</span><span className="text-12 text-adm-ink-2">{t.branches.length} branches</span></span>
      <ul className="flex flex-col gap-4 border-l-2 border-adm-line pl-10 text-12">
        {t.branches.map((b) => <li key={b.name} className="flex items-baseline gap-6"><span className="font-medium text-adm-ink">{b.name}</span><span className="tabular-nums text-adm-ink-2">{n(b.count ?? 0)}</span></li>)}
      </ul>
    </div>
  )
}

function AfterTree({ t }: { t: Tree21 }) {
  return (
    <div className={cell} style={{ borderTopColor: GROUP_FILL[t.fn] }} data-testid={`p21-after-${t.fn}`}>
      <span className="flex flex-wrap items-center gap-8"><span className="text-14 font-semibold text-adm-ink">{t.name}</span><span className="text-12 text-adm-ink-2">{t.branches.length} {t.fn === 'business' ? 'dimensions' : 'branches'}</span><MarkTag m={t.mark} /></span>
      {t.mark !== 'unchanged' && <span className="text-12 text-adm-ink-2">{t.note}</span>}
      <ul className={`flex flex-col gap-4 border-l-2 border-adm-line pl-10 text-12 ${t.fn === 'business' ? 'lg:grid lg:grid-cols-2 lg:gap-x-12' : ''}`}>
        {t.branches.map((b) => (
          <li key={b.name} className="flex min-w-0 flex-wrap items-baseline gap-x-6 gap-y-2">
            <span className="font-medium text-adm-ink">{b.name}</span>
            <span className="tabular-nums text-adm-ink-2">{n(b.count)}</span>
            {b.detail && <span className="text-adm-ink-2">· {b.detail}</span>}
            {b.mark === 'empty' && <MarkTag m="empty" />}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Analysis({ signals, identity, after }: { signals: number; identity: number; after?: boolean }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-8 rounded-12 border-l-4 bg-adm-hover px-12 py-10 text-12" style={{ borderLeftColor: GROUP_FILL.analysis }}>
      <strong className="font-semibold text-adm-ink">Analysis</strong>
      <span className="text-adm-ink-2">math for all four · signals {n(signals)} · person context {n(identity)}</span>
      {after && <MarkTag m="unchanged" />}
    </div>
  )
}

/** Before → after in one frame: the same headline, level chain, four trees and Analysis, row against row. */
function Compare21() {
  const before = structureHeadline()
  const bt = trees()
  const after = structure21()
  const all = baseAkps()
  const signals = all.filter((a) => a.family === 'analysis').length
  const identity = all.filter((a) => a.family === 'identity').length
  const beforeChain = LEVELS.map((l) => ({ id: l.id, added: false }))
  const afterTree = (fn: string) => after.trees.find((t) => t.fn === fn)!
  return (
    <section id="p21-compare" aria-label="Before → after" className="flex min-w-0 flex-col gap-12" data-testid="p21-compare">
      <H2>Before → after</H2>
      <p className="text-13 text-adm-ink-2">
        {after.sum.beforeDims} dimensions − Business’s {after.sum.bizBefore} branches + {after.sum.bizAfter} drafted Business dimensions = {after.sum.dims}. Wellness gains a level; Product, Brand and Analysis are unchanged.
      </p>
      {/* Phone: BEFORE folds to its one line, AFTER in full. */}
      <details className="group/b min-w-0 rounded-16 border border-adm-line bg-adm-hover lg:hidden" data-testid="p21-before-mobile">
        <summary className="flex min-h-48 cursor-pointer list-none items-center gap-8 px-16 py-10 text-13">
          <span className={`${colHead} shrink-0`}>Before · 2.0</span>
          <span className="min-w-0 flex-1 truncate text-adm-ink-2">{before.big} {before.small}</span>
          <span className="shrink-0 font-medium text-adm-ink underline underline-offset-2 group-open/b:hidden">show</span>
          <span className="hidden shrink-0 font-medium text-adm-ink underline underline-offset-2 group-open/b:inline">hide</span>
        </summary>
        <div className="px-16 pb-16"><Proposal2Structure /></div>
      </details>
      <div className="flex min-w-0 flex-col gap-10 rounded-16 border border-adm-ink-2 bg-adm-surface p-16 lg:hidden" data-testid="p21-after">
        <Headline label="After · 2.1" big={after.headline.big} small={after.headline.small} />
        <Chain items={LEVELS_21} />
        {after.trees.map((t) => <AfterTree key={t.fn} t={t} />)}
        <Analysis signals={signals} identity={identity} after />
      </div>
      {/* Desktop: one grid, so each BEFORE row sits level with its AFTER row. */}
      <div className="hidden min-w-0 grid-cols-2 gap-x-16 gap-y-10 rounded-16 border border-adm-line bg-adm-surface p-20 lg:grid" data-testid="p21-compare-desktop">
        <Headline label="Before · 2.0" big={before.big} small={before.small} />
        <Headline label="After · 2.1" big={after.headline.big} small={after.headline.small} />
        <Chain items={beforeChain} />
        <Chain items={LEVELS_21} />
        {bt.map((t) => [<BeforeTree key={`b-${t.fn}`} t={t} />, <AfterTree key={`a-${t.fn}`} t={afterTree(t.fn)} />])}
        <Analysis signals={signals} identity={identity} />
        <Analysis signals={signals} identity={identity} after />
      </div>
      <p className="text-13 text-adm-ink-2">Before is 2.0’s after (<Link className={link} to="/admin/akp-proposal-2">AKP proposal 2.0</Link>). Person context stays under Analysis, as in 2.0. The detail of each change is below.</p>
    </section>
  )
}

