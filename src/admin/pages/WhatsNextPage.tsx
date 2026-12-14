import { Check, Copy, Compass, FileText } from 'lucide-react'
import { useState } from 'react'
import { Chip, DetailDrawer, DetailList, Disclosure, KeyFact, KeyFacts, ReadHeader, ReadPage, Section } from '../components/read'
import { READ, type ChipTone } from '../components/read/type'
import { FeatureLoopReport } from '../components/FeatureLoopReport'
import { ShippedReport } from '../components/ShippedReport'
import { RELEASES } from '../../versions/releases'
import { goal } from '../data/productGoals'
import {
  CAPABILITIES,
  COMPETITORS,
  HORIZONS,
  KIND_LABEL,
  LEVEL_LABEL,
  MATRIX_ROWS,
  METRIC_LABEL,
  NEXT_FEATURES,
  NEXT_WAVE_FEATURES,
  PARITY,
  PERSONAS,
  SCRIPT_KIND_LABEL,
  WHITESPACE,
  internalFindings,
  scriptIdeas,
  strongCount,
  type Horizon,
  type Level,
  type NextFeature,
  type ScriptIdea,
} from '../data/whatsNext'

/**
 * Admin → Overview → What's next (staging only, RELEASES.whatsNext).
 * Internal findings, a competitor scan, the prioritised next features and
 * draft scripts built from the AI brain. Data in data/whatsNext.ts.
 */

const LEVEL_CELL: Record<Level, string> = { 2: 'bg-adm-s3/30', 1: 'bg-adm-s4/20', 0: 'bg-adm-hover' }
const HORIZON_TONE: Record<Horizon, ChipTone> = { Now: 'accent', Next: 'warning', Later: 'neutral' }
const weeks = (r: [number, number]) => (r[0] === r[1] ? `${r[0]} weeks` : `${r[0]}–${r[1]} weeks`)
const pts = (r: [number, number]) => `+${r[0]} to ${r[1]} pts`
const personaName = (id: string) => PERSONAS.find((p) => p.id === id)!.name
const ALL_FEATURES = [...NEXT_FEATURES, ...NEXT_WAVE_FEATURES]
const featureTitle = (id: string) => ALL_FEATURES.find((f) => f.id === id)!.title

function LevelCell({ level }: { level: Level }) {
  return (
    <span title={LEVEL_LABEL[level]} className={`inline-flex h-28 w-full min-w-[40px] items-center justify-center rounded-8 text-[13px] font-semibold text-adm-ink ${LEVEL_CELL[level]}`}>
      {LEVEL_LABEL[level]}
    </span>
  )
}

