import {
  ArrowDown, ArrowRight, BookOpenCheck, Boxes, Briefcase, ChartLine, ChartPie, ChevronDown, ChevronRight, CircleCheck, CircleDashed, Combine, Copy, FileText, Fingerprint, FlaskConical, GitCompareArrows,
  HeartPulse, IdCard, Image as ImageIcon, Info, Layers, ListTree, Lock, Megaphone, Mic, Moon, Music, Network, Route, Scale, ServerCog, ShieldAlert, ShieldCheck, Sparkles, SpellCheck, Tags, Target,
  TrendingUp, TriangleAlert, Unlink, Workflow, type LucideIcon,
} from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  BUSINESS_FOLDED, CORE_REASONS, DORMANT_REASONS, EVIDENCE, EVIDENCE_LABEL, EVIDENCE_PLAIN, KIT_MEDIA, PHASE_WORD, REVIEW_STEPS, REVIEW_LABEL, TIERS, TIER_LABEL, TIER_PLAIN,
  TIER_REASON_TEXT, akp3, akp3Summary, akp3Tree, type Evidence, type Tier,
} from '../../data/akp3/akp3'
import { CHANGES, FINDINGS, SEVERITY_LABEL, type Severity } from '../../data/akp3/redTeam'
import { CONCERN_STATUS_LABEL, better, concerns, stillOpen, type Compare, type Concern, type ConcernStatus } from '../../data/akp3/better'
import { AkpExportLinks } from '../../components/akp/AkpExportLinks'
import { Drawer } from '../../components/Drawer'
import { RouteVersionTag } from '../../components/VersionTag'
import { NAME_RULES } from '../../next/naming/nameRules'
import type { Media, UniversalFunction } from '../../data/akpUniversal'

/*
 * Admin → AI brain → AKP 3.0 (U223, J312; staging only, RELEASES.akp3). The
 * final AKP structure: AKP proposal 2.1 plus every fix the red team justified.
 * Every number comes from data/akp3 (a view over the live catalogue, which
 * stays unchanged).
 *
 * U239: "What is better than before" leads the page.
 *
 * U242 (visual redesign): a hero with the thesis and four headline figures;
 * one colour per function (as the API Hub) and per tier (gold, a gold tint,
 * the axis grey), a Lucide icon in a tinted tile for every function, tier,
 * check and section; distributions as stacked bars and a donut; 2.1 → 3.0 as
 * before/after cards; concerns as status cards; long text moved into one
 * drawer and disclosures, never deleted. Colour only ever fills shapes; text
 * stays on the adm ink tokens so contrast holds in light and dark.
 */

const fmt = (n: number) => n.toLocaleString('en-US')
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const tint = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`

const FN_STYLE: Record<UniversalFunction, { color: string; Icon: LucideIcon; line: string }> = {
  Wellness: { color: 'var(--color-adm-s3)', Icon: HeartPulse, line: 'Sessions, techniques and the person' },
  Brand: { color: 'var(--color-adm-s6)', Icon: Sparkles, line: 'Voice, story and Marketing' },
  Product: { color: 'var(--color-adm-s1)', Icon: Boxes, line: 'Features and the experience' },
  Business: { color: 'var(--color-adm-s4)', Icon: Briefcase, line: 'Buyers, pricing and growth' },
  Analysis: { color: 'var(--color-adm-s5)', Icon: ChartLine, line: 'Signals and what they mean' },
}
const TIER_STYLE: Record<Tier, { color: string; Icon: LucideIcon }> = {
  core: { color: 'var(--color-adm-gold)', Icon: Target },
  extended: { color: tint('var(--color-adm-gold)', 42), Icon: Layers },
  dormant: { color: 'var(--color-adm-axis)', Icon: Moon },
}
const SEV_STYLE: Record<Severity, { color: string; Icon: LucideIcon }> = {
  critical: { color: 'var(--color-adm-critical)', Icon: ShieldAlert },
  high: { color: 'var(--color-adm-serious)', Icon: TriangleAlert },
  medium: { color: 'var(--color-adm-warning)', Icon: Info },
  low: { color: 'var(--color-adm-axis)', Icon: CircleDashed },
}
const SEVERITIES: Severity[] = ['critical', 'high', 'medium', 'low']
const EVIDENCE_STYLE: Record<Evidence, { color: string; Icon: LucideIcon }> = {
  'evidence-backed': { color: 'var(--color-adm-good)', Icon: FlaskConical },
  'practice-based': { color: 'var(--color-adm-s1)', Icon: BookOpenCheck },
  draft: { color: 'var(--color-adm-axis)', Icon: FileText },
}
const STATUS_STYLE: Record<ConcernStatus, { color: string; Icon: LucideIcon }> = {
  fixed: { color: 'var(--color-adm-good)', Icon: CircleCheck },
  partly: { color: 'var(--color-adm-warning)', Icon: CircleDashed },
  open: { color: 'var(--color-adm-critical)', Icon: TriangleAlert },
}
const MEDIA_ICON: Record<string, LucideIcon> = { script: FileText, voice: Mic, music: Music, image: ImageIcon }
const CONCERN_ICON: Record<string, LucideIcon> = { simpler: Combine, naming: SpellCheck, tree: ListTree, business: Briefcase, marketing: Megaphone, drivers: Route, depth: Scale, stress: ShieldAlert }
const COMPARE_ICON: Record<string, LucideIcon> = { naming: SpellCheck, ids: Fingerprint, tiers: Layers, offered: Target, orphans: Unlink, duplicates: Copy, coverage: Workflow, taxonomy: Briefcase, evidence: FlaskConical }
const OPEN_ICON: LucideIcon[] = [ShieldCheck, FlaskConical, TriangleAlert, ServerCog, Unlink, Route]

/* ----------------------------------------------------------------- parts */

function IconTile({ Icon, color, size = 36 }: { Icon: LucideIcon; color: string; size?: number }) {
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center rounded-8" style={{ width: size, height: size, background: tint(color, 16), color }}>
      <Icon size={Math.round(size * 0.5)} strokeWidth={2} />
    </span>
  )
}

function Pill({ color, children, Icon }: { color: string; children: ReactNode; Icon?: LucideIcon }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-4 whitespace-nowrap rounded-full px-8 py-2 text-[13px] font-medium leading-[18px] text-adm-ink" style={{ background: tint(color, 18), boxShadow: `inset 0 0 0 1px ${tint(color, 40)}` }}>
      {Icon ? <Icon size={13} aria-hidden="true" style={{ color }} /> : <span aria-hidden="true" className="size-6 rounded-full" style={{ background: color }} />}
      {children}
    </span>
  )
}

/** A horizontal stacked bar; `parts` in order, widths by share of their sum. */
function StackBar({ parts, label, h = 12 }: { parts: { key: string; value: number; color: string }[]; label: string; h?: number }) {
  const total = Math.max(1, parts.reduce((a, p) => a + p.value, 0))
  return (
    <div role="img" aria-label={label} className="flex w-full min-w-0 gap-2 overflow-hidden rounded-full" style={{ height: h }}>
      {parts.filter((p) => p.value > 0).map((p) => <span key={p.key} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${(p.value / total) * 100}%`, background: p.color }} />)}
    </div>
  )
}

