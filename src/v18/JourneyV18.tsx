import { ArrowRight, Check } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LineV14, RowsV14 } from '../v14/ProgressHomeV14'
import { progressRows } from '../v14/progressHome'
import { JourneyMomentV15 } from '../v15/JourneyV15'
import { KICK_FLIPS, flipName } from '../v15/kickstart'
import { milestoneInsight, milestonesFor } from '../v15/milestones'
import { lastLabel, progressHomeV15 } from '../v15/progressHome'
import type { ProgressViewV15 } from '../v15/ProgressHomeV15'
import { logEvent } from '../v15/store'
import { useJourneyV15 } from '../v15/useJourneyV15'
import { AskV18 } from './AskV18'
import { play } from './sound'
import { Words } from './SunV18'
import { inTheirWords, stretch, v18Milestones } from './today'
import { StandingV19 } from '../v19/StandingV19'
import { useV19 } from '../v19/useV19'
import { WeekV20 } from '../v20/CareV20'
import { useV20 } from '../v20/useV20'
import { NextV22 } from '../v22/NextV22'
import { nextWords } from '../v22/next'
import { useV22 } from '../v22/useV22'
import { useCoachAction } from '../v15/useCoachAction'
import { riskToday } from './store'
import './v18.css'

/**
 * Design v18: Journey (the Progress tab's home). One sentence, the person's own line, and the plan as a trail of five
 * lights that draws itself as far as they have come. A light can be tapped: it says what it showed, or what it takes.
 * v15 showed the same milestones as a checklist one tap away; a list reads as tasks, a trail reads as somewhere you
 * are going.
 */
const INK = 'text-dusk-ink'
const SOFT = 'text-dusk-muted'
const W = 320
const STEP = 86
const XS = [0.24, 0.72, 0.3, 0.76, 0.5]
const pt = (i: number) => ({ x: XS[i] * W, y: 34 + i * STEP })
const TRAIL = XS.map((_, i) => {
  const p = pt(i)
  if (i === 0) return `M ${p.x} ${p.y}`
  const q = pt(i - 1)
  return `C ${q.x} ${q.y + STEP * 0.55}, ${p.x} ${p.y - STEP * 0.55}, ${p.x} ${p.y}`
}).join(' ')
const H = 34 * 2 + STEP * (XS.length - 1)

