import { ArrowRight, ChevronDown, FileText, Image as ImageIcon, Mic, Music, ShieldAlert, Tags, type LucideIcon } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Badge, PageHeader, type Tone } from '../../components/ui'
import {
  BUSINESS_FOLDED, CORE_REASONS, DORMANT_REASONS, EVIDENCE, EVIDENCE_LABEL, EVIDENCE_PLAIN, KIT_MEDIA, PHASE_WORD, REVIEW_STEPS, REVIEW_LABEL, TIERS, TIER_LABEL, TIER_PLAIN,
  TIER_REASON_TEXT, akp3, akp3Summary, akp3Tree, type Tier,
} from '../../data/akp3/akp3'
import { CHANGES, FINDINGS, SEVERITY_LABEL, type Severity } from '../../data/akp3/redTeam'
import { NAME_RULES } from '../../next/naming/nameRules'
import type { Media } from '../../data/akpUniversal'

/*
 * Admin → AI brain → AKP 3.0 (U223, J312; staging only, RELEASES.akp3). The
 * final AKP structure: AKP proposal 2.1 plus every fix the red team justified.
 * Every number comes from data/akp3 (a view over the live catalogue, which
 * stays unchanged). Phone first: one column, the tree as folding rows.
 */

const fmt = (n: number) => n.toLocaleString('en-US')
const TIER_BG: Record<Tier, string> = { core: 'bg-adm-ink', extended: 'bg-adm-s1', dormant: 'bg-adm-axis' }
const SEV_TONE: Record<Severity, Tone> = { critical: 'critical', high: 'serious', medium: 'warning', low: 'neutral' }
const MEDIA_ICON: Record<string, LucideIcon> = { script: FileText, voice: Mic, music: Music, image: ImageIcon }
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

function Block({ id, title, lead, children }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="flex min-w-0 scroll-mt-[calc(var(--staging-bar,0px)+16px)] flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-16 lg:p-20" data-akp3-section={id}>
      <h2 id={`${id}-h`} className="text-16 font-semibold text-adm-ink">{title}</h2>
      {lead && <p className="max-w-[760px] text-13 text-adm-ink-2">{lead}</p>}
      {children}
    </section>
  )
}

