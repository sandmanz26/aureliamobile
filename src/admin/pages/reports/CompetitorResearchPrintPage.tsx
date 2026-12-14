import { FileDown } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import { BUILD } from '../../../lib/build'
import {
  AURELIA_BENCHMARK,
  AURELIA_PLAYBOOK,
  COMPETITOR_PROFILES,
  EXECUTIVE_TAKEAWAYS,
  MACRO_BENCHMARKS,
  RESEARCH_UPDATED,
  type CapabilityLevel,
} from '../../data/competitorResearch'
import { PositioningQuadrantSvg } from './CompetitorResearchPage'

/**
 * `/admin/reports/competitor-research/print` — Clean A4 print/PDF report rendered
 * outside the app shell via portal (`.frp` hides `#root` on print via `admin.css`),
 * always light-themed. Visiting with `?print=1` opens the browser Print / Save as
 * PDF dialog automatically after layout settles.
 */

function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`frp-page flex flex-col gap-14 ${className}`}>{children}</section>
}

function H2({ children }: { children: string }) {
  return (
    <h2 className="border-b border-adm-line pb-6 text-[20px] font-semibold leading-[1.25] text-adm-ink">
      {children}
    </h2>
  )
}

const capabilityLabel = (level: CapabilityLevel) =>
  level === 'strong' ? 'Strong' : level === 'partial' ? 'Partial' : '—'

