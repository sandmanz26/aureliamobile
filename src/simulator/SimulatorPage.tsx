import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, Maximize2, Pause, Play, RotateCcw, X } from 'lucide-react'
import { AureliaLogo } from '../components/ui/AureliaLogo'
import { useReducedMotion } from '../landing/hooks'
import { money, simulatorCases, type SimCase, type SimStep } from './cases'
import { PhoneMock } from './PhoneMock'
import { SystemDiagram } from './SystemDiagram'
import { CONCEPT_VAR, LAYERS, NODES, nodeById } from './system'
import './simulator.css'

const AUTOPLAY_MS = 4500
const LABEL = 'Illustrative simulation · figures modelled, not measured'

/**
 * /simulator: how Aurelia works, end to end, for clients and investors.
 * Reachable by URL only (no menu links to it), behind the site lock, not indexed.
 */
export function SimulatorPage() {
  const cases = useMemo(() => simulatorCases(), [])
  const [params, setParams] = useSearchParams()
  const caseId = params.get('case')
  const current = cases.find((c) => c.id === caseId) ?? cases[0]
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [present, setPresent] = useState(false)
  const reduce = useReducedMotion()
  const last = current.steps.length - 1
  const step = current.steps[Math.min(index, last)]
  // Autoplay stops by itself on the last step: `running` is derived, not stored.
  const running = playing && index < last

  const pick = (c: SimCase) => {
    setIndex(0)
    setPlaying(false)
    setParams(c.id === cases[0].id ? {} : { case: c.id }, { replace: true })
  }
  const next = useCallback(() => setIndex((i) => Math.min(last, i + 1)), [last])
  const back = useCallback(() => setIndex((i) => Math.max(0, i - 1)), [])
  const togglePlay = useCallback(() => {
    if (running) setPlaying(false)
    else {
      if (index >= last) setIndex(0)
      setPlaying(true)
    }
  }, [running, index, last])

  useEffect(() => {
    if (!running) return
    const t = window.setTimeout(next, AUTOPLAY_MS)
    return () => window.clearTimeout(t)
  }, [running, index, next])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        setPlaying(false)
        next()
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        setPlaying(false)
        back()
      } else if (e.key === 'Escape' && present) setPresent(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, back, present])

  const enterPresent = () => {
    setPresent(true)
    try {
      void document.documentElement.requestFullscreen?.().catch(() => {})
    } catch {
      /* full screen is optional */
    }
  }
  const exitPresent = () => {
    setPresent(false)
    try {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    } catch {
      /* ignore */
    }
  }
  useEffect(() => {
    if (!present) return
    const onChange = () => {
      if (!document.fullscreenElement) setPresent(false)
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [present])

  const stage = (large: boolean) => (
    <Stage c={current} step={step} index={index} playing={running} reduce={reduce} large={large} onBack={() => { setPlaying(false); back() }} onNext={() => { setPlaying(false); next() }} onPlay={togglePlay} onJump={(i) => { setPlaying(false); setIndex(i) }} />
  )

  return (
    <div className="min-h-dvh bg-surface-sunken text-text-primary">
      <title>How Aurelia works</title>
      <meta name="robots" content="noindex, nofollow" />

      <header className="border-b border-border-subtle bg-surface-default">
        <div className="mx-auto flex max-w-[1400px] items-center gap-16 px-16 py-12 lg:px-40">
          <AureliaLogo iconSize={28} />
          <span className="ml-auto hidden rounded-full border border-border-subtle px-12 py-4 text-style-caption text-text-secondary sm:inline">{LABEL}</span>
          <button type="button" onClick={enterPresent} className="ml-auto hidden items-center gap-8 rounded-full bg-text-primary px-16 py-8 text-style-label text-text-inverse sm:ml-0 lg:inline-flex">
            <Maximize2 size={16} aria-hidden /> Present
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-16 pb-64 lg:px-40">
        {/* Hero */}
        <section className="pt-40 lg:pt-64">
          <p className="text-style-label text-text-brand">How Aurelia works</p>
          <h1 className="mt-8 max-w-[860px] text-style-title-large text-text-primary lg:text-48 lg:leading-[56px]">
            Aurelia moves a person from a bad state to a good one, through short audio chapters made for them alone.
          </h1>
          <p className="mt-16 max-w-[720px] text-style-body text-text-secondary">
            Pick a case and step through it. Each step shows what the person sees in the app, and what Aurelia works out and makes at that moment.
          </p>
          <p className="mt-12 text-style-caption text-text-secondary sm:hidden">{LABEL}</p>
        </section>

        {/* Case picker */}
        <section aria-label="Cases" className="mt-32 grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {cases.map((c) => {
            const on = c.id === current.id
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => pick(c)}
                aria-pressed={on}
                className={`flex flex-col items-start rounded-16 border p-16 text-left transition-colors ${on ? 'border-brand-emphasis bg-surface-default shadow-md' : 'border-border-subtle bg-surface-default/60 hover:bg-surface-default'}`}
              >
                <span className={`rounded-full px-8 py-2 text-style-caption font-bold ${on ? 'bg-brand-default text-text-on-brand' : 'bg-espresso-100 text-text-secondary'}`}>{c.tab}</span>
                <span className="mt-12 text-style-body-large font-bold text-text-primary">{c.title}</span>
                <span className="mt-4 hidden text-style-body-small text-text-secondary sm:block">{c.who}</span>
                <span className="mt-12 flex items-center gap-8 text-style-label text-text-primary tabular-nums">
                  {c.start} <ArrowRight size={14} aria-hidden className="text-text-brand" /> {c.end.score}
                  <span className="text-style-caption text-text-secondary">· {c.end.chapters} chapters</span>
                </span>
              </button>
            )
          })}
        </section>

        {/* The case */}
        <section aria-label={current.title} className="mt-24 rounded-24 border border-border-subtle bg-surface-default p-16 lg:p-32">
          {stage(false)}
        </section>

        <EndState c={current} />

        <Overview reduce={reduce} />
      </main>

      <footer className="border-t border-border-subtle bg-surface-default">
        <p className="mx-auto max-w-[1400px] px-16 py-16 text-style-caption text-text-secondary lg:px-40">
          {LABEL}. People, scores, days and costs come from Aurelia’s model and simulated people; nothing here is measured on real users yet.
        </p>
      </footer>

      {present &&
        createPortal(
          <div className="fixed inset-0 z-[100] overflow-auto bg-surface-sunken" role="dialog" aria-modal="true" aria-label={`Presenting: ${current.title}`}>
            <div className="mx-auto flex max-w-[1500px] items-center gap-16 px-40 pt-24">
              <AureliaLogo iconSize={32} />
              <span className="text-style-title text-text-primary">{current.title}</span>
              <span className="ml-auto text-style-caption text-text-secondary">{LABEL} · ← → to step</span>
              <button type="button" onClick={exitPresent} className="inline-flex items-center gap-8 rounded-full border border-border-default px-16 py-8 text-style-label text-text-primary">
                <X size={16} aria-hidden /> Exit
              </button>
            </div>
            <div className="mx-auto max-w-[1500px] px-40 pb-24 pt-16">{stage(true)}</div>
          </div>,
          document.body,
        )}
    </div>
  )
}

