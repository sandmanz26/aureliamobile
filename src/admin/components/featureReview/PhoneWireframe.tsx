import { ArrowRight, Pause, Play } from 'lucide-react'
import type { Block, MockScreen, MockupPlan } from '../../data/featureMockups'

/**
 * Low to mid fidelity phone wireframes for Feature review v2 (admin only).
 * Drawn in HTML/CSS with the consumer app's Aurelia tokens, so a mockup reads
 * as the app without any image. Numbered callouts on blocks match the list
 * beside the phones; the flow strip below says the order of the steps.
 * Used on /admin/feature-review and its printable report.
 */

const FACES = ['😣', '😕', '😐', '🙂', '😌']

function Callout({ n }: { n?: number }) {
  if (!n) return null
  return (
    <span aria-label={`Callout ${n}`} className="absolute -right-10 -top-8 z-10 flex size-22 items-center justify-center rounded-full bg-adm-s1-solid text-[13px] font-semibold leading-none text-adm-on-solid shadow-sm print:shadow-none">
      {n}
    </span>
  )
}

function BlockView({ b }: { b: Block }) {
  const wrap = 'relative'
  switch (b.kind) {
    case 'top':
      return <div className={`${wrap} flex items-center justify-between text-[13px] font-semibold text-text-secondary`}><span>{b.text}</span><Callout n={b.callout} /></div>
    case 'title':
      return <div className={`${wrap} text-[16px] font-bold leading-[1.3] text-text-primary`}>{b.text}<Callout n={b.callout} /></div>
    case 'text':
      return <div className={`${wrap} text-[13px] leading-[1.4] text-text-primary`}>{b.text}<Callout n={b.callout} /></div>
    case 'muted':
      return <div className={`${wrap} text-[13px] leading-[1.4] text-text-secondary`}>{b.text}<Callout n={b.callout} /></div>
    case 'button':
      return <div className={`${wrap} rounded-full bg-brand-default px-12 py-8 text-center text-[13px] font-bold text-text-on-brand`}>{b.text}<Callout n={b.callout} /></div>
    case 'ghost':
      return <div className={`${wrap} rounded-full border border-border-default px-12 py-6 text-center text-[13px] font-semibold text-text-primary`}>{b.text}<Callout n={b.callout} /></div>
    case 'input':
      return <div className={`${wrap} rounded-12 border border-border-default bg-surface-sunken px-10 py-8 text-[13px] text-text-primary`}>{b.text}<Callout n={b.callout} /></div>
    case 'card':
      return <div className={`${wrap} rounded-12 border border-border-subtle bg-surface-sunken px-10 py-10 text-[13px] font-semibold leading-[1.35] text-text-primary`}>{b.text}<Callout n={b.callout} /></div>
    case 'banner':
      return <div className={`${wrap} rounded-8 bg-brand-default/30 px-10 py-6 text-[13px] font-semibold leading-[1.35] text-text-primary`}>{b.text}<Callout n={b.callout} /></div>
    case 'toast':
      return <div className={`${wrap} rounded-12 bg-text-primary px-10 py-8 text-[13px] leading-[1.35] text-text-inverse shadow-md print:shadow-none`}>{b.text}<Callout n={b.callout} /></div>
    case 'chips':
      return (
        <div className={`${wrap} flex flex-wrap gap-4`}>
          {b.items?.map((c, i) => (
            <span key={c} className={`rounded-full border px-8 py-2 text-[13px] ${i === b.value ? 'border-brand-emphasis bg-brand-default font-semibold text-text-on-brand' : 'border-border-default text-text-primary'}`}>{c}</span>
          ))}
          <Callout n={b.callout} />
        </div>
      )
    case 'list':
      return (
        <ul className={`${wrap} flex flex-col gap-4`}>
          {b.items?.map((c) => <li key={c} className="flex items-start gap-6 text-[13px] leading-[1.35] text-text-primary"><span aria-hidden="true" className="mt-5 size-6 shrink-0 rounded-full bg-brand-emphasis" />{c}</li>)}
          <Callout n={b.callout} />
        </ul>
      )
    case 'steps':
      return (
        <ol className={`${wrap} flex flex-col gap-4`}>
          {b.items?.map((c, i) => {
            const done = i < (b.value ?? 0)
            const now = i === b.value
            return (
              <li key={c} className={`flex items-center gap-6 text-[13px] ${now ? 'font-semibold text-text-primary' : done ? 'text-text-primary' : 'text-text-secondary'}`}>
                <span aria-hidden="true" className={`size-10 shrink-0 rounded-full border ${done ? 'border-brand-emphasis bg-brand-emphasis' : now ? 'border-brand-emphasis bg-brand-default' : 'border-border-default'}`} />
                {c}
              </li>
            )
          })}
          <Callout n={b.callout} />
        </ol>
      )
    case 'progress':
      return (
        <div className={`${wrap} h-6 rounded-full bg-border-subtle`}>
          <div className="h-6 rounded-full bg-brand-emphasis" style={{ width: `${Math.round((b.value ?? 0) * 100)}%` }} />
          <Callout n={b.callout} />
        </div>
      )
    case 'faces':
      return (
        <div className={`${wrap} flex justify-between`}>
          {FACES.map((f, i) => <span key={f} aria-hidden="true" className={`flex size-28 items-center justify-center rounded-full text-[16px] ${i === b.value ? 'bg-brand-default ring-2 ring-brand-emphasis' : 'bg-surface-sunken'}`}>{f}</span>)}
          <Callout n={b.callout} />
        </div>
      )
    case 'player':
      return (
        <div className={`${wrap} flex flex-col items-center gap-8 rounded-16 bg-surface-sunken px-10 py-12`}>
          <div className="size-64 rounded-full bg-brand-default/60" />
          <div className="flex items-center gap-12 text-text-primary"><Pause size={16} aria-hidden="true" /><Play size={20} aria-hidden="true" /></div>
          <div className="h-4 w-full rounded-full bg-border-subtle"><div className="h-4 w-3/4 rounded-full bg-brand-emphasis" /></div>
          <Callout n={b.callout} />
        </div>
      )
  }
}

