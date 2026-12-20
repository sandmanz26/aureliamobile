import { ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Drawer } from '../../components/Drawer'
import { VersionTag } from '../../components/VersionTag'
import { Badge, inputClass } from '../../components/ui'
import {
  CATEGORIES, MAPPING_BY, ONBOARDING, SCRIPTS, SEGMENT_ORDER, SOURCE_FILE,
  audienceClusters, audienceSummary, audienceTree, scenarioLabel, type AudienceCluster,
} from '../../data/audienceCnn'
import { CULTURAL, DB, NOTES } from '../../data/generated/audienceSource'
import { FIVE_DIMENSIONS, type DimCode } from '../../data/dimensions'
import { IDENTITY_DIMENSIONS } from '../../data/personaIdentityV4'

const DIM_LABEL = Object.fromEntries(FIVE_DIMENSIONS.map((d) => [d.code, d.label])) as Record<DimCode, string>
const ID_NAME = Object.fromEntries(IDENTITY_DIMENSIONS.map((d) => [d.key, d.name])) as Record<string, string>
/** One tint per segment, so a segment reads the same in the tree and on a card. */
const SEG_TONE: Record<string, string> = {
  Demographics: 'bg-adm-s1', Behavior: 'bg-adm-s2', Interest: 'bg-adm-s3', Lifestyle: 'bg-adm-s4', Psychographics: 'bg-adm-s5',
}

const His = () => <Badge tone="info">his · from the sheet</Badge>
const Ours = () => <Badge tone="warning">{MAPPING_BY}</Badge>

type View = 'tree' | 'clusters' | 'onboarding' | 'more'
const VIEWS: { id: View; label: string }[] = [
  { id: 'tree', label: 'Tree' },
  { id: 'clusters', label: 'Clusters + mapping' },
  { id: 'onboarding', label: 'Onboarding & scripts' },
  { id: 'more', label: 'Other tabs' },
]

/**
 * Admin → Personas → Audience CNN (U194, J264): the business owner's
 * high-level view of our personas, from his workbook. His rows are labelled
 * his; the dimension, identity traits, business segment, v4 situations and
 * StateFlips each cluster maps to are ours, to review, and labelled so.
 */
