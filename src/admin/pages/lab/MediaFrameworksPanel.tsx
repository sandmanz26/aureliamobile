import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Badge, Panel, type Tone } from '../../components/ui'
import { STATE_TEXT, type BuildState } from '../../data/sessionBuilder'
import {
  ASSEMBLY, EXAMPLE_CHAPTER, PIPELINE, PRODUCED_MEDIA, PURPOSE_DIFFERENCES, PURPOSE_TEXT, SUPPLIER_OF, SUPPLIER_TEXT,
  assemblyTimeline, briefLines, exampleBrief, frameworkSummary, mediaFramework, type ProducedMedia, type Purpose,
} from '../../data/mediaFrameworks'

/*
 * How a session is built → Voice → Music → Image → Video → Assembly (U185,
 * J246), behind RELEASES.mediaFrameworks. Same card, step and status visuals
 * as the Meta / Path / Script cascade above it. All content from
 * data/mediaFrameworks.ts.
 */

const STATE_TONE: Record<BuildState, Tone> = { exists: 'good', partial: 'warning', missing: 'critical' }
const DOT: Record<BuildState, string> = { exists: 'bg-adm-good', partial: 'bg-adm-warning', missing: 'bg-adm-critical' }
const MEDIA_BAR: Record<ProducedMedia, string> = { voice: 'bg-adm-s1', music: 'bg-adm-s2', image: 'bg-adm-s3', video: 'bg-adm-s4' }

function Toggle({ value, onChange }: { value: Purpose; onChange: (p: Purpose) => void }) {
  return (
    <div role="group" aria-label="Purpose" className="flex flex-wrap gap-6">
      {(['wellness', 'brand'] as Purpose[]).map((p) => (
        <button
          key={p}
          type="button"
          aria-pressed={value === p}
          onClick={() => onChange(p)}
          className={`rounded-full border px-12 py-6 text-12 font-medium focus-visible:outline-2 focus-visible:outline-adm-accent ${
            value === p ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line bg-adm-surface text-adm-ink hover:bg-adm-hover'
          }`}
        >
          {PURPOSE_TEXT[p]}
        </button>
      ))}
    </div>
  )
}