export function CompetitorResearchPrintPage() {
  const [params] = useSearchParams()
  const [exportedOn] = useState(() =>
    new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
  )

  useEffect(() => {
    const root = document.documentElement
    const prevTheme = root.getAttribute('data-theme')
    const prevTitle = document.title
    root.setAttribute('data-theme', 'light')
    document.title = 'Aurelia · Competitor Research Report (2026)'
    let timer: number | undefined
    if (params.get('print') === '1') {
      timer = window.setTimeout(() => window.print(), 750)
    }
    return () => {
      if (timer) window.clearTimeout(timer)
      document.title = prevTitle
      if (prevTheme === null) root.removeAttribute('data-theme')
      else root.setAttribute('data-theme', prevTheme)
    }
  }, [params])

  return createPortal(
    <div className="frp adm-root bg-white text-adm-ink" data-print-report="competitor-research">
      {/* Non-printing toolbar */}
      <div className="frp-noprint sticky top-0 z-20 flex flex-wrap items-center justify-between gap-8 border-b border-adm-line bg-adm-surface px-16 py-8">
        <Link
          to="/admin/reports/competitor-research"
          className="text-[14px] font-semibold text-adm-ink hover:underline"
        >
          ← Back to Competitor research
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-6 rounded-8 bg-adm-s1-solid px-14 py-6 text-[14px] font-semibold text-adm-on-solid"
        >
          <FileDown size={16} aria-hidden="true" />
          Print or save as PDF
        </button>
      </div>

      <div className="frp-body mx-auto flex max-w-[794px] flex-col px-16 py-16 print:max-w-none print:p-0">
        {/* PAGE 1 — Executive Summary & Macro Benchmarks */}
        <Page>
          <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-adm-muted">
            Aurelia · Strategic Competitive Intelligence
          </span>
          <h1 className="text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] text-adm-ink">
            Competitor Research Report (2025–2026)
          </h1>
          <p className="text-[16px] leading-[1.5] text-adm-ink-2">
            Cross-arena analysis of 8 wellness leaders across Legacy Meditation Libraries, Adaptive Audio, Wearable Biofeedback, and AI-Native Companions — mapped against Aurelia’s closed-loop AKP 3.0 &amp; StateFlip architecture.
          </p>
          <p className="text-[12px] text-adm-muted">
            Research updated {RESEARCH_UPDATED} · Exported {exportedOn} · v{BUILD.version} ({BUILD.commit})
          </p>

          <H2>Macro market &amp; retention benchmarks</H2>
          <div className="grid grid-cols-2 gap-10">
            {MACRO_BENCHMARKS.map((m) => (
              <div key={m.id} className="rounded-8 border border-adm-line p-12">
                <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-adm-muted">{m.label}</p>
                <p className="mt-4 text-[20px] font-semibold text-adm-ink">{m.value}</p>
                <p className="mt-4 text-[12px] leading-[1.45] text-adm-ink-2">{m.detail}</p>
                <p className="mt-4 text-[10.5px] text-adm-muted">{m.source}</p>
              </div>
            ))}
          </div>

          <H2>Executive takeaways</H2>
          <ol className="flex list-decimal flex-col gap-6 pl-18 text-[13px] leading-[1.55] text-adm-ink-2">
            {EXECUTIVE_TAKEAWAYS.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </Page>

        {/* PAGE 2 — Strategic Positioning Map & 4-Pillar Capability Matrix */}
        <Page>
          <H2>Strategic positioning &amp; uncontested whitespace</H2>
          <p className="text-[13px] leading-[1.5] text-adm-ink-2">
            Incumbents cluster either in static content libraries (Calm, Waking Up), passive biometric insight (Oura, WHOOP), or talk-only AI reflection (Rosebud, Ash). Aurelia occupies the top-right whitespace by turning biometric &amp; check-in sensing directly into bespoke multi-chapter audio interventions.
          </p>
          <div className="rounded-8 border border-adm-line p-12">
            <PositioningQuadrantSvg compact />
          </div>

          <H2>4-pillar closed-loop capability matrix</H2>
          <table className="w-full border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-adm-line text-adm-muted">
                <th className="py-5 pr-8">Product</th>
                <th className="py-5 pr-8">Arena</th>
                <th className="py-5 pr-8">Annual Anchor</th>
                <th className="py-5 pr-8">Sensing</th>
                <th className="py-5 pr-8">AI Memory</th>
                <th className="py-5 pr-8">Gen Audio</th>
                <th className="py-5">Outcome Path</th>
              </tr>
            </thead>
            <tbody>
              {COMPETITOR_PROFILES.map((c) => (
                <tr key={c.id} className="border-b border-adm-line">
                  <td className="py-5 pr-8 font-medium text-adm-ink">{c.name.split(' (')[0]}</td>
                  <td className="py-5 pr-8 text-adm-muted">{c.arenaLabel}</td>
                  <td className="py-5 pr-8 tabular-nums text-adm-ink-2">${c.annualAnchorUsd}/yr</td>
                  <td className="py-5 pr-8">{capabilityLabel(c.pillars.sensing)}</td>
                  <td className="py-5 pr-8">{capabilityLabel(c.pillars.aiMemory)}</td>
                  <td className="py-5 pr-8">{capabilityLabel(c.pillars.generativeAudio)}</td>
                  <td className="py-5">{capabilityLabel(c.pillars.outcomeJourney)}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-adm-ink bg-[#FFF9ED]">
                <td className="py-6 pr-8 font-semibold text-adm-ink">{AURELIA_BENCHMARK.name}</td>
                <td className="py-6 pr-8 font-medium text-adm-ink">Closed-Loop AI Wellness</td>
                <td className="py-6 pr-8 font-semibold tabular-nums text-adm-ink">$79–$99/yr</td>
                <td className="py-6 pr-8 font-semibold">Strong</td>
                <td className="py-6 pr-8 font-semibold">Strong</td>
                <td className="py-6 pr-8 font-semibold">Strong</td>
                <td className="py-6 font-semibold">Strong</td>
              </tr>
            </tbody>
          </table>
        </Page>

        {/* PAGE 3 — Competitor Profiles */}
        <Page>
          <H2>Competitor profiles across four arenas</H2>
          <div className="grid grid-cols-2 gap-10">
            {COMPETITOR_PROFILES.map((c) => (
              <article key={c.id} className="flex flex-col gap-5 rounded-8 border border-adm-line p-10 text-[11.5px]">
                <div className="flex items-baseline justify-between gap-6">
                  <h3 className="text-[13.5px] font-semibold text-adm-ink">{c.name}</h3>
                  <span className="shrink-0 font-semibold tabular-nums text-adm-muted">${c.annualAnchorUsd}/yr</span>
                </div>
                <p className="text-[11px] font-medium text-adm-muted">{c.arenaLabel} · {c.pricing}</p>
                <p className="leading-[1.45] text-adm-ink-2"><strong className="text-adm-ink">Traction:</strong> {c.scaleAndTraction}</p>
                <p className="leading-[1.45] text-adm-ink-2"><strong className="text-adm-ink">AI / Audio:</strong> {c.aiAndPersonalization}</p>
                <p className="leading-[1.45] text-adm-ink-2"><strong className="text-adm-ink">Gaps:</strong> {c.gapsAndComplaints}</p>
              </article>
            ))}
          </div>
        </Page>

        {/* PAGE 4 — Strategic Playbook & Sources */}
        <Page>
          <H2>Strategic playbook for Aurelia</H2>
          <div className="flex flex-col gap-12">
            {AURELIA_PLAYBOOK.map((track) => (
              <div key={track.id} className="rounded-8 border border-adm-line p-12">
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-adm-muted">{track.badge}</p>
                <h3 className="mt-2 text-[15px] font-semibold text-adm-ink">{track.title}</h3>
                <ul className="mt-8 flex list-disc flex-col gap-6 pl-18 text-[12.5px] leading-[1.5] text-adm-ink-2">
                  {track.items.map((item) => (
                    <li key={item.heading}>
                      <strong className="text-adm-ink">{item.heading}:</strong> {item.detail}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <H2>Primary cited sources</H2>
          <ul className="grid grid-cols-2 gap-x-14 gap-y-4 text-[11px] text-adm-ink-2">
            {COMPETITOR_PROFILES.flatMap((c) =>
              c.sources.map((s) => (
                <li key={`${c.id}-${s.url}`} className="truncate">
                  <strong className="text-adm-ink">{c.name.split(' (')[0]}:</strong> {s.title} ({s.url})
                </li>
              )),
            )}
          </ul>
        </Page>
      </div>
    </div>,
    document.body,
  )
}