export function JourneyHomeV18({ works, first, journeys, sources, onOpen }: { works: string | null; first: boolean; journeys: number; sources: number; onOpen: (view: ProgressViewV15) => void }) {
  const j = useJourneyV15()
  const navigate = useNavigate()
  const v19 = useV19()
  const v20 = useV20()
  const v22 = useV22()
  const act = useCoachAction(j)
  // v22: the next thing to do is on Journey too, unless the coach's next step is this very page (nothing is owed today).
  const risk = riskToday()
  const nextUp = v22 && (risk || j.coach.action.to !== 'path')
  const home = useMemo(
    () => progressHomeV15({ flip: j.flip, minutes: j.record?.minutes ?? null, checkIns: j.checkIns, milestones: j.milestones, progress: j.progress, coach: j.coach }),
    [j],
  )
  useEffect(() => {
    logEvent('coach.shown', { c: j.coach.kind, at: 'progress' })
  }, [j.coach.kind])
  const path = j.flip ? j.milestones : v18Milestones(milestonesFor(KICK_FLIPS[0]))
  const reached = j.progress?.reached ?? []
  const next = j.progress?.next ?? null
  const nextIndex = next ? path.findIndex((m) => m.id === next.milestone.id) : path.length
  const [open, setOpen] = useState<number | null>(null)
  const shown = open ?? Math.min(nextIndex, path.length - 1)
  const m = path[shown]
  const lit = reached.includes(m.id)
  // How far the gold line runs: to the last light reached, and part of the way to the next by chapters played.
  const along = j.flip && j.progress ? Math.min(1, (Math.max(0, nextIndex - 1) + (nextIndex > 0 && nextIndex < path.length ? stretch(j.milestones, j.progress).to : 0)) / (path.length - 1)) : 0
  const own = home.curve.length >= 2
  const one = j.checkIns.length === 1
  const caption = own ? { from: 'Chapter 1', to: lastLabel(j.progress?.daysSinceLast ?? 0) } : one && j.flip ? { from: 'Chapter 1', to: `Chapter ${j.flip.shape.chapters}` } : undefined
  const upTo = m.chapter ? j.checkIns.slice(0, Math.max(m.chapter, 1)) : j.checkIns

  return (
    <div data-v18-journey={j.flip ? 'plan' : 'new'} className="mx-auto w-full max-w-[560px]">
      <section aria-labelledby="v18-journey-title">
        {j.flip && <p className={`v18-in text-[14px] leading-[20px] ${SOFT}`}>{flipName(j.flip)} · chapter {Math.min(j.progress?.done ?? 0, j.flip.shape.chapters)} of {j.flip.shape.chapters}</p>}
        <Words as="h2" id="v18-journey-title" text={j.flip ? home.sentence : 'Your journey starts with one question.'} className={`mt-8 block text-balance text-[30px] font-light leading-[37px] tracking-[-0.02em] ${INK}`} />
        {j.flip && (
          <div className="v18-in mt-16" style={{ '--d': 400 } as React.CSSProperties}>
            <LineV14 curve={home.curve} rough={false} example={!!j.record?.example && (own || one)} caption={caption} start={one} label={own ? `Your check-ins, chapter 1 to chapter ${j.progress?.done ?? 0}` : one ? 'Chapter 1 done, the rest of the plan ahead' : 'Your line begins after your first chapter'} />
          </div>
        )}
        {nextUp && (
          <div className="v18-in mt-16">
            <NextV22 at="journey" kind={risk ? 'help' : j.coach.action.to === 'play' ? 'play' : 'go'} onPress={() => (risk ? navigate('/help-now') : act(j.coach))}>
              {nextWords({ risk, half: false, play: j.coach.action.to === 'play', n: j.flip ? Math.min((j.progress?.done ?? 0) + 1, j.flip.shape.chapters) : 1, label: j.coach.action.label })}
            </NextV22>
          </div>
        )}
      </section>

      <section aria-labelledby="v18-path" className="mt-32">
        <h3 id="v18-path" className={`text-[20px] font-medium leading-[26px] ${INK}`}>Your path</h3>
        <p className={`mt-4 text-[15px] leading-[22px] ${SOFT}`}>{j.flip ? 'Five lights. Tap one to see what it showed.' : 'Five lights, lit as you go. Nothing to keep up with.'}</p>
        <div className="relative mx-auto mt-12" style={{ width: '100%', maxWidth: W, aspectRatio: `${W} / ${H}` }}>
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full" aria-hidden="true">
            <defs>
              <linearGradient id="v18-gold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FFE682" />
                <stop offset="0.55" stopColor="#F2B705" />
                <stop offset="1" stopColor="#FF881B" />
              </linearGradient>
            </defs>
            <path d={TRAIL} className="v18-trail-line" strokeDasharray="1 9" />
            <path d={TRAIL} pathLength={1} className="v18-trail-done" style={{ '--to': along } as React.CSSProperties} />
          </svg>
          {path.map((s, i) => {
            const p = pt(i)
            const state = reached.includes(s.id) ? 'lit' : next?.milestone.id === s.id ? 'next' : 'ahead'
            const left = XS[i] > 0.5
            return (
              <div key={s.id} className="absolute" style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}>
                <button type="button" data-v18-light={state} aria-pressed={shown === i} aria-label={`${s.name}${state === 'lit' ? ', reached' : state === 'next' ? ', next' : ''}`} onClick={() => (setOpen(i), play(`light${s.n as 1 | 2 | 3 | 4 | 5}`))} className="v18-light" data-s={state}>
                  <span>{state === 'lit' ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : s.n}</span>
                </button>
                <span aria-hidden="true" className={`pointer-events-none absolute top-0 w-[120px] -translate-y-1/2 text-[14px] leading-[18px] ${left ? 'right-28 text-right' : 'left-28'} ${state === 'ahead' ? 'text-[#75644F]' : `font-medium ${INK}`}`}>{s.name}</span>
              </div>
            )
          })}
        </div>
        <div key={shown} aria-live="polite" data-v18-light-card="" className="v18-card v18-in mt-12 rounded-24 px-18 py-14">
          <p className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#A0611A]">{lit ? `Light ${m.n} · reached` : next?.milestone.id === m.id ? `Light ${m.n} · next` : `Light ${m.n} · still to come`}</p>
          <p className={`mt-4 text-[17px] font-medium leading-[24px] ${INK}`}>{m.name}</p>
          <p className={`mt-2 text-[15px] leading-[22px] ${SOFT}`}>{lit ? inTheirWords(milestoneInsight(m.id, upTo, !!j.record?.example)) : next?.milestone.id === m.id ? `${next.remaining.charAt(0).toUpperCase()}${next.remaining.slice(1)}. ${m.line}` : m.line}</p>
        </div>
        <button type="button" data-v18-journey-action="" onClick={() => (j.flip ? onOpen('Path') : navigate('/home'))} className={`v18-card u-press mt-12 inline-flex min-h-[48px] items-center gap-8 rounded-full px-20 text-[16px] font-medium ${INK}`}>
          {j.flip ? 'See the whole path' : 'Start on Today'}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </section>
      {v19 && <StandingV19 j={j} />}
      {v20 && j.flip && <WeekV20 checkIns={j.checkIns} example={!!j.record?.example} />}

      <RowsV14 rows={progressRows(first, works, journeys, sources)} onOpen={(view) => onOpen(view as ProgressViewV15)} />
      <div className="mt-24">
        <AskV18 placeholder="Ask about your journey" />
      </div>
      <JourneyMomentV15 j={j} />
    </div>
  )
}