/* ------------------------------------------------------------------ Stage */

interface StageProps {
  c: SimCase
  step: SimStep
  index: number
  playing: boolean
  reduce: boolean
  large: boolean
  onBack: () => void
  onNext: () => void
  onPlay: () => void
  onJump: (i: number) => void
}

function Stage({ c, step, index, playing, reduce, large, onBack, onNext, onPlay, onJump }: StageProps) {
  const last = c.steps.length - 1
  const anim = reduce ? '' : 'sim-in'
  return (
    <div>
      {/* Who and which change */}
      <div className="flex flex-wrap items-center gap-8">
        <span className="rounded-full bg-gold-50 px-12 py-4 text-style-caption font-bold text-text-primary">{c.cluster.name}</span>
        <span className="text-style-caption text-text-secondary">{c.cluster.business} · {c.cluster.segment} cluster</span>
        <span className="rounded-full px-12 py-4 text-style-caption font-bold text-white" style={{ background: CONCEPT_VAR.stateflip }}>{c.flip.title}</span>
      </div>

      {/* Controls */}
      <div className="mt-16 flex flex-wrap items-center gap-12">
        <div className="flex items-center gap-8">
          <button type="button" onClick={onBack} disabled={index === 0} aria-label="Previous step" className="flex size-40 items-center justify-center rounded-full border border-border-default text-text-primary disabled:opacity-40">
            <ChevronLeft size={18} />
          </button>
          <button type="button" onClick={onPlay} aria-label={playing ? 'Pause' : index >= last ? 'Replay' : 'Play'} className="flex h-40 items-center gap-8 rounded-full bg-brand-default px-16 text-style-label text-text-on-brand">
            {playing ? <Pause size={16} aria-hidden /> : index >= last ? <RotateCcw size={16} aria-hidden /> : <Play size={16} aria-hidden />}
            {playing ? 'Pause' : index >= last ? 'Replay' : 'Play'}
          </button>
          <button type="button" onClick={onNext} disabled={index >= last} aria-label="Next step" className="flex size-40 items-center justify-center rounded-full border border-border-default text-text-primary disabled:opacity-40">
            <ChevronRight size={18} />
          </button>
        </div>
        <span className="text-style-label text-text-primary tabular-nums">Step {index + 1} of {c.steps.length}</span>
        {(step.day !== null || step.score !== null) && (
          <span className="text-style-caption text-text-secondary tabular-nums">
            {step.day !== null && `Day ${step.day}`}
            {step.day !== null && step.score !== null && ' · '}
            {step.score !== null && `score ${step.score}`}
          </span>
        )}
      </div>
      <ol className="mt-12 flex gap-4" aria-label="Steps">
        {c.steps.map((s, i) => (
          <li key={s.id} className="flex-1">
            <button type="button" onClick={() => onJump(i)} aria-label={`Step ${i + 1}: ${s.title}`} aria-current={i === index ? 'step' : undefined} className="block w-full py-6">
              <span className={`block h-4 rounded-full ${i <= index ? 'bg-brand-emphasis' : 'bg-espresso-100'}`} />
            </button>
          </li>
        ))}
      </ol>

      {/* Two lanes */}
      <div className={`mt-16 grid grid-cols-1 gap-24 ${large ? 'lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-48' : 'lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-40'}`}>
        <div>
          <p className="text-style-caption font-bold uppercase tracking-wide text-text-secondary">What the person sees</p>
          <div key={`p-${c.id}-${step.id}`} className={`mt-12 ${anim}`}>
            <PhoneMock screen={step.screen} large={large} />
            <p className={`mt-16 text-text-primary ${large ? 'text-style-body-large' : 'text-style-body'}`}>{step.person}</p>
          </div>
        </div>
        <div className="min-w-0">
          <p className="text-style-caption font-bold uppercase tracking-wide text-text-secondary">Inside Aurelia</p>
          <div key={`i-${c.id}-${step.id}`} className={anim}>
            <h2 className={`mt-12 text-text-primary ${large ? 'text-style-headline' : 'text-style-title-large'}`}>{step.title}</h2>
            <p className={`mt-8 max-w-[760px] text-text-secondary ${large ? 'text-style-body-large' : 'text-style-body'}`}>{step.inside}</p>
            <ul className="mt-16 flex flex-wrap gap-8" aria-label="Data passed at this step">
              {step.chips.map((chip) => (
                <li key={chip.text} className="inline-flex items-center gap-6 rounded-full border bg-surface-default px-12 py-4 text-style-caption font-bold text-text-primary" style={{ borderColor: CONCEPT_VAR[chip.tone] }}>
                  <span className="size-6 rounded-full" style={{ background: CONCEPT_VAR[chip.tone] }} />
                  {chip.text}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-20 hidden lg:block">
            <SystemDiagram active={{ nodes: step.nodes, edges: step.edges }} reduceMotion={reduce} title={`Inside Aurelia at this step: ${step.nodes.map((n) => nodeById(n).label).join(', ')}`} />
          </div>
          <ActiveList step={step} />
        </div>
      </div>
    </div>
  )
}

/** Below lg: the active components, grouped by layer, instead of the full diagram. */
function ActiveList({ step }: { step: SimStep }) {
  return (
    <div className="mt-20 flex flex-col gap-8 lg:hidden">
      {LAYERS.map((l) => {
        const here = step.nodes.map(nodeById).filter((n) => n.layer === l.id)
        if (!here.length) return null
        return (
          <div key={l.id} className="rounded-12 bg-surface-sunken p-12">
            <p className="text-style-caption font-bold uppercase tracking-wide text-text-secondary">{l.name}</p>
            <div className="mt-8 flex flex-wrap gap-6">
              {here.map((n) => (
                <span key={n.id} className="inline-flex items-center gap-6 rounded-8 border bg-surface-default px-8 py-4 text-style-caption font-bold text-text-primary" style={{ borderColor: CONCEPT_VAR[n.concept] }}>
                  <span className="size-6 rounded-full" style={{ background: CONCEPT_VAR[n.concept] }} />
                  {n.label}
                  {n.future && <span className="font-normal text-text-secondary">· future</span>}
                </span>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* -------------------------------------------------------------- End state */

function EndState({ c }: { c: SimCase }) {
  const stats = [
    { label: 'Score', value: `${c.start} → ${c.end.score}`, note: 'good from 85' },
    { label: 'Chapters', value: String(c.end.chapters), note: `${c.end.listens} listens` },
    { label: 'Days', value: String(c.end.days), note: '15 minutes a day' },
    { label: 'AI production', value: money(c.end.cost), note: 'for this person' },
  ]
  return (
    <section aria-labelledby="end-title" className="mt-24 rounded-24 border border-border-subtle bg-surface-default p-16 lg:p-32">
      <p className="text-style-caption font-bold uppercase tracking-wide text-text-secondary">Where the case ends</p>
      <h2 id="end-title" className="mt-8 max-w-[860px] text-style-title text-text-primary">{c.end.headline}</h2>
      <dl className="mt-20 grid grid-cols-2 gap-12 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-16 bg-surface-sunken p-16">
            <dt className="text-style-caption text-text-secondary">{s.label}</dt>
            <dd className="mt-4 text-style-headline text-text-primary tabular-nums">{s.value}</dd>
            <dd className="text-style-caption text-text-secondary">{s.note}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mt-24 text-style-label text-text-primary">What Aurelia learned</h3>
      <ul className="mt-8 flex flex-col gap-6">
        {c.end.learned.map((l) => (
          <li key={l} className="flex gap-8 text-style-body-small text-text-primary">
            <span className="mt-6 size-6 shrink-0 rounded-full" style={{ background: CONCEPT_VAR.score }} />
            {l}
          </li>
        ))}
      </ul>
      <p className="mt-16 text-style-caption text-text-secondary">{c.end.basis}</p>
    </section>
  )
}

/* --------------------------------------------------------------- Overview */

function Overview({ reduce }: { reduce: boolean }) {
  return (
    <section aria-labelledby="system-title" className="mt-48">
      <p className="text-style-label text-text-brand">The whole system</p>
      <h2 id="system-title" className="mt-8 max-w-[860px] text-style-title-large text-text-primary">Four layers, one loop: every check-in makes the next chapter better.</h2>
      <div className="mt-24 grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
        {LAYERS.map((l) => (
          <div key={l.id} className="rounded-16 border border-border-subtle bg-surface-default p-16">
            <p className="text-style-label text-text-primary">{l.name}</p>
            <p className="mt-4 text-style-body-small text-text-secondary">{l.plain}</p>
            <p className="mt-8 text-style-caption text-text-secondary lg:hidden">{NODES.filter((n) => n.layer === l.id).map((n) => n.label + (n.future ? ' (future)' : '')).join(' · ')}</p>
          </div>
        ))}
      </div>
      <div className="mt-16 hidden rounded-24 border border-border-subtle bg-surface-default p-24 lg:block">
        <div className="mx-auto max-w-[1120px]"><SystemDiagram active={null} reduceMotion={reduce} title="The whole Aurelia system in four layers" /></div>
        <div className="mt-16 flex flex-wrap gap-16">
          {(['stateflip', 'akp', 'chapter', 'score', 'tournament', 'definition'] as const).map((k) => (
            <span key={k} className="inline-flex items-center gap-6 text-style-caption text-text-secondary">
              <span className="size-8 rounded-full" style={{ background: CONCEPT_VAR[k] }} />
              {LEGEND[k]}
            </span>
          ))}
          <span className="inline-flex items-center gap-6 text-style-caption text-text-secondary">
            <span className="h-0 w-16 border-t-2 border-dashed border-border-default" /> Future
          </span>
        </div>
      </div>
    </section>
  )
}

const LEGEND = {
  stateflip: 'StateFlip: the change from bad to good',
  akp: 'AKP: a method or technique',
  chapter: 'Chapter: one produced session',
  score: 'Score and learning',
  tournament: 'Tournament',
  definition: 'Person context',
} as const