function Donut({ parts, label, center, sub }: { parts: { key: string; value: number; color: string }[]; label: string; center: string; sub: string }) {
  const total = Math.max(1, parts.reduce((a, p) => a + p.value, 0))
  const r = 52
  const c = 2 * Math.PI * r
  const offs = parts.map((_, i) => parts.slice(0, i).reduce((a, p) => a + (p.value / total) * c, 0))
  return (
    <div className="relative size-[148px] shrink-0">
      <svg viewBox="0 0 128 128" className="size-full -rotate-90" role="img" aria-label={label}>
        <circle cx="64" cy="64" r={r} fill="none" stroke="var(--color-adm-line)" strokeWidth="14" />
        {parts.map((p, i) => <circle key={p.key} cx="64" cy="64" r={r} fill="none" stroke={p.color} strokeWidth="14" strokeDasharray={`${Math.max(0, (p.value / total) * c - 2)} ${c}`} strokeDashoffset={-offs[i]} />)}
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[24px] font-semibold leading-none tabular-nums text-adm-ink">{center}</span>
        <span className="mt-4 text-[13px] text-adm-muted">{sub}</span>
      </span>
    </div>
  )
}

function Section({ id, eyebrow, Icon, color, title, lede, children }: { id: string; eyebrow: string; Icon: LucideIcon; color: string; title: string; lede?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="flex min-w-0 scroll-mt-[calc(var(--staging-bar,0px)+16px)] flex-col gap-16 rounded-16 border border-adm-line bg-adm-surface p-16 lg:p-24" data-akp3-section={id}>
      <header className="flex min-w-0 items-start gap-12">
        <IconTile Icon={Icon} color={color} size={40} />
        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-adm-muted">{eyebrow}</span>
          <h2 id={`${id}-h`} className="text-[20px] font-semibold leading-[28px] tracking-[-0.01em] text-adm-ink lg:text-[22px] lg:leading-[30px]">{title}</h2>
          {lede && <p className="max-w-[68ch] text-[14px] leading-[1.5] text-adm-ink-2">{lede}</p>}
        </div>
      </header>
      {children}
    </section>
  )
}

function More({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group min-w-0 rounded-8 border border-adm-line">
      <summary className="flex cursor-pointer list-none items-center gap-8 px-12 py-8 text-[14px] font-medium text-adm-ink [&::-webkit-details-marker]:hidden">
        <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-adm-muted transition-transform group-open:rotate-180" />
        {label}
      </summary>
      <div className="flex min-w-0 flex-col gap-8 border-t border-adm-line px-12 py-10">{children}</div>
    </details>
  )
}

type DrawerContent = { kicker: string; title: string; Icon: LucideIcon; color: string; meta?: ReactNode; body: ReactNode }

function DrawerRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <span className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-adm-muted">{label}</span>
      <div className="text-[16px] leading-[1.6] text-adm-ink">{children}</div>
    </div>
  )
}

/* ------------------------------------------------------------------ page */

