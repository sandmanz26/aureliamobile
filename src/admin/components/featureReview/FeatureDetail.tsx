import type { ReactNode } from 'react'
import { ASSUMPTION_LABEL, DESIGN_VERSIONS, SCREENSHOTS, chanceText, effectLabel, impactOf, overallScore, pctText, personaCell, ptsText, weeksText, type AppFeature } from '../../data/featureReviewV2'
import { PERSONAS } from '../../data/featureReview'
import { mockupOf } from '../../data/featureMockups'
import { METRIC_LABEL } from '../../data/productGoals'
import { MockupPlanView, ScreenshotFrame } from './PhoneWireframe'

/**
 * Everything Feature review v2 holds on one app feature: where it lives, its
 * state, the problem and evidence, persona scores with reasons, the
 * recommendation, the spec, the simulated impact and the mockup. Shared by the
 * page's drawer and the printable report.
 */

function H({ children }: { children: string }) {
  return <h4 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-adm-muted">{children}</h4>
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-6 break-inside-avoid">
      <H>{title}</H>
      {children}
    </section>
  )
}

const li = 'text-[14px] leading-[1.5] text-adm-ink-2'

export function ImpactFacts({ f }: { f: AppFeature }) {
  const i = impactOf(f)
  const rows: [string, string][] = [
    ['Goal', `${METRIC_LABEL[f.metric]} (target ${pctText(i.target)})`],
    ['Today → expected', `${pctText(i.baseline.p50)} → ${pctText(i.withFeature.p50)} (likely ${pctText(i.withFeature.p10)} to ${pctText(i.withFeature.p90)})`],
    ['Uplift', `${ptsText(i.meanLift)} on average; ${i.lift.p10.toFixed(1)} to ${i.lift.p90.toFixed(1)} pts in eight draws of ten`],
    ['Effect size', `${i.effectSize.toFixed(2)} (Cohen’s h), ${effectLabel(i.effectSize)}`],
    ['Chance of reaching the target', `${chanceText(i.chanceBase)} → ${chanceText(i.chanceWith)}`],
    ['Simulated people it serves', i.personas ? `${i.agents} of 1,000 agents, in ${i.personas} of 6 personas` : 'None who need it: a removal or simplification'],
    ['Chance it delivers', `${Math.round(i.chance * 100)}% · ${i.chanceSource}`],
    ['Confidence', `${i.confidence} · ${i.basis}`],
    ['Most sensitive to', `${ASSUMPTION_LABEL[i.driver]}; of the feature’s own assumptions, ${ASSUMPTION_LABEL[i.featureDriver].toLowerCase()}`],
  ]
  return (
    <dl className="grid min-w-0 grid-cols-1 gap-x-12 gap-y-6 sm:grid-cols-[200px_minmax(0,1fr)]">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-[14px] font-semibold text-adm-ink">{k}</dt>
          <dd className="text-[14px] leading-[1.5] tabular-nums text-adm-ink-2">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function SensitivityBars({ f }: { f: AppFeature }) {
  const i = impactOf(f)
  const max = Math.max(...i.sensitivity.map((s) => s.swing), 0.1)
  return (
    <ul aria-label="Sensitivity" className="flex flex-col gap-4">
      {i.sensitivity.map((s) => (
        <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_64px] items-center gap-8">
          <span className="text-[13px] text-adm-ink-2">{ASSUMPTION_LABEL[s.id]}</span>
          <span className="h-10 rounded-2 bg-adm-hover"><span className="block h-10 rounded-2 bg-adm-s4" style={{ width: `${(s.swing / max) * 100}%` }} /></span>
          <span className="text-right text-[13px] tabular-nums text-adm-ink">±{(s.swing / 2).toFixed(1)} pts</span>
        </li>
      ))}
    </ul>
  )
}

export function FeatureDetail({ f, showMockup = true }: { f: AppFeature; showMockup?: boolean }) {
  const plan = mockupOf(f.id)
  const shot = SCREENSHOTS[f.id]
  return (
    <div className="flex min-w-0 flex-col gap-16">
      <Block title="Where it lives">
        <p className={li}><span className="font-semibold text-adm-ink">Screens:</span> {f.screens.join(' · ')}</p>
        <div className="flex flex-wrap gap-4" aria-label="Design versions">
          {DESIGN_VERSIONS.map((v) => (
            <span key={v} className={`rounded-8 border px-8 py-2 text-[13px] font-semibold ${f.versions.includes(v) ? 'border-adm-s3 bg-adm-s3/15 text-adm-good-ink' : 'border-dashed border-adm-line text-adm-muted'}`}>{v}</span>
          ))}
        </div>
        <p className={li}>{f.versionNote}</p>
      </Block>
      <Block title="Current state"><p className={li}>{f.current}</p></Block>
      <Block title="Problem and evidence">
        <p className={li}>{f.problem}</p>
        <ul className="flex list-disc flex-col gap-2 pl-18">{f.evidence.map((e) => <li key={e} className={li}>{e}</li>)}</ul>
      </Block>
      <Block title={`Persona scores (overall ${overallScore(f)} of 100${f.status === 'new' ? ', projected from the spec' : ''})`}>
        <ul className="flex flex-col gap-4">
          {PERSONAS.map((p) => (
            <li key={p.id} className="grid grid-cols-[40px_minmax(0,1fr)] items-start gap-8">
              <span className="rounded-8 bg-adm-hover py-2 text-center text-[14px] font-semibold tabular-nums text-adm-ink">{personaCell(f, p.id)}</span>
              <span className={li}><span className="font-semibold text-adm-ink">{p.name}:</span> {f.reasons[p.id]}</span>
            </li>
          ))}
        </ul>
      </Block>
      <Block title="Recommendation"><p className="text-[15px] font-semibold leading-[1.5] text-adm-ink">{f.recommendation}</p></Block>
      <Block title="Spec">
        <div className="grid min-w-0 gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <span className="text-[14px] font-semibold text-adm-ink">User stories</span>
            <ul className="flex list-disc flex-col gap-2 pl-18">{f.spec.stories.map((s) => <li key={s} className={li}>{s}</li>)}</ul>
          </div>
          <div className="flex flex-col gap-4">
            <span className="text-[14px] font-semibold text-adm-ink">Flow</span>
            <ol className="flex list-decimal flex-col gap-2 pl-18">{f.spec.flow.map((s) => <li key={s} className={li}>{s}</li>)}</ol>
          </div>
          <div className="flex flex-col gap-4">
            <span className="text-[14px] font-semibold text-adm-ink">States</span>
            <ul className="flex flex-col gap-2">{f.spec.states.map((s) => <li key={s.name} className={li}><span className="font-semibold text-adm-ink">{s.name}:</span> {s.line}</li>)}</ul>
          </div>
          <div className="flex flex-col gap-4">
            <span className="text-[14px] font-semibold text-adm-ink">Acceptance criteria</span>
            <ul className="flex list-disc flex-col gap-2 pl-18">{f.spec.acceptance.map((s) => <li key={s} className={li}>{s}</li>)}</ul>
          </div>
        </div>
      </Block>
      <Block title="Effort and dependencies">
        <p className={li}><span className="font-semibold text-adm-ink">Effort:</span> {weeksText(f.effort)} · {f.backend ? 'needs the backend' : 'no backend needed'}</p>
        <ul className="flex list-disc flex-col gap-2 pl-18">{f.dependencies.map((d) => <li key={d} className={li}>{d}</li>)}</ul>
      </Block>
      <Block title="Statistical impact (simulated)">
        <ImpactFacts f={f} />
        <SensitivityBars f={f} />
      </Block>
      {showMockup && (plan || shot) && (
        <Block title={plan ? 'Mockup plan' : 'In design v9 today'}>
          {plan ? <MockupPlanView plan={plan} /> : <ScreenshotFrame src={shot!.src} caption={shot!.caption} />}
        </Block>
      )}
    </div>
  )
}
