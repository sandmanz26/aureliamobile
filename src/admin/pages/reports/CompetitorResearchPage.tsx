import { Check, ExternalLink, FileDown, Minus, Sparkles, Swords } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, PageHeader, Panel } from '../../components/ui'
import { DonutChart, HorizontalBarChart } from './ReportCharts'
import { CHART_TONES } from './reportColors'
import {
  ARENA_META,
  AURELIA_BENCHMARK,
  AURELIA_PLAYBOOK,
  COMPETITOR_PROFILES,
  EXECUTIVE_TAKEAWAYS,
  MACRO_BENCHMARKS,
  RESEARCH_UPDATED,
  type CapabilityLevel,
  type CompetitorArena,
  type CompetitorProfile,
} from '../../data/competitorResearch'

const ARENA_TABS: readonly { id: 'all' | CompetitorArena; label: string }[] = [
  { id: 'all', label: `All (${COMPETITOR_PROFILES.length})` },
  { id: 'meditation', label: ARENA_META.meditation.short },
  { id: 'adaptive-audio', label: ARENA_META['adaptive-audio'].short },
  { id: 'wearable', label: ARENA_META.wearable.short },
  { id: 'ai-companion', label: ARENA_META['ai-companion'].short },
]

function PillarDot({ level }: { level: CapabilityLevel }) {
  if (level === 'strong') {
    return (
      <span
        title="Core strength"
        className="inline-flex items-center gap-4 rounded-full bg-adm-ok/15 px-8 py-2 text-11 font-semibold text-adm-ok"
      >
        <Check size={11} strokeWidth={2.6} aria-hidden="true" /> Strong
      </span>
    )
  }
  if (level === 'partial') {
    return (
      <span
        title="Partial or indirect"
        className="inline-flex items-center gap-4 rounded-full bg-adm-warning/15 px-8 py-2 text-11 font-medium text-adm-warning"
      >
        Partial
      </span>
    )
  }
  return (
    <span title="Not present" className="inline-flex items-center gap-3 text-11 text-adm-muted">
      <Minus size={11} aria-hidden="true" /> None
    </span>
  )
}

/**
 * Clean SVG 2×2 Strategic Positioning Quadrant (reused verbatim on screen and
 * in the A4 Print/PDF export page so both look razor-sharp).
 */
