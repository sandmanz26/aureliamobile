import {
  ArrowRight,
  Blocks,
  CircleCheck,
  CircleX,
  Dices,
  Eye,
  FlaskConical,
  Layers,
  Moon,
  Network,
  Scale,
  Sigma,
  Sparkles,
  Sun,
  Target,
  Trophy,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui'
import { NEG_WEIGHT, POS_WEIGHT } from '../../brain/akpWeights'
import { beatsRandom, paired, rankRows, type VariantFile } from '../data/simulation/learning'
import { SUPPORT_SHARE, learnRun } from '../data/simulation/learningLoop'
import { DEFAULT_ITERATION, ITERATIONS, type SimData } from '../data/simulation/simulation'
import { Big } from './SimulationScore'
import { InfoTip } from './SimulationInfoTip'

/**
 * Admin → Wellness model → Causal AI & AKPs (U309, J415; the business owner: "inform it about our causal AI and AKPs
 * via admin and documentation"). The plain-words explainer of how the AI brain learns which AKPs help, with live
 * numbers from the open iteration of the Simulation Board. The same text is in docs/simulation/causal-ai-and-akps.md.
 */

const HEAD = 'flex items-center gap-6 text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted'
const CARD = 'rounded-8 border border-adm-line bg-adm-surface px-12 py-10'

const WORDS: { icon: LucideIcon; word: string; line: string; tip: string }[] = [
  { icon: Blocks, word: 'AKP', line: 'A building block of a chapter.', tip: 'A practice (script), a voice, a music bed or an image. About 1,000 in the catalogue (Admin → AKPs).' },
  { icon: Target, word: 'Lead AKP', line: 'The practice the chapter is built around.', tip: 'The bad-state plan lists which lead AKPs each layer (mood → habit → skill) may use. Voice, music, image and the person’s tweaks are the supporting AKPs.' },
  { icon: Sigma, word: 'Goal score', line: '± points: what happened vs the forecast.', tip: 'Every moment is forecast first (play, answer, rate, mood change); + when it went better, − when worse.' },
  { icon: Scale, word: 'Learned weight', line: '0–1 per AKP and agent. 0.5 = no evidence.', tip: `Minus heavy, plus light: a minus moves a weight ${NEG_WEIGHT / POS_WEIGHT}× as far as the same plus. A Beta posterior with a 90% band.` },
]

const LOOP: { icon: LucideIcon; t: string; line: string }[] = [
  { icon: Target, t: 'Predict', line: 'Forecast each moment from the person’s past.' },
  { icon: Workflow, t: 'Act', line: 'Build the chapter around the lead AKP.' },
  { icon: Eye, t: 'Observe', line: 'Play, answer, rate, or not.' },
  { icon: Sigma, t: 'Score', line: '± against the forecast.' },
  { icon: Scale, t: 'Credit', line: 'Lead AKP only: mood after it + next chapter played.' },
  { icon: Dices, t: 'Choose', line: 'Draw a plausible weight per candidate; best draw leads.' },
]

const BOARD_LINKS: { to: string; icon: LucideIcon; label: string; line: string }[] = [
  { to: '/admin/simulation?tab=simulation', icon: Layers, label: 'Wellness map per session', line: 'Composed live by the log.' },
  { to: '/admin/simulation?tab=learning', icon: Network, label: 'Ranking, seeds, causal network', line: 'Weights, 20 seeds, the chain.' },
  { to: '/admin/simulation?tab=math', icon: Sigma, label: 'Loop & math', line: 'Every formula, in plain words.' },
]

const CAN = ['In the simulation, chapters led by this AKP were followed by better (or worse) check-ins and returns than forecast.', 'The learning machine re-finds a response we planted, across 20 seeds.', 'Which agents’ questions go better or worse than forecast.']
const CANNOT = ['That a practice causes anyone to feel better: the personas’ reactions are our assumption.', 'Anything about real users: none have used it yet.', 'That a practice, dose or safety rule should change: the AI proposes, people decide.']

function Chain() {
  const steps: { icon: LucideIcon; label: string; sub: string; cls: string }[] = [
    { icon: Moon, label: 'Bad state', sub: 'poor sleep, stress…', cls: 'bg-adm-critical/12 text-adm-critical-ink' },
    { icon: Blocks, label: 'Lead AKP', sub: '+ voice, music, image', cls: 'bg-adm-surface text-adm-ink' },
    { icon: Layers, label: 'Building block', sub: 'Wellness Map node', cls: 'bg-adm-brand-soft text-adm-ink' },
    { icon: Sun, label: 'Good state', sub: 'the StateFlip', cls: 'bg-adm-good/15 text-adm-good-ink' },
  ]
  return (
    <div className={`${CARD} flex flex-wrap items-center gap-8`} data-causal-chain>
      {steps.map((s, i) => (
        <span key={s.label} className="contents">
          <span className={`flex min-w-[150px] flex-1 items-center gap-8 rounded-12 border border-adm-line px-12 py-10 ${s.cls}`}>
            <s.icon size={20} aria-hidden="true" />
            <span><b className="block text-14">{s.label}</b><span className="text-11 text-adm-ink-2">{s.sub}</span></span>
          </span>
          {i < steps.length - 1 && <ArrowRight size={18} className="shrink-0 text-adm-muted" aria-hidden="true" />}
        </span>
      ))}
      <p className="w-full text-11 text-adm-muted">Arrow strength through an AKP = its learned weight. Block → good state = the Wellness Map’s link (research solid, design sample dashed).</p>
    </div>
  )
}

export function CausalAiPage() {
  // J431: the newest iteration that ran a learned-weights variant (5th on run none: their change does not touch the lead).
  const it = ITERATIONS.find((x) => x.variant) ?? DEFAULT_ITERATION
  const [d, setD] = useState<SimData | null>(null)
  const [v, setV] = useState<VariantFile | null>(null)
  useEffect(() => {
    let live = true
    it.load().then((x) => { if (live) setD(x) }, () => {})
    it.variant?.().then((x) => { if (live) setV(x) }, () => {})
    return () => { live = false }
  }, [it])
  const top = useMemo(() => (d ? rankRows(learnRun(d.personas).akps.all(), 3).slice(0, 5) : []), [d])
  const seeds = v?.seeds?.rows ?? []
  const br = seeds.length ? beatsRandom(seeds, 'variant') : null
  const up = seeds.length ? paired(seeds, 'variant', 'control', (m) => m.uplift) : null
  return (
    <div data-causal-page>
      <PageHeader title="Causal AI & AKPs" eyebrow="Wellness model" description="How the AI brain learns which building blocks help, in plain words. Simulated, not real users." />

      <section aria-label="The words" className="mt-16 grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
        {WORDS.map((w) => (
          <div key={w.word} className={CARD}>
            <p className="flex items-center gap-6 text-14 font-semibold text-adm-ink"><w.icon size={16} className="text-adm-s1" aria-hidden="true" /> {w.word}<InfoTip label={w.word}>{w.tip}</InfoTip></p>
            <p className="mt-4 text-13 text-adm-ink-2">{w.line}</p>
          </div>
        ))}
      </section>

      <section aria-label="The causal chain" className="mt-24 space-y-8">
        <h2 className={HEAD}><Network size={12} aria-hidden="true" /> The causal chain</h2>
        <Chain />
      </section>

      <section aria-label="How it learns" className="mt-24 space-y-8">
        <h2 className={HEAD}><Workflow size={12} aria-hidden="true" /> How it learns · one loop per chapter<InfoTip label="Credit">Since U309 only the lead AKP is credited, with the mood change after it and whether the next chapter is played; supporting AKPs get {SUPPORT_SHARE} of that (assumption). Replies and taps teach only the agents that asked.</InfoTip></h2>
        <ol className="grid gap-8 sm:grid-cols-3 xl:grid-cols-6">
          {LOOP.map((s, i) => (
            <li key={s.t} className={`${CARD} ${s.t === 'Credit' ? 'border-adm-s1 bg-adm-brand-soft' : ''}`}>
              <p className="flex items-center gap-6 text-13 font-semibold text-adm-ink"><span className="text-11 text-adm-muted">{i + 1}</span><s.icon size={14} className="text-adm-s1" aria-hidden="true" /> {s.t}</p>
              <p className="mt-4 text-12 text-adm-ink-2">{s.line}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="What we can and cannot say" className="mt-24 grid gap-12 lg:grid-cols-2">
        <div className={CARD}>
          <p className={HEAD}><CircleCheck size={12} className="text-adm-good-ink" aria-hidden="true" /> We can say</p>
          <ul className="mt-6 space-y-4 text-13 text-adm-ink-2">{CAN.map((x) => <li key={x} className="flex gap-6"><CircleCheck size={13} className="mt-2 shrink-0 text-adm-good-ink" aria-hidden="true" />{x}</li>)}</ul>
        </div>
        <div className={CARD}>
          <p className={HEAD}><CircleX size={12} className="text-adm-critical-ink" aria-hidden="true" /> We cannot say</p>
          <ul className="mt-6 space-y-4 text-13 text-adm-ink-2">{CANNOT.map((x) => <li key={x} className="flex gap-6"><CircleX size={13} className="mt-2 shrink-0 text-adm-critical-ink" aria-hidden="true" />{x}</li>)}</ul>
        </div>
      </section>

      <section aria-label="Live from the Simulation Board" className="mt-24 space-y-8" data-causal-live>
        <h2 className={HEAD}><Sparkles size={12} aria-hidden="true" /> Live from {it.label}<Link to="/admin/simulation?tab=learning" className="ml-auto normal-case tracking-normal text-adm-s1 hover:underline">Open the Learning tab →</Link></h2>
        <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
          <Big icon={Trophy} label="Top AKP" value={top[0] ? top[0].weight.toFixed(2) : '…'} sub={top[0]?.name ?? 'loading'} tip="Learned weight over the committed run, lead-only credit, 3 updates or more." />
          <Big icon={Target} label="Picks beat random" value={br ? `${br.seeds} of ${br.of}` : '…'} sub={br ? `seeds · sign test p ${br.p}` : 'loading'} tip="Learned-weights variant: seeds where its picks found the best AKP (under our assumed response) more often than random picking." />
          <Big icon={Zap} label="Uplift vs control" value={up ? `${up.better} of ${seeds.length}` : '…'} sub={up ? `seeds better · p ${up.p}` : 'loading'} tip="Mood points gained on answered check-ins, variant against control, seed by seed." />
          <Big icon={FlaskConical} label="Assumed response" value="ours" sub="hidden from the brain" tip="Without it no persona reacts to which AKP leads (null check: identical). So these numbers show the machine works, not that a practice helps." />
        </div>
        {top.length > 0 && (
          <ol className={`${CARD} grid gap-4 text-13 sm:grid-cols-5`}>
            {top.map((r) => <li key={r.id} className="min-w-0"><span className="text-11 text-adm-muted">#{r.rank}</span> <b className="block truncate text-adm-ink" title={r.name}>{r.name}</b><span className="tabular-nums text-adm-ink-2">{r.weight.toFixed(2)} · n {r.n}</span></li>)}
          </ol>
        )}
      </section>

      <section aria-label="See it on the board" className="mt-24 space-y-8">
        <h2 className={HEAD}><Eye size={12} aria-hidden="true" /> See it on the Simulation Board</h2>
        <div className="grid gap-8 sm:grid-cols-3">
          {BOARD_LINKS.map((l) => (
            <Link key={l.to} to={l.to} className={`${CARD} flex items-center gap-8 text-13 text-adm-ink hover:bg-adm-hover`}>
              <l.icon size={16} className="text-adm-s1" aria-hidden="true" /><span><b className="block">{l.label}</b><span className="text-12 text-adm-ink-2">{l.line}</span></span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
