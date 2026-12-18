import { Play, Plus } from 'lucide-react'
import { useState } from 'react'
import type { Insight, InsightKind, Proactive } from '../../chat/proactive'
import { findSession } from '../../lib/sessions'
import { V6_SOURCES, joinNames } from '../../lib/sourceSync'
import { CoverImage } from '../ui/CoverImage'
import { SourceTile } from '../wellness/SourceTile'
import { standInSlug, writeFlip } from '../../v10/store'

interface ProactiveMessageProps {
  proactive: Proactive
  onPlay: (slug: string) => void
  /** Design v10 (U261): open with the plan chapter the insight recommends (`recommendFromPlan`), one card and Start. */
  plan?: boolean
  onDismiss: () => void
  onRestore: () => void
  onConnect: () => void
}

const WORD: Record<InsightKind, string> = { sleep: 'sleep', hrv: 'recovery', late: 'evenings', daylight: 'daylight' }

const sourceOf = (id: string) => V6_SOURCES.find((s) => s.id === id)

/** Seven points as a 40×14 line, in the text colour. */
function Sparkline({ points }: { points: number[] }) {
  const min = Math.min(...points)
  const span = Math.max(...points) - min || 1
  const d = points.map((p, i) => `${(i * 40) / (points.length - 1)},${12 - ((p - min) / span) * 10 + 1}`).join(' ')
  return (
    <svg aria-hidden="true" width="40" height="14" viewBox="0 0 40 14" className="shrink-0 text-[#FF881B]">
      <polyline points={d} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Exported (U311) so the admin Simulation Board's phone shows a weekly data card with the app's own chip; unchanged. */
export function MetricChip({ insight }: { insight: Insight }) {
  const source = sourceOf(insight.source)
  return (
    <li className="flex min-w-0 items-center gap-10 rounded-16 bg-background-elevated px-12 py-10">
      {source && <SourceTile source={source} size={24} />}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[14px] leading-[18px] text-text-primary">
          {insight.label} <span className="font-semibold">{insight.value}</span>
        </span>
        <span className="truncate text-[12px] leading-[16px] text-text-secondary">{insight.change}</span>
      </span>
      <Sparkline points={insight.spark} />
    </li>
  )
}

/** The little orb Aurelia speaks with, as in the empty thread. */
function Orb() {
  return <span aria-hidden="true" className="size-24 shrink-0 rounded-full" style={{ background: 'radial-gradient(circle at 40% 40%, #FFE682, #FF881B 70%)' }} />
}

/**
 * Proactive chat (U243, A94; design v8+): Aurelia's first message when the
 * chat opens. What the connected sources noticed (example readings), what it
 * means in one sentence, two or three things to play with a "why this", and
 * three quick replies. Also the no-sources prompt and the dismissed line.
 */
export function ProactiveMessage({ proactive, onPlay, onDismiss, onRestore, onConnect, plan: planFirst = false }: ProactiveMessageProps) {
  const [why, setWhy] = useState(false)
  const { state, sources, insights, meaning, media } = proactive

  if (state === 'dismissed') {
    return (
      <div className="flex items-center justify-center gap-8 py-8 text-[14px] leading-[20px] text-text-secondary">
        <span>Okay, later.</span>
        <button type="button" onClick={onRestore} className="u-tap text-text-primary underline underline-offset-2">
          Show today’s insights
        </button>
      </div>
    )
  }

  if (state === 'none') {
    return (
      <section aria-label="Aurelia" className="mt-16 flex flex-col gap-12 rounded-24 border border-border-subtle bg-surface-default p-16">
        <div className="flex items-center gap-8">
          <Orb />
          <span className="text-[14px] leading-[18px] text-text-secondary">Aurelia</span>
        </div>
        <p className="text-[16px] leading-[22px] text-text-primary">Connect a source and I’ll start each chat with what I notice, and something to play for it.</p>
        <div className="flex items-center gap-6" aria-hidden="true">
          {['apple-watch', 'oura-ring', 'google-calendar'].map((id) => {
            const s = sourceOf(id)
            return s ? <SourceTile key={id} source={s} size={28} /> : null
          })}
        </div>
        <button type="button" onClick={onConnect} className="u-press flex h-44 items-center justify-center gap-6 self-start rounded-full bg-button-primary-background px-20 text-[14px] leading-[18px] text-button-primary-foreground">
          <Plus size={16} aria-hidden="true" /> Connect a source
        </button>
      </section>
    )
  }

  const names = joinNames(sources.map((id) => sourceOf(id)?.name ?? id))
  const first = media[0] ? findSession(media[0].slug) : undefined

  return (
    <section aria-label="Aurelia" className="mt-16 flex flex-col gap-12">
      <div className="flex items-center gap-8">
        <Orb />
        <span className="text-[14px] leading-[18px] text-text-secondary">Aurelia</span>
        <span className="ml-auto rounded-full bg-background-elevated px-8 py-2 text-[12px] leading-[16px] text-text-secondary">Example readings</span>
      </div>

      <div className="flex flex-col gap-12 rounded-24 rounded-tl-8 border border-border-subtle bg-surface-default p-16">
        <p className="text-[16px] leading-[22px] text-text-primary">Here’s your week from {names}.</p>
        <ul className={`grid gap-8 ${insights.length > 1 ? 'lg:grid-cols-3' : ''}`}>
          {insights.map((insight) => (
            <MetricChip key={insight.kind} insight={insight} />
          ))}
        </ul>
        <p className="text-[16px] leading-[22px] text-text-primary">{meaning}</p>
      </div>

      {planFirst && proactive.plan ? (
        <PlanCard
          rec={proactive.plan}
          onStart={() => {
            const p = proactive.plan!
            const [bad, good] = p.flipTitle.split(' → ')
            writeFlip({ id: p.flip, title: p.flipTitle, bad, good: good ?? '' })
            onPlay(standInSlug(p.flip))
          }}
        />
      ) : (
      <ul className="grid gap-8 lg:grid-cols-3">
        {media.map((m) => {
          const session = findSession(m.slug)
          if (!session) return null
          return (
            <li key={m.slug}>
              <button
                type="button"
                onClick={() => onPlay(m.slug)}
                className="u-press flex w-full items-center gap-12 rounded-[20px] border border-border-subtle bg-surface-default p-8 text-left lg:flex-col lg:items-stretch"
              >
                <span className="relative size-56 shrink-0 overflow-hidden rounded-12 lg:h-96 lg:w-full">
                  <CoverImage photo={session.photo} gradient={session.gradient} width={240} height={160} />
                  <span className="absolute bottom-4 right-4 flex size-24 items-center justify-center rounded-full bg-white/90 text-text-primary">
                    <Play size={12} fill="currentColor" aria-hidden="true" />
                  </span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col lg:px-4 lg:pb-4">
                  <span className="text-[12px] leading-[16px] text-text-secondary">
                    {m.kind} · {session.minutes} min
                  </span>
                  <span className="truncate text-[16px] leading-[22px] text-text-primary">{session.title}</span>
                  <span className="truncate text-[13px] leading-[18px] text-text-secondary">{m.reason}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      )}

      {why && planFirst && proactive.plan && (
        <p className="rounded-16 bg-background-elevated px-14 py-10 text-[14px] leading-[20px] text-text-secondary">
          I looked at your {joinNames(insights.map((i) => WORD[i.kind]))} from {names}. This is chapter {proactive.plan.chapter} of your plan for {proactive.plan.flipTitle.split(' → ')[0].toLowerCase()}.
        </p>
      )}
      {why && !planFirst && first && (
        <p className="rounded-16 bg-background-elevated px-14 py-10 text-[14px] leading-[20px] text-text-secondary">
          I looked at your {joinNames(insights.map((i) => WORD[i.kind]))} from {names}. {first.title} follows chapter {media[0].chapter} of your sleep plan, which lifts sleep about {media[0].uplift.toFixed(1)} points.
        </p>
      )}

      <div className="flex flex-wrap gap-8">
        {media[0] && !(planFirst && proactive.plan) && (
          <button type="button" onClick={() => onPlay(media[0].slug)} className="u-press flex h-40 items-center rounded-full bg-button-primary-background px-16 text-[14px] leading-[18px] text-button-primary-foreground">
            Play the first one
          </button>
        )}
        <button type="button" onClick={onDismiss} className="u-press flex h-40 items-center rounded-full border border-border-subtle bg-surface-default px-16 text-[14px] leading-[18px] text-text-primary">
          Not now
        </button>
        <button type="button" aria-expanded={why} onClick={() => setWhy((w) => !w)} className="u-press flex h-40 items-center rounded-full border border-border-subtle bg-surface-default px-16 text-[14px] leading-[18px] text-text-primary">
          Why?
        </button>
      </div>
    </section>
  )
}

/** v10 (U261): the plan chapter the lead insight recommends, in plain words, with one Start. */
function PlanCard({ rec, onStart }: { rec: NonNullable<Proactive['plan']>; onStart: () => void }) {
  return (
    <div className="flex flex-col gap-8 rounded-[20px] border border-[#EFA63C]/50 bg-[#FFF8EC] p-16">
      <p className="text-[12px] font-medium uppercase leading-[16px] tracking-[0.08em] text-[#8A5A1E]">
        Chapter {rec.chapter} · {rec.minutes} min
      </p>
      <p className="text-[16px] leading-[22px] text-text-primary">{rec.line}</p>
      <button type="button" onClick={onStart} className="u-press mt-4 flex h-44 items-center justify-center gap-6 self-start rounded-full bg-[#331B04] px-18 text-[15px] text-white">
        <Play size={14} fill="currentColor" aria-hidden="true" /> Start
      </button>
    </div>
  )
}
