import { useMemo, useState } from 'react'
import { Chip, Disclosure, KeyFact, KeyFacts, ReadHeader, ReadPage, Section } from '../components/read'
import { READ } from '../components/read/type'
import { AI_SPEED_QUALITY_GOAL, goal } from '../data/productGoals'
import { MEDIA_LABEL } from '../data/costModel'
import {
  CACHE_STRATEGY,
  FALLBACK,
  LATENCY,
  PRESETS,
  QA_CHECKLIST,
  QUALITY_BARS,
  STEPS,
  TARGET_SECONDS,
  VOICE_RUBRIC,
  budget,
  supplierFit,
  type Preset,
} from '../data/aiSpeedQuality'

const s1 = (x: number) => `${Math.round(x * 10) / 10} s`
const usd = (x: number) => `$${x < 0.1 ? x.toFixed(3) : x.toFixed(2)}`
const pct = (x: number) => (x < 0.001 ? '< 0.1%' : `${Math.round(x * 1000) / 10}%`)
const VERDICT = { within: { tone: 'good', text: 'Within 30–60 s at P95' }, tight: { tone: 'warning', text: 'P50 within, P95 over 60 s' }, over: { tone: 'accent', text: 'Over 60 s' } } as const
const BAR_TONE: Record<string, string> = { brief: 'bg-adm-s6', script: 'bg-adm-s1', voice: 'bg-adm-s3', music: 'bg-adm-s4', image: 'bg-adm-s2', video: 'bg-adm-s5', mix: 'bg-adm-accent', deliver: 'bg-adm-muted' }