export function Akp3Page() {
  const s = useMemo(() => akp3Summary(), [])
  const tree = useMemo(() => akp3Tree(), [])
  const examples = useMemo(() => {
    const rows = akp3()
    const pick = (fn: string) => rows.find((r) => r.fn === fn && r.nameFixed && r.idChanged && r.tier === 'core')
    return ['Wellness', 'Business'].map(pick).filter((r) => !!r)
  }, [])
  const toc: [string, string][] = [['split', 'Core, extended, dormant'], ['tree', 'Structure'], ['naming', 'Naming'], ['evidence', 'Evidence and review'], ['changed', 'What changed from 2.1'], ['red-team', 'Red team']]

  return (
    <div className="flex min-w-0 flex-col gap-16" data-akp3>
      <PageHeader
        title="AKP 3.0"
        description="The final AKP structure: proposal 2.1 after a red-team roast, with every justified fix applied. Every number is computed from the live catalogue, which keeps its old ids and names as fields."
      />

      <nav aria-label="On this page" className="flex min-w-0 flex-wrap gap-6">
        {toc.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="rounded-full border border-adm-line bg-adm-surface px-10 py-4 text-12 text-adm-ink hover:bg-adm-hover">
            {label}
          </a>
        ))}
      </nav>

      {/* Headline + split */}
      <Block id="split" title={`${fmt(s.byTier.core)} core AKPs carry the product`} lead={<>All {fmt(s.total)} AKPs are kept and each sits in exactly one tier. The planner and the chapter builder choose from the core first; nothing is deleted.</>}>
        <div className="flex h-16 min-w-0 overflow-hidden rounded-full" role="img" aria-label={TIERS.map((t) => `${TIER_LABEL[t]} ${fmt(s.byTier[t])}`).join(', ')}>
          {TIERS.map((t) => <span key={t} className={TIER_BG[t]} style={{ width: `${(s.byTier[t] / s.total) * 100}%` }} />)}
        </div>
        <dl className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-3">
          {TIERS.map((t) => {
            const reasons = t === 'core' ? CORE_REASONS : t === 'dormant' ? DORMANT_REASONS : []
            return (
              <div key={t} className="flex min-w-0 flex-col gap-4 rounded-8 border border-adm-line bg-adm-bg p-12" data-tier={t}>
                <dt className="flex items-center gap-6 text-12 font-semibold text-adm-ink">
                  <span className={`size-10 shrink-0 rounded-2 ${TIER_BG[t]}`} aria-hidden="true" />
                  {TIER_LABEL[t]}
                </dt>
                <dd className="text-24 font-semibold tabular-nums text-adm-ink">{fmt(s.byTier[t])}</dd>
                <dd className="text-12 text-adm-ink-2">{TIER_PLAIN[t]}</dd>
                {reasons.length > 0 && (
                  <dd>
                    <ul className="flex flex-col gap-2 text-12 text-adm-ink-2">
                      {reasons.map((r) => (
                        <li key={r} className="flex justify-between gap-8">
                          <span>{TIER_REASON_TEXT[r]}</span>
                          <span className="tabular-nums text-adm-ink">{fmt(s.byReason[r])}</span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                )}
              </div>
            )
          })}
        </dl>
        <div className="flex min-w-0 flex-col gap-8">
          <h3 className="text-12 font-semibold text-adm-ink">What a chapter slot chooses from (Wellness)</h3>
          <ul className="grid min-w-0 grid-cols-2 gap-8 lg:grid-cols-4">
            {KIT_MEDIA.map((m) => {
              const Icon = MEDIA_ICON[m]
              return (
                <li key={m} className="flex min-w-0 items-center gap-8 rounded-8 border border-adm-line p-10" data-slot={m}>
                  <Icon size={16} aria-hidden="true" className="shrink-0 text-adm-ink-2" />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-12 text-adm-ink-2">{cap(m)}</span>
                    <span className="text-13 tabular-nums text-adm-ink">
                      <b>{fmt(s.coreByMedia[m as Media])}</b> core <span className="text-adm-muted">of {fmt(s.allByMedia[m as Media])}</span>
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="text-12 text-adm-ink-2">
            {s.kitReady} of {s.flips} StateFlips can fill a script, voice, music and image slot from the core alone. Of the Foundation 1,000, {fmt(s.foundationIn.core)} are core, {s.foundationIn.extended} extended and {s.foundationIn.dormant} dormant.
          </p>
        </div>
      </Block>

      {/* Tree */}
      <Block id="tree" title="Structure: 4 functions plus Analysis" lead={<>Function → dimension → layer → AKP. Layer is the AKP’s depth (Outcome → Skill); a chapter’s stage is a <b className="text-adm-ink">{PHASE_WORD}</b> (Mood, Habit, Skill). Open a function for its dimensions; the dark part of each bar is the core.</>}>
        <ul className="flex min-w-0 flex-col gap-8">
          {tree.map((f) => (
            <li key={f.fn}>
              <details className="group rounded-8 border border-adm-line" data-tree-fn={f.fn}>
                <summary className="flex min-w-0 cursor-pointer list-none items-center gap-8 px-12 py-10">
                  <ChevronDown size={14} aria-hidden="true" className="shrink-0 text-adm-ink-2 transition-transform group-open:rotate-180" />
                  <span className="min-w-0 flex-1 text-13 font-semibold text-adm-ink">{f.fn}</span>
                  <span className="shrink-0 text-12 tabular-nums text-adm-ink-2">
                    <b className="text-adm-ink">{fmt(f.core)}</b> core · {fmt(f.total)} · {f.dims.length} dimensions
                  </span>
                </summary>
                <div className="flex min-w-0 flex-col gap-8 border-t border-adm-line px-12 py-10">
                  {f.fn === 'Brand' && <p className="text-12 text-adm-ink-2">Marketing is a group inside Brand: {s.marketing} AKPs with MK- ids (the default for open question AKP-1).</p>}
                  {f.fn === 'Business' && (
                    <p className="text-12 text-adm-ink-2">
                      16 dimensions. {BUSINESS_FOLDED.map((b) => `${b.name} → ${b.into} (${b.rows} rows)`).join('; ')}: folded, they held no Business AKP. All Business AKPs are drafted by us; its core is the 20-AKP floor.
                    </p>
                  )}
                  <ul className="flex min-w-0 flex-col gap-6">
                    {f.dims.map((d) => (
                      <li key={d.name} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-8 gap-y-2 text-12" data-tree-dim={d.name}>
                        <span className="truncate text-adm-ink" title={d.layers.map((l) => `${l.layer} ${l.total}`).join(' · ')}>{d.name}</span>
                        <span className="tabular-nums text-adm-ink-2">{fmt(d.core)} / {fmt(d.total)}</span>
                        <span className="col-span-2 flex h-6 min-w-0 overflow-hidden rounded-full bg-adm-hover">
                          <span className="bg-adm-ink" style={{ width: `${(d.core / Math.max(1, f.dims[0].total)) * 100}%` }} />
                          <span className="bg-adm-axis" style={{ width: `${((d.total - d.core) / Math.max(1, f.dims[0].total)) * 100}%` }} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            </li>
          ))}
        </ul>
        <Link to="/admin/akps" className="inline-flex w-fit items-center gap-4 text-12 font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink">
          Every AKP with its 3.0 id, tier and evidence <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </Block>

      {/* Naming */}
      <Block id="naming" title="Naming: one id, one rule set" lead="Ids are function, layer, sub-level and number, and are frozen: a new AKP takes the next free number, so no existing id moves. The 2.1 id and the sheet id stay on every AKP.">
        <dl className="grid min-w-0 grid-cols-3 gap-8">
          <Stat label="Ids changed once" value={fmt(s.idsChanged)} />
          <Stat label="Names fixed" value={fmt(s.namesFixed)} />
          <Stat label="Break a rule now" value="0" />
        </dl>
        <ul className="flex min-w-0 flex-col gap-6">
          {examples.map((r) => (
            <li key={r.legacyId} className="flex min-w-0 flex-col gap-2 rounded-8 border border-adm-line bg-adm-bg p-10 text-12">
              <span className="min-w-0 break-words text-adm-muted">
                <span className="font-mono">{r.legacyUId}</span> · “{r.legacyName}”
              </span>
              <span className="min-w-0 break-words text-adm-ink">
                → <span className="font-mono font-semibold">{r.id}</span> · “{r.name}”
              </span>
            </li>
          ))}
        </ul>
        <ul className="grid min-w-0 gap-6 lg:grid-cols-2">
          {NAME_RULES.map((r) => (
            <li key={r.id} className="flex min-w-0 items-start gap-6 text-12 text-adm-ink-2">
              <Tags size={12} aria-hidden="true" className="mt-2 shrink-0" />
              <span><b className="text-adm-ink">{r.title}.</b> {r.check}</span>
            </li>
          ))}
        </ul>
      </Block>

      {/* Evidence */}
      <Block id="evidence" title="Evidence and review, stated as they are" lead="Evidence is what the AKP itself carries. A measurement plan says how an effect would be read; it is not evidence that there is one.">
        <dl className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-3">
          {EVIDENCE.map((e) => (
            <div key={e} className="flex min-w-0 flex-col gap-4 rounded-8 border border-adm-line bg-adm-bg p-12" data-evidence={e}>
              <dt className="text-12 font-semibold text-adm-ink">{EVIDENCE_LABEL[e]}</dt>
              <dd className="text-24 font-semibold tabular-nums text-adm-ink">{fmt(s.byEvidence[e])}</dd>
              <dd className="text-12 text-adm-ink-2">{EVIDENCE_PLAIN[e]}</dd>
            </div>
          ))}
        </dl>
        <h3 className="text-12 font-semibold text-adm-ink">Review workflow</h3>
        <ol className="grid min-w-0 grid-cols-2 gap-8 lg:grid-cols-4">
          {REVIEW_STEPS.map((r, i) => (
            <li key={r.id} className="flex min-w-0 flex-col gap-2 rounded-8 border border-adm-line p-10" data-review={r.id}>
              <span className="text-11 text-adm-muted">Step {i + 1}</span>
              <span className="text-13 font-semibold text-adm-ink">
                {REVIEW_LABEL[r.id]} <span className="tabular-nums font-normal text-adm-ink-2">· {fmt(s.byReview[r.id])}</span>
              </span>
              <span className="text-12 text-adm-ink-2">{r.what}</span>
            </li>
          ))}
        </ol>
        <p className="flex items-start gap-6 text-12 text-adm-ink-2">
          <ShieldAlert size={14} aria-hidden="true" className="mt-2 shrink-0" />
          Nobody has reviewed an AKP yet. Review starts with the {fmt(s.byTier.core)} core AKPs.
        </p>
      </Block>

      {/* What changed */}
      <Block id="changed" title="What changed from 2.1" lead="Like for like, the same catalogue counted the same way.">
        <ul className="flex min-w-0 flex-col divide-y divide-adm-line rounded-8 border border-adm-line">
          {CHANGES.map((c) => (
            <li key={c.what} className="grid min-w-0 grid-cols-1 gap-2 px-12 py-8 text-12 sm:grid-cols-[minmax(0,1fr)_120px_minmax(0,200px)] sm:items-center sm:gap-12" data-change>
              <span className="font-medium text-adm-ink">{c.what}</span>
              <span className="text-adm-muted">
                <span className="sm:hidden">2.1: </span>
                {c.before}
              </span>
              <span className="text-adm-ink">
                <span className="sm:hidden">3.0: </span>
                {c.after}
              </span>
            </li>
          ))}
        </ul>
      </Block>

      {/* Red team */}
      <Block id="red-team" title={`Red team: ${FINDINGS.length} findings, each with its fix`} lead="Six attackers: an AI engineer, a wellness and clinical expert, product, a data analyst, business and marketing, and a skeptical investor. Open a finding for its evidence.">
        <ol className="flex min-w-0 flex-col gap-6">
          {FINDINGS.map((f) => (
            <li key={f.id}>
              <details className="group rounded-8 border border-adm-line" data-finding={f.id}>
                <summary className="flex min-w-0 cursor-pointer list-none flex-col gap-4 px-12 py-10">
                  <span className="flex flex-wrap items-center gap-6">
                    <Badge tone={SEV_TONE[f.severity]}>{SEVERITY_LABEL[f.severity]}</Badge>
                    <span className="text-11 text-adm-muted">{f.angle}</span>
                  </span>
                  <span className="flex min-w-0 items-start gap-6 text-13 font-semibold text-adm-ink">
                    <span className="min-w-0 flex-1">{f.title}</span>
                    <ChevronDown size={14} aria-hidden="true" className="mt-2 shrink-0 text-adm-ink-2 transition-transform group-open:rotate-180" />
                  </span>
                </summary>
                <div className="flex min-w-0 flex-col gap-6 border-t border-adm-line px-12 py-10 text-12">
                  <p className="text-adm-ink-2"><b className="text-adm-ink">Evidence.</b> {f.evidence}</p>
                  <p className="text-adm-ink-2"><b className="text-adm-ink">Fix in 3.0.</b> {f.fix}</p>
                </div>
              </details>
            </li>
          ))}
        </ol>
      </Block>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-8 border border-adm-line bg-adm-bg p-10">
      <dt className="text-11 text-adm-ink-2">{label}</dt>
      <dd className="text-20 font-semibold tabular-nums text-adm-ink">{value}</dd>
    </div>
  )
}