export function Akp3Page() {
  const s = useMemo(() => akp3Summary(), [])
  const b = useMemo(() => better(), [])
  const [drawer, setDrawer] = useState<DrawerContent | null>(null)
  const toc: [string, string, LucideIcon][] = [
    ['better', 'Better than before', TrendingUp], ['split', 'Tiers', ChartPie], ['tree', 'Structure', Network], ['naming', 'Naming', Tags],
    ['evidence', 'Evidence', BookOpenCheck], ['changed', 'What changed', GitCompareArrows], ['red-team', 'Red team', ShieldAlert],
  ]
  const kpis: { value: string; label: string; Icon: LucideIcon; color: string }[] = [
    { value: fmt(s.total), label: 'AKPs, every one in a tier', Icon: Boxes, color: 'var(--color-adm-gold)' },
    { value: `${b.backend.score}`, label: 'Backend-ready, of 100', Icon: ServerCog, color: 'var(--color-adm-s1)' },
    { value: `${s.kitReady}/${s.flips}`, label: 'StateFlips buildable from the core', Icon: Workflow, color: 'var(--color-adm-s3)' },
    { value: fmt(b.namingErrors), label: 'Naming errors', Icon: SpellCheck, color: 'var(--color-adm-good)' },
  ]

  return (
    <div className="flex min-w-0 flex-col gap-16 lg:gap-24" data-akp3>
      {/* Hero */}
      <header className="relative min-w-0 overflow-hidden rounded-16 border border-adm-line bg-adm-surface p-16 lg:p-28" data-akp3-hero="">
        <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(120% 90% at 100% 0%, ${tint('var(--color-adm-gold)', 22)}, transparent 60%)` }} />
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-4" style={{ background: 'var(--color-adm-gold)' }} />
        <div className="relative flex min-w-0 flex-col gap-16">
          <div className="flex min-w-0 flex-col gap-6">
            <span className="flex flex-wrap items-center gap-8">
              <span className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-adm-muted">AI brain · Final structure</span>
              <RouteVersionTag />
            </span>
            <h1 className="text-[28px] font-semibold leading-[36px] tracking-[-0.02em] text-adm-ink lg:text-[36px] lg:leading-[44px]">AKP 3.0</h1>
            <p className="max-w-[60ch] text-[16px] leading-[1.6] text-adm-ink-2">
              Proposal 2.1 after a red-team roast: <b className="font-semibold text-adm-ink">a small core the AI builds from, every AKP kept, every name clean.</b> Computed from the live catalogue, which keeps its old ids and names as fields.
            </p>
          </div>
          <dl className="grid min-w-0 grid-cols-2 gap-8 lg:grid-cols-4">
            {kpis.map((k) => (
              <div key={k.label} className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-12 lg:p-16" data-akp3-kpi="">
                <IconTile Icon={k.Icon} color={k.color} size={32} />
                <dd className="text-[28px] font-semibold leading-none tabular-nums text-adm-ink lg:text-[32px]">{k.value}</dd>
                <dt className="text-[13px] leading-[1.4] text-adm-ink-2">{k.label}</dt>
              </div>
            ))}
          </dl>
          <div className="flex min-w-0 flex-col gap-8">
            <StackBar h={10} label={TIERS.map((t) => `${TIER_LABEL[t]} ${fmt(s.byTier[t])}`).join(', ')} parts={TIERS.map((t) => ({ key: t, value: s.byTier[t], color: TIER_STYLE[t].color }))} />
            <span className="flex flex-wrap gap-x-12 gap-y-4 text-[13px] text-adm-ink-2">
              {TIERS.map((t) => (
                <span key={t} className="inline-flex items-center gap-6">
                  <span aria-hidden="true" className="size-8 rounded-full" style={{ background: TIER_STYLE[t].color }} />
                  {TIER_LABEL[t]} <b className="tabular-nums text-adm-ink">{fmt(s.byTier[t])}</b>
                </span>
              ))}
            </span>
          </div>
        </div>
      </header>

      <nav aria-label="On this page" className="-mx-16 flex min-w-0 gap-6 overflow-x-auto px-16 pb-2 lg:mx-0 lg:flex-wrap lg:px-0">
        {toc.map(([id, label, Icon]) => (
          <a key={id} href={`#${id}`} className="inline-flex shrink-0 items-center gap-6 rounded-full border border-adm-line bg-adm-surface px-12 py-6 text-[13px] font-medium text-adm-ink hover:bg-adm-hover">
            <Icon size={14} aria-hidden="true" className="text-adm-muted" />
            {label}
          </a>
        ))}
      </nav>

      <BetterThanBefore open={setDrawer} />
      <TierSplit />
      <Structure />
      <Naming />
      <EvidenceSection />
      <Changed />
      <RedTeam open={setDrawer} />

      <Drawer
        open={!!drawer}
        title={drawer?.title ?? ''}
        kicker={drawer?.kicker}
        icon={drawer ? <IconTile Icon={drawer.Icon} color={drawer.color} size={40} /> : undefined}
        meta={drawer?.meta}
        onClose={() => setDrawer(null)}
      >
        <div className="flex flex-col gap-16">{drawer?.body}</div>
      </Drawer>
    </div>
  )
}

/* --------------------------------------------- What is better than before */