export function MediaFrameworksPanel() {
  const [purpose, setPurpose] = useState<Purpose>('wellness')
  const [sel, setSel] = useState('voice-1')
  const s = frameworkSummary(purpose)
  const frameworks = PRODUCED_MEDIA.map((m) => mediaFramework(m, purpose))
  const step = frameworks.flatMap((f) => f.steps).find((x) => x.id === sel) ?? frameworks[0].steps[0]
  return (
    <>
      <Panel
        title="After the script: Voice → Music → Image → Video → Assembly"
        description={`Draft framework for the media the backend will generate, the same shape as the script cascade. ${s.steps} steps: ${s.partial} partly, ${s.missing} missing, none exists. ${s.akps} AKPs feed them (${purpose === 'wellness' ? 'Wellness' : 'Brand'}).`}
        actions={<Toggle value={purpose} onChange={setPurpose} />}
      >
        <div className="grid min-w-0 gap-12 lg:grid-cols-4">
          {frameworks.map((f) => (
            <section key={f.media} className="flex min-w-0 flex-col gap-8" aria-label={f.title}>
              <div className="flex flex-col gap-2">
                <span className="flex items-center gap-6 text-13 font-semibold uppercase tracking-wide text-adm-ink">
                  <span className={`h-10 w-10 rounded-full ${MEDIA_BAR[f.media]}`} aria-hidden="true" />
                  {f.title}
                </span>
                <span className="text-12 text-adm-muted">{f.plain}</span>
                <span className="text-11 text-adm-muted">Supplier: {SUPPLIER_TEXT[f.supplier].name}</span>
              </div>
              <ol className="flex flex-col gap-6">
                {f.steps.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setSel(c.id)}
                      aria-pressed={step.id === c.id}
                      data-media-step={c.id}
                      className={`flex w-full min-w-0 items-center gap-8 rounded-8 border px-10 py-8 text-left text-13 transition-colors focus-visible:outline-2 focus-visible:outline-adm-accent ${
                        step.id === c.id ? 'border-adm-ink bg-adm-hover' : 'border-adm-line bg-adm-surface hover:bg-adm-hover'
                      }`}
                    >
                      <span className="w-16 shrink-0 font-semibold tabular-nums text-adm-muted">{c.n}</span>
                      <span className="min-w-0 flex-1 font-medium text-adm-ink">{c.name}</span>
                      <span className="flex shrink-0 items-center gap-4 text-11 text-adm-muted">
                        <span className={`h-8 w-8 rounded-full ${DOT[c.state]}`} aria-hidden="true" />
                        {c.akps > 0 ? c.akps : STATE_TEXT[c.state]}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        <article className="flex min-w-0 flex-col gap-10 rounded-8 border border-adm-line p-12" aria-live="polite" data-media-detail={step.id}>
          <div className="flex flex-wrap items-center gap-8">
            <h3 className="text-14 font-semibold text-adm-ink">{step.n}. {step.name}</h3>
            <Badge tone="neutral">{step.media[0].toUpperCase() + step.media.slice(1)}</Badge>
            <Badge tone={STATE_TONE[step.state]}>{STATE_TEXT[step.state]}</Badge>
            {step.callsSupplier && <Badge tone="info">Calls the supplier</Badge>}
          </div>
          <p className="text-13 text-adm-ink">{step.purpose}</p>
          <dl className="grid min-w-0 gap-x-12 gap-y-6 text-12 lg:grid-cols-[140px_1fr]">
            <Row k="Inputs" v={step.inputs.join('; ')} />
            <Row k="AKPs it reads" v={step.reads[purpose].length ? `${step.akps} AKPs in ${step.reads[purpose].join(', ')}` : 'None: this step works on earlier outputs'} />
            <Row k="Output" v={step.output} />
            <Row k="Quality check" v={step.qualityCheck} />
            {step.today && <Row k="Today" v={step.today} />}
            <Row k="Missing" v={step.missing} />
            {step.callsSupplier && <Row k="Supplier (generic)" v={`${SUPPLIER_TEXT[SUPPLIER_OF[step.media]].name}: ${SUPPLIER_TEXT[SUPPLIER_OF[step.media]].examples}`} />}
          </dl>
        </article>
        <p className="flex flex-wrap gap-12 text-12 text-adm-muted">
          <span className="flex items-center gap-4"><span className={`h-8 w-8 rounded-full ${DOT.partial}`} aria-hidden="true" />Partly: AKPs (count shown) or an app piece exist</span>
          <span className="flex items-center gap-4"><span className={`h-8 w-8 rounded-full ${DOT.missing}`} aria-hidden="true" />Missing: nothing does it yet</span>
        </p>
      </Panel>
      <AssemblyPanel />
      <PurposePanel />
    </>
  )
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <>
      <dt className="text-adm-muted">{k}</dt>
      <dd className="min-w-0 text-adm-ink-2">{v}</dd>
    </>
  )
}

function AssemblyPanel() {
  const b = exampleBrief()
  const [view, setView] = useState<'readable' | 'json'>('readable')
  const timeline = assemblyTimeline(b)
  return (
    <Panel
      title="Assembly: the one big prompt"
      description={`One Production Brief per chapter goes to the suppliers; the backend assembles the files into the audiobook chapter. Example: sleep chapter ${EXAMPLE_CHAPTER}, built from the Chapters data. Draft, not sent anywhere.`}
    >
      <ol className="flex min-w-0 flex-wrap items-center gap-6" aria-label="Pipeline">
        {PIPELINE.map((p, i) => (
          <li key={p} className="flex items-center gap-6 text-12">
            <span className="rounded-8 border border-adm-line bg-adm-surface px-10 py-6 font-medium text-adm-ink">{p}</span>
            {i < PIPELINE.length - 1 ? <ArrowRight size={14} aria-hidden="true" className="text-adm-muted" /> : <span className="text-adm-muted">↺ back to AKPs</span>}
          </li>
        ))}
      </ol>
      <ol className="grid min-w-0 gap-8 lg:grid-cols-3">
        {ASSEMBLY.map((a) => (
          <li key={a.n} className="flex min-w-0 flex-col gap-4 rounded-8 border border-adm-line p-10 text-12">
            <span className="flex flex-wrap items-center gap-6 font-semibold text-adm-ink">
              <span className="tabular-nums text-adm-muted">{a.n}</span> {a.name} <Badge tone={STATE_TONE[a.state]}>{STATE_TEXT[a.state]}</Badge>
            </span>
            <span className="text-adm-ink-2">{a.detail}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-8">
        <h3 className="text-14 font-semibold text-adm-ink">Production Brief, {b.chapterId}</h3>
        <div role="group" aria-label="Brief view" className="flex gap-6">
          {(['readable', 'json'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`rounded-full border px-12 py-6 text-12 font-medium ${view === v ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line bg-adm-surface text-adm-ink hover:bg-adm-hover'}`}
            >
              {v === 'json' ? 'JSON' : 'Readable'}
            </button>
          ))}
        </div>
      </div>
      {view === 'readable' ? (
        <dl className="grid min-w-0 gap-x-12 gap-y-6 text-12 lg:grid-cols-[140px_1fr]">
          {briefLines(b).map((l) => <Row key={l.label} k={l.label} v={l.text} />)}
        </dl>
      ) : (
        <pre className="max-h-[480px] min-w-0 overflow-auto rounded-8 border border-adm-line bg-adm-bg p-12 font-mono text-11 text-adm-ink" data-brief-json>
          {JSON.stringify(b, null, 2)}
        </pre>
      )}
      <h3 className="text-14 font-semibold text-adm-ink">Assembled timeline ({b.durationS} s)</h3>
      <div className="min-w-0 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-12">
          <thead className="text-adm-muted">
            <tr className="border-b border-adm-line">
              <th className="py-6 pr-8 font-medium">Track</th>
              <th className="py-6 pr-8 text-right font-medium">From s</th>
              <th className="py-6 pr-8 text-right font-medium">To s</th>
              <th className="py-6 pr-8 font-medium">File</th>
              <th className="py-6 font-medium">Note</th>
            </tr>
          </thead>
          <tbody>
            {timeline.map((c, i) => (
              <tr key={i} className="border-b border-adm-line align-top">
                <td className="py-6 pr-8 text-adm-ink">{c.track}</td>
                <td className="py-6 pr-8 text-right tabular-nums text-adm-ink-2">{c.startS}</td>
                <td className="py-6 pr-8 text-right tabular-nums text-adm-ink-2">{c.endS}</td>
                <td className="py-6 pr-8"><code className="font-mono text-11 text-adm-ink">{c.ref}</code></td>
                <td className="py-6 text-adm-ink-2">{c.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

function PurposePanel() {
  return (
    <Panel title="Same framework, two purposes" description="Wellness makes sessions in the app; Brand makes ads and posts. The steps are the same; inputs, outputs and the success signal differ.">
      <div className="min-w-0 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-12">
          <thead className="text-adm-muted">
            <tr className="border-b border-adm-line">
              <th className="py-6 pr-8 font-medium">Aspect</th>
              <th className="py-6 pr-8 font-medium">Wellness (product)</th>
              <th className="py-6 font-medium">Brand (marketing)</th>
            </tr>
          </thead>
          <tbody>
            {PURPOSE_DIFFERENCES.map((d) => (
              <tr key={d.aspect} className="border-b border-adm-line align-top">
                <td className="py-6 pr-8 font-medium text-adm-ink">{d.aspect}</td>
                <td className="py-6 pr-8 text-adm-ink-2">{d.wellness}</td>
                <td className="py-6 text-adm-ink-2">{d.brand}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}
