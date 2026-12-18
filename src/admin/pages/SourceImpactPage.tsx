import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Activity, ArrowLeft, ArrowRight, BatteryMedium, BedDouble, BrainCircuit, CalendarDays, CheckCircle2, ChevronRight, CircleHelp, CloudSun, Droplet, Dumbbell, Footprints, Gauge, HeartPulse, Info, KeyRound, ListTodo, Lock, MapPin, MessageCircle, Play, ShieldCheck, Smile, Sparkles, Sun, Thermometer, Waves, Watch, Wind, Activity as Pulse, type LucideIcon } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '../components/ui'
import { DECISION_EFFECT, RULE_TYPE, impactTotals, sourceImpact, type SourceImpact, type SourceStatusLabel } from '../data/sourceImpact'
import { ruleById } from '../data/signalRules'
import { SIGNALS } from '../data/signals'
import { CATEGORY_LABEL, PRIVACY_PROMISE, type SourceCategory } from '../data/sourceRegistry'
import { featureChain, featuresFor, type FeatureIcon, type SourceFeature } from '../data/sourceFeatures'
import { sourceById } from '../data/sourceRegistry'
import { DEFAULT_ITERATION, type SimData } from '../data/simulation/simulation'

const CAT_ICON: Record<SourceCategory, LucideIcon> = {
  'wearable-hub': HeartPulse,
  wearable: Watch,
  training: Activity,
  productivity: ListTodo,
  calendar: CalendarDays,
  environment: CloudSun,
  internal: MessageCircle,
}

const STATUS: Record<SourceStatusLabel, { label: string; cls: string }> = {
  live: { label: 'Approved', cls: 'bg-adm-good/15 text-adm-good-ink' },
  planned: { label: 'Approved · not built', cls: 'bg-adm-hover text-adm-ink-2' },
  decision: { label: 'Waiting decision', cls: 'bg-adm-gold/20 text-adm-ink' },
}

const signalName = (id: string) => SIGNALS.find((s) => s.id === id)?.label ?? id