/** One phone with one screen. */
export function PhoneWireframe({ screen }: { screen: MockScreen }) {
  return (
    <figure className="flex w-[200px] shrink-0 flex-col items-center gap-6 break-inside-avoid">
      <div className="w-full rounded-[28px] border-4 border-adm-ink/80 bg-surface-default p-10 pt-14 shadow-sm print:shadow-none" style={{ fontFamily: 'Mulish, sans-serif' }}>
        <div aria-hidden="true" className="mx-auto mb-10 h-4 w-48 rounded-full bg-border-subtle" />
        <div className="flex min-h-[300px] flex-col gap-8">
          {screen.blocks.map((b, i) => <BlockView key={i} b={b} />)}
        </div>
      </div>
      <figcaption className="text-[13px] font-semibold text-adm-ink-2">{screen.label}</figcaption>
    </figure>
  )
}

/** The flow strip: step 1 → 2 → 3. */
export function FlowStrip({ steps }: { steps: string[] }) {
  return (
    <ol aria-label="Flow" className="flex flex-wrap items-center gap-x-6 gap-y-6">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-6">
          <span className="flex items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-8 py-4 text-[13px] leading-[1.35] text-adm-ink">
            <span className="font-semibold tabular-nums text-adm-muted">{i + 1}</span>{s}
          </span>
          {i < steps.length - 1 && <ArrowRight size={14} aria-hidden="true" className="text-adm-muted" />}
        </li>
      ))}
    </ol>
  )
}

/** Phones, numbered callouts and the flow strip for one feature. */
export function MockupPlanView({ plan }: { plan: MockupPlan }) {
  return (
    <div data-mockup={plan.feature} className="flex min-w-0 flex-col gap-12">
      <div className="flex min-w-0 flex-col gap-16 lg:flex-row lg:items-start">
        <div className="flex min-w-0 gap-16 overflow-x-auto px-12 pb-4 pt-8 print:overflow-visible">
          {plan.screens.map((s) => <PhoneWireframe key={s.label} screen={s} />)}
        </div>
        <ol className="flex min-w-0 flex-1 flex-col gap-6">
          {plan.callouts.map((c, i) => (
            <li key={c} className="flex items-start gap-8 text-[14px] leading-[1.45] text-adm-ink-2">
              <span className="flex size-22 shrink-0 items-center justify-center rounded-full bg-adm-s1-solid text-[13px] font-semibold text-adm-on-solid">{i + 1}</span>
              {c}
            </li>
          ))}
        </ol>
      </div>
      <FlowStrip steps={plan.flow} />
    </div>
  )
}

/** A real v9 screenshot in the same phone frame. */
export function ScreenshotFrame({ src, caption }: { src: string; caption: string }) {
  return (
    <figure className="flex w-[200px] shrink-0 flex-col items-center gap-6 break-inside-avoid">
      <div className="w-full overflow-hidden rounded-[28px] border-4 border-adm-ink/80 bg-surface-default">
        <img src={src} alt={caption} loading="lazy" className="block h-auto w-full" />
      </div>
      <figcaption className="text-center text-[13px] leading-[1.35] text-adm-ink-2">{caption}</figcaption>
    </figure>
  )
}
