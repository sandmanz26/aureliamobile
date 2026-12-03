import { ArrowDown, ArrowRight, ChevronRight } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { LINK_TEXT, akpByIdAny, akps } from '../../data/akps'
import { MEDIA_ORDER, PATH_LINK_RULE, SCRIPT_TO_MARKETING, brandPipeline, wellnessPipeline, type PipelineStep } from '../../data/akpImport'
import { akpTree } from '../../data/akpTree'
import { FUNCTION_CODE, FUNCTION_PLAIN, type UniversalFunction } from '../../data/akpUniversal'
import { useAkpEdits } from '../../data/akpEditsSync'
import { useDetail, type DetailItem } from '../reports/DetailDrawer'

/*
 * The AKP update (U183, J242). This view stays staging only behind RELEASES.akpUpdate; the imported data is on both sites (RELEASES.akpImportData, U184): the
 * Tree view and the Media pipeline view of /admin/akps. Both read akps(), so
 * the imported PathAtlas and Brand workbook AKPs are in them; a click opens
 * the AKP in the page's detail drawer.
 */

const n = (x: number) => x.toLocaleString('en-US')
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const FN_FILL: Record<UniversalFunction, string> = {
  Wellness: 'var(--color-adm-critical)',
  Product: 'var(--color-adm-s1)',
  Business: 'var(--color-adm-s4)',
  Brand: 'var(--color-adm-s3)',
  Analysis: 'var(--color-adm-gold)',
}

/* -------------------------------------------------------------- Drawer */

function akpDrawerItem(id: string): DetailItem {
  const a = akpByIdAny(id)
  if (!a) return { title: id, summary: 'This AKP is not in the catalogue.' }
  return {
    kicker: `${a.uId ?? a.id} · was ${a.legacyId ?? a.id} · ${a.uFunction ?? ''} · ${a.uDimension ?? ''}`,
    title: a.name,
    numbers: [
      { label: 'Layer', value: a.uLayer ?? '–' },
      { label: 'Media', value: a.media ? cap(a.media) : '–' },
      { label: 'Dimension', value: a.uDimension ?? '–' },
      { label: 'Status', value: a.status },
    ],
    extra: <AkpDrawerDetail id={id} />,
  }
}

function AkpDrawerDetail({ id }: { id: string }) {
  const open = useDetail()
  const a = akpByIdAny(id)
  if (!a) return null
  return (
    <div className="flex flex-col gap-10 text-12 text-adm-ink-2" data-akp-detail>
      {a.transition && <p className="rounded-8 bg-adm-bg p-8 text-13 text-adm-ink">{a.flipDomain === 'buyer' ? 'Buyer StateFlip state: ' : 'Transition: '}{a.transition}</p>}
      <p>{a.description || <span className="text-adm-muted">No description yet.</span>}</p>
      <p className="text-11">Causal role: {a.causalRole || '–'}</p>
      {a.signal && <p className="text-11">How its effect is measured: {a.signal}</p>}
      {a.links.length > 0 && (
        <ul className="flex flex-wrap gap-4" aria-label="Links">
          {a.links.map((l) => (
            <li key={`${l.type}-${l.to}`}>
              <button type="button" onClick={() => open(akpDrawerItem(l.to))} className="rounded-8 border border-adm-line px-6 py-2 text-11 text-adm-ink hover:bg-adm-hover">
                {LINK_TEXT[l.type]} {akpByIdAny(l.to)?.name ?? l.to}
              </button>
            </li>
          ))}
        </ul>
      )}
      {a.supersededBy?.length ? (
        <p className="text-11">
          Superseded draft: the business owner’s workbook covers it as{' '}
          {a.supersededBy.map((x, i) => (
            <button key={x} type="button" onClick={() => open(akpDrawerItem(x))} className="underline underline-offset-2 text-adm-ink">
              {i ? ', ' : ''}
              {akpByIdAny(x)?.legacyId ?? x}
            </button>
          ))}
          . Kept, not deleted.
        </p>
      ) : null}
      <p className="text-11">Source: {a.source} · status {a.status}. To edit it, find it in the List view.</p>
    </div>
  )
}

/* ---------------------------------------------------------------- Tree */