function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-label={`More about ${label}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setOpen(false)}
        className="inline-flex size-18 items-center justify-center rounded-full text-adm-muted hover:text-adm-ink focus-visible:outline-2 focus-visible:outline-adm-s1"
      >
        <Info size={14} aria-hidden="true" />
      </button>
      {open && (
        <span role="tooltip" className="absolute right-0 top-22 z-20 w-[280px] rounded-8 border border-adm-line bg-adm-surface px-12 py-10 text-12 leading-[1.5] text-adm-ink shadow-lg">
          {children}
        </span>
      )}
    </span>
  )
}

function Big({ n, label }: { n: ReactNode; label: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[26px] font-semibold leading-none tracking-[-0.02em] text-adm-ink">{n}</p>
      <p className="mt-4 text-12 text-adm-muted">{label}</p>
    </div>
  )
}

const FLOW: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Watch, title: 'Source', text: 'Watch, phone or app' },
  { icon: Activity, title: 'Signal', text: 'A daily summary' },
  { icon: BrainCircuit, title: 'Brain decision', text: 'A rule fires' },
  { icon: Play, title: 'AKP / chapter', text: 'What the person gets' },
  { icon: Smile, title: 'Wellness', text: 'Did it help?' },
]

function SourceCard({ x }: { x: SourceImpact }) {
  const Icon = CAT_ICON[x.source.category]
  const st = STATUS[x.status]
  const used = x.personas.length > 0
  const actions = [...new Set(x.rules.map((r) => RULE_TYPE[r]))]
  return (
    <article className="relative flex min-w-0 flex-col gap-14 rounded-16 border border-adm-line bg-adm-surface p-18 transition-colors hover:border-adm-brand-ink/40">
      <header className="flex items-start gap-10">
        <span className="flex size-36 shrink-0 items-center justify-center rounded-12 bg-adm-brand-soft text-adm-brand-ink"><Icon size={18} aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold text-adm-ink"><Link to={`/admin/source-impact/${x.source.id}`} className="hover:underline">{x.source.name}</Link></h3>
          <p className="text-12 text-adm-muted">{CATEGORY_LABEL[x.source.category]}</p>
        </div>
        <span className={`rounded-full px-8 py-2 text-11 font-semibold ${st.cls}`}>{st.label}</span>
        <InfoTip label={x.source.name}>
          <b>Gives:</b> {x.source.data}.<br />
          <b>Access:</b> {x.source.access}.<br />
          <b>Privacy:</b> {x.source.privacy}
          {x.source.decision && <><br /><b>Open question:</b> {x.source.decision}</>}
        </InfoTip>
      </header>

      <div className="grid grid-cols-3 gap-10 border-y border-adm-line/60 py-12">
        <Big n={x.source.signals.length} label="signals" />
        <Big n={x.rules.length} label="brain rules" />
        <Big n={used ? x.personas.length : '–'} label="personas used it" />
      </div>

      <div>
        <p className="mb-6 flex items-center gap-4 text-11 font-semibold uppercase tracking-[0.06em] text-adm-muted">
          What it can do
          <InfoTip label="the rules">
            {x.rules.length ? x.rules.map((r) => <span key={r} className="block"><code>{r}</code>: {ruleById(r).label}</span>) : 'No rule reads this source yet.'}
            {x.source.signals.length > 0 && <span className="mt-6 block text-adm-muted">Signals: {x.source.signals.map(signalName).join(', ')}.</span>}
          </InfoTip>
        </p>
        {actions.length ? (
          <ul className="flex flex-wrap gap-6">
            {actions.map((t) => (
              <li key={t} className="flex items-center gap-4 rounded-full bg-adm-hover px-8 py-4 text-12 text-adm-ink">
                {DECISION_EFFECT[t].label}
                <InfoTip label={DECISION_EFFECT[t].label}>{DECISION_EFFECT[t].akp}</InfoTip>
              </li>
            ))}
          </ul>
        ) : <p className="text-12 text-adm-muted">Nothing yet: no rule reads it.</p>}
      </div>

      <Link to={`/admin/source-impact/${x.source.id}`} className="flex items-center gap-4 text-13 font-semibold text-adm-brand-ink hover:underline">
        See {featuresFor(x.source).length} features and how each one connects <ArrowRight size={14} aria-hidden="true" />
      </Link>

      <div className="mt-auto rounded-12 bg-adm-hover/60 p-12">
        <p className="mb-6 flex items-center gap-4 text-11 font-semibold uppercase tracking-[0.06em] text-adm-muted">
          In the simulation
          <InfoTip label="the simulation">
            {used ? <>
              Used by {x.personas.join(', ')}.<br />
              {Object.entries(x.byRule).map(([r, v]) => <span key={r} className="block"><code>{r}</code>: fired {v.fired}, reached the person {v.shown}</span>)}
              Outcomes: {x.outcomes.flip} reached the goal, {x.outcomes.care} sent to care, {x.outcomes.drop} stopped. The same people end the same way without data sources.
            </> : 'No persona had this source connected (our assumption from their stories), so its rules never fired.'}
          </InfoTip>
        </p>
        {used ? (
          <div className="grid grid-cols-3 gap-10">
            <Big n={x.fired} label="decisions" />
            <Big n={x.shown} label="reached the person" />
            <Big n={<span className={x.outcomesChanged ? 'text-adm-good-ink' : ''}>{x.outcomesChanged}/{x.personas.length}</span>} label="outcomes changed" />
          </div>
        ) : <p className="flex items-center gap-6 text-13 text-adm-ink-2"><CircleHelp size={14} aria-hidden="true" /> Not used by any persona. Its rules never fired.</p>}
      </div>
    </article>
  )
}

/**
 * Admin → AI brain → Data sources · impact: one card per data source with what
 * it can do, what that changes in a chapter, and what it did for the Series B
 * personas (simulated). For showing the business owner. Staging only
 * (RELEASES.sourceImpact). Data: src/admin/data/sourceImpact.ts.
 */
export function SourceImpactPage() {
  const [d, setD] = useState<SimData | null>(null)
  useEffect(() => {
    let on = true
    DEFAULT_ITERATION.load().then((x) => { if (on) setD(x) }).catch(() => {})
    return () => { on = false }
  }, [])
  const rows = useMemo(() => sourceImpact(d), [d])
  const t = useMemo(() => impactTotals(d), [d])
  const groups: { title: string; icon: LucideIcon; items: SourceImpact[] }[] = [
    { title: 'Approved', icon: CheckCircle2, items: rows.filter((x) => x.status === 'live') },
    { title: 'Waiting for your decision', icon: CircleHelp, items: rows.filter((x) => x.status !== 'live') },
  ]
  return (
    <div className="flex flex-col gap-24">
      <PageHeader
        eyebrow="AI brain"
        title="Data sources · impact"
        description="What each source lets the AI brain do, what it changes for the person, and what it did in the simulation."
      />

      <section aria-label="How it works" className="flex flex-wrap items-stretch gap-8">
        {FLOW.map((f, i) => (
          <div key={f.title} className="flex items-center gap-8">
            <div className="flex w-[168px] items-center gap-10 rounded-12 border border-adm-line bg-adm-surface px-12 py-10">
              <f.icon size={18} className="shrink-0 text-adm-brand-ink" aria-hidden="true" />
              <div><p className="text-13 font-semibold text-adm-ink">{f.title}</p><p className="text-12 text-adm-muted">{f.text}</p></div>
            </div>
            {i < FLOW.length - 1 && <ArrowRight size={16} className="text-adm-muted" aria-hidden="true" />}
          </div>
        ))}
      </section>

      <section aria-label="Simulation summary" className="rounded-16 border border-adm-line bg-adm-surface p-18">
        <div className="mb-12 flex flex-wrap items-center gap-8">
          <h2 className="text-[15px] font-semibold text-adm-ink">{DEFAULT_ITERATION.label}</h2>
          <span className="rounded-full bg-adm-gold/20 px-8 py-2 text-11 font-semibold text-adm-ink">Simulated · not real users</span>
          <InfoTip label="the simulation">
            Which sources each persona has connected is our assumption, read from their written story. Every signal is simulated. “Outcomes changed” compares the run with the same run without data sources. <Link className="underline" to="/admin/simulation">Open the Simulation Board</Link>
          </InfoTip>
        </div>
        {d ? (
          <div className="grid grid-cols-2 gap-16 md:grid-cols-5">
            <Big n={t.personas} label="personas" />
            <Big n={t.withSources} label="had a source connected" />
            <Big n={t.fired} label="brain decisions" />
            <Big n={t.shown} label="reached the person" />
            <Big n={`${t.changed} of ${t.personas}`} label="outcomes changed" />
          </div>
        ) : <p className="text-13 text-adm-muted">Loading the run…</p>}
        {d && t.changed === 0 && <p className="mt-12 text-13 text-adm-ink-2">Honest read: data sources changed what people saw, but no one’s end result yet.</p>}
      </section>

      {groups.map((g) => (
        <section key={g.title} aria-label={g.title} className="flex flex-col gap-12">
          <h2 className="flex items-center gap-6 text-[17px] font-semibold text-adm-ink"><g.icon size={18} aria-hidden="true" /> {g.title} <span className="text-adm-muted">({g.items.length})</span></h2>
          <div className="grid grid-cols-1 gap-14 md:grid-cols-2 xl:grid-cols-3">
            {g.items.map((x) => <SourceCard key={x.source.id} x={x} />)}
          </div>
        </section>
      ))}

      <section aria-label="Privacy" className="flex flex-wrap items-center gap-8 rounded-16 border border-adm-line bg-adm-surface p-16 text-13 text-adm-ink-2">
        <ShieldCheck size={18} className="text-adm-good-ink" aria-hidden="true" />
        <span className="font-semibold text-adm-ink">Privacy:</span> {PRIVACY_PROMISE}
        <InfoTip label="privacy">
          The person connects each source themselves and can pause, disconnect or delete it. Devices never diagnose; only the existing safety route applies. How long summaries are kept is our assumption and still needs your sign-off. <MapPin size={11} className="inline" aria-hidden="true" /> Weather needs only a rough area. <Link className="underline" to="/admin/brain-data-sources">Full model</Link>
        </InfoTip>
      </section>
    </div>
  )
}

const FEATURE_ICON: Record<FeatureIcon, LucideIcon> = {
  sleep: BedDouble, heart: HeartPulse, hrv: Pulse, steps: Footprints, workout: Dumbbell, mind: Sparkles, mood: Smile, cycle: Droplet,
  lungs: Wind, oxygen: Waves, temp: Thermometer, sun: Sun, stress: Gauge, energy: BatteryMedium, load: Activity, calendar: CalendarDays,
  tasks: ListTodo, map: MapPin, chat: MessageCircle, score: Gauge,
}

function Chip({ icon: I, children, tone = 'on' }: { icon: LucideIcon; children: ReactNode; tone?: 'on' | 'off' | 'area' }) {
  const cls = tone === 'off' ? 'border-dashed border-adm-line text-adm-muted' : tone === 'area' ? 'border-adm-good/30 bg-adm-good/10 text-adm-good-ink' : 'border-adm-line bg-adm-hover text-adm-ink'
  return <span className={`inline-flex items-center gap-4 rounded-full border px-8 py-2 text-12 ${cls}`}><I size={12} aria-hidden="true" />{children}</span>
}

const Arrow = () => <ChevronRight size={14} className="shrink-0 text-adm-muted" aria-hidden="true" />

function FeatureRow({ ft, impact }: { ft: SourceFeature; impact: SourceImpact | undefined }) {
  const Icon = FEATURE_ICON[ft.icon]
  const c = featureChain(ft)
  const fired = c.rules.reduce((n, r) => n + (impact?.byRule[r]?.fired ?? 0), 0)
  const shown = c.rules.reduce((n, r) => n + (impact?.byRule[r]?.shown ?? 0), 0)
  return (
    <li className={`grid grid-cols-[minmax(0,240px)_minmax(0,1fr)_auto] items-center gap-16 border-b border-adm-line/60 px-16 py-12 last:border-b-0 ${c.state === 'used' ? '' : 'bg-adm-hover/40'}`}>
      <div className="flex min-w-0 items-start gap-10">
        <span className={`flex size-32 shrink-0 items-center justify-center rounded-8 ${c.state === 'used' ? 'bg-adm-brand-soft text-adm-brand-ink' : 'bg-adm-hover text-adm-muted'}`}><Icon size={16} aria-hidden="true" /></span>
        <div className="min-w-0">
          <p className="flex items-center gap-6 text-13 font-semibold text-adm-ink">{ft.name}{ft.verify && <span className="rounded-full bg-adm-gold/25 px-6 text-11 font-semibold text-adm-ink">to verify</span>}</p>
          <p className="text-12 text-adm-muted">{ft.text}</p>
        </div>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-6">
        {c.state === 'never' && <Chip icon={Lock} tone="off">Never read · privacy</Chip>}
        {c.state === 'not-used' && <Chip icon={CircleHelp} tone="off">Not used yet</Chip>}
        {c.state === 'collected' && <>
          <Chip icon={Activity}>{ft.signals.map(signalName).join(', ')}</Chip><Arrow />
          <Chip icon={CircleHelp} tone="off">No rule reads it yet</Chip>
        </>}
        {c.state === 'used' && <>
          <Chip icon={Activity}>{ft.signals.map(signalName).join(', ')}</Chip><Arrow />
          <Chip icon={BrainCircuit}>{c.rules.length === 1 ? ruleById(c.rules[0]).label : `${c.rules.length} rules`}</Chip><Arrow />
          {c.decisions.map((t) => <Chip key={t} icon={Play}>{DECISION_EFFECT[t].label}</Chip>)}<Arrow />
          {c.areas.map((a) => <Chip key={a} icon={Smile} tone="area">{a}</Chip>)}
        </>}
      </div>
      <div className="flex items-center gap-8">
        {c.state === 'used' && (
          <span className="whitespace-nowrap text-12 text-adm-ink-2" title="Series B · Iteration 1, simulated">
            {impact?.personas.length ? <><b className="text-adm-ink">{fired}</b> fired · <b className="text-adm-ink">{shown}</b> shown</> : <span className="text-adm-muted">Never fired</span>}
          </span>
        )}
        <InfoTip label={ft.name}>
          <b>API:</b> <code>{ft.api}</code><br />
          {ft.signals.length > 0 && <><b>Signal ids:</b> {ft.signals.join(', ')}<br /></>}
          {c.rules.map((r) => <span key={r} className="mt-4 block"><code>{r}</code>: {ruleById(r).threshold}{impact?.byRule[r] && <> · fired {impact.byRule[r].fired}, shown {impact.byRule[r].shown}</>}</span>)}
          {c.decisions.map((t) => <span key={t} className="mt-4 block"><b>{DECISION_EFFECT[t].label}:</b> {DECISION_EFFECT[t].akp}</span>)}
          {ft.note && <span className="mt-4 block text-adm-muted">{ft.note}</span>}
          {ft.verify && <span className="mt-4 block text-adm-muted">To verify against the platform’s developer docs before building.</span>}
        </InfoTip>
      </div>
    </li>
  )
}

/** Admin → Data sources · impact → one source: its features and how each connects (feature → signal → rule → AKP → wellness area). */
export function SourceDetailPage() {
  const { sourceId = '' } = useParams()
  const source = sourceById(sourceId)
  const [d, setD] = useState<SimData | null>(null)
  useEffect(() => {
    let on = true
    DEFAULT_ITERATION.load().then((x) => { if (on) setD(x) }).catch(() => {})
    return () => { on = false }
  }, [])
  const impact = useMemo(() => sourceImpact(d).find((x) => x.source.id === sourceId), [d, sourceId])
  if (!source || source.status === 'removed-no-api') {
    return <div className="flex flex-col gap-12"><Link to="/admin/source-impact" className="flex items-center gap-4 text-13 text-adm-brand-ink"><ArrowLeft size={14} aria-hidden="true" /> All sources</Link><p className="text-14 text-adm-ink">No such source.</p></div>
  }
  const Icon = CAT_ICON[source.category]
  const st = STATUS[impact?.status ?? (source.decision ? 'decision' : 'live')]
  const feats = featuresFor(source)
  const chains = feats.map(featureChain)
  const count = (k: string) => chains.filter((c) => c.state === k).length
  const groups = [
    { title: 'Used by the brain', items: feats.filter((_, i) => chains[i].state === 'used') },
    { title: 'Read, no rule yet', items: feats.filter((_, i) => chains[i].state === 'collected') },
    { title: 'Not used yet', items: feats.filter((_, i) => chains[i].state === 'not-used' || chains[i].state === 'never') },
  ].filter((g) => g.items.length)
  return (
    <div className="flex flex-col gap-20">
      <Link to="/admin/source-impact" className="flex w-fit items-center gap-4 text-13 text-adm-brand-ink hover:underline"><ArrowLeft size={14} aria-hidden="true" /> All sources</Link>

      <header className="flex flex-wrap items-start gap-14 rounded-16 border border-adm-line bg-adm-surface p-18">
        <span className="flex size-48 shrink-0 items-center justify-center rounded-12 bg-adm-brand-soft text-adm-brand-ink"><Icon size={24} aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-8">
            <h1 className="text-[22px] font-semibold tracking-[-0.01em] text-adm-ink">{source.name}</h1>
            <span className={`rounded-full px-8 py-2 text-11 font-semibold ${st.cls}`}>{st.label}</span>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-16 gap-y-4 text-13 text-adm-ink-2">
            <span className="flex items-center gap-4"><KeyRound size={14} aria-hidden="true" /> {source.access}</span>
            <span className="flex items-center gap-4"><ShieldCheck size={14} className="text-adm-good-ink" aria-hidden="true" /> {source.privacy}</span>
          </div>
          {source.decision && <p className="mt-8 text-13 text-adm-ink"><b>Open question:</b> {source.decision}</p>}
        </div>
        <InfoTip label={source.name}>
          <b>Sign-in:</b> {source.auth}.<br />
          <b>Why:</b> {source.reason}<br />
          {source.cadence && <><b>Sync:</b> {source.cadence.text} (our assumption).</>}
        </InfoTip>
      </header>

      <section aria-label="Summary" className="grid grid-cols-2 gap-16 rounded-16 border border-adm-line bg-adm-surface p-18 md:grid-cols-4">
        <Big n={feats.length} label="features" />
        <Big n={count('used')} label="used by the brain" />
        <Big n={count('collected') + count('not-used') + count('never')} label="not used yet" />
        <Big n={impact?.personas.length ? `${impact.fired} / ${impact.shown}` : '0'} label={impact?.personas.length ? `fired / shown · ${impact.personas.length} personas` : 'personas used it (simulation)'} />
      </section>

      <div className="flex flex-wrap items-center gap-6 text-12 text-adm-muted">
        <span className="font-semibold uppercase tracking-[0.06em]">How to read a row</span>
        {['Feature', 'Signal', 'Brain rule', 'Chapter (AKP) change', 'Wellness area'].map((x, i, a) => <Fragment key={x}><span className="text-adm-ink-2">{x}</span>{i < a.length - 1 && <Arrow />}</Fragment>)}
        <InfoTip label="the chain">
          A feature is what the platform can give. The signal is the daily summary we keep. A brain rule reads signals and makes a decision; the decision changes the next chapter (its AKPs, length or reminder). The wellness area is the StateFlip the rule’s trigger belongs to. Numbers are from {DEFAULT_ITERATION.label}: simulated personas, not real users.
        </InfoTip>
      </div>

      {groups.map((g) => (
        <section key={g.title} aria-label={g.title} className="flex flex-col gap-8">
          <h2 className="text-[15px] font-semibold text-adm-ink">{g.title} <span className="text-adm-muted">({g.items.length})</span></h2>
          <ul className="overflow-hidden rounded-16 border border-adm-line bg-adm-surface">
            {g.items.map((ft) => <FeatureRow key={ft.name} ft={ft} impact={impact} />)}
          </ul>
        </section>
      ))}
      {d && impact && !impact.personas.length && <p className="text-13 text-adm-ink-2">In the simulation no persona had {source.name} connected, so none of its rules fired.</p>}
      {d && impact && impact.personas.length > 0 && impact.outcomesChanged === 0 && <p className="text-13 text-adm-ink-2">Honest read: it changed what {impact.personas.length} persona{impact.personas.length > 1 ? 's' : ''} saw, but no end result yet.</p>}
    </div>
  )
}