export function PositioningQuadrantSvg({ compact = false }: { compact?: boolean }) {
  const W = 560
  const H = compact ? 270 : 310
  const padL = 44
  const padR = 24
  const padT = 26
  const padB = 34
  const plotW = W - padL - padR
  const plotH = H - padT - padB

  const xOf = (v: number) => padL + (v / 100) * plotW
  const yOf = (v: number) => padT + plotH - (v / 100) * plotH

  const arenaColor: Record<CompetitorArena, string> = {
    meditation: '#6B7280',
    'adaptive-audio': '#2563EB',
    wearable: '#059669',
    'ai-companion': '#7C3AED',
  }

  const auX = xOf(AURELIA_BENCHMARK.position.adaptivity)
  const auY = yOf(AURELIA_BENCHMARK.position.embodiment)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full overflow-visible"
      role="img"
      aria-label="Strategic positioning map comparing Aurelia against 8 competitors on adaptivity and embodied audio outcome"
    >
      {/* Target top-right whitespace highlight */}
      <rect
        x={padL + plotW * 0.56}
        y={padT}
        width={plotW * 0.44}
        height={plotH * 0.44}
        rx={12}
        fill="rgba(255, 168, 45, 0.11)"
        stroke="rgba(217, 119, 6, 0.35)"
        strokeDasharray="4 4"
      />
      <text
        x={padL + plotW * 0.58}
        y={padT + 16}
        fontSize="10"
        fontWeight="600"
        fill="#9A5B0C"
      >
        UNCONTESTED WHITESPACE
      </text>

      {/* Axes & quadrant midlines */}
      <rect
        x={padL}
        y={padT}
        width={plotW}
        height={plotH}
        rx={8}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.14"
      />
      <line
        x1={padL + plotW / 2}
        y1={padT}
        x2={padL + plotW / 2}
        y2={padT + plotH}
        stroke="currentColor"
        strokeOpacity="0.14"
        strokeDasharray="3 4"
      />
      <line
        x1={padL}
        y1={padT + plotH / 2}
        x2={padL + plotW}
        y2={padT + plotH / 2}
        stroke="currentColor"
        strokeOpacity="0.14"
        strokeDasharray="3 4"
      />

      {/* Axis labels */}
      <text x={padL} y={H - 10} fontSize="10" fill="currentColor" opacity="0.58">
        ← Static content library
      </text>
      <text x={padL + plotW} y={H - 10} textAnchor="end" fontSize="10" fill="currentColor" opacity="0.58">
        Real-time adaptive intervention →
      </text>
      <text x={padL} y={15} fontSize="10" fill="currentColor" opacity="0.58">
        ↑ Embodied audio &amp; somatic outcome
      </text>
      <text x={padL + plotW} y={15} textAnchor="end" fontSize="10" fill="currentColor" opacity="0.58">
        Insight / text chat only ↓
      </text>

      {/* Competitor dots */}
      {COMPETITOR_PROFILES.map((c) => {
        const cx = xOf(c.position.adaptivity)
        const cy = yOf(c.position.embodiment)
        const labelRight = c.position.adaptivity < 70
        return (
          <g key={c.id}>
            <circle cx={cx} cy={cy} r={6} fill={arenaColor[c.arena]} opacity={0.9} />
            <text
              x={labelRight ? cx + 9 : cx - 9}
              y={cy + 3.5}
              textAnchor={labelRight ? 'start' : 'end'}
              fontSize="10.5"
              fontWeight="500"
              fill="currentColor"
              opacity="0.86"
            >
              {c.name.split(' (')[0]}
            </text>
          </g>
        )
      })}

      {/* Aurelia target marker */}
      <circle cx={auX} cy={auY} r={14} fill="rgba(255, 136, 27, 0.22)" />
      <circle cx={auX} cy={auY} r={7.5} fill="#FF881B" stroke="#FFFFFF" strokeWidth="2" />
      <text
        x={auX - 11}
        y={auY + 4}
        textAnchor="end"
        fontSize="11.5"
        fontWeight="700"
        fill="#B45309"
      >
        Aurelia
      </text>
    </svg>
  )
}

function CompetitorDeepCard({ c }: { c: CompetitorProfile }) {
  return (
    <article
      data-research-competitor={c.id}
      className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-16"
    >
      <div className="flex items-start justify-between gap-10">
        <div className="min-w-0">
          <p className="text-11 font-semibold uppercase tracking-[0.06em] text-adm-muted">{c.arenaLabel}</p>
          <h3 className="mt-2 text-[17px] font-semibold tracking-[-0.015em] text-adm-ink">{c.name}</h3>
          <p className="mt-1 text-12 text-adm-ink-2">{c.tagline}</p>
        </div>
        <span className="shrink-0 rounded-8 border border-adm-line bg-adm-bg px-8 py-4 text-12 font-semibold tabular-nums text-adm-ink">
          ${c.annualAnchorUsd}/yr
        </span>
      </div>

      <dl className="grid grid-cols-[96px_1fr] gap-x-10 gap-y-6 text-12">
        <dt className="text-adm-muted">Pricing</dt>
        <dd className="min-w-0 text-adm-ink-2">{c.pricing}</dd>
        <dt className="text-adm-muted">Traction</dt>
        <dd className="min-w-0 text-adm-ink-2">{c.scaleAndTraction}</dd>
        <dt className="text-adm-muted">AI &amp; Memory</dt>
        <dd className="min-w-0 text-adm-ink-2">{c.aiAndPersonalization}</dd>
        <dt className="text-adm-muted">Audio / Sensor</dt>
        <dd className="min-w-0 text-adm-ink-2">{c.wearableAndAudio}</dd>
        <dt className="text-adm-muted">Strengths</dt>
        <dd className="min-w-0 text-adm-ink-2">{c.strengths}</dd>
        <dt className="text-adm-muted">Key gaps</dt>
        <dd className="min-w-0 text-adm-ink-2">{c.gapsAndComplaints}</dd>
      </dl>

      <div className="flex flex-wrap gap-8 border-t border-adm-line pt-10 text-11">
        {c.sources.map((s) => (
          <a
            key={s.url}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-4 text-adm-muted underline underline-offset-2 hover:text-adm-ink"
          >
            {s.title}
            <ExternalLink size={10} aria-hidden="true" />
          </a>
        ))}
      </div>
    </article>
  )
}

