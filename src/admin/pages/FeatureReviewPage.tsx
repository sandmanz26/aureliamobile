import { ArrowDown, ArrowRight, Hammer, RefreshCw, Scissors, Sparkles, Wrench } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Chip, DetailDrawer, DetailList, Disclosure, KeyFact, KeyFacts, Lead, ReadHeader, ReadPage, ScanList, Section } from '../components/read'
import { READ, type ChipTone } from '../components/read/type'
import {
  BAND_LABEL,
  FEATURES,
  INPUTS,
  KIND_LABEL,
  LIMITS,
  METRIC_LABEL,
  PERSONAS,
  PROCESS,
  RECOMMENDATIONS,
  ROUNDS,
  RUBRIC,
  band,
  cellScore,
  featureScore,
  personaScore,
  sortedRecommendations,
  targetOf,
  type Band,
  type Kind,
  type Priority,
  type Recommendation,
  type ReviewedFeature,
} from '../data/featureReview'

/**
 * Admin → Overview → Feature review (staging only, RELEASES.featureReview).
 * A simulated, iterative review of the consumer app's features against
 * persona set v5 and the AI brain's models. Data and scores in
 * data/featureReview.ts; every figure on the page is computed there.
 */

const BAND_CELL: Record<Band, string> = {
  strong: 'bg-adm-s3/25',
  mixed: 'bg-adm-s4/20',
  weak: 'bg-adm-s2/20',
}
const PRIORITY_TONE: Record<Priority, ChipTone> = { Must: 'accent', Should: 'warning', Could: 'neutral' }
const KIND_ICON: Record<Kind, ReactNode> = { improve: <Wrench size={18} />, build: <Hammer size={18} />, remove: <Scissors size={18} /> }
const pct = (x: number) => `${Math.round(x * 100)}%`
const pts = (r: [number, number]) => (r[0] === 0 ? `up to +${r[1]} pt${r[1] === 1 ? '' : 's'}` : r[0] === r[1] ? `+${r[0]} pts` : `+${r[0]} to ${r[1]} pts`)
const weeks = (r: [number, number]) => (r[0] === r[1] ? `${r[0]} week${r[0] === 1 ? '' : 's'}` : `${r[0]}–${r[1]} weeks`)
const personaName = (id: string) => PERSONAS.find((p) => p.id === id)!.name
const modelName = (id: string) => INPUTS.find((i) => i.id === id)!.name

function Cell({ score }: { score: number }) {
  return (
    <span className={`inline-flex h-32 w-full min-w-[48px] items-center justify-center rounded-8 text-[15px] font-semibold tabular-nums text-adm-ink ${BAND_CELL[band(score)]}`}>
      {score}
    </span>
  )
}

function ProcessDiagram() {
  return (
    <figure aria-label="How the research ran" className="flex min-w-0 flex-col gap-8">
      <ol className="flex min-w-0 flex-col items-stretch gap-4 lg:flex-row lg:items-center lg:gap-6">
        {PROCESS.map((s, i) => (
          <li key={s.id} className="flex min-w-0 flex-col items-stretch gap-4 lg:flex-1 lg:flex-row lg:items-center lg:gap-6">
            <div className={`flex min-w-0 flex-1 items-start gap-10 rounded-12 border p-12 ${s.id === 'iterate' ? 'border-adm-s1/50 bg-adm-s1/10' : 'border-adm-line bg-adm-surface'}`}>
              <span aria-hidden="true" className="flex size-28 shrink-0 items-center justify-center rounded-full bg-adm-hover text-[14px] font-semibold text-adm-ink">{i + 1}</span>
              <span className="flex min-w-0 flex-col gap-2">
                <span className="text-[16px] font-semibold leading-[1.35] text-adm-ink">{s.title}</span>
                <span className="text-[14px] leading-[1.45] text-adm-ink-2">{s.line}</span>
              </span>
            </div>
            {i < PROCESS.length - 1 && (
              <span aria-hidden="true" className="flex justify-center text-adm-muted">
                <ArrowDown size={18} className="lg:hidden" />
                <ArrowRight size={18} className="hidden lg:block" />
              </span>
            )}
          </li>
        ))}
      </ol>
      <figcaption className="flex items-center gap-6 text-[14px] leading-[1.5] text-adm-muted">
        <RefreshCw size={16} aria-hidden="true" className="shrink-0" />
        Round 2 fed the iterations back into the walkthroughs and re-scored every feature.
      </figcaption>
    </figure>
  )
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-12 gap-y-6 text-[14px] text-adm-ink-2">
      {(['strong', 'mixed', 'weak'] as Band[]).map((b) => (
        <span key={b} className="inline-flex items-center gap-6">
          <span aria-hidden="true" className={`size-14 rounded-4 ${BAND_CELL[b]}`} />
          {BAND_LABEL[b]}
        </span>
      ))}
    </div>
  )
}