export function AudienceCnnSection() {
  const s = useMemo(() => audienceSummary(), [])
  const [view, setView] = useState<View>('tree')
  const [open, setOpen] = useState<AudienceCluster | null>(null)
  return (
    <section id="audience-cnn" className="flex min-w-0 flex-col gap-20 rounded-16 border border-adm-line bg-adm-surface p-16 lg:p-24">
      <div className="flex flex-wrap items-start justify-between gap-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-8">
            <h2 className="text-20 font-semibold leading-[1.3] text-adm-ink">Audience CNN: the high-level view of our personas</h2>
            <VersionTag id="personas.audience" />
          </div>
          <p className="mt-8 max-w-[68ch] text-15 leading-[1.6] text-adm-ink-2">
            The business owner's workbook, sent 4 Dec ("check tab PersonalCluster here"). His structure: <strong>segments</strong> (who, by
            demographics, behaviour, interest, lifestyle, psychographics) → <strong>persona clusters</strong> → <strong>behavioural states</strong> →
            <strong> onboarding questions and scripts</strong>. The 1,000 made-up people further down are ours and stay as they are.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-6 text-12 text-adm-ink-2">
        <His /> rows, names, IDs and numbers copied from {SOURCE_FILE}
        <span className="mx-4 hidden sm:inline">·</span>
        <Ours /> dimension, identity traits, buyer, v4 situations, StateFlips
      </div>
      <dl className="grid grid-cols-2 gap-12 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ['Segments', '5', `${s.segmentTypes} types`],
          ['Persona clusters', String(s.clusters), `${s.rows} rows, ${s.duplicates} repeated`],
          ['Behavioural states', String(s.states), `for ${s.withStates} clusters`],
          ['Behaviour categories', String(s.categories), 'tab BS 2'],
          ['Onboarding questions', String(s.onboarding), `${s.scripts} script examples`],
          ['Mapped by us', `${s.withFlips}`, `clusters with a StateFlip; ${s.mappedToV4} with v4 people`],
        ].map(([k, v, note]) => (
          <div key={k} className="flex flex-col gap-4 rounded-12 bg-adm-hover/60 px-12 py-12">
            <dt className="text-11 text-adm-muted">{k}</dt>
            <dd className="text-17 font-semibold tabular-nums text-adm-ink">{v}</dd>
            <dd className="text-11 text-adm-muted">{note}</dd>
          </div>
        ))}
      </dl>
      <div role="tablist" aria-label="Audience CNN view" className="flex w-fit max-w-full flex-wrap gap-4 rounded-8 border border-adm-line p-4">
        {VIEWS.map((v) => (
          <button key={v.id} type="button" role="tab" aria-selected={view === v.id} onClick={() => setView(v.id)}
            className={`rounded-4 px-10 py-6 text-12 font-medium ${view === v.id ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}>
            {v.label}
          </button>
        ))}
      </div>
      {view === 'tree' && <SegmentTree onOpen={setOpen} />}
      {view === 'clusters' && <ClusterList onOpen={setOpen} summary={s} />}
      {view === 'onboarding' && <OnboardingView />}
      {view === 'more' && <MoreTabs />}
      <ClusterDrawer c={open} onClose={() => setOpen(null)} />
    </section>
  )
}

/* ------------------------------------------------------------------- Tree */

function SegmentTree({ onOpen }: { onOpen: (c: AudienceCluster) => void }) {
  const tree = useMemo(() => audienceTree(), [])
  return (
    <figure aria-label="Segments to persona clusters" className="rounded-12 border border-adm-line p-16 lg:p-20">
      <div className="mb-14 flex flex-wrap gap-x-16 gap-y-4 text-12 font-semibold tracking-[0.08em] text-adm-muted uppercase">
        <span>Audience</span><span>→ Segment</span><span>→ Type</span><span>→ Persona cluster</span><span>→ States</span>
      </div>
      <p className="inline-flex items-center gap-6 rounded-full border border-adm-line px-10 py-4 text-12 font-semibold text-adm-ink">
        <span className="size-8 rounded-full bg-adm-ink" aria-hidden /> Audience CNN
      </p>
      <ul className="ml-8 flex flex-col">
        {tree.map((seg) => (
          <li key={seg.segment} className="relative pt-10 pl-16 before:absolute before:top-[26px] before:left-0 before:h-px before:w-12 before:bg-adm-ink-2/40 after:absolute after:top-0 after:bottom-0 after:left-0 after:w-px after:bg-adm-ink-2/40 last:after:bottom-auto last:after:h-[26px]">
            <details className="group">
              <summary className="inline-flex max-w-full cursor-pointer list-none items-center gap-8 rounded-full border border-adm-line px-12 py-6 text-13 hover:border-adm-ink-2/60">
                <ChevronRight size={12} className="shrink-0 transition-transform group-open:rotate-90" aria-hidden />
                <span className={`size-8 shrink-0 rounded-full ${SEG_TONE[seg.segment]}`} aria-hidden />
                <span className="font-semibold text-adm-ink">{seg.segment}</span>
                <span className="text-adm-muted">{seg.types.length} types · {seg.types.reduce((k, t) => k + t.clusters.length, 0)} clusters</span>
              </summary>
              <ul className="ml-8 flex flex-col">
                {seg.types.map((t) => (
                  <li key={t.type} className="relative pt-10 pl-16 before:absolute before:top-[26px] before:left-0 before:h-px before:w-12 before:bg-adm-ink-2/40 after:absolute after:top-0 after:bottom-0 after:left-0 after:w-px after:bg-adm-ink-2/40 last:after:bottom-auto last:after:h-[26px]">
                    <details className="group/t">
                      <summary className="inline-flex max-w-full cursor-pointer list-none items-start gap-6 rounded-12 border border-adm-line bg-adm-hover/50 px-12 py-6 text-13 hover:border-adm-ink-2/60">
                        <ChevronRight size={12} className="mt-2 shrink-0 transition-transform group-open/t:rotate-90" aria-hidden />
                        <span className="min-w-0">
                          <span className="font-semibold text-adm-ink">{t.type}</span>
                          <span className="text-adm-muted"> · {t.clusters.length} {t.clusters.length === 1 ? 'cluster' : 'clusters'}{t.sheet ? ` · ${t.sheet.id}` : ''}</span>
                          {t.sheet && t.sheet.options.length > 0 && (
                            <span className="mt-2 block text-12 leading-[1.5] text-adm-ink-2">{t.sheet.options.map((o) => o.label).join(' · ')}</span>
                          )}
                        </span>
                      </summary>
                      <ul className="ml-8 flex flex-col">
                        {t.clusters.map((c) => (
                          <li key={c.name} className="relative pt-8 pl-16 before:absolute before:top-[22px] before:left-0 before:h-px before:w-12 before:bg-adm-ink-2/40 after:absolute after:top-0 after:bottom-0 after:left-0 after:w-px after:bg-adm-ink-2/40 last:after:bottom-auto last:after:h-[22px]">
                            <button type="button" onClick={() => onOpen(c)} title={c.description}
                              className="inline-flex max-w-full items-center gap-6 rounded-full border border-adm-line bg-adm-surface px-12 py-6 text-left text-13 hover:border-adm-ink-2/60">
                              <span className={`size-8 shrink-0 rounded-full ${SEG_TONE[c.segment]}`} aria-hidden />
                              <span className="min-w-0 font-medium text-adm-ink">{c.name}</span>
                              <span className="shrink-0 rounded-4 bg-adm-hover px-4 text-10 font-semibold text-adm-muted">{c.ours.dimension}</span>
                              {c.states.length > 0 && <span className="shrink-0 rounded-full bg-adm-hover px-6 text-11 text-adm-muted">{c.states.length} states</span>}
                            </button>
                          </li>
                        ))}
                        {t.clusters.length === 0 && <li className="pt-6 pl-16 text-11 text-adm-muted">No cluster in the sheet for this type yet.</li>}
                      </ul>
                    </details>
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ul>
      <figcaption className="mt-16 max-w-[68ch] text-13 leading-[1.5] text-adm-muted">
        Tap a segment, then a type, to unfold it; tap a cluster for its states and our mapping. The grey code on a cluster (MEN, EMO, REL, SPI, PHY) is our dimension, to review.
      </figcaption>
    </figure>
  )
}

/* --------------------------------------------------------------- Clusters */

function ClusterList({ onOpen, summary }: { onOpen: (c: AudienceCluster) => void; summary: ReturnType<typeof audienceSummary> }) {
  const all = useMemo(() => audienceClusters(), [])
  const [seg, setSeg] = useState('')
  const [dim, setDim] = useState('')
  const [q, setQ] = useState('')
  const [shown, setShown] = useState(24)
  const list = all.filter((c) => (!seg || c.segment === seg) && (!dim || c.ours.dimension === dim)
    && (!q || `${c.name} ${c.description} ${c.type}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-6 rounded-8 border border-dashed border-adm-line p-10 text-12 text-adm-ink-2">
        <p className="flex flex-wrap items-center gap-6"><Ours /> How we spread his 195 clusters, so far:</p>
        <p>By dimension: {FIVE_DIMENSIONS.map((d) => `${d.code} ${summary.byDimension.get(d.code) ?? 0}`).join(' · ')}</p>
        <p>By buyer: {(['B2C', 'B2B', 'B2B2C'] as const).map((b) => `${b} ${summary.byBusiness.get(b) ?? 0}`).join(' · ')}</p>
        <p className="text-11 text-adm-muted">Rules: a dimension and identity traits per Type, overridden by words in the cluster (sleep, grief, couple, purpose…); buyer B2B for work clusters, B2B2C for health conditions a clinic or insurer would offer; StateFlips by shared words with his states. A draft for him to correct.</p>
      </div>
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
        <select aria-label="Segment" className={inputClass} value={seg} onChange={(e) => { setSeg(e.target.value); setShown(24) }}>
          <option value="">All segments</option>
          {SEGMENT_ORDER.map((x) => <option key={x}>{x}</option>)}
        </select>
        <select aria-label="Dimension (ours)" className={inputClass} value={dim} onChange={(e) => { setDim(e.target.value); setShown(24) }}>
          <option value="">All dimensions (ours)</option>
          {FIVE_DIMENSIONS.map((d) => <option key={d.code} value={d.code}>{d.code} · {d.label}</option>)}
        </select>
        <input aria-label="Search clusters" placeholder="Search clusters" className={inputClass} value={q} onChange={(e) => { setQ(e.target.value); setShown(24) }} />
      </div>
      <p className="text-12 text-adm-muted">{list.length} clusters</p>
      <ul className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {list.slice(0, shown).map((c) => (
          <li key={c.name} className="min-w-0">
            <button type="button" onClick={() => onOpen(c)} className="flex h-full w-full min-w-0 flex-col gap-6 rounded-12 border border-adm-line p-12 text-left hover:bg-adm-hover/50">
              <span className="flex flex-wrap items-center gap-6 text-11 text-adm-muted">
                <span className={`size-8 rounded-full ${SEG_TONE[c.segment]}`} aria-hidden />
                {c.segment} · {c.type} · {c.ids.join(', ')}
              </span>
              <span className="text-14 font-semibold text-adm-ink">{c.name}</span>
              <span className="text-12 text-adm-ink-2">{c.description}</span>
              <span className="text-11 text-adm-muted">Entropy gain {c.entropy ?? '—'} · utility index {c.utility ?? '—'}{c.states.length ? ` · ${c.states.length} behavioural states` : ''}</span>
              <span className="mt-2 flex flex-wrap gap-4 border-t border-dashed border-adm-line pt-6 text-11 text-adm-ink-2">
                <span className="font-semibold text-adm-muted">Ours:</span>
                <span>{c.ours.dimension} {DIM_LABEL[c.ours.dimension]}</span>·<span>{c.ours.business}</span>
                {c.ours.flips[0] && <>·<span className="min-w-0">{c.ours.flips[0].id}</span></>}
                {c.ours.v4People > 0 && <>·<span>{c.ours.v4People} v4 people</span></>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {shown < list.length && (
        <button type="button" onClick={() => setShown((n) => n + 48)} className="w-fit rounded-8 border border-adm-line px-12 py-6 text-12 font-medium text-adm-ink hover:bg-adm-hover">
          Show more ({list.length - shown} left)
        </button>
      )}
    </div>
  )
}

function ClusterDrawer({ c, onClose }: { c: AudienceCluster | null; onClose: () => void }) {
  return (
    <Drawer open={!!c} title={c?.name ?? ''} kicker={c ? `${c.segment} · ${c.type} · ${c.ids.join(', ')}` : ''} onClose={onClose}>
      {c && (
        <div className="flex flex-col gap-16 text-13 text-adm-ink">
          <section className="flex flex-col gap-6">
            <His />
            <p>{c.description}</p>
            <p className="text-12 text-adm-muted">Entropy gain {c.entropy ?? '—'} · utility index {c.utility ?? '—'}{c.ids.length > 1 ? ` · the sheet lists this cluster ${c.ids.length} times (${c.ids.join(', ')})` : ''}</p>
          </section>
          <section className="flex flex-col gap-6">
            <h3 className="text-12 font-semibold tracking-wider text-adm-muted uppercase">Behavioural states (his)</h3>
            {c.states.length ? (
              <ul className="flex flex-col gap-6">
                {c.states.map((s) => (
                  <li key={s.id} className="rounded-8 bg-adm-hover/60 px-10 py-6">
                    <p className="font-medium">{s.name} <span className="text-11 text-adm-muted">{s.id} · {s.entropy} / {s.utility}</span></p>
                    <p className="text-12 text-adm-ink-2">{s.description}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-12 text-adm-muted">The Behavioral States tab has no states for this cluster yet (it covers 21 of 195).</p>}
          </section>
          <section className="flex flex-col gap-8 rounded-8 border border-dashed border-adm-line p-10">
            <Ours />
            <p><span className="text-adm-muted">Dimension: </span>{c.ours.dimension} · {DIM_LABEL[c.ours.dimension]}</p>
            <p><span className="text-adm-muted">Wellness Identity traits it reads: </span>{c.ours.identity.map((k) => ID_NAME[k]).join(', ')}</p>
            <p><span className="text-adm-muted">Business segment: </span>{c.ours.business}</p>
            <p>
              <span className="text-adm-muted">v4 personas: </span>
              {c.ours.scenarios.length ? `${c.ours.scenarios.map(scenarioLabel).join(', ')} (${c.ours.v4People} of 1,000)` : 'no matching life situation in set v4'}
            </p>
            <div>
              <span className="text-adm-muted">StateFlips: </span>
              {c.ours.flips.length
                ? c.ours.flips.map((f) => <span key={f.id} className="block">{f.id} · {f.title}</span>)
                : 'none found by shared words'}
              <Link to="/admin/stateflips" onClick={onClose} className="mt-4 block text-12 font-medium text-adm-accent underline">Open StateFlips</Link>
            </div>
          </section>
        </div>
      )}
    </Drawer>
  )
}

/* ------------------------------------------------------ Onboarding, other */

function OnboardingView() {
  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
      <section className="flex min-w-0 flex-col gap-8">
        <h3 className="flex flex-wrap items-center gap-6 text-13 font-semibold text-adm-ink">Onboarding flow (tab OnUsers) <His /></h3>
        <ol className="flex flex-col gap-6">
          {ONBOARDING.map((o) => (
            <li key={o.id} className="rounded-8 border border-adm-line px-10 py-8">
              <p className="text-11 text-adm-muted">{o.step}. {o.segment} · {o.type} · links to {o.connectedTo}</p>
              <p className="text-13 text-adm-ink">{o.prompt}</p>
              <p className="mt-4 flex flex-wrap gap-4">{o.options.map((x) => <span key={x} className="rounded-full bg-adm-hover px-8 py-2 text-11 text-adm-ink-2">{x}</span>)}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="flex min-w-0 flex-col gap-8">
        <h3 className="flex flex-wrap items-center gap-6 text-13 font-semibold text-adm-ink">Script targeting examples (tab OnScripts) <His /></h3>
        <ul className="flex flex-col gap-6">
          {SCRIPTS.map((x) => (
            <li key={x.id} className="rounded-8 border border-adm-line px-10 py-8">
              <p className="text-11 text-adm-muted">{x.id} · {x.segment} · {x.type}</p>
              <p className="text-13 text-adm-ink">{x.example}</p>
              <p className="text-12 text-adm-ink-2">{x.wellness}</p>
            </li>
          ))}
        </ul>
        <h3 className="mt-8 text-13 font-semibold text-adm-ink">Profile examples (tab DB)</h3>
        <ul className="flex flex-col gap-6">
          {DB.map((d) => (
            <li key={d.id} className="rounded-8 bg-adm-hover/60 px-10 py-8 text-12 text-adm-ink-2">
              <span className="font-medium text-adm-ink">{d.id} · {d.kind}: {d.value}</span> → {d.objectives}; {d.techniques}. Score {d.score}, {d.validated ? 'validated' : 'not validated'}. <span className="break-all">{d.impact}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function MoreTabs() {
  return (
    <div className="flex flex-col gap-12 text-12 text-adm-ink-2">
      <section className="flex flex-col gap-6">
        <h3 className="flex flex-wrap items-center gap-6 text-13 font-semibold text-adm-ink">50 behaviour categories (tab BS 2) <His /></h3>
        <p>How a person behaves in a session, across every cluster. Not linked to clusters in the sheet.</p>
        <ul className="flex flex-wrap gap-4">
          {CATEGORIES.map((x) => <li key={x.id} title={x.description} className="rounded-full border border-adm-line px-8 py-2 text-11 text-adm-ink">{x.name}</li>)}
        </ul>
      </section>
      <section className="flex flex-col gap-6">
        <h3 className="text-13 font-semibold text-adm-ink">Cultural profile fields (Segments tab, below the table)</h3>
        <p>{CULTURAL.map((x) => x.field).join(' · ')}</p>
      </section>
      <details className="rounded-8 border border-adm-line p-10">
        <summary className="cursor-pointer text-13 font-semibold text-adm-ink">His notes (tab notes, as written, partly Swedish)</summary>
        <ul className="mt-8 flex flex-col gap-2">
          {NOTES.map((n, i) => <li key={i} className="break-words">{n}</li>)}
        </ul>
      </details>
      <p className="text-11 text-adm-muted">GoldenChip is empty. Sheet9 holds one "Casual layer" example (Demographics → Age). Sheet7 lists 25 database fields for the segment types. All are in the generated data file.</p>
    </div>
  )
}