/**
 * Admin → Reports → Competitor research (`/admin/reports/competitor-research`).
 *
 * Deep 2025–2026 competitive intelligence across 4 arenas (8 competitors vs Aurelia)
 * with interactive arena filtering, 4-pillar capability matrix, 2×2 whitespace map,
 * actionable playbook, and 1-click A4 PDF export (`/admin/reports/competitor-research/print`).
 */
export function CompetitorResearchPage() {
  const [arena, setArena] = useState<'all' | CompetitorArena>('all')
  const visible =
    arena === 'all' ? COMPETITOR_PROFILES : COMPETITOR_PROFILES.filter((c) => c.arena === arena)

  return (
    <div data-admin-competitor-research="" className="flex flex-col gap-16">
      <PageHeader
        eyebrow="Reports · Competitive Intelligence"
        title="Competitor research"
        description={`Deep 2025–2026 competitive intelligence across 4 wellness arenas (8 rivals vs Aurelia) · Updated ${RESEARCH_UPDATED}.`}
        actions={
          <div className="flex flex-wrap items-center gap-8">
            <Link
              to="/admin/reports/competitors"
              className="inline-flex h-36 items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-12 text-12 font-medium text-adm-ink hover:bg-adm-hover"
            >
              <Swords size={14} aria-hidden="true" />
              Core 3 summary
            </Link>
            <Link
              to="/admin/reports/competitor-research/print?print=1"
              data-export-pdf-btn=""
              className="inline-flex h-36 items-center gap-6 rounded-8 bg-adm-s1-solid px-14 text-13 font-semibold text-adm-on-solid shadow-xs hover:opacity-95"
            >
              <FileDown size={15} aria-hidden="true" />
              Export PDF
            </Link>
          </div>
        }
      />

      {/* Macro Market & Retention Benchmarks */}
      <section aria-label="Macro benchmarks" className="grid gap-12 sm:grid-cols-2 xl:grid-cols-4">
        {MACRO_BENCHMARKS.map((m) => (
          <div
            key={m.id}
            className="flex flex-col justify-between gap-8 rounded-12 border border-adm-line bg-adm-surface p-16 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-adm-brand-ink">{m.label}</p>
              <p className="mt-6 text-[24px] font-semibold leading-tight tracking-[-0.02em] text-adm-ink tabular-nums">
                {m.value}
              </p>
              <p className="mt-6 text-12 leading-relaxed text-adm-ink-2">{m.detail}</p>
            </div>
            <p className="text-11 text-adm-muted">{m.source}</p>
          </div>
        ))}
      </section>

      {/* Visual Price & Churn Breakdown Charts */}
      <div className="grid gap-16 xl:grid-cols-2">
        <HorizontalBarChart
          title="Annual subscription price positioning ($/yr)"
          subtitle="Aurelia targets $79–$99/yr: premium over static libraries ($69.99) without $239–$360 wearable lock-in."
          targetValue={89}
          targetLabel="Aurelia target ($89/yr)"
          items={[
            { id: 'whoop', label: 'WHOOP Peak / Life', value: 239, displayValue: '$239–$359', note: 'Hardware + sub', color: CHART_TONES.slate },
            { id: 'wakingup', label: 'Waking Up', value: 120, displayValue: '$119.99', note: 'Static audio', color: CHART_TONES.violet },
            { id: 'rosebud', label: 'Rosebud AI Journal', value: 108, displayValue: '$107.99', note: 'Text-only AI', color: CHART_TONES.info },
            { id: 'aurelia', label: 'Aurelia (Target)', value: 89, displayValue: '$79–$99', note: 'Closed-loop adaptive', highlight: true, color: CHART_TONES.gold },
            { id: 'oura', label: 'Oura Membership', value: 70, displayValue: '$69.99 + $349 ring', note: 'Sensor only', color: CHART_TONES.slate },
            { id: 'calm', label: 'Calm', value: 70, displayValue: '$69.99', note: 'Static library', color: CHART_TONES.info },
            { id: 'headspace', label: 'Headspace + Ebb', value: 70, displayValue: '$69.99', note: 'Library + chat', color: CHART_TONES.info },
            { id: 'endel', label: 'Endel', value: 60, displayValue: '$59.99', note: 'Ambient only', color: CHART_TONES.good },
          ]}
        />
        <DonutChart
          title="Why wellness subscribers churn (2025–2026)"
          subtitle="53% of preventable churn stems from two exact moments Aurelia v13 directly solves."
          centerValue="53%"
          centerLabel="Addressable leaks"
          formatValue={(v) => `${v}%`}
          slices={[
            {
              id: 'success-paradox',
              label: 'Success Paradox (“feeling better”)',
              value: 31,
              displayValue: '31%',
              color: CHART_TONES.gold,
            },
            {
              id: 'rough-week',
              label: 'Rough-week streak break',
              value: 22,
              displayValue: '22%',
              color: CHART_TONES.critical,
            },
            {
              id: 'other',
              label: 'Content fatigue & price',
              value: 47,
              displayValue: '47%',
              color: CHART_TONES.slate,
            },
          ]}
        />
      </div>

      {/* Executive Synthesis */}
      <Panel
        title="Executive findings"
        description="Six strategic conclusions from public filings, pricing audits, clinical announcements, and 2025–2026 retention cohorts."
      >
        <ol className="flex list-decimal flex-col gap-8 pl-18 text-13 leading-relaxed text-adm-ink-2">
          {EXECUTIVE_TAKEAWAYS.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </Panel>

      {/* Strategic Positioning Map + 4-Pillar Capability Matrix */}
      <div className="grid gap-16 xl:grid-cols-2">
        <Panel
          title="Strategic positioning map"
          description="Adaptivity (static library → real-time adaptive intervention) vs. Embodied audio & somatic outcome."
        >
          <PositioningQuadrantSvg />
          <div className="mt-10 flex flex-wrap gap-12 text-11 text-adm-muted">
            <span className="inline-flex items-center gap-5"><span className="size-8 rounded-full bg-[#6B7280]" /> Meditation</span>
            <span className="inline-flex items-center gap-5"><span className="size-8 rounded-full bg-[#2563EB]" /> Adaptive Audio</span>
            <span className="inline-flex items-center gap-5"><span className="size-8 rounded-full bg-[#059669]" /> Wearables</span>
            <span className="inline-flex items-center gap-5"><span className="size-8 rounded-full bg-[#7C3AED]" /> AI Companions</span>
            <span className="inline-flex items-center gap-5 font-semibold text-adm-ink"><span className="size-8 rounded-full bg-[#FF881B]" /> Aurelia Target</span>
          </div>
        </Panel>

        <Panel
          title="4-pillar closed-loop matrix"
          description="No incumbent unifies passive/check-in sensing, AI memory, generative voice+audio, and outcome graduation."
        >
          <div className="-mx-16 overflow-x-auto px-16">
            <table className="w-full min-w-[480px] border-collapse text-left text-12">
              <thead>
                <tr className="border-b border-adm-line text-adm-muted">
                  <th scope="col" className="py-6 pr-8 font-medium">Product</th>
                  <th scope="col" className="py-6 pr-8 font-medium">Sensing</th>
                  <th scope="col" className="py-6 pr-8 font-medium">AI Memory</th>
                  <th scope="col" className="py-6 pr-8 font-medium">Gen Audio</th>
                  <th scope="col" className="py-6 font-medium">Outcome Path</th>
                </tr>
              </thead>
              <tbody>
                {COMPETITOR_PROFILES.map((c) => (
                  <tr key={c.id} className="border-b border-adm-line">
                    <td className="py-7 pr-8 font-medium text-adm-ink">{c.name.split(' (')[0]}</td>
                    <td className="py-7 pr-8"><PillarDot level={c.pillars.sensing} /></td>
                    <td className="py-7 pr-8"><PillarDot level={c.pillars.aiMemory} /></td>
                    <td className="py-7 pr-8"><PillarDot level={c.pillars.generativeAudio} /></td>
                    <td className="py-7"><PillarDot level={c.pillars.outcomeJourney} /></td>
                  </tr>
                ))}
                <tr className="bg-adm-accent/8">
                  <td className="py-9 pr-8 font-semibold text-adm-ink">
                    <span className="inline-flex items-center gap-5">
                      <Sparkles size={12} className="text-[#D97706]" aria-hidden="true" />
                      Aurelia
                    </span>
                  </td>
                  <td className="py-9 pr-8"><PillarDot level={AURELIA_BENCHMARK.pillars.sensing} /></td>
                  <td className="py-9 pr-8"><PillarDot level={AURELIA_BENCHMARK.pillars.aiMemory} /></td>
                  <td className="py-9 pr-8"><PillarDot level={AURELIA_BENCHMARK.pillars.generativeAudio} /></td>
                  <td className="py-9"><PillarDot level={AURELIA_BENCHMARK.pillars.outcomeJourney} /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      {/* Filterable Competitor Deep-Dive Cards */}
      <Panel
        title="Competitor deep dives by arena"
        description="Filter across the four competitive categories surrounding Aurelia."
      >
        <div role="group" aria-label="Filter competitors by arena" className="mb-14 flex flex-wrap gap-6">
          {ARENA_TABS.map((t) => {
            const on = arena === t.id
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={on}
                onClick={() => setArena(t.id)}
                className={`h-32 rounded-full border px-12 text-12 font-medium transition-colors ${
                  on
                    ? 'border-adm-ink bg-adm-ink text-adm-bg'
                    : 'border-adm-line bg-adm-bg text-adm-ink-2 hover:bg-adm-hover'
                }`}
              >
                {t.label}
              </button>
            )
          })}
        </div>

        <div className="grid gap-12 lg:grid-cols-2">
          {visible.map((c) => (
            <CompetitorDeepCard key={c.id} c={c} />
          ))}
        </div>
      </Panel>

      {/* Strategic Playbook for Aurelia */}
      <Panel
        title="Strategic playbook for Aurelia"
        description="Concrete product, trust, and pricing moves derived from competitor strengths and whitespace."
      >
        <div className="grid gap-16 lg:grid-cols-3">
          {AURELIA_PLAYBOOK.map((track) => (
            <div
              key={track.id}
              className="flex min-w-0 flex-col gap-10 rounded-12 border border-adm-line bg-adm-bg/50 p-14"
            >
              <Badge tone={track.tone}>{track.badge}</Badge>
              <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-adm-ink">{track.title}</h3>
              <ul className="flex flex-col gap-10">
                {track.items.map((item) => (
                  <li key={item.heading} className="flex flex-col gap-3">
                    <p className="text-12 font-semibold text-adm-ink">{item.heading}</p>
                    <p className="text-12 leading-relaxed text-adm-ink-2">{item.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}