function Matrix({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <>
      {/* Desktop: the heatmap as a table. */}
      <div className="hidden min-w-0 overflow-x-auto rounded-12 border border-adm-line bg-adm-surface lg:block">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Each feature scored per persona, 0 to 100</caption>
          <thead>
            <tr className="border-b border-adm-line">
              <th scope="col" className="px-12 py-10 text-[14px] font-semibold text-adm-ink-2">Feature</th>
              {PERSONAS.map((p) => (
                <th key={p.id} scope="col" className="px-6 py-10 text-center text-[13px] font-semibold leading-[1.3] text-adm-ink-2">{p.name}</th>
              ))}
              <th scope="col" className="px-12 py-10 text-center text-[14px] font-semibold text-adm-ink">All</th>
            </tr>
          </thead>
          <tbody>
            {FEATURES.map((f) => (
              <tr key={f.id} data-matrix-row={f.id} className="border-b border-adm-line last:border-0">
                <th scope="row" className="px-12 py-6 font-normal">
                  <button type="button" onClick={() => onOpen(f.id)} className="flex flex-col text-left hover:underline focus-visible:outline-2 focus-visible:outline-adm-accent">
                    <span className="text-[15px] font-semibold text-adm-ink">{f.name}</span>
                    <span className="text-[13px] text-adm-muted">{f.where}</span>
                  </button>
                </th>
                {PERSONAS.map((p) => (
                  <td key={p.id} className="px-6 py-6"><Cell score={cellScore(f, p.id)} /></td>
                ))}
                <td className="px-12 py-6"><Cell score={featureScore(f)} /></td>
              </tr>
            ))}
            <tr className="border-t-2 border-adm-line">
              <th scope="row" className="px-12 py-8 text-[15px] font-semibold text-adm-ink">How well the app serves them</th>
              {PERSONAS.map((p) => (
                <td key={p.id} className="px-6 py-8"><Cell score={personaScore(p.id)} /></td>
              ))}
              <td />
            </tr>
          </tbody>
        </table>
      </div>
      {/* Phone and tablet: one card per feature. */}
      <ul aria-label="Feature scores per persona" className="flex min-w-0 flex-col gap-8 lg:hidden">
        {FEATURES.map((f) => (
          <li key={f.id} data-matrix-card={f.id}>
            <button type="button" onClick={() => onOpen(f.id)} className={`${READ.card} flex w-full min-w-0 flex-col gap-10 p-12 text-left`}>
              <span className="flex items-start justify-between gap-12">
                <span className="flex min-w-0 flex-col">
                  <span className="text-[16px] font-semibold text-adm-ink">{f.name}</span>
                  <span className="text-[13px] text-adm-muted">{f.where}</span>
                </span>
                <span className="w-56 shrink-0"><Cell score={featureScore(f)} /></span>
              </span>
              <span className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                {PERSONAS.map((p) => (
                  <span key={p.id} className="flex min-w-0 items-center gap-6">
                    <span className="w-44 shrink-0"><Cell score={cellScore(f, p.id)} /></span>
                    <span className="min-w-0 text-[13px] leading-[1.3] text-adm-ink-2">{p.name}</span>
                  </span>
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

function FeatureDrawer({ f, onClose }: { f: ReviewedFeature | null; onClose: () => void }) {
  const r1 = f?.round1 ? featureScore(f, 1) : null
  return (
    <DetailDrawer open={!!f} title={f?.name ?? ''} kicker="Feature" icon={<Sparkles size={20} />} meta={f ? <Chip tone="info">{METRIC_LABEL[f.metric]}</Chip> : undefined} onClose={onClose}>
      {f && (
        <div className="flex flex-col gap-16">
          <DetailList
            rows={[
              { label: 'Where', value: f.where },
              { label: 'Score across personas', value: r1 !== null && r1 !== featureScore(f) ? `${featureScore(f)} (round 1: ${r1})` : `${featureScore(f)}` },
              ...RUBRIC.filter((d) => d.id !== 'need').map((d) => ({ label: d.label, value: `${f.rubric[d.id as Exclude<typeof d.id, 'need'>]} of 5 · ${d.question}` })),
              { label: 'Need fit per persona', value: PERSONAS.map((p) => `${p.name} ${f.need[p.id]}`).join(' · ') },
              ...(f.round1 ? [{ label: 'What round 2 changed', value: f.round1.why }] : []),
            ]}
          />
        </div>
      )}
    </DetailDrawer>
  )
}

function RecDrawer({ r, onClose }: { r: Recommendation | null; onClose: () => void }) {
  return (
    <DetailDrawer open={!!r} title={r?.title ?? ''} kicker={r ? KIND_LABEL[r.kind] : ''} icon={r ? KIND_ICON[r.kind] : undefined} meta={r ? <Chip tone={PRIORITY_TONE[r.priority]}>{r.priority}</Chip> : undefined} onClose={onClose}>
      {r && (
        <DetailList
          rows={[
            { label: 'Problem', value: r.problem },
            { label: 'Personas', value: r.personas.map(personaName).join(', ') },
            { label: 'Model signals', value: <ul className="flex flex-col gap-4">{r.signals.map((s) => <li key={s.model}><span className="font-semibold">{modelName(s.model)}:</span> {s.signal}</li>)}</ul> },
            { label: 'Expected impact', value: `${METRIC_LABEL[r.metric]} (target ${pct(targetOf(r.metric))}): ${pts(r.uplift)}, an assumption` },
            { label: 'Effort', value: weeks(r.effort) },
            { label: 'Dependency', value: r.dependency },
          ]}
        />
      )}
    </DetailDrawer>
  )
}

export function FeatureReviewPage() {
  const [featureId, setFeatureId] = useState<string | null>(null)
  const [recId, setRecId] = useState<string | null>(null)
  const needed = sortedRecommendations(['build', 'improve'])
  const must = RECOMMENDATIONS.filter((r) => r.priority === 'Must').length
  const feature = FEATURES.find((f) => f.id === featureId) ?? null
  const rec = RECOMMENDATIONS.find((r) => r.id === recId) ?? null

  return (
    <ReadPage>
      <ReadHeader
        title="Feature review"
        purpose="Every feature of the consumer app walked through by six personas from persona set v5, scored against the AI brain’s models in two rounds, and turned into what to build, improve or remove. Simulated: no real user scored anything."
        meta={<Chip tone="warning">Simulated</Chip>}
      />

      <KeyFacts>
        <KeyFact value={FEATURES.length} label="Features reviewed" />
        <KeyFact value={PERSONAS.length} label="Personas from set v5" />
        <KeyFact value={needed.length} label="Features needed" />
        <KeyFact value={must} label="Must-haves" />
      </KeyFacts>

      <Section id="behind" eyebrow="Behind the scenes" title="How the research ran" summary="Ten inputs, six persona walkthroughs per feature, one rubric, two rounds.">
        <ProcessDiagram />
        <div className="grid min-w-0 gap-8 lg:grid-cols-2">
          {ROUNDS.map((r) => (
            <div key={r.id} className={`${READ.card} flex min-w-0 flex-col gap-8`}>
              <h3 className={READ.h3}>{r.title}</h3>
              <p className="text-[15px] leading-[1.55] text-adm-ink-2">{r.how}</p>
              <ul className="flex list-disc flex-col gap-4 pl-20 text-[15px] leading-[1.5] text-adm-ink">
                {r.changes.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <Disclosure label="The inputs and the rubric" hint={`${INPUTS.length} inputs, ${RUBRIC.length} dimensions`}>
          <ul className="flex flex-col gap-8">
            {INPUTS.map((i) => (
              <li key={i.id} className="flex flex-col gap-2">
                <span className="text-[15px] font-semibold text-adm-ink">{i.name}</span>
                <span className="text-[14px] leading-[1.5] text-adm-ink-2">{i.used}</span>
              </li>
            ))}
          </ul>
          <ul className="flex flex-col gap-6 border-t border-adm-line pt-12">
            {RUBRIC.map((d) => (
              <li key={d.id} className="text-[14px] leading-[1.5] text-adm-ink-2">
                <span className="font-semibold text-adm-ink">{d.label}</span> ({pct(d.weight)} of a score): {d.question}
              </li>
            ))}
          </ul>
        </Disclosure>
        <div className={`${READ.card} flex flex-col gap-6`}>
          <h3 className={READ.h3}>Limits</h3>
          <ul className="flex list-disc flex-col gap-4 pl-20 text-[15px] leading-[1.5] text-adm-ink-2">
            {LIMITS.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </div>
      </Section>

      <Section id="matrix" eyebrow="Feature matrix" title="Each feature, per persona" summary="0 to 100 from the weighted rubric. Tap a feature for its scores and what round 2 changed.">
        <Legend />
        <Matrix onOpen={setFeatureId} />
      </Section>

      <Section id="needed" eyebrow="Recommendations" title="Features needed and why" summary="Must first. Each with its evidence, the funnel target it should move, effort and whether it waits on the backend.">
        <ScanList
          label="Features needed"
          onOpen={setRecId}
          items={needed.map((r) => ({
            id: r.id,
            title: r.title,
            lead: <Lead>{KIND_ICON[r.kind]}</Lead>,
            line: r.problem,
            chips: (
              <>
                <Chip tone={PRIORITY_TONE[r.priority]}>{r.priority}</Chip>
                <Chip tone="info">{METRIC_LABEL[r.metric]} {pts(r.uplift)}</Chip>
                <Chip>{weeks(r.effort)}</Chip>
                <Chip tone={r.backend ? 'warning' : 'good'} dashed={!r.backend}>{r.backend ? 'Needs backend' : 'No backend'}</Chip>
              </>
            ),
          }))}
        />
      </Section>

      <Section id="groups" eyebrow="Decision" title="Improve, build or remove" summary="The same recommendations, grouped by what they do to the app.">
        <div className="grid min-w-0 gap-8 lg:grid-cols-3">
          {(['improve', 'build', 'remove'] as Kind[]).map((k) => (
            <div key={k} className={`${READ.card} flex min-w-0 flex-col gap-10 p-12`}>
              <h3 className={`${READ.h3} flex items-center gap-8`}>{KIND_ICON[k]} {KIND_LABEL[k]}</h3>
              <ul className="flex flex-col gap-6">
                {sortedRecommendations([k]).map((r) => (
                  <li key={r.id}>
                    <button type="button" onClick={() => setRecId(r.id)} className="flex w-full items-start justify-between gap-8 rounded-8 px-4 py-4 text-left hover:bg-adm-hover">
                      <span className="text-[15px] leading-[1.45] text-adm-ink">{r.title}</span>
                      <Chip tone={PRIORITY_TONE[r.priority]}>{r.priority}</Chip>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <FeatureDrawer f={feature} onClose={() => setFeatureId(null)} />
      <RecDrawer r={rec} onClose={() => setRecId(null)} />
    </ReadPage>
  )
}
