import { ArrowRight, Heart } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { RELEASES } from '../../../versions/releases'
import { PageHeader } from '../../components/ui'
import { AKP3_PATH } from '../../data/akp3/akp3'
import { AKP3_ON } from '../../data/akp3/display'
import { FOUNDATION_REASONS, FOUNDATION_REASON_TEXT, FOUNDATION_SIZE, FUNCTIONS, akpSummary, akps, type FoundationReason } from '../../data/akps'
import { FUNCTION_CODE, FUNCTION_PLAIN, UNIVERSAL_FUNCTIONS } from '../../data/akpUniversal'
import { DetailDrawerProvider } from '../reports/DetailDrawer'
import { Mark } from './AkpGraph'
import { FAMILY_ICON, FAMILY_LOOK, FUNCTION_FAMILY } from './akpStyle'
import { AkpCatalogue } from './StateFlipsCatalogue'
import { AkpPipelineView, AkpTreeView } from './AkpTreeView'

/**
 * AKPs (U159, J215): the AKP catalogue on its own page. It used to sit as
 * the third inner tab of StateFlips, where the product owner could not find
 * it; AKPs are the main item of the AI brain, so they get their own rail
 * entry. The same component, so StateFlips' tab and this page never differ.
 *
 * U161 (J216): opens on one plain sentence and the families as icon tiles,
 * the same icons, colours and shapes as the graph legend below.
 */