function Matrix({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <>
      <div className="hidden min-w-0 overflow-x-auto rounded-12 border border-adm-line bg-adm-surface lg:block">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Capabilities per product: none, partial or strong</caption>
          <thead>
            <tr className="border-b border-adm-line">
              <th scope="col" className="px-12 py-10 text-[14px] font-semibold text-adm-ink-2">Product</th>
              {CAPABILITIES.map((c) => (
                <th key={c.id} scope="col" className="px-4 py-10 text-center text-[13px] font-semibold leading-[1.3] text-adm-ink-2">{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MATRIX_ROWS.map((r) => (
              <tr key={r.id} data-matrix-row={r.id} className={`border-b border-adm-line last:border-0 ${r.id === 'aurelia' ? 'bg-adm-s1/5' : ''}`}>
                <th scope="row" className="px-12 py-6 font-normal">
                  {r.id === 'aurelia' ? (
                    <span className="text-[15px] font-semibold text-adm-ink">Aurelia <span className="text-[13px] font-normal text-adm-muted">(as designed)</span></span>
                  ) : (
                    <button type="button" onClick={() => onOpen(r.id)} className="text-left text-[15px] font-semibold text-adm-ink hover:underline focus-visible:outline-2 focus-visible:outline-adm-accent">{r.name}</button>
                  )}
                </th>
                {CAPABILITIES.map((c) => (
                  <td key={c.id} className="px-4 py-6"><LevelCell level={PARITY[r.id][c.id]} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul aria-label="Capabilities per product" className="flex min-w-0 flex-col gap-8 lg:hidden">
        {MATRIX_ROWS.map((r) => (
          <li key={r.id} data-matrix-card={r.id}>
            <button type="button" disabled={r.id === 'aurelia'} onClick={() => onOpen(r.id)} className={`${READ.card} flex w-full min-w-0 flex-col gap-10 p-12 text-left`}>
              <span className="text-[16px] font-semibold text-adm-ink">{r.id === 'aurelia' ? 'Aurelia (as designed)' : r.name}</span>
              <span className="grid grid-cols-2 gap-6">
                {CAPABILITIES.map((c) => (
                  <span key={c.id} className="flex min-w-0 items-center gap-6">
                    <span className="w-64 shrink-0"><LevelCell level={PARITY[r.id][c.id]} /></span>
                    <span className="min-w-0 text-[13px] leading-[1.3] text-adm-ink-2">{c.label}</span>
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

function CompetitorDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const c = COMPETITORS.find((x) => x.id === id) ?? null
  return (
    <DetailDrawer open={!!c} title={c?.name ?? ''} kicker={c ? KIND_LABEL[c.kind] : ''} icon={<Compass size={20} />} onClose={onClose}>
      {c && (
        <DetailList
          rows={[
            { label: 'Key features', value: c.features.join(' · ') },
            { label: 'Personalisation', value: c.personalisation },
            { label: 'Pricing', value: c.pricing },
            { label: 'Users praise', value: c.praise },
            { label: 'Users complain', value: c.complaints },
            { label: 'What we can borrow', value: c.borrow },
            { label: 'Where Aurelia can win', value: c.win },
            { label: 'Sources', value: <ul className="flex flex-col gap-4">{c.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-adm-info-ink underline">{s.label}</a></li>)}</ul> },
          ]}
        />
      )}
    </DetailDrawer>
  )
}

const Bullets = ({ items }: { items: string[] }) => (
  <ul className="flex list-disc flex-col gap-4 pl-18">{items.map((i) => <li key={i}>{i}</li>)}</ul>
)

function FeatureDrawer({ f, onClose }: { f: NextFeature | null; onClose: () => void }) {
  return (
    <DetailDrawer open={!!f} title={f?.title ?? ''} kicker="Feature spec" icon={<FileText size={20} />} meta={f ? <Chip tone={HORIZON_TONE[f.horizon]}>{f.horizon}</Chip> : undefined} onClose={onClose}>
      {f && (
        <DetailList
          rows={[
            { label: 'Problem', value: f.problem },
            { label: 'Evidence, ours', value: <Bullets items={f.evidence.internal} /> },
            { label: 'Evidence, competitors', value: <Bullets items={f.evidence.competitor} /> },
            { label: 'For', value: f.personas.map(personaName).join(', ') },
            { label: 'User stories', value: <Bullets items={f.stories} /> },
            { label: 'Flow', value: <ol className="flex list-decimal flex-col gap-4 pl-18">{f.flow.map((s) => <li key={s}>{s}</li>)}</ol> },
            { label: 'Key screens', value: <ul className="flex flex-col gap-4">{f.screens.map((s) => <li key={s.name}><span className="font-semibold">{s.name}:</span> {s.what}</li>)}</ul> },
            { label: 'Done when', value: <Bullets items={f.acceptance} /> },
            { label: 'Metric', value: `${f.loop.metrics.map((m) => METRIC_LABEL[m]).join(', ')}. Done when: ${f.loop.doneWhen}. Raises simulation quality through ${f.qualityLever.toLowerCase()}.` },
            { label: 'Dependency', value: f.dependency },
            { label: 'Effort', value: weeks(f.effort) },
            { label: 'Risks', value: <Bullets items={f.risks} /> },
            { label: 'What competitors do', value: f.competitors },
          ]}
        />
      )}
    </DetailDrawer>
  )
}

function ScriptCard({ s }: { s: ScriptIdea }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${s.title} (draft)\nAKPs: ${s.akps.join(', ')}\n${s.media.length ? `Media: ${s.media.join('; ')}\n` : ''}\n${s.text}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }
  return (
    <li className={`${READ.card} flex min-w-0 flex-col gap-10 p-12`}>
      <div className="flex items-start justify-between gap-8">
        <div className="flex min-w-0 flex-col gap-4">
          <span className="flex flex-wrap gap-6"><Chip tone="warning">Draft</Chip><Chip>{SCRIPT_KIND_LABEL[s.kind]}</Chip></span>
          <h3 className="text-[16px] font-semibold leading-[1.35] text-adm-ink">{s.title}</h3>
          <span className="text-[13px] text-adm-muted">For: {featureTitle(s.feature)}</span>
        </div>
        <button type="button" onClick={copy} aria-label={`Copy ${s.title}`} className="inline-flex shrink-0 items-center gap-6 rounded-8 border border-adm-line px-10 py-6 text-[14px] font-semibold text-adm-ink hover:bg-adm-hover">
          {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="min-w-0 whitespace-pre-wrap rounded-8 bg-adm-hover p-10 font-sans text-[14px] leading-[1.55] text-adm-ink">{s.text}</pre>
      <p className="text-[13px] leading-[1.5] text-adm-muted">
        AKPs: {s.akps.join(', ')}{s.media.length ? ` · ${s.media.join(' · ')}` : ''}
      </p>
      {s.review && <p className="text-[14px] leading-[1.5] text-adm-ink-2"><span className="font-semibold">Content review:</span> {s.review}</p>}
    </li>
  )
}

export function WhatsNextPage() {
  const [featureId, setFeatureId] = useState<string | null>(null)
  const [compId, setCompId] = useState<string | null>(null)
  const findings = internalFindings()
  const scripts = scriptIdeas()
  const feature = ALL_FEATURES.find((f) => f.id === featureId) ?? null
  const nowCount = NEXT_FEATURES.filter((f) => f.horizon === 'Now').length

  return (
    <ReadPage>
      <ReadHeader
        title="What’s next"
        purpose="What to build next and why: our own models and simulations, a scan of twelve competitors, seven features specified in detail, and draft scripts built from the AI brain. Internal figures are simulated; competitor facts are from public listings and press, December 2026."
        meta={<Chip tone="warning">Research</Chip>}
      />

      <div className={`${READ.card} flex flex-col gap-8 p-16`}>
        <h2 className={READ.h3}>In one paragraph</h2>
        <p className={READ.body}>
          The AI brain thinks well and ships nothing yet. Competitors split into libraries that plan but do not make, AI apps that make but do not plan, and wearables that read the night and stop at a score.
          Aurelia’s opening is the gap between them: a chapter made for one person’s state, as one step of a plan, that changes after every check-in.
          Build the first real chapter, the safety route and better StateFlip matching now; proactive chat, a check-in that steers and flexible pacing next; the monthly recap later.
        </p>
      </div>

      <ShippedReport />

      <KeyFacts>
        {findings.slice(0, 2).map((f) => <KeyFact key={f.id} value={f.value} label={f.id === 'readiness' ? 'Thinking / production readiness' : 'Simulation quality'} />)}
        <KeyFact value={COMPETITORS.length} label="Competitors scanned" />
        <KeyFact value={`${NEXT_FEATURES.length} + ${NEXT_WAVE_FEATURES.length}`} label={`Approved (${nowCount} now) + next wave`} />
      </KeyFacts>

      <Section id="internal" eyebrow="Internal analysis" title="What our own data says" summary="Read live from the readiness, simulation-quality, feature-review and chapter models.">
        <ul className="grid min-w-0 gap-8 lg:grid-cols-2">
          {findings.map((f) => (
            <li key={f.id} className={`${READ.card} flex min-w-0 flex-col gap-6 p-12`}>
              <span className="flex items-baseline justify-between gap-8">
                <span className="text-[16px] font-semibold leading-[1.35] text-adm-ink">{f.title}</span>
                <span className="shrink-0 text-[18px] font-semibold tabular-nums text-adm-ink">{f.value}</span>
              </span>
              <span className="text-[14px] leading-[1.5] text-adm-ink-2">{f.line}</span>
              <span className="text-[13px] text-adm-muted">{f.source}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="competitors" eyebrow="Competitors" title="Feature parity" summary="Eight capabilities that decide the first month. Aurelia is scored as designed, not as live. Tap a product for its features, pricing, what users say and sources.">
        <div className="flex flex-wrap items-center gap-x-12 gap-y-6 text-[14px] text-adm-ink-2">
          {([2, 1, 0] as Level[]).map((l) => (
            <span key={l} className="inline-flex items-center gap-6"><span aria-hidden="true" className={`size-14 rounded-4 ${LEVEL_CELL[l]}`} />{LEVEL_LABEL[l]}</span>
          ))}
        </div>
        <Matrix onOpen={setCompId} />
      </Section>

      <Section id="whitespace" eyebrow="Whitespace" title="Where nobody is strong yet" summary="The gaps the matrix shows, and why they suit Aurelia.">
        <ul className="grid min-w-0 gap-8 lg:grid-cols-2">
          {WHITESPACE.map((w) => (
            <li key={w.id} className={`${READ.card} flex min-w-0 flex-col gap-6 p-12`}>
              <span className="text-[16px] font-semibold text-adm-ink">{w.title}</span>
              <span className="text-[14px] leading-[1.5] text-adm-ink-2">{w.line}</span>
              <span className="flex flex-wrap gap-6">
                {w.capabilities.map((c) => <Chip key={c}>{CAPABILITIES.find((x) => x.id === c)!.label}: {strongCount(c)} strong</Chip>)}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="features" eyebrow="What’s next" title="Seven features, in order" summary="Each opens its full spec: problem, evidence, stories, flow, screens, acceptance criteria, metric, dependency, effort and risks.">
        <div className="grid min-w-0 gap-12 lg:grid-cols-3">
          {HORIZONS.map((h) => (
            <div key={h} className="flex min-w-0 flex-col gap-8">
              <h3 className={`${READ.h3} flex items-center gap-8`}>{h}</h3>
              <ul className="flex flex-col gap-8">
                {NEXT_FEATURES.filter((f) => f.horizon === h).map((f) => (
                  <li key={f.id}>
                    <button type="button" onClick={() => setFeatureId(f.id)} className={`${READ.card} flex w-full min-w-0 flex-col gap-8 p-12 text-left hover:bg-adm-hover`}>
                      <span className="text-[16px] font-semibold leading-[1.35] text-adm-ink">{f.title}</span>
                      <span className="text-[14px] leading-[1.5] text-adm-ink-2">{f.oneLine}</span>
                      <span className="flex flex-wrap gap-6">
                        <Chip tone="info">{METRIC_LABEL[f.metric]}{goal(f.metric).unit === 'share' ? ` ${pts(f.uplift)}` : ''}</Chip>
                        <Chip>{weeks(f.effort)}</Chip>
                        <Chip tone={f.backend ? 'warning' : 'good'} dashed={!f.backend}>{f.backend ? 'Needs backend' : 'No backend'}</Chip>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="next-wave" eyebrow="Next wave · proposed" title="Five strategic candidates" summary="Proposed next-wave features following the approved baseline: Path vs Quick Relief routing, 3-layer outcome triangulation, personal causal memory, AKP media caching economics and the live pilot AI Judge loop. Tap any card for its full spec.">
        <ul className="grid min-w-0 gap-10 lg:grid-cols-2">
          {NEXT_WAVE_FEATURES.map((f) => (
            <li key={f.id} data-next-wave-feature={f.id}>
              <button type="button" onClick={() => setFeatureId(f.id)} className={`${READ.card} flex h-full w-full min-w-0 flex-col justify-between gap-10 p-14 text-left hover:bg-adm-hover`}>
                <div className="flex min-w-0 flex-col gap-6">
                  <span className="flex flex-wrap items-center gap-6">
                    <Chip tone="warning">Proposed</Chip>
                    <Chip tone={HORIZON_TONE[f.horizon]}>{f.horizon}</Chip>
                  </span>
                  <span className="text-[16px] font-semibold leading-[1.35] text-adm-ink">{f.title}</span>
                  <span className="text-[14px] leading-[1.5] text-adm-ink-2">{f.oneLine}</span>
                </div>
                <span className="flex flex-wrap gap-6">
                  <Chip tone="info">{METRIC_LABEL[f.metric]}{goal(f.metric).unit === 'share' ? ` ${pts(f.uplift)}` : ''}</Chip>
                  <Chip>{weeks(f.effort)}</Chip>
                  <Chip tone={f.backend ? 'warning' : 'good'} dashed={!f.backend}>{f.backend ? 'Needs backend' : 'No backend'}</Chip>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Section>

      {RELEASES.productGoals && (
        <Section id="loop" eyebrow="Feature improvement report" title="Every feature against its goal" summary="Each feature names the goal it moves, the baseline today, the target and when it is done. When it meets the target we iterate again; when it does not, the next step is already written. Computed where the simulation can run the change, assumed otherwise.">
          <FeatureLoopReport />
        </Section>
      )}

      <Section id="scripts" eyebrow="Script ideas" title="Drafts from the AI brain" summary="Built from the wellness simulator’s AKP picks, chapter plan and media, then worded by hand. Every one is a draft for content review.">
        <ul className="grid min-w-0 gap-8 lg:grid-cols-2">
          {scripts.map((s) => <ScriptCard key={s.id} s={s} />)}
        </ul>
        <Disclosure label="How the scripts were made" hint="Deterministic, then edited">
          <p className="text-[14px] leading-[1.5] text-adm-ink-2">
            For each goal the simulator chooses the StateFlip, picks AKP 3.0 records for the practice, voice, music and image, and lays out the chapters with the chapter time model.
            The scripts use chapter 1 (and later chapters for the check-in, reminder and recap), the replan rules for each check-in answer, and the media the simulator chose. Readings from data sources are examples until a source is connected.
          </p>
        </Disclosure>
      </Section>

      <FeatureDrawer f={feature} onClose={() => setFeatureId(null)} />
      <CompetitorDrawer id={compId} onClose={() => setCompId(null)} />
    </ReadPage>
  )
}