export function AiSpeedQualityPage() {
  const [id, setId] = useState<Preset['id']>('fast')
  const preset = PRESETS.find((p) => p.id === id)!
  const b = useMemo(() => budget(preset.choice, preset.strategy), [preset])
  const all = useMemo(() => PRESETS.map((p) => ({ p, b: budget(p.choice, p.strategy) })), [])
  const fit = useMemo(() => supplierFit(), [])
  const scale = Math.max(TARGET_SECONDS[1], ...b.steps.map((s) => s.start + s.p95)) * 1.05

  return (
    <ReadPage>
      <ReadHeader
        title="AI speed and quality"
        purpose="Can a personal session be made in 30–60 seconds at the sound quality people know from music streaming, and at what cost? The pipeline per session, the latency budget per step, the suppliers that fit, how we cache, the quality bars and the fallback."
        meta={<><Chip tone="warning">Modelled</Chip><Chip>Latencies: vendor claims and assumptions</Chip></>}
      />
      <KeyFacts>
        <KeyFact value={s1(b.p50)} label="Session ready, P50" note={`${preset.name}; target ${TARGET_SECONDS[0]}–${TARGET_SECONDS[1]} s`} />
        <KeyFact value={s1(b.p95)} label="Session ready, P95" note={VERDICT[b.verdict].text} />
        <KeyFact value={s1(b.firstAudioP50)} label="First audio heard, P50" note={preset.strategy.streamFirst ? `P95 ${s1(b.firstAudioP95)}, first segment streamed` : 'Not streamed: the whole session first'} />
        <KeyFact value={usd(b.costPerSession)} label="Cost per session" note={`10-min chapter; ${pct(preset.strategy.sessionCacheHit)} served from cache`} />
      </KeyFacts>

      <Section title="The pipeline per session, against 30–60 s" summary="Music and image start from the brief, in parallel with the script, so they are not added; the session waits only for the critical path (outlined). P95 adds the tails of the critical steps as independent spreads.">
        <div role="radiogroup" aria-label="Configuration" className="flex flex-wrap gap-6">
          {PRESETS.map((p) => (
            <button key={p.id} type="button" role="radio" aria-checked={p.id === id} onClick={() => setId(p.id)} className={`h-36 rounded-8 border px-12 text-[14px] font-medium ${p.id === id ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line bg-adm-surface text-adm-ink hover:bg-adm-hover'}`}>
              {p.name}
            </button>
          ))}
        </div>
        <p className={READ.caption}>{preset.line}</p>
        <div className={`${READ.card} flex min-w-0 flex-col gap-8`}>
          {b.steps.filter((s) => s.id !== 'video' || s.p50 > 0).map((s) => (
            <div key={s.id} className="grid min-w-0 grid-cols-[72px_minmax(0,1fr)] items-center gap-8 lg:grid-cols-[96px_minmax(0,1fr)_160px]">
              <span className="text-[14px] font-semibold text-adm-ink">{s.name}</span>
              <div className="relative h-20 min-w-0 rounded-4 bg-adm-hover" aria-label={`${s.name}: starts at ${s1(s.start)}, takes ${s1(s.p50)} (P95 ${s1(s.p95)})`}>
                <span className={`absolute top-0 h-20 rounded-4 opacity-30 ${BAR_TONE[s.id]}`} style={{ left: `${(s.start / scale) * 100}%`, width: `${Math.max(0.6, (s.p95 / scale) * 100)}%` }} />
                <span className={`absolute top-0 h-20 rounded-4 ${BAR_TONE[s.id]} ${s.critical ? 'outline-2 outline-adm-ink' : ''}`} style={{ left: `${(s.start / scale) * 100}%`, width: `${Math.max(0.6, (s.p50 / scale) * 100)}%` }} />
                <span className="absolute top-[-4px] h-28 border-l-2 border-dashed border-adm-ink" style={{ left: `${(TARGET_SECONDS[1] / scale) * 100}%` }} aria-hidden="true" />
              </div>
              <span className="col-span-2 text-[13px] text-adm-muted lg:col-span-1">{s.supplierName ?? 'In-house'} · {s1(s.p50)} / {s1(s.p95)}</span>
            </div>
          ))}
          <span className="text-[13px] text-adm-muted">Solid bar: P50. Faint bar: P95. Dashed line: the 60 s ceiling. Outlined: the critical path.</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[14px]">
            <thead className="text-adm-muted"><tr className="border-b border-adm-line"><th className="py-6 pr-12 font-semibold">Configuration</th><th className="py-6 pr-12 font-semibold">P50</th><th className="py-6 pr-12 font-semibold">P95</th><th className="py-6 pr-12 font-semibold">First audio</th><th className="py-6 pr-12 font-semibold">Fallback</th><th className="py-6 font-semibold">Cost</th></tr></thead>
            <tbody>
              {all.map(({ p, b: x }) => (
                <tr key={p.id} className="border-b border-adm-line last:border-0">
                  <td className="py-8 pr-12 font-semibold text-adm-ink">{p.name}</td>
                  <td className="py-8 pr-12 tabular-nums">{s1(x.p50)}</td>
                  <td className="py-8 pr-12 tabular-nums">{s1(x.p95)} <Chip tone={VERDICT[x.verdict].tone}>{x.verdict}</Chip></td>
                  <td className="py-8 pr-12 tabular-nums">{s1(x.firstAudioP50)}</td>
                  <td className="py-8 pr-12 tabular-nums">{pct(x.fallbackShare)}</td>
                  <td className="py-8 tabular-nums">{usd(x.costPerSession)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Disclosure label="The steps" hint={`${STEPS.length} steps`}>
          <ul className="flex flex-col gap-6">
            {STEPS.map((s) => <li key={s.id} className="text-[14px] leading-[1.5] text-adm-ink-2"><span className="font-semibold text-adm-ink">{s.name}</span>{s.after.length ? ` (after ${s.after.join(', ')})` : ''}: {s.what}</li>)}
          </ul>
        </Disclosure>
      </Section>

      <Section title="Which supplier fits each step" summary="The API Hub’s suppliers, fastest first, with the cost of one 10-minute chapter from the Cost report’s model. Vendor claims carry their source; everything else is our assumption until we measure it.">
        <div className="grid min-w-0 gap-12 lg:grid-cols-2">
          {fit.map((m) => (
            <div key={m.media} className={`${READ.card} flex min-w-0 flex-col gap-6`}>
              <h3 className={READ.h2Compact}>{MEDIA_LABEL[m.media]}</h3>
              <ul className="flex flex-col">
                {m.rows.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-x-12 gap-y-2 border-b border-adm-line py-6 text-[14px] last:border-0">
                    <span className="min-w-0 text-adm-ink">{r.name}{preset.choice[m.media] === r.id && <span className="ml-6"><Chip tone="info">In {preset.name.split(' ')[0]}</Chip></span>}</span>
                    <span className="tabular-nums text-adm-ink-2">
                      {s1(r.p50)} / {s1(r.p95)} · {usd(r.cost)}{' '}
                      {LATENCY[r.id].source ? <a href={LATENCY[r.id].source} target="_blank" rel="noreferrer" className="text-[13px] text-adm-info-ink underline">vendor claim</a> : <span className="text-[13px] text-adm-muted">assumption</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title="How we stay inside the budget">
        <ul className="grid min-w-0 gap-8 lg:grid-cols-2">
          {CACHE_STRATEGY.map((c) => (
            <li key={c.id} className={`${READ.card} flex flex-col gap-4`}>
              <span className="text-[16px] font-semibold text-adm-ink">{c.name}</span>
              <span className="text-[14px] leading-[1.5] text-adm-ink-2">{c.how}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="What streaming-level quality means here" summary="Measurable bars for every render, a rubric for the voice, and the checklist a session passes before anyone hears it.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[14px]">
            <thead className="text-adm-muted"><tr className="border-b border-adm-line"><th className="py-6 pr-12 font-semibold">Area</th><th className="py-6 pr-12 font-semibold">Bar</th><th className="py-6 font-semibold">Why</th></tr></thead>
            <tbody>
              {QUALITY_BARS.map((q) => (
                <tr key={q.id} className="border-b border-adm-line align-top last:border-0">
                  <td className="py-8 pr-12 font-semibold text-adm-ink">{q.area}</td>
                  <td className="py-8 pr-12 text-adm-ink">{q.bar}</td>
                  <td className="py-8 text-adm-ink-2">{q.why}{q.source && <> <a href={q.source} target="_blank" rel="noreferrer" className="text-[13px] text-adm-info-ink underline">source</a></>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid min-w-0 gap-12 lg:grid-cols-2">
          <div className={`${READ.card} flex flex-col gap-6`}>
            <h3 className={READ.h2Compact}>Voice naturalness rubric</h3>
            <ul className="flex flex-col gap-6">
              {VOICE_RUBRIC.map((v) => <li key={v.id} className="text-[14px] leading-[1.5] text-adm-ink-2"><span className="font-semibold text-adm-ink">{v.criterion}</span> · {v.scale} · pass at {v.bar}</li>)}
            </ul>
          </div>
          <div className={`${READ.card} flex flex-col gap-6`}>
            <h3 className={READ.h2Compact}>QA checklist</h3>
            <ol className="flex list-decimal flex-col gap-6 pl-20">
              {QA_CHECKLIST.map((q) => <li key={q} className="text-[14px] leading-[1.5] text-adm-ink-2">{q}</li>)}
            </ol>
          </div>
        </div>
      </Section>

      <Section title="When the budget is exceeded" summary={FALLBACK.rule}>
        <ol className={`${READ.card} flex list-decimal flex-col gap-6 pl-32`}>
          {FALLBACK.steps.map((s) => <li key={s} className="text-[14px] leading-[1.5] text-adm-ink-2">{s}</li>)}
        </ol>
        <p className={READ.caption}>Share of sessions that would take the fallback in {preset.name}: {pct(b.fallbackShare)} (fresh renders past 60 s, under the modelled spread).</p>
      </Section>
      <Section title="The goal it moves">
        <div className={`${READ.card} flex flex-col gap-6`}>
          <span className="flex flex-wrap gap-6">{AI_SPEED_QUALITY_GOAL.metrics.map((m, i) => <Chip key={m} tone={i === 0 ? 'info' : 'neutral'}>{goal(m).label}</Chip>)}</span>
          <p className="text-[14px] leading-[1.6] text-adm-ink-2"><span className="font-semibold text-adm-ink">Baseline: </span>{AI_SPEED_QUALITY_GOAL.baseline}</p>
          <p className="text-[14px] leading-[1.6] text-adm-ink-2"><span className="font-semibold text-adm-ink">Done when: </span>{AI_SPEED_QUALITY_GOAL.doneWhen}</p>
        </div>
      </Section>
    </ReadPage>
  )
}