/** A collapsible node whose children render only once opened (Wellness alone has thousands of AKPs). */
function Node({ label, count, depth, children, color }: { label: ReactNode; count: number; depth: number; children: () => ReactNode; color?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="min-w-0" data-tree-depth={depth}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full min-w-0 items-center gap-6 rounded-8 px-6 py-4 text-left hover:bg-adm-hover ${depth === 0 ? 'text-14 font-semibold text-adm-ink' : 'text-13 text-adm-ink'}`}
      >
        <ChevronRight size={14} aria-hidden="true" className={`shrink-0 text-adm-muted transition-transform ${open ? 'rotate-90' : ''}`} />
        {color && <span className="size-8 shrink-0 rounded-full" style={{ background: color }} aria-hidden="true" />}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="shrink-0 text-12 tabular-nums text-adm-ink-2">{n(count)}</span>
      </button>
      {open && <ul className="ml-12 flex min-w-0 flex-col border-l border-adm-line pl-6">{children()}</ul>}
    </li>
  )
}

const PAGE = 40

function Leaves({ ids }: { ids: string[] }) {
  const open = useDetail()
  const [all, setAll] = useState(false)
  const shown = all ? ids : ids.slice(0, PAGE)
  return (
    <>
      {shown.map((id) => {
        const a = akpByIdAny(id)
        return (
          <li key={id} className="min-w-0">
            <button type="button" onClick={() => open(akpDrawerItem(id))} className="flex w-full min-w-0 items-baseline gap-8 rounded-8 px-6 py-2 text-left text-12 hover:bg-adm-hover" data-tree-akp={id}>
              <span className="shrink-0 font-mono text-11 text-adm-ink-2">{a?.uId ?? id}</span>
              <span className="min-w-0 truncate text-adm-ink">{a?.name ?? id}</span>
              {a?.status === 'superseded draft' && <span className="shrink-0 text-11 text-adm-ink-2">superseded</span>}
            </button>
          </li>
        )
      })}
      {ids.length > PAGE && !all && (
        <li>
          <button type="button" onClick={() => setAll(true)} className="px-6 py-2 text-12 font-medium text-adm-ink underline underline-offset-2">
            Show all {n(ids.length)}
          </button>
        </li>
      )}
    </>
  )
}

export function AkpTreeView() {
  const { edits } = useAkpEdits()
  const tree = useMemo(() => (edits ? akpTree(akps()) : []), [edits])
  return (
    <section aria-label="Knowledge tree" className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-16 lg:px-20" data-akp-tree>
      <div className="flex flex-col gap-4">
        <h2 className="text-16 font-semibold text-adm-ink">Knowledge tree</h2>
        <p className="max-w-[920px] text-13 text-adm-ink-2">Every AKP in its place: Function → Dimension → Layer → AKP, with the count at each branch. Open a branch to go down; open an AKP to read it. The view is staging only; the business owner’s PathAtlas and Brand & Marketing workbooks are imported on both sites (draft, U183, U184). Business’s dimensions are its models: B2C, B2B, B2B2C and Shared.</p>
      </div>
      <ul className="flex min-w-0 flex-col gap-2">
        {tree.map((f) => (
          <Node key={f.name} depth={0} count={f.n} color={FN_FILL[f.name]} label={<>{f.name} <span className="font-mono text-11 font-normal text-adm-ink-2">{FUNCTION_CODE[f.name]}</span> <span className="text-12 font-normal text-adm-ink-2">· {FUNCTION_PLAIN[f.name]}</span></>}>
            {() =>
              f.dims.map((d) => (
                <Node key={d.name} depth={1} count={d.n} label={d.subs.length ? <>{d.name} <span className="text-11 font-normal text-adm-ink-2">· {d.subs.slice(0, 4).map((x) => `${x.name} ${n(x.n)}`).join(' · ')}{d.subs.length > 4 ? ` · ${d.subs.length - 4} more` : ''}</span></> : d.name}>
                  {() =>
                    d.layers.map((l) => (
                      <Node key={l.layer} depth={2} count={l.ids.length} label={l.layer}>
                        {() => <Leaves ids={l.ids} />}
                      </Node>
                    ))
                  }
                </Node>
              ))
            }
          </Node>
        ))}
      </ul>
      <p className="text-12 text-adm-ink-2">{PATH_LINK_RULE}</p>
    </section>
  )
}

/* ------------------------------------------------------------ Pipeline */

function PipelineColumn({ title, purpose, color, steps, io }: { title: string; purpose: string; color: string; steps: PipelineStep[]; io: string }) {
  const open = useDetail()
  return (
    <div className="flex min-w-0 flex-col gap-8 rounded-12 border-t-4 bg-adm-hover p-12" style={{ borderTopColor: color }} data-pipeline={title}>
      <div className="flex flex-wrap items-baseline gap-8">
        <span className="text-14 font-semibold text-adm-ink">{title}</span>
        <span className="text-11 text-adm-ink-2">{purpose}</span>
      </div>
      <ol className="flex flex-col gap-6">
        {steps.map((s, i) => (
          <li key={s.media} className="flex min-w-0 flex-col gap-4">
            <div className="flex min-w-0 flex-col gap-4 rounded-8 border border-adm-line bg-adm-surface p-10">
              <div className="flex items-baseline gap-8">
                <span className="w-12 shrink-0 text-12 tabular-nums text-adm-muted">{i + 1}</span>
                <strong className="text-13 font-semibold text-adm-ink">{cap(s.media)}</strong>
                <span className="ml-auto text-12 tabular-nums text-adm-ink-2">{n(s.ids.length)} AKPs</span>
              </div>
              <p className="text-11 text-adm-ink-2">Fed by: {s.dimensions.slice(0, 5).map((d) => `${d.name} ${n(d.n)}`).join(' · ')}{s.dimensions.length > 5 ? ` · ${s.dimensions.length - 5} more` : ''}</p>
              <ul className="flex flex-wrap gap-4">
                {s.ids.slice(0, 4).map((id) => (
                  <li key={id}>
                    <button type="button" onClick={() => open(akpDrawerItem(id))} className="rounded-8 border border-adm-line px-6 py-2 text-11 text-adm-ink hover:bg-adm-hover">
                      {akpByIdAny(id)?.name ?? id}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            {i < steps.length - 1 && <ArrowDown size={14} className="self-center text-adm-muted" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <span className="text-11 text-adm-ink-2">{io}</span>
    </div>
  )
}

export function AkpPipelineView() {
  const { edits } = useAkpEdits()
  const { brand, wellness } = useMemo(() => {
    const all = edits ? akps() : []
    return { brand: brandPipeline(all), wellness: wellnessPipeline(all) }
  }, [edits])
  const p = SCRIPT_TO_MARKETING
  return (
    <section aria-label="Media pipelines" className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-16 lg:px-20" data-akp-pipeline>
      <div className="flex flex-col gap-4">
        <h2 className="text-16 font-semibold text-adm-ink">Media pipelines</h2>
        <p className="max-w-[920px] text-13 text-adm-ink-2">The same five steps, {MEDIA_ORDER.map(cap).join(' → ')}, twice: Wellness makes media for the product, Brand makes media for marketing. Each step lists the AKPs that feed it. Brand’s come from the business owner’s Brand & Marketing workbook (215 rows); which sheet feeds which step is our draft grouping (proposal 2.0, D9).</p>
      </div>
      <div className="grid min-w-0 gap-12 lg:grid-cols-2">
        <PipelineColumn title="Wellness" purpose="for the product" color={FN_FILL.Wellness} steps={wellness} io="In: a person + a StateFlip · Out: a chapter they play · read by their check-in" />
        <PipelineColumn title="Brand" purpose="for marketing" color={FN_FILL.Brand} steps={brand} io="In: an audience + a Buyer StateFlip · Out: a campaign piece · read by clicks, sign-ups, sales" />
      </div>
      <div className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-bg p-12" data-script-to-marketing>
        <h3 className="text-14 font-semibold text-adm-ink">From a wellness script to marketing ({p.type})</h3>
        <p className="text-12 text-adm-ink-2">His “copy paste” sheet ({n(p.rows)} rows) is a pipeline, not AKPs: it takes a finished wellness script and the chosen Brand AKPs as inputs and turns them into marketing pieces. Recorded as data only; nothing runs yet.</p>
        <ol className="flex flex-wrap items-center gap-6 text-12">
          {['Wellness script', ...p.cods.map((c) => c.name.replace(/^COD #\d+ — /, ''))].map((s, i, all) => (
            <li key={s} className="flex items-center gap-6">
              <span className="rounded-full border border-adm-line bg-adm-surface px-10 py-4 text-adm-ink">{s}</span>
              {i < all.length - 1 && <ArrowRight size={14} className="text-adm-muted" aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <p className="text-12 text-adm-ink-2">Out: {p.contentTypes.map((c) => c.type).join(' · ')}.</p>
      </div>
    </section>
  )
}