export function AkpsPage() {
  const s = useMemo(() => akpSummary(), [])
  // U183 (staging only, RELEASES.akpUpdate; the imported data itself is on both sites since U184, akpImportData): ?view=tree or ?view=pipeline; the list stays the default.
  const [params] = useSearchParams()
  const view = RELEASES.akpUpdate ? params.get('view') : null
  // U181: the header speaks the universal language: four functions + Analysis, as proposal 2.0's "After".
  const byFn = useMemo(() => {
    const all = akps()
    return UNIVERSAL_FUNCTIONS.map((f) => ({ f, n: all.filter((a) => a.uFunction === f).length }))
  }, [])
  return (
    <DetailDrawerProvider>
      <div className="flex flex-col gap-20">
        <PageHeader
          title="AKPs"
          description={`The building blocks chapters are made from (atomic knowledge points): ${s.total.toLocaleString('en-US')} AKPs across wellness, product, business, brand and analysis, ${s.fromFile} from the business owner’s workbooks and ${s.drafted.toLocaleString('en-US')} drafted by us for review. Read one, edit it, link it, see how they relate in the graph, and download the catalogue as xlsx or CSV.`}
        />
        <section aria-label="The AKP functions" className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-16 lg:px-20" data-akp-intro>
          <p className="max-w-[920px] text-19 font-semibold leading-snug text-adm-ink lg:text-[22px] lg:leading-[30px]">
            {s.total.toLocaleString('en-US')} building blocks in 4 functions plus Analysis: {s.fromFile} from your sheets, {s.drafted.toLocaleString('en-US')} drafted for your review, and the Foundation {FOUNDATION_SIZE.toLocaleString('en-US')} marked.
          </p>
          <ul className="grid min-w-0 grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {byFn.map(({ f, n }) => {
              const Icon = f === 'Wellness' ? Heart : FAMILY_ICON[FUNCTION_FAMILY[f]]
              return (
                <li key={f} className="flex min-w-0 items-center gap-10 rounded-8 border border-adm-line bg-adm-bg p-10" data-function={f}>
                  <span className="flex size-32 shrink-0 items-center justify-center rounded-full border border-adm-line bg-adm-surface text-adm-ink" aria-hidden="true">
                    <Icon size={16} strokeWidth={1.75} />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="flex items-center gap-4 text-13 font-semibold text-adm-ink">
                      <Mark look={FAMILY_LOOK[FUNCTION_FAMILY[f]]} size={10} />
                      {f} <span className="font-mono text-11 font-normal text-adm-ink-2">{FUNCTION_CODE[f]}</span>
                    </span>
                    <span className="text-12 tabular-nums text-adm-ink-2">
                      {n.toLocaleString('en-US')} · {FUNCTION_PLAIN[f]}
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
          {AKP3_ON && (
            <p className="text-13 text-adm-ink-2" data-akp3-note>
              Shown in <Link to={AKP3_PATH} className="font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink">AKP 3.0</Link>: the final ids and names (like WL-MET-PAM-012), each block marked core, extended or dormant, with its evidence level. The older ids sit in each block’s drawer.
            </p>
          )}
          <p className="text-13 text-adm-ink-2">Every block has a universal id: function, layer and number, like WL-MET-012 (Wellness, Method, 12th), with its old id shown beside it. Each sits in a dimension (a branch of its function, like Script or Music) and one layer: Outcome, Mechanism, Method, Technique or Skill; Analysis blocks are signals. Open any block below to read, edit or link it.</p>
        </section>
        {RELEASES.akpUpdate && <ViewToggle />}
        {view === 'tree' ? (
          <AkpTreeView />
        ) : view === 'pipeline' ? (
          <AkpPipelineView />
        ) : (
          <>
            <FoundationTile s={s} />
            <AkpCatalogue />
          </>
        )}
      </div>
    </DetailDrawerProvider>
  )
}

const VIEWS: [string, string][] = [['list', 'List'], ['tree', 'Tree'], ['pipeline', 'Media pipeline']]

/** List (default), Tree or Media pipeline (U183). */
function ViewToggle() {
  const [params, setParams] = useSearchParams()
  const current = params.get('view') ?? 'list'
  return (
    <div role="group" aria-label="View" className="flex w-fit max-w-full flex-wrap gap-4 rounded-12 border border-adm-line bg-adm-surface p-4" data-akp-view>
      {VIEWS.map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={current === v}
          onClick={() => {
            const next = new URLSearchParams(params)
            if (v === 'list') next.delete('view')
            else next.set('view', v)
            setParams(next, { replace: true })
          }}
          className={`rounded-8 px-12 py-6 text-13 font-medium ${current === v ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink hover:bg-adm-hover'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

const REASON_FILL: Record<FoundationReason, string> = { workbook: 'bg-adm-s1', function: 'bg-adm-s3', 'chapter-kit': 'bg-adm-s2', 'most-linked': 'bg-adm-s4' }
const FN_LABEL: Record<string, string> = { wellness: 'Wellness', product: 'Product', business: 'Business', brand: 'Brand', analysis: 'Analysis', identity: 'Identity' }

/** Foundation 1,000 (U162, J216): the fixed first thousand AKPs, why each is in, and how many are reviewed. */
function FoundationTile({ s }: { s: ReturnType<typeof akpSummary> }) {
  return (
    <section aria-label="Foundation 1,000" className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-16 lg:px-20" data-foundation-tile>
      <div className="flex flex-wrap items-baseline justify-between gap-8">
        <h2 className="text-16 font-semibold text-adm-ink">
          Foundation {s.foundation.toLocaleString('en-US')} · {s.foundationReviewed} reviewed
        </h2>
        <Link to="?set=foundation#akp-all" className="inline-flex items-center gap-4 text-12 font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink">
          Show only the foundation <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </div>
      <p className="max-w-[920px] text-13 text-adm-ink-2">
        The first thousand AKPs the knowledge base stands on, chosen by a fixed rule (the same thousand every time): every AKP from the business owner’s workbooks first, then enough drafted ones to keep every function in, then for every StateFlip a script, voice, music and image block so each can build a chapter, then the most-linked drafts that serve a StateFlip. None is reviewed yet; marking one reviewed in its drawer counts here.
      </p>
      <div className="flex h-12 min-w-0 overflow-hidden rounded-full bg-adm-hover" role="img" aria-label={FOUNDATION_REASONS.map((r) => `${FOUNDATION_REASON_TEXT[r]}: ${s.foundationByReason[r]}`).join(', ')}>
        {FOUNDATION_REASONS.map((r) => (
          <span key={r} className={REASON_FILL[r]} style={{ width: `${(s.foundationByReason[r] / Math.max(1, s.foundation)) * 100}%` }} />
        ))}
      </div>
      <dl className="grid min-w-0 grid-cols-2 gap-8 lg:grid-cols-4">
        {FOUNDATION_REASONS.map((r) => (
          <div key={r} className="flex min-w-0 flex-col gap-2 rounded-8 border border-adm-line bg-adm-bg p-10" data-reason={r}>
            <dt className="flex items-center gap-6 text-11 text-adm-ink-2">
              <span className={`size-8 shrink-0 rounded-2 ${REASON_FILL[r]}`} aria-hidden="true" />
              {FOUNDATION_REASON_TEXT[r]}
            </dt>
            <dd className="text-18 font-semibold tabular-nums text-adm-ink">{s.foundationByReason[r].toLocaleString('en-US')}</dd>
          </div>
        ))}
      </dl>
      <p className="text-12 text-adm-ink-2">
        By function: {FUNCTIONS.map((f) => `${FN_LABEL[f]} ${s.foundationByFunction[f]}`).join(' · ')}. In the xlsx download it is the sheet “Foundation 1000” and the column “foundation”.
      </p>
    </section>
  )
}