function BetterThanBefore({ open }: { open: (d: DrawerContent) => void }) {
  const b = useMemo(() => better(), [])
  const cs = useMemo(() => concerns(), [])
  const still = useMemo(() => stillOpen(), [])
  const passing = b.backend.checks.filter((c) => c.score === 100).length
  const byStatus = (st: ConcernStatus) => cs.filter((c) => c.status === st).length
  const openCompare = (r: Compare) => open({
    kicker: 'AKP 2.1 → AKP 3.0', title: r.what, Icon: COMPARE_ICON[r.id] ?? GitCompareArrows, color: 'var(--color-adm-gold)',
    body: <><DrawerRow label="AKP 2.1">{r.before}</DrawerRow><DrawerRow label="AKP 3.0"><b className="font-semibold">{r.after}</b></DrawerRow><DrawerRow label="Why it matters">{r.why}</DrawerRow></>,
  })
  const openConcern = (c: Concern) => open({
    kicker: `Your concern · ${c.date}`, title: c.concern, Icon: CONCERN_ICON[c.id] ?? Info, color: STATUS_STYLE[c.status].color,
    meta: <Pill color={STATUS_STYLE[c.status].color} Icon={STATUS_STYLE[c.status].Icon}>{CONCERN_STATUS_LABEL[c.status]}</Pill>,
    body: <><DrawerRow label="What 3.0 changes">{c.change}</DrawerRow>{c.open && <DrawerRow label="Still open">{c.open}</DrawerRow>}</>,
  })

  return (
    <Section id="better" eyebrow="2.1 → 3.0, like for like" Icon={TrendingUp} color="var(--color-adm-good)" title="What is better than before" lede="The same catalogue, counted the same way. Then each concern you raised about the AKPs, what 3.0 changes, and what is still open.">
      <div className="grid min-w-0 grid-cols-1 gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ul className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3">
          {b.rows.map((r) => {
            const Icon = COMPARE_ICON[r.id] ?? GitCompareArrows
            const n = r.nums
            const delta = n ? n.after - n.before : 0
            const improved = n ? (n.better === 'down' ? delta < 0 : delta > 0) : true
            return (
              <li key={r.id} data-better={r.id} className="min-w-0">
                <button type="button" onClick={() => openCompare(r)} className="flex h-full w-full min-w-0 flex-col gap-10 rounded-12 border border-adm-line bg-adm-surface p-12 text-left hover:bg-adm-hover">
                  <span className="flex min-w-0 items-start gap-8">
                    <IconTile Icon={Icon} color="var(--color-adm-gold)" size={28} />
                    <span className="min-w-0 flex-1 text-[14px] font-semibold leading-[1.4] text-adm-ink">{r.what}</span>
                    <ChevronRight size={16} aria-hidden="true" className="mt-2 shrink-0 text-adm-muted" />
                  </span>
                  {n ? (
                    <span className="flex min-w-0 flex-wrap items-baseline gap-x-8 gap-y-4">
                      <span className="text-[18px] font-semibold tabular-nums text-adm-muted line-through decoration-adm-axis">{fmt(n.before)}</span>
                      <ArrowRight size={16} aria-hidden="true" className="self-center text-adm-muted" />
                      <span className="text-[28px] font-semibold leading-none tabular-nums text-adm-ink">{fmt(n.after)}</span>
                      {delta !== 0 && <Pill color={improved ? 'var(--color-adm-good)' : 'var(--color-adm-critical)'}>{delta > 0 ? '+' : '−'}{fmt(Math.abs(delta))}</Pill>}
                    </span>
                  ) : (
                    <span className="flex min-w-0 flex-col gap-4 text-[14px] leading-[1.45]">
                      <span className="text-adm-muted line-through decoration-adm-axis">{r.before}</span>
                      <span className="flex items-start gap-6 font-semibold text-adm-ink"><ArrowDown size={14} aria-hidden="true" className="mt-4 shrink-0" style={{ color: 'var(--color-adm-good)' }} />{r.after}</span>
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>

        <div className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line p-16" style={{ background: tint('var(--color-adm-s1)', 6) }} data-better-backend="">
          <span className="flex items-center gap-8">
            <IconTile Icon={ServerCog} color="var(--color-adm-s1)" size={32} />
            <span className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-adm-muted">Ready for the backend team</span>
          </span>
          <span className="flex items-center gap-12">
            <Gauge value={b.backend.score} />
            <span className="text-[14px] leading-[1.45] text-adm-ink-2">{passing} of {b.backend.checks.length} checks pass in full. 2.1 had no tiers or pinned ids, so it cannot be scored on the same checks.</span>
          </span>
          <AkpExportLinks note="Every record, its tier and any mapping, as the backend loads it." />
          <More label={`The ${b.backend.checks.length} checks`}>
            <ul className="flex flex-col gap-8">
              {b.backend.checks.map((c) => (
                <li key={c.label} className="flex flex-col gap-4">
                  <span className="flex items-center justify-between gap-8 text-[13px]">
                    <span className="flex min-w-0 items-center gap-6 text-adm-ink-2">
                      {c.score === 100 ? <CircleCheck size={14} aria-hidden="true" className="shrink-0" style={{ color: 'var(--color-adm-good)' }} /> : <CircleDashed size={14} aria-hidden="true" className="shrink-0" style={{ color: 'var(--color-adm-warning)' }} />}
                      {c.label}
                    </span>
                    <span className="font-semibold tabular-nums text-adm-ink">{c.score}</span>
                  </span>
                  <span className="h-4 overflow-hidden rounded-full bg-adm-line" aria-hidden="true">
                    <span className="block h-full rounded-full" style={{ width: `${c.score}%`, background: c.score === 100 ? 'var(--color-adm-good)' : 'var(--color-adm-warning)' }} />
                  </span>
                </li>
              ))}
            </ul>
          </More>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-10">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-8">
          <h3 className="text-[18px] font-semibold leading-[26px] text-adm-ink">Your concerns, and what 3.0 changes</h3>
          <span className="flex flex-wrap gap-6">
            {(['fixed', 'partly', 'open'] as ConcernStatus[]).filter((st) => byStatus(st) > 0).map((st) => (
              <Pill key={st} color={STATUS_STYLE[st].color} Icon={STATUS_STYLE[st].Icon}>{byStatus(st)} {CONCERN_STATUS_LABEL[st].toLowerCase()}</Pill>
            ))}
          </span>
        </div>
        <ol className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-4">
          {cs.map((c) => {
            const st = STATUS_STYLE[c.status]
            return (
              <li key={c.id} data-concern={c.id} className="min-w-0">
                <button type="button" onClick={() => openConcern(c)} className="flex h-full w-full min-w-0 flex-col gap-8 rounded-12 border border-adm-line p-12 text-left hover:bg-adm-hover" style={{ boxShadow: `inset 0 3px 0 ${st.color}` }}>
                  <span className="flex items-center justify-between gap-8">
                    <IconTile Icon={CONCERN_ICON[c.id] ?? Info} color={st.color} size={32} />
                    <Pill color={st.color} Icon={st.Icon}>{CONCERN_STATUS_LABEL[c.status]}</Pill>
                  </span>
                  <span className="line-clamp-3 text-[14px] font-semibold leading-[1.45] text-adm-ink">{c.concern}</span>
                  <span className="mt-auto flex items-center justify-between gap-8 text-[13px] text-adm-muted">
                    {c.date}
                    <span className="inline-flex items-center gap-2 font-medium text-adm-ink">What changed <ChevronRight size={14} aria-hidden="true" /></span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="flex min-w-0 flex-col gap-10 rounded-12 border border-dashed border-adm-line p-12 lg:p-16" data-better-open="">
        <span className="flex flex-col gap-2">
          <span className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-adm-muted">Still open, for information</span>
          <span className="text-[13px] leading-[1.45] text-adm-muted">None of these is scored or blocks the backend; they are listed so nothing reads as done when it is not.</span>
        </span>
        <ul className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3">
          {still.map((o, i) => (
            <li key={o.title} className="flex min-w-0 items-start gap-10">
              <IconTile Icon={OPEN_ICON[i % OPEN_ICON.length]} color="var(--color-adm-warning)" size={28} />
              <span className="flex min-w-0 flex-col gap-2 text-[13px]">
                <span className="text-[14px] font-semibold text-adm-ink">{o.title}</span>
                <span className="leading-[1.45] text-adm-ink-2">{o.status}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}

function Gauge({ value }: { value: number }) {
  const r = 30
  const c = 2 * Math.PI * r
  return (
    <span className="relative size-[76px] shrink-0">
      <svg viewBox="0 0 76 76" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="38" cy="38" r={r} fill="none" stroke="var(--color-adm-line)" strokeWidth="8" />
        <circle cx="38" cy="38" r={r} fill="none" stroke="var(--color-adm-s1)" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(value / 100) * c} ${c}`} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[24px] font-semibold tabular-nums text-adm-ink" data-better-score="">{value}</span>
    </span>
  )
}

/* ---------------------------------------------------------------- tiers */

function TierSplit() {
  const s = useMemo(() => akp3Summary(), [])
  const parts = TIERS.map((t) => ({ key: t, value: s.byTier[t], color: TIER_STYLE[t].color }))
  return (
    <Section id="split" eyebrow="Core, extended, dormant" Icon={ChartPie} color="var(--color-adm-gold)" title={`${fmt(s.byTier.core)} core AKPs carry the product`} lede={<>All {fmt(s.total)} AKPs are kept and each sits in exactly one tier. The planner and the chapter builder choose from the core first; nothing is deleted.</>}>
      <div className="flex min-w-0 flex-col items-center gap-16 sm:flex-row sm:items-stretch">
        <Donut parts={parts} label={TIERS.map((t) => `${TIER_LABEL[t]} ${fmt(s.byTier[t])}`).join(', ')} center={fmt(s.total)} sub="AKPs" />
        <dl className="grid w-full min-w-0 flex-1 grid-cols-1 gap-8 sm:grid-cols-3">
          {TIERS.map((t) => {
            const reasons = t === 'core' ? CORE_REASONS : t === 'dormant' ? DORMANT_REASONS : []
            const st = TIER_STYLE[t]
            const max = Math.max(1, ...reasons.map((r) => s.byReason[r]))
            return (
              <div key={t} className="flex min-w-0 flex-col gap-8 overflow-hidden rounded-12 border border-adm-line bg-adm-surface p-12" style={{ boxShadow: `inset 0 4px 0 ${st.color}` }} data-tier={t}>
                <dt className="flex items-center gap-8 pt-2">
                  <IconTile Icon={st.Icon} color={t === 'extended' ? 'var(--color-adm-gold)' : st.color} size={28} />
                  <span className="text-[14px] font-semibold text-adm-ink">{TIER_LABEL[t]}</span>
                  <span className="ml-auto text-[13px] tabular-nums text-adm-muted">{Math.round((s.byTier[t] / s.total) * 100)}%</span>
                </dt>
                <dd className="text-[28px] font-semibold leading-none tabular-nums text-adm-ink">{fmt(s.byTier[t])}</dd>
                <dd className="text-[13px] leading-[1.45] text-adm-ink-2">{TIER_PLAIN[t]}</dd>
                {reasons.length > 0 && (
                  <dd>
                    <ul className="flex flex-col gap-6">
                      {reasons.map((r) => (
                        <li key={r} className="flex flex-col gap-2 text-[13px]">
                          <span className="flex justify-between gap-8 text-adm-ink-2"><span className="min-w-0">{TIER_REASON_TEXT[r]}</span><b className="tabular-nums text-adm-ink">{fmt(s.byReason[r])}</b></span>
                          <span aria-hidden="true" className="h-4 overflow-hidden rounded-full bg-adm-line"><span className="block h-full rounded-full" style={{ width: `${(s.byReason[r] / max) * 100}%`, background: st.color }} /></span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                )}
              </div>
            )
          })}
        </dl>
      </div>

      <div className="flex min-w-0 flex-col gap-8">
        <h3 className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-adm-muted">Tiers by function</h3>
        <ul className="flex min-w-0 flex-col gap-8">
          {s.byFunction.map((f) => {
            const st = FN_STYLE[f.fn]
            return (
              <li key={f.fn} className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-10 gap-y-4 sm:grid-cols-[auto_120px_minmax(0,1fr)_auto]" data-fn-tiers={f.fn}>
                <IconTile Icon={st.Icon} color={st.color} size={28} />
                <span className="text-[14px] font-semibold text-adm-ink">{f.fn}</span>
                <span className="col-span-2 min-w-0 sm:col-span-1"><StackBar label={`${f.fn}: ${TIERS.map((t) => `${TIER_LABEL[t]} ${fmt(f.tiers[t])}`).join(', ')}`} parts={TIERS.map((t) => ({ key: t, value: f.tiers[t], color: TIER_STYLE[t].color }))} /></span>
                <span className="col-span-2 text-[13px] tabular-nums text-adm-ink-2 sm:col-span-1 sm:text-right"><b className="text-adm-ink">{fmt(f.tiers.core)}</b> core of {fmt(f.total)}</span>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="flex min-w-0 flex-col gap-8">
        <h3 className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-adm-muted">What a chapter slot chooses from (Wellness)</h3>
        <ul className="grid min-w-0 grid-cols-2 gap-8 lg:grid-cols-4">
          {KIT_MEDIA.map((m) => {
            const Icon = MEDIA_ICON[m]
            const core = s.coreByMedia[m as Media]
            const all = s.allByMedia[m as Media]
            return (
              <li key={m} className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line p-12" data-slot={m}>
                <span className="flex items-center gap-8">
                  <IconTile Icon={Icon} color={FN_STYLE.Wellness.color} size={28} />
                  <span className="text-[14px] font-medium text-adm-ink-2">{cap(m)}</span>
                </span>
                <span className="text-[14px] tabular-nums text-adm-ink-2"><b className="text-[22px] font-semibold text-adm-ink">{fmt(core)}</b> core <span className="text-adm-muted">of {fmt(all)}</span></span>
                <StackBar h={6} label={`${fmt(core)} core of ${fmt(all)}`} parts={[{ key: 'c', value: core, color: TIER_STYLE.core.color }, { key: 'r', value: all - core, color: 'var(--color-adm-line)' }]} />
              </li>
            )
          })}
        </ul>
        <p className="text-[14px] leading-[1.5] text-adm-ink-2">
          {s.kitReady} of {s.flips} StateFlips can fill a script, voice, music and image slot from the core alone. Of the Foundation 1,000, {fmt(s.foundationIn.core)} are core, {s.foundationIn.extended} extended and {s.foundationIn.dormant} dormant.
        </p>
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------- structure */

function Structure() {
  const s = useMemo(() => akp3Summary(), [])
  const tree = useMemo(() => akp3Tree(), [])
  const levels = ['Function', 'Dimension', 'Layer', 'AKP']
  return (
    <Section id="tree" eyebrow="The knowledge tree" Icon={Network} color="var(--color-adm-s5)" title="4 functions plus Analysis" lede={<>Layer is the AKP’s depth (Outcome → Skill); a chapter’s stage is a <b className="text-adm-ink">{PHASE_WORD}</b> (Mood, Habit, Skill). Open a function for its dimensions; the gold part of each bar is the core.</>}>
      <ol aria-label="Levels" className="flex min-w-0 flex-wrap items-center gap-6">
        {levels.map((l, i) => (
          <li key={l} className="flex items-center gap-6">
            <span className="rounded-8 border border-adm-line bg-adm-bg px-10 py-4 text-[13px] font-medium text-adm-ink" style={{ marginLeft: 0 }}>{l}</span>
            {i < levels.length - 1 && <ChevronRight size={14} aria-hidden="true" className="text-adm-muted" />}
          </li>
        ))}
      </ol>
      <ul className="flex min-w-0 flex-col gap-8">
        {tree.map((f) => {
          const st = FN_STYLE[f.fn]
          const top = Math.max(1, f.dims[0]?.total ?? 1)
          return (
            <li key={f.fn}>
              <details className="group min-w-0 overflow-hidden rounded-12 border border-adm-line" data-tree-fn={f.fn} style={{ boxShadow: `inset 4px 0 0 ${st.color}` }}>
                <summary className="flex min-w-0 cursor-pointer list-none flex-col gap-8 py-12 pl-16 pr-12 [&::-webkit-details-marker]:hidden">
                  <span className="flex min-w-0 items-center gap-10">
                    <IconTile Icon={st.Icon} color={st.color} size={36} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-[16px] font-semibold text-adm-ink">{f.fn}</span>
                      <span className="truncate text-[13px] text-adm-muted">{st.line}</span>
                    </span>
                    <span className="hidden shrink-0 text-right text-[13px] tabular-nums text-adm-ink-2 sm:block">
                      <b className="text-[16px] text-adm-ink">{fmt(f.core)}</b> core · {fmt(f.total)} · {f.dims.length} dimensions
                    </span>
                    <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-adm-muted transition-transform group-open:rotate-180" />
                  </span>
                  <StackBar h={8} label={`${f.fn}: ${fmt(f.core)} core of ${fmt(f.total)}`} parts={[{ key: 'c', value: f.core, color: TIER_STYLE.core.color }, { key: 'r', value: f.total - f.core, color: tint(st.color, 35) }]} />
                  <span className="text-[13px] tabular-nums text-adm-ink-2 sm:hidden"><b className="text-adm-ink">{fmt(f.core)}</b> core · {fmt(f.total)} · {f.dims.length} dimensions</span>
                </summary>
                <div className="flex min-w-0 flex-col gap-10 border-t border-adm-line py-12 pl-16 pr-12">
                  {f.fn === 'Brand' && <p className="text-[13px] leading-[1.45] text-adm-ink-2">Marketing is a group inside Brand: {s.marketing} AKPs with MK- ids (the default for open question AKP-1).</p>}
                  {f.fn === 'Business' && (
                    <p className="text-[13px] leading-[1.45] text-adm-ink-2">
                      16 dimensions. {BUSINESS_FOLDED.map((x) => `${x.name} → ${x.into} (${x.rows} rows)`).join('; ')}: folded, they held no Business AKP. All Business AKPs are drafted by us; its core is the 20-AKP floor.
                    </p>
                  )}
                  <ul className="flex min-w-0 flex-col gap-8 border-l-2 pl-12" style={{ borderColor: tint(st.color, 45) }}>
                    {f.dims.map((d) => (
                      <li key={d.name} className="relative grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-8 gap-y-4 text-[13px]" data-tree-dim={d.name}>
                        <span aria-hidden="true" className="absolute -left-12 top-8 h-2 w-8" style={{ background: tint(st.color, 45) }} />
                        <span className="truncate text-adm-ink" title={d.layers.map((l) => `${l.layer} ${l.total}`).join(' · ')}>{d.name}</span>
                        <span className="tabular-nums text-adm-ink-2"><b className="text-adm-ink">{fmt(d.core)}</b> / {fmt(d.total)}</span>
                        <span className="col-span-2 flex h-6 min-w-0 overflow-hidden rounded-full bg-adm-hover">
                          <span style={{ width: `${(d.core / top) * 100}%`, background: TIER_STYLE.core.color }} />
                          <span style={{ width: `${((d.total - d.core) / top) * 100}%`, background: tint(st.color, 35) }} />
                        </span>
                        <span className="col-span-2 flex min-w-0 flex-wrap gap-4">
                          {d.layers.map((l) => <span key={l.layer} className="rounded-4 bg-adm-hover px-6 text-[13px] tabular-nums text-adm-ink-2">{l.layer} {fmt(l.total)}</span>)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            </li>
          )
        })}
      </ul>
      <Link to="/admin/akps" className="inline-flex w-fit items-center gap-4 text-[14px] font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink">
        Every AKP with its 3.0 id, tier and evidence <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </Section>
  )
}

/* ---------------------------------------------------------------- naming */

function Naming() {
  const s = useMemo(() => akp3Summary(), [])
  const b = useMemo(() => better(), [])
  const examples = useMemo(() => {
    const rows = akp3()
    const pick = (fn: string) => rows.find((r) => r.fn === fn && r.nameFixed && r.idChanged && r.tier === 'core')
    return ['Wellness', 'Business'].map(pick).filter((r) => !!r)
  }, [])
  const stats: { label: string; value: string; Icon: LucideIcon; color: string }[] = [
    { label: 'Ids changed once', value: fmt(s.idsChanged), Icon: IdCard, color: 'var(--color-adm-s1)' },
    { label: 'Names fixed', value: fmt(s.namesFixed), Icon: SpellCheck, color: 'var(--color-adm-gold)' },
    { label: 'Break a rule now', value: fmt(b.namingErrors), Icon: CircleCheck, color: 'var(--color-adm-good)' },
  ]
  return (
    <Section id="naming" eyebrow="One id, one rule set" Icon={Tags} color="var(--color-adm-s1)" title="Naming" lede="Ids are function, layer, sub-level and number, and are frozen: a new AKP takes the next free number, so no existing id moves. The 2.1 id and the sheet id stay on every AKP.">
      <dl className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-3">
        {stats.map((x) => (
          <div key={x.label} className="flex min-w-0 items-center gap-10 rounded-12 border border-adm-line p-12">
            <IconTile Icon={x.Icon} color={x.color} size={32} />
            <span className="flex min-w-0 flex-col">
              <dd className="text-[24px] font-semibold leading-none tabular-nums text-adm-ink">{x.value}</dd>
              <dt className="mt-4 text-[13px] text-adm-ink-2">{x.label}</dt>
            </span>
          </div>
        ))}
      </dl>
      <ul className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-2">
        {examples.map((r) => (
          <li key={r.legacyId} className="flex min-w-0 flex-col gap-6 rounded-12 border border-adm-line bg-adm-bg p-12 text-[13px]">
            <span className="flex min-w-0 flex-wrap items-center gap-6 text-adm-muted">
              <Lock size={13} aria-hidden="true" className="shrink-0" />
              <span className="font-mono line-through decoration-adm-axis">{r.legacyUId}</span>
              <span className="min-w-0 break-words">“{r.legacyName}”</span>
            </span>
            <span className="flex min-w-0 flex-wrap items-center gap-6 text-adm-ink">
              <ArrowDown size={14} aria-hidden="true" className="shrink-0" style={{ color: 'var(--color-adm-good)' }} />
              <span className="rounded-4 px-6 font-mono font-semibold" style={{ background: tint(FN_STYLE[r.fn as UniversalFunction]?.color ?? 'var(--color-adm-s1)', 16) }}>{r.id}</span>
              <span className="min-w-0 break-words text-[14px] font-medium">“{r.name}”</span>
            </span>
          </li>
        ))}
      </ul>
      <More label={`The ${NAME_RULES.length} naming rules`}>
        <ul className="grid min-w-0 gap-8 lg:grid-cols-2">
          {NAME_RULES.map((r) => (
            <li key={r.id} className="flex min-w-0 items-start gap-8 text-[13px] leading-[1.45] text-adm-ink-2">
              <CircleCheck size={14} aria-hidden="true" className="mt-2 shrink-0" style={{ color: 'var(--color-adm-good)' }} />
              <span><b className="text-adm-ink">{r.title}.</b> {r.check}</span>
            </li>
          ))}
        </ul>
      </More>
    </Section>
  )
}

/* -------------------------------------------------------------- evidence */

function EvidenceSection() {
  const s = useMemo(() => akp3Summary(), [])
  return (
    <Section id="evidence" eyebrow="Stated as they are" Icon={BookOpenCheck} color="var(--color-adm-good)" title="Evidence and review" lede="Evidence is what the AKP itself carries. A measurement plan says how an effect would be read; it is not evidence that there is one.">
      <StackBar h={12} label={EVIDENCE.map((e) => `${EVIDENCE_LABEL[e]} ${fmt(s.byEvidence[e])}`).join(', ')} parts={EVIDENCE.map((e) => ({ key: e, value: s.byEvidence[e], color: EVIDENCE_STYLE[e].color }))} />
      <dl className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-3">
        {EVIDENCE.map((e) => {
          const st = EVIDENCE_STYLE[e]
          return (
            <div key={e} className="flex min-w-0 flex-col gap-6 rounded-12 border border-adm-line p-12" style={{ boxShadow: `inset 0 3px 0 ${st.color}` }} data-evidence={e}>
              <dt className="flex items-center gap-8 pt-2">
                <IconTile Icon={st.Icon} color={e === 'draft' ? 'var(--color-adm-muted)' : st.color} size={28} />
                <span className="text-[14px] font-semibold text-adm-ink">{EVIDENCE_LABEL[e]}</span>
              </dt>
              <dd className="text-[28px] font-semibold leading-none tabular-nums text-adm-ink">{fmt(s.byEvidence[e])}</dd>
              <dd className="text-[13px] leading-[1.45] text-adm-ink-2">{EVIDENCE_PLAIN[e]}</dd>
            </div>
          )
        })}
      </dl>
      <h3 className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-adm-muted">Review workflow</h3>
      <ol className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {REVIEW_STEPS.map((r, i) => (
          <li key={r.id} className="relative flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line p-12" data-review={r.id}>
            <span className="flex items-center gap-8">
              <span aria-hidden="true" className="inline-flex size-24 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold text-adm-ink" style={{ background: tint('var(--color-adm-good)', 18) }}>{i + 1}</span>
              <span className="text-[14px] font-semibold text-adm-ink">{REVIEW_LABEL[r.id]}</span>
              <span className="ml-auto text-[14px] font-semibold tabular-nums text-adm-ink">{fmt(s.byReview[r.id])}</span>
            </span>
            <span className="text-[13px] leading-[1.45] text-adm-ink-2">{r.what}</span>
          </li>
        ))}
      </ol>
      <p className="flex items-start gap-8 rounded-12 p-12 text-[14px] leading-[1.5] text-adm-ink" style={{ background: tint('var(--color-adm-warning)', 14) }}>
        <ShieldAlert size={16} aria-hidden="true" className="mt-2 shrink-0" style={{ color: 'var(--color-adm-serious)' }} />
        Nobody has reviewed an AKP yet. Review starts with the {fmt(s.byTier.core)} core AKPs.
      </p>
    </Section>
  )
}

/* --------------------------------------------------------------- changed */

function Changed() {
  return (
    <Section id="changed" eyebrow="The summary table" Icon={GitCompareArrows} color="var(--color-adm-gold)" title="What changed from 2.1" lede="Like for like, the same catalogue counted the same way.">
      <ul className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-2">
        {CHANGES.map((c) => (
          <li key={c.what} className="flex min-w-0 flex-col gap-6 rounded-12 border border-adm-line p-12" data-change>
            <span className="text-[14px] font-semibold text-adm-ink">{c.what}</span>
            <span className="flex min-w-0 flex-wrap items-center gap-8 text-[14px] tabular-nums">
              <span className="rounded-full bg-adm-hover px-8 py-2 text-adm-muted"><span className="sr-only">2.1: </span>{c.before}</span>
              <ArrowRight size={14} aria-hidden="true" className="shrink-0 text-adm-muted" />
              <span className="rounded-full px-8 py-2 font-semibold text-adm-ink" style={{ background: tint('var(--color-adm-gold)', 24) }}><span className="sr-only">3.0: </span>{c.after}</span>
            </span>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/* -------------------------------------------------------------- red team */

function RedTeam({ open }: { open: (d: DrawerContent) => void }) {
  const counts = SEVERITIES.map((sv) => ({ sv, n: FINDINGS.filter((f) => f.severity === sv).length }))
  return (
    <Section id="red-team" eyebrow="Stress test" Icon={ShieldAlert} color="var(--color-adm-critical)" title={`Red team: ${FINDINGS.length} findings, each with its fix`} lede="Six attackers: an AI engineer, a wellness and clinical expert, product, a data analyst, business and marketing, and a skeptical investor. Open a finding for its evidence and fix.">
      <div className="flex min-w-0 flex-col gap-8">
        <StackBar h={10} label={counts.map((c) => `${SEVERITY_LABEL[c.sv]} ${c.n}`).join(', ')} parts={counts.map((c) => ({ key: c.sv, value: c.n, color: SEV_STYLE[c.sv].color }))} />
        <span className="flex flex-wrap gap-6">
          {counts.map((c) => <Pill key={c.sv} color={SEV_STYLE[c.sv].color} Icon={SEV_STYLE[c.sv].Icon}>{c.n} {SEVERITY_LABEL[c.sv].toLowerCase()}</Pill>)}
        </span>
      </div>
      <ol className="flex min-w-0 flex-col gap-6">
        {FINDINGS.map((f) => {
          const st = SEV_STYLE[f.severity]
          return (
            <li key={f.id} data-finding={f.id}>
              <button
                type="button"
                onClick={() => open({
                  kicker: `${SEVERITY_LABEL[f.severity]} · ${f.angle}`, title: f.title, Icon: st.Icon, color: st.color,
                  meta: <Pill color={st.color} Icon={st.Icon}>{SEVERITY_LABEL[f.severity]}</Pill>,
                  body: <><DrawerRow label="Evidence">{f.evidence}</DrawerRow><DrawerRow label="Fix in 3.0">{f.fix}</DrawerRow></>,
                })}
                className="flex w-full min-w-0 items-center gap-10 rounded-12 border border-adm-line py-10 pl-14 pr-12 text-left hover:bg-adm-hover"
                style={{ boxShadow: `inset 4px 0 0 ${st.color}` }}
              >
                <IconTile Icon={st.Icon} color={st.color} size={28} />
                <span className="flex min-w-0 flex-1 flex-col gap-2">
                  <span className="text-[14px] font-semibold leading-[1.4] text-adm-ink">{f.title}</span>
                  <span className="text-[13px] text-adm-muted">{SEVERITY_LABEL[f.severity]} · {f.angle}</span>
                </span>
                <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-adm-muted" />
              </button>
            </li>
          )
        })}
      </ol>
    </Section>
  )
}

