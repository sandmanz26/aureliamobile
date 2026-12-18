import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Activity, ArrowRight, BrainCircuit, CalendarDays, CheckCircle2, CircleHelp, CloudSun, HeartPulse, Info, ListTodo, MapPin, MessageCircle, Play, ShieldCheck, Smile, Watch, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui'
import { DECISION_EFFECT, RULE_TYPE, impactTotals, sourceImpact, type SourceImpact, type SourceStatusLabel } from '../data/sourceImpact'
import { ruleById } from '../data/signalRules'
import { SIGNALS } from '../data/signals'
import { CATEGORY_LABEL, PRIVACY_PROMISE, type SourceCategory } from '../data/sourceRegistry'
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
  planned: { label: 'Planned', cls: 'bg-adm-hover text-adm-ink-2' },
  decision: { label: 'Needs your decision', cls: 'bg-adm-gold/20 text-adm-ink' },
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
    <article className="flex min-w-0 flex-col gap-14 rounded-16 border border-adm-line bg-adm-surface p-18">
      <header className="flex items-start gap-10">
        <span className="flex size-36 shrink-0 items-center justify-center rounded-12 bg-adm-brand-soft text-adm-brand-ink"><Icon size={18} aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold text-adm-ink">{x.source.name}</h3>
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
