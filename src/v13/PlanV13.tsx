import {
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Feather,
  Flag,
  MessageCircle,
  Moon,
  Play,
  Plus,
  Search,
  Sparkles,
  Sun,
  Trash2,
  Wind,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import calmImg from '../assets/v12/calm.webp'
import morningImg from '../assets/v12/morning.webp'
import sleepImg from '../assets/v12/sleep.webp'
import {
  MAX_PLANS,
  addDays,
  addPlan,
  isoDay,
  pickable,
  plannerViews,
  readPlanner,
  removePlan,
  saveCheckIn,
  writePlanner,
  type PlanView,
  type PlannerState,
} from '../lib/coachPlanner'
import type { V13Variant } from '../versions/v13Variants'
import type { ProgressDemoState } from './progressSessions'

const WEEKDAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const FEELING_WORDS = ['Heavy', 'Low', 'Okay', 'Good', 'Light'] as const

interface RoadmapPhase {
  id: 'mood' | 'habit' | 'skill'
  step: string
  name: string
  weeks: string
  chapters: string
  headline: string
  focus: string
  outcome: string
}

const ROADMAP_PHASES: readonly RoadmapPhase[] = [
  {
    id: 'mood',
    step: 'Phase 1',
    name: 'Mood',
    weeks: 'Weeks 1–2',
    chapters: 'Ch. 1–10',
    headline: 'Settle tonight',
    focus: 'Quiet racing thoughts at bedtime using slow exhale pacing and warm ambient cues.',
    outcome: 'Faster sleep onset & lighter evening tension',
  },
  {
    id: 'habit',
    step: 'Phase 2',
    name: 'Habit',
    weeks: 'Weeks 3–4',
    chapters: 'Ch. 11–26',
    headline: 'Hold the rhythm',
    focus: 'Anchor a repeatable 10-minute wind-down ritual that holds even during busy workweeks.',
    outcome: 'Consistent bedtime cue & fewer 3 AM wake-ups',
  },
  {
    id: 'skill',
    step: 'Phase 3',
    name: 'Skill',
    weeks: 'Weeks 5–6',
    chapters: 'Ch. 27–42',
    headline: 'Self-guided rest',
    focus: 'Lighter prompts and deeper somatic cues so you can downshift naturally on your own.',
    outcome: 'Calm on demand — even on high-pressure days',
  },
]

const shortDay = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`)
  return `${WEEKDAY[(d.getDay() + 6) % 7]} ${d.getDate()} ${MONTH[d.getMonth()]}`
}

const cleanTitle = (v: PlanView) => {
  const parts = v.title.split('→')
  const tail = (parts[1] ?? v.title).trim()
  return tail.charAt(0).toUpperCase() + tail.slice(1)
}

const totalChapters = (v: PlanView) => Math.max(v.live.chaptersDone + v.live.chaptersLeft, v.live.original.chapters, 1)

function planVisualFor(title: string) {
  const lower = title.toLowerCase()
  if (lower.includes('sleep') || lower.includes('rest') || lower.includes('night')) {
    return { photo: sleepImg, Icon: Moon, from: '#C7A27C', to: '#7A593B' }
  }
  if (lower.includes('calm') || lower.includes('stress') || lower.includes('anx') || lower.includes('unwind')) {
    return { photo: calmImg, Icon: Wind, from: '#74B882', to: '#3D824E' }
  }
  return { photo: morningImg, Icon: Sun, from: '#F5B73B', to: '#D48A14' }
}

/**
 * Simplified Progress → Plan tab across the 4 v13 design directions:
 *   1 Clarity   — Minimal 7-day strip + hairline plan rows + quiet check-in bar
 *   2 Sanctuary — Streamlined cards + collapsible 2-week schedule + warm check-in prompt
 *   3 Focus     — Today-first zen card + numbered active paths, zero calendar clutter
 *   4 Nocturne  — Warm twilight obsidian evening schedule + glowing amber dots
 */
export function PlanV13({
  variant,
  demoState = 'active',
}: {
  variant: V13Variant
  demoState?: ProgressDemoState
}) {
  const [state, setState] = useState<PlannerState>(() => readPlanner())
  const [picking, setPicking] = useState(false)
  const [checking, setChecking] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [selectedPhase, setSelectedPhase] = useState<RoadmapPhase['id']>('mood')
  const today = isoDay()
  const effectiveState = useMemo(
    () =>
      demoState === 'first_time'
        ? { plans: [], checkIns: [] }
        : state.plans.length > 0
          ? state
          : addPlan(state, 'SF-PHY-01', today),
    [demoState, state, today],
  )
  const views = useMemo(() => plannerViews(effectiveState, today), [effectiveState, today])
  const [selected, setSelected] = useState(today)
  const checkedToday = state.checkIns.some((c) => c.date === today)
  const dark = variant === 4

  const monday = addDays(today, -((new Date(`${today}T12:00:00`).getDay() + 6) % 7))
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(monday, i)), [monday])
  const twoWeeks = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(monday, i)), [monday])

  const selectedSittings = useMemo(
    () => views.map((v) => ({ v, sittings: v.byDate.get(selected) ?? [] })).filter((x) => x.sittings.length > 0),
    [views, selected],
  )
  const todaySittings = useMemo(
    () => views.map((v) => ({ v, sittings: v.byDate.get(today) ?? [] })).filter((x) => x.sittings.length > 0),
    [views, today],
  )

  function commit(next: PlannerState) {
    setState(next)
    writePlanner(next)
  }

  // Empty state (clean & variant-matched, shown for First time state or when user removes all paths)
  if (views.length === 0) {
    return (
      <section
        data-v13-plan={variant}
        data-plan-empty=""
        className={`u-stagger mt-20 flex flex-col items-start gap-14 rounded-[26px] p-24 ${
          dark
            ? 'border border-white/10 bg-[#1B1611] text-[#F7F2EA]'
            : 'border border-[#EDE5D9] bg-surface-default text-text-primary shadow-[0_14px_34px_-24px_rgba(44,27,10,0.22)]'
        }`}
      >
        <span
          aria-hidden="true"
          className="flex size-44 items-center justify-center rounded-[15px] text-[#331B04]"
          style={{ background: 'linear-gradient(135deg, #FFE682 0%, #FFB25E 100%)' }}
        >
          <Sparkles size={20} strokeWidth={1.9} />
        </span>
        <p className={`text-[22px] font-medium leading-[28px] tracking-[-0.018em] ${dark ? 'text-[#F7F2EA]' : 'text-text-primary'}`}>
          What would you like to work on?
        </p>
        <p className={`text-[14px] leading-[20px] ${dark ? 'text-white/65' : 'text-text-secondary'}`}>
          Pick up to {MAX_PLANS} paths. Aurelia paces short chapters around your real energy and adjusts gently when weeks get heavy.
        </p>
        <button
          type="button"
          onClick={() => setPicking(true)}
          className={`u-press mt-4 inline-flex h-46 items-center gap-8 rounded-full px-22 text-[14px] font-semibold shadow-sm ${
            dark ? 'bg-[#F5B73B] text-[#1C1206]' : 'bg-[#331B04] text-white'
          }`}
        >
          <Plus size={16} aria-hidden="true" /> Choose your first path
        </button>

        {picking && (
          <PlanPickerSheet
            dark={dark}
            chosen={state.plans.map((p) => p.flipId)}
            onClose={() => setPicking(false)}
            onPick={(id) => {
              commit(addPlan(state, id, today))
              setPicking(false)
            }}
          />
        )}
      </section>
    )
  }

  return (
    <div key={`plan-${variant}`} data-v13-plan={variant} className="u-stagger mt-20 flex flex-col gap-20">
      {/* 13.1 CLARITY — Minimal 7-day strip + hairline active paths + quiet check-in */}
      {variant === 1 && (
        <>
          <div className="flex items-center justify-between border-b border-[#E9E2D8] pb-14">
            <div>
              <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-[#8A5A1E]">{shortDay(today)}</p>
              <p className="mt-2 text-[15px] text-text-primary">
                {checkedToday ? 'Checked in today' : 'How did today feel?'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setChecking(true)}
              className="u-press inline-flex h-36 items-center gap-6 rounded-full border border-[#D9CEBE] bg-surface-default px-14 text-[13px] font-medium text-text-primary"
            >
              {checkedToday ? (
                <>
                  <Check size={14} className="text-[#2F7A33]" aria-hidden="true" /> Edit
                </>
              ) : (
                'Check in'
              )}
            </button>
          </div>

          <section aria-label="This week">
            <div className="grid grid-cols-7 gap-4 text-center">
              {weekDays.map((d, i) => {
                const on = d === selected
                const isToday = d === today
                const hasPlan = views.some((v) => (v.byDate.get(d)?.length ?? 0) > 0)
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSelected(d)}
                    className={`u-press flex flex-col items-center gap-6 rounded-16 py-8 transition-colors ${
                      on ? 'bg-[#F4EDE2]' : ''
                    }`}
                  >
                    <span className="text-[11px] text-text-secondary">{WEEKDAY[i]}</span>
                    <span
                      className={`flex size-28 items-center justify-center rounded-full text-[13px] tabular-nums ${
                        isToday ? 'bg-[#331B04] font-semibold text-white' : 'font-medium text-text-primary'
                      }`}
                    >
                      {Number(d.slice(8))}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`size-5 rounded-full ${hasPlan ? 'bg-[#D69E02]' : 'bg-transparent'}`}
                    />
                  </button>
                )
              })}
            </div>

            <div className="mt-12 flex items-center justify-between gap-12 rounded-16 bg-[#FAF6F0] px-14 py-12">
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-text-secondary">
                  {shortDay(selected)}{selected === today ? ' · Today' : ''}
                </p>
                {selectedSittings.length === 0 ? (
                  <p className="mt-2 text-[14px] text-text-secondary">Rest day — nothing scheduled.</p>
                ) : (
                  <p className="mt-2 truncate text-[14px] font-medium text-text-primary">
                    {selectedSittings
                      .map(({ v, sittings }) => `${cleanTitle(v)} · Ch. ${sittings[0].chapter} (${sittings[0].minutes} min)`)
                      .join(' · ')}
                  </p>
                )}
              </div>
              {selectedSittings.length > 0 && selected >= today && (
                <Link
                  to="/chat"
                  className="u-press inline-flex h-34 shrink-0 items-center rounded-full bg-[#331B04] px-14 text-[12px] font-semibold text-white"
                >
                  Open
                </Link>
              )}
            </div>
          </section>

          <section aria-label="Active paths" className="border-t border-[#E9E2D8] pt-16">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[14px] font-medium uppercase tracking-[0.06em] text-text-secondary">
                Active paths ({views.length}/{MAX_PLANS})
              </h2>
              {views.length < MAX_PLANS && (
                <button
                  type="button"
                  onClick={() => setPicking(true)}
                  className="u-press inline-flex items-center gap-4 text-[13px] font-medium text-[#B8680B]"
                >
                  <Plus size={14} aria-hidden="true" /> Add path
                </button>
              )}
            </div>
            <ul className="mt-8 divide-y divide-[#EFE8DE]">
              {views.map((v) => {
                const total = totalChapters(v)
                const pct = Math.max(8, Math.round((v.live.chaptersDone / total) * 100))
                return (
                  <li key={v.entry.flipId} className="flex items-center gap-12 py-14">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-8">
                        <p className="truncate text-[16px] font-medium text-text-primary">{cleanTitle(v)}</p>
                        <span className="shrink-0 text-[12px] tabular-nums text-text-secondary">
                          {v.live.chaptersDone}/{total} chapters
                        </span>
                      </div>
                      <div className="mt-8 h-4 w-full overflow-hidden rounded-full bg-[#EFE8DE]">
                        <div className="h-full rounded-full bg-[#D69E02]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${cleanTitle(v)}`}
                      onClick={() => commit(removePlan(state, v.entry.flipId))}
                      className="u-press u-tap flex size-32 shrink-0 items-center justify-center rounded-full text-text-secondary hover:text-text-primary"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        </>
      )}

      {/* 13.2 SANCTUARY — Living weekly rhythm + rich photographic path cards + warm daily check-in */}
      {variant === 2 && (
        <>
          {demoState === 'rough' && (
            <section
              data-v13-plan-gentle=""
              className="flex items-start gap-12 rounded-[22px] border border-[#E7C2AE] bg-[#FDF4EE] px-16 py-14"
            >
              <span
                aria-hidden="true"
                className="mt-1 flex size-32 shrink-0 items-center justify-center rounded-full bg-[#F7DEC9] text-[#A84820]"
              >
                <Feather size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-[#7A3214]">Gentle pacing active this week</p>
                <p className="mt-2 text-[12px] leading-[17px] text-[#7D5642]">
                  Sessions are shortened to 8 min and rest days stay protected until your sleep rebounds.
                </p>
              </div>
            </section>
          )}

          {/* 3-Phase Visual Wellness Roadmap (Mood → Habit → Skill) */}
          <section
            aria-label="Wellness roadmap"
            data-v13-plan-roadmap=""
            className="rounded-[24px] border border-[#EDE5D9] bg-surface-default p-18 shadow-[0_12px_32px_-24px_rgba(44,27,10,0.22)]"
          >
            <div className="flex items-center justify-between gap-10">
              <div className="flex items-center gap-10">
                <span
                  aria-hidden="true"
                  className="flex size-34 shrink-0 items-center justify-center rounded-[12px] text-[#331B04]"
                  style={{ background: 'linear-gradient(135deg, #FFE682 0%, #FFB25E 100%)' }}
                >
                  <Compass size={16} strokeWidth={2} />
                </span>
                <div>
                  <h2 className="text-[15px] font-medium leading-[20px] text-[#231910]">Your 6-week roadmap</h2>
                  <p className="text-[11px] text-[#8A7C6D]">Mood → Habit → Skill</p>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full px-10 py-4 text-[11px] font-semibold ${
                  demoState === 'rough'
                    ? 'bg-[#FBEAE2] text-[#A84820]'
                    : 'bg-[#FFF2D6] text-[#8A5A1E]'
                }`}
              >
                {demoState === 'rough' ? 'Gentle pause' : 'Week 2 of 6'}
              </span>
            </div>

            <ol className="relative mt-16 flex flex-col gap-10 pl-28">
              {/* Vertical golden roadmap spine connecting Phase 1 → Phase 2 → Phase 3 */}
              <span
                aria-hidden="true"
                className="absolute bottom-22 left-[9px] top-14 w-[2px] rounded-full"
                style={{
                  background:
                    demoState === 'rough'
                      ? 'linear-gradient(180deg, #E07A4B 0%, #E7D6C4 45%, #EDE5D9 100%)'
                      : 'linear-gradient(180deg, #FF9E2C 0%, #F5B73B 36%, #E8DFD2 70%, #EDE5D9 100%)',
                }}
              />
              {ROADMAP_PHASES.map((phase) => {
                const isCurrent = phase.id === 'mood'
                const isOpen = selectedPhase === phase.id
                const isGoal = phase.id === 'skill'
                const activeDone = Math.max(views[0]?.live.chaptersDone ?? 3, 3)
                const phase1Pct = Math.min(100, Math.round((Math.min(activeDone, 10) / 10) * 100))

                return (
                  <li key={phase.id} className="relative">
                    {/* Milestone node on the vertical spine */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-28 top-14 flex size-20 items-center justify-center rounded-full ring-4 ring-white ${
                        isCurrent
                          ? demoState === 'rough'
                            ? 'bg-[#D96432] text-white'
                            : 'bg-[#FF9426] text-white shadow-[0_0_0_4px_rgba(255,148,38,0.18)]'
                          : isGoal
                            ? 'border border-[#DECBB0] bg-[#FAF4E8] text-[#9A5B0C]'
                            : 'border border-[#DDD3C5] bg-white text-[#9A8B7A]'
                      }`}
                    >
                      {isCurrent ? (
                        <span className="size-7 rounded-full bg-white" />
                      ) : isGoal ? (
                        <Flag size={10} strokeWidth={2.3} />
                      ) : (
                        <span className="size-6 rounded-full bg-[#D8CCBC]" />
                      )}
                    </span>

                    <div
                      className={`rounded-[18px] border transition-colors ${
                        isCurrent
                          ? demoState === 'rough'
                            ? 'border-[#E9C9B6] bg-[#FDF6F1]'
                            : 'border-[#EED8B4] bg-[#FFFBF2]'
                          : isOpen
                            ? 'border-[#E5DAC9] bg-[#FAF6EE]'
                            : 'border-[#F0E9DE] bg-[#FCF9F4]'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setSelectedPhase(phase.id)}
                        className="flex w-full items-center justify-between gap-10 px-14 py-12 text-left"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-6">
                            <span
                              className={`text-[11px] font-semibold uppercase tracking-[0.05em] ${
                                isCurrent
                                  ? demoState === 'rough'
                                    ? 'text-[#B4532A]'
                                    : 'text-[#A86209]'
                                  : 'text-[#8A7C6D]'
                              }`}
                            >
                              {phase.step} · {phase.name}
                            </span>
                            {isCurrent && (
                              <span
                                className={`rounded-full px-7 py-1 text-[10px] font-semibold ${
                                  demoState === 'rough'
                                    ? 'bg-[#F7DEC9] text-[#8E3B18]'
                                    : 'bg-[#FFE7B3] text-[#7A4A0B]'
                                }`}
                              >
                                You are here
                              </span>
                            )}
                          </div>
                          <p className="mt-3 text-[15px] font-medium leading-[20px] text-[#231910]">
                            {phase.headline}
                          </p>
                          <p className="mt-1 text-[11px] text-[#8A7C6D]">
                            {phase.weeks} · {phase.chapters}
                          </p>
                        </div>
                        <ChevronDown
                          size={14}
                          aria-hidden="true"
                          className={`shrink-0 text-[#8A7C6D] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        />
                      </button>

                      {isCurrent && (
                        <div className="px-14 pb-10">
                          <div className="flex items-center justify-between text-[11px] text-[#7A6B5C]">
                            <span>Phase 1 progress</span>
                            <span className="font-semibold tabular-nums text-[#331B04]">
                              {Math.min(activeDone, 10)} of 10 chapters
                            </span>
                          </div>
                          <div className="mt-5 h-5 w-full overflow-hidden rounded-full bg-[#EFE5D5]">
                            <div
                              className="u-bar-grow h-full rounded-full"
                              style={{
                                width: `${phase1Pct}%`,
                                background:
                                  demoState === 'rough'
                                    ? 'linear-gradient(90deg, #E2865A, #C55628)'
                                    : 'linear-gradient(90deg, #FF9E2C, #FFE07A)',
                              }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="u-collapse" data-open={isOpen ? 'true' : 'false'}>
                        <div>
                          <div className="border-t border-[#EFE6D8] px-14 pb-12 pt-10 text-[12px]">
                            <p className="leading-[17px] text-[#5C4D3D]">{phase.focus}</p>
                            <p className="mt-6 inline-flex items-center gap-5 font-medium text-[#8A5A1E]">
                              <Sparkles size={11} aria-hidden="true" />
                              Unlocks: {phase.outcome}
                            </p>
                            {isCurrent && demoState === 'rough' && (
                              <p className="mt-6 rounded-[10px] bg-[#FBEAE2] px-10 py-6 text-[11px] leading-[15px] text-[#8E3B18]">
                                Pacing softened to 8 min while sleep rebounds — your Phase 1 milestone stays intact.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>

          {/* Living 7-day rhythm strip (open by default, expandable to 2-week view) */}
          <section
            aria-label="Weekly rhythm"
            className="rounded-[24px] border border-[#EDE5D9] bg-surface-default p-18 shadow-[0_12px_32px_-24px_rgba(44,27,10,0.22)]"
          >
            <div className="flex items-center justify-between gap-10">
              <div className="flex items-center gap-8">
                <span
                  aria-hidden="true"
                  className="flex size-30 items-center justify-center rounded-[10px] bg-[#FFF2D6] text-[#9A5B0C]"
                >
                  <CalendarDays size={15} strokeWidth={1.9} />
                </span>
                <div>
                  <p className="text-[14px] font-medium leading-[18px] text-[#231910]">Your rhythm</p>
                  <p className="text-[11px] text-[#8A7C6D]">{shortDay(selected)}</p>
                </div>
              </div>
              <button
                type="button"
                aria-expanded={calendarOpen}
                onClick={() => setCalendarOpen((o) => !o)}
                className="u-press inline-flex items-center gap-4 rounded-full bg-[#F6EFE4] px-10 py-5 text-[11px] font-medium text-[#6B5A49]"
              >
                {calendarOpen ? '1 week' : '2 weeks'}
                <ChevronDown
                  size={12}
                  aria-hidden="true"
                  className={`transition-transform ${calendarOpen ? 'rotate-180' : ''}`}
                />
              </button>
            </div>

            {/* Day pills (7 days default, 14 days when expanded) */}
            <div className="mt-14 grid grid-cols-7 gap-y-8 text-center">
              {WEEKDAY.map((w) => (
                <span key={w} className="text-[11px] font-medium text-[#9A8B7A]">
                  {w}
                </span>
              ))}
              {(calendarOpen ? twoWeeks : weekDays).map((d) => {
                const isToday = d === today
                const isSelected = d === selected
                const has = views.some((v) => (v.byDate.get(d)?.length ?? 0) > 0)
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelected(d)}
                    className={`u-press mx-auto flex size-36 flex-col items-center justify-center rounded-[14px] text-[13px] tabular-nums transition-colors ${
                      isSelected
                        ? 'bg-[#331B04] font-semibold text-white shadow-sm'
                        : isToday
                          ? 'bg-[#FFF1D6] font-semibold text-[#8A5A1E]'
                          : 'text-[#231910] hover:bg-[#F7F1E7]'
                    }`}
                  >
                    <span>{Number(d.slice(8))}</span>
                    <span
                      aria-hidden="true"
                      className={`mt-1 size-4 rounded-full ${
                        has
                          ? isSelected
                            ? 'bg-[#F5B73B]'
                            : 'bg-[#D69E02]'
                          : 'opacity-0'
                      }`}
                    />
                  </button>
                )
              })}
            </div>

            {/* Selected day's session cue */}
            <div className="mt-14 flex items-center justify-between gap-10 rounded-[16px] bg-[#FAF5EC] px-14 py-12">
              {selectedSittings.length > 0 ? (
                <>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-[#231910]">
                      {cleanTitle(selectedSittings[0].v)} · Ch. {selectedSittings[0].sittings[0].chapter}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-5 text-[11px] text-[#7A6B5C]">
                      <Clock size={11} aria-hidden="true" />
                      {selectedSittings[0].sittings[0].minutes} min · paced for your rhythm
                    </p>
                  </div>
                  <Link
                    to="/chat"
                    className="u-press inline-flex h-34 shrink-0 items-center gap-5 rounded-full bg-[#331B04] px-13 text-[12px] font-semibold text-white"
                  >
                    <Play size={10} fill="currentColor" aria-hidden="true" />
                    Begin
                  </Link>
                </>
              ) : (
                <div className="flex items-center gap-8 text-[12px] text-[#7A6B5C]">
                  <Feather size={14} className="shrink-0 text-[#9A5B0C]" aria-hidden="true" />
                  <span>Rest day — let your last chapter settle gently.</span>
                </div>
              )}
            </div>
          </section>

          {/* Warm daily check-in strip with icon medallion */}
          <section className="flex items-center gap-12 rounded-[22px] border border-[#EBC98E]/80 bg-gradient-to-r from-[#FFFDF8] via-[#FFF9EC] to-[#FDF0D5] px-16 py-14">
            <span
              aria-hidden="true"
              className={`flex size-38 shrink-0 items-center justify-center rounded-[13px] ${
                checkedToday ? 'bg-[#E6F4E7] text-[#2E6F3E]' : 'bg-[#FFEAC4] text-[#9A5B0C]'
              }`}
            >
              {checkedToday ? <Check size={17} strokeWidth={2.5} /> : <Sparkles size={17} strokeWidth={1.85} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-medium text-[#241503]">
                {checkedToday ? 'Today’s check-in saved' : 'Quick daily check-in'}
              </p>
              <p className="mt-1 truncate text-[12px] text-[#6B5A45]">
                {checkedToday ? 'Pacing adjusted gently for today.' : '20s · keeps your pacing gentle.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setChecking(true)}
              className={`u-press h-36 shrink-0 rounded-full px-14 text-[12px] font-semibold ${
                checkedToday
                  ? 'border border-[#D5E6D7] bg-white text-[#2E6F3E]'
                  : 'bg-[#331B04] text-white'
              }`}
            >
              {checkedToday ? 'Update' : 'Check in'}
            </button>
          </section>

          {/* Active paths with photographic covers & clear next chapter cues */}
          <div className="flex flex-col gap-12">
            {views.map((v) => {
              const total = totalChapters(v)
              const realPct = Math.round((v.live.chaptersDone / total) * 100)
              const barPct = v.live.chaptersDone === 0 ? 4 : Math.max(8, realPct)
              const title = cleanTitle(v)
              const visual = planVisualFor(title)
              const PathIcon = visual.Icon
              const nextChapterNum = Math.min(v.live.chaptersDone + 1, total)
              const nextMinutes = v.byDate.get(today)?.[0]?.minutes ?? 10
              return (
                <article
                  key={v.entry.flipId}
                  className="rounded-[24px] border border-[#EDE5D9] bg-surface-default p-16 shadow-[0_12px_30px_-24px_rgba(44,27,10,0.22)]"
                >
                  <div className="flex items-center gap-12">
                    <div className="relative size-48 shrink-0 overflow-hidden rounded-[15px] bg-[#241503]">
                      <img src={visual.photo} alt="" className="size-full object-cover" />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-4 right-4 flex size-18 items-center justify-center rounded-full bg-white/92 text-[#331B04]"
                      >
                        <PathIcon size={10} strokeWidth={2.2} />
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-[17px] font-medium leading-[22px] text-[#231910]">{title}</h3>
                      <p className="mt-2 text-[12px] tabular-nums text-[#7A6B5C]">
                        {v.live.chaptersDone === 0
                          ? `Ready · ${total} chapters`
                          : `${v.live.chaptersDone} of ${total} chapters · ${realPct}%`}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label={`Remove ${title}`}
                      onClick={() => commit(removePlan(state, v.entry.flipId))}
                      className="u-press u-tap flex size-30 shrink-0 items-center justify-center rounded-full text-[#9A8B7A] transition-colors hover:bg-[#F5EFE6] hover:text-[#231910]"
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-14 h-5 w-full overflow-hidden rounded-full bg-[#F2EAE0]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${barPct}%`,
                        background: `linear-gradient(90deg, ${visual.from}, ${visual.to})`,
                      }}
                    />
                  </div>

                  <div className="mt-14 flex items-center justify-between gap-10">
                    <span className="inline-flex items-center gap-5 text-[12px] text-[#7A6B5C]">
                      <Clock size={12} className="text-[#9A5B0C]" aria-hidden="true" />
                      Next: Chapter {nextChapterNum} · ~{nextMinutes}m
                    </span>
                    <Link
                      to="/chat"
                      className="u-press inline-flex h-34 items-center gap-6 rounded-full bg-[#FAF4E8] px-13 text-[12px] font-semibold text-[#331B04]"
                    >
                      <MessageCircle size={13} aria-hidden="true" /> Open in Chat
                    </Link>
                  </div>
                </article>
              )
            })}

            {views.length < MAX_PLANS && (
              <button
                type="button"
                onClick={() => setPicking(true)}
                className="u-press flex items-center gap-12 rounded-[22px] border border-[#E7DEC9] bg-[#FCF9F3] px-16 py-14 text-left transition-colors hover:bg-[#F8F1E5]"
              >
                <span
                  aria-hidden="true"
                  className="flex size-36 shrink-0 items-center justify-center rounded-full bg-[#FFF1D6] text-[#9A5B0C]"
                >
                  <Plus size={17} strokeWidth={2.2} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-[#231910]">Add another path</p>
                  <p className="mt-1 text-[12px] text-[#7A6B5C]">
                    Pace up to {MAX_PLANS} guided journeys side by side
                  </p>
                </div>
              </button>
            )}
          </div>
        </>
      )}

      {/* 13.3 FOCUS — Today-first zen, numbered active paths, zero calendar wall */}
      {variant === 3 && (
        <div className="flex flex-col items-center gap-24 py-8 text-center">
          <section className="w-full max-w-[340px]">
            <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-[#9A5B0C]">Today</p>
            <h2 className="mt-8 text-[26px] font-medium leading-[32px] tracking-[-0.02em] text-text-primary">
              {todaySittings.length > 0
                ? `${cleanTitle(todaySittings[0].v)} · Ch. ${todaySittings[0].sittings[0].chapter}`
                : 'A quiet rest day.'}
            </h2>
            <p className="mt-6 text-[14px] text-text-secondary">
              {todaySittings.length > 0
                ? `${todaySittings[0].sittings[0].minutes} minutes · paced for your rhythm`
                : 'Your next chapter picks up tomorrow.'}
            </p>
            <div className="mt-18 flex items-center justify-center gap-10">
              {todaySittings.length > 0 && (
                <Link
                  to="/chat"
                  className="u-press inline-flex h-44 items-center rounded-full bg-[#331B04] px-24 text-[14px] font-semibold text-white"
                >
                  Begin today
                </Link>
              )}
              <button
                type="button"
                onClick={() => setChecking(true)}
                className="u-press inline-flex h-44 items-center rounded-full border border-[#DFD5C6] px-18 text-[14px] font-medium text-text-primary"
              >
                {checkedToday ? 'Checked in ✓' : 'Check in'}
              </button>
            </div>
          </section>

          <section className="w-full border-t border-[#ECE4D8] pt-20 text-left">
            <div className="flex items-baseline justify-between">
              <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-text-secondary">Your paths</span>
              {views.length < MAX_PLANS && (
                <button
                  type="button"
                  onClick={() => setPicking(true)}
                  className="u-press text-[13px] font-medium text-[#B8680B]"
                >
                  + Add
                </button>
              )}
            </div>
            <ol className="mt-10 divide-y divide-[#F0E9DF]">
              {views.map((v, idx) => (
                <li key={v.entry.flipId} className="flex items-center gap-12 py-12">
                  <span className="w-18 text-right text-[13px] tabular-nums text-text-secondary">{idx + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-text-primary">{cleanTitle(v)}</span>
                  <span className="shrink-0 text-[13px] tabular-nums text-text-secondary">
                    {v.live.chaptersDone}/{totalChapters(v)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${cleanTitle(v)}`}
                    onClick={() => commit(removePlan(state, v.entry.flipId))}
                    className="u-press text-text-secondary hover:text-text-primary"
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}

      {/* 13.4 NOCTURNE — Warm twilight obsidian evening schedule */}
      {variant === 4 && (
        <>
          <section className="rounded-[24px] border border-white/10 bg-[#1B1611] p-18">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#F5B73B]">This week</span>
              <button
                type="button"
                onClick={() => setChecking(true)}
                className="u-press inline-flex h-32 items-center rounded-full border border-[#F5B73B]/40 bg-[#F5B73B]/12 px-12 text-[12px] font-medium text-[#FFE58A]"
              >
                {checkedToday ? 'Checked in ✓' : 'Evening check-in'}
              </button>
            </div>
            <div className="mt-14 grid grid-cols-7 gap-4 text-center">
              {weekDays.map((d, i) => {
                const on = d === selected
                const isToday = d === today
                const hasPlan = views.some((v) => (v.byDate.get(d)?.length ?? 0) > 0)
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSelected(d)}
                    className={`u-press flex flex-col items-center gap-6 rounded-14 py-8 ${
                      on ? 'bg-white/10' : ''
                    }`}
                  >
                    <span className="text-[11px] text-white/45">{WEEKDAY[i]}</span>
                    <span
                      className={`flex size-28 items-center justify-center rounded-full text-[13px] tabular-nums ${
                        isToday ? 'bg-[#F5B73B] font-semibold text-[#1A1105]' : 'text-[#F7F2EA]'
                      }`}
                    >
                      {Number(d.slice(8))}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`size-5 rounded-full ${hasPlan ? 'bg-[#F5B73B] shadow-[0_0_8px_rgba(245,183,59,0.7)]' : 'bg-transparent'}`}
                    />
                  </button>
                )
              })}
            </div>
            <div className="mt-14 flex items-center justify-between gap-10 border-t border-white/10 pt-14">
              <div className="min-w-0">
                <p className="text-[12px] text-white/50">{shortDay(selected)}</p>
                <p className="mt-2 truncate text-[14px] font-medium text-[#F7F2EA]">
                  {selectedSittings.length
                    ? selectedSittings.map(({ v, sittings }) => `${cleanTitle(v)} · Ch. ${sittings[0].chapter}`).join(' · ')
                    : 'Quiet night — rest day'}
                </p>
              </div>
              {selectedSittings.length > 0 && selected >= today && (
                <Link
                  to="/chat"
                  className="u-press inline-flex h-34 shrink-0 items-center rounded-full bg-[#F5B73B] px-14 text-[12px] font-semibold text-[#1A1105]"
                >
                  Begin
                </Link>
              )}
            </div>
          </section>

          <section className="rounded-[24px] border border-white/10 bg-[#1B1611] px-18 py-14">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-white/50">Active paths</span>
              {views.length < MAX_PLANS && (
                <button
                  type="button"
                  onClick={() => setPicking(true)}
                  className="u-press inline-flex items-center gap-4 text-[12px] font-medium text-[#FFE58A]"
                >
                  <Plus size={14} aria-hidden="true" /> Add path
                </button>
              )}
            </div>
            <ul className="mt-8 divide-y divide-white/8">
              {views.map((v) => (
                <li key={v.entry.flipId} className="flex items-center justify-between gap-12 py-12">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-medium text-[#F7F2EA]">{cleanTitle(v)}</p>
                    <p className="text-[12px] tabular-nums text-white/50">
                      {v.live.chaptersDone} of {totalChapters(v)} chapters
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${cleanTitle(v)}`}
                    onClick={() => commit(removePlan(state, v.entry.flipId))}
                    className="u-press text-white/45 hover:text-white/85"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {picking && (
        <PlanPickerSheet
          dark={dark}
          chosen={state.plans.map((p) => p.flipId)}
          onClose={() => setPicking(false)}
          onPick={(id) => {
            commit(addPlan(state, id, today))
            setPicking(false)
          }}
        />
      )}

      {checking && (
        <QuietCheckInSheet
          dark={dark}
          views={views}
          initial={state.checkIns.find((c) => c.date === today)}
          onClose={() => setChecking(false)}
          onSave={(feeling, helped, note) => {
            commit(saveCheckIn(state, { date: today, feeling, helped, note }))
            setChecking(false)
          }}
        />
      )}
    </div>
  )
}

function ModalSheet({
  label,
  dark,
  onClose,
  children,
}: {
  label: string
  dark: boolean
  onClose: () => void
  children: ReactNode
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return createPortal(
    <div className="u-fade fixed inset-0 z-50 flex items-end justify-center bg-black/45 lg:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        className={`u-sheet relative flex max-h-[88dvh] w-full flex-col rounded-t-24 pb-[max(20px,env(safe-area-inset-bottom))] sm:max-w-[460px] lg:rounded-24 ${
          dark ? 'bg-[#18130E] text-[#F7F2EA]' : 'bg-background-default text-text-primary'
        }`}
      >
        <div className="flex items-center justify-between gap-12 px-20 pb-12 pt-20">
          <h2 className="text-[18px] font-medium">{label}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="u-press flex size-32 items-center justify-center rounded-full"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}

function PlanPickerSheet({
  dark,
  chosen,
  onPick,
  onClose,
}: {
  dark: boolean
  chosen: string[]
  onPick: (id: string) => void
  onClose: () => void
}) {
  const [q, setQ] = useState('')
  const all = useMemo(() => pickable(), [])
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase()
    const list = all.filter((f) => !chosen.includes(f.id))
    return t ? list.filter((f) => `${f.title} ${f.need.label}`.toLowerCase().includes(t)) : list.slice(0, 6)
  }, [all, chosen, q])

  return (
    <ModalSheet label="Add a path" dark={dark} onClose={onClose}>
      <div className="px-20">
        <label
          className={`flex h-42 items-center gap-8 rounded-14 border px-12 ${
            dark ? 'border-white/15 bg-white/6' : 'border-[#DDD3C5] bg-surface-default'
          }`}
        >
          <Search size={16} className={dark ? 'text-white/50' : 'text-text-secondary'} aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search 125 paths, e.g. calm"
            aria-label="Search paths"
            className="h-full min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:opacity-60"
          />
        </label>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto px-20 py-12">
        {shown.map((f) => (
          <li key={f.id} className={`border-b last:border-b-0 ${dark ? 'border-white/10' : 'border-[#EFE8DE]'}`}>
            <button
              type="button"
              onClick={() => onPick(f.id)}
              className="flex w-full items-center justify-between gap-12 py-12 text-left"
            >
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-medium">{f.title}</span>
                <span className={`block truncate text-[12px] ${dark ? 'text-white/55' : 'text-text-secondary'}`}>
                  {f.need.label || f.dimension}
                </span>
              </span>
              <Plus size={16} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </ModalSheet>
  )
}

function QuietCheckInSheet({
  dark,
  views,
  initial,
  onSave,
  onClose,
}: {
  dark: boolean
  views: PlanView[]
  initial?: PlannerState['checkIns'][number]
  onSave: (feeling: number, helped: Record<string, boolean>, note: string) => void
  onClose: () => void
}) {
  const [feeling, setFeeling] = useState<number | null>(initial?.feeling ?? null)
  const [helped, setHelped] = useState<Record<string, boolean>>(
    () => initial?.helped ?? Object.fromEntries(views.map((v) => [v.entry.flipId, true])),
  )
  const [note, setNote] = useState(initial?.note ?? '')

  return (
    <ModalSheet label="Daily check-in" dark={dark} onClose={onClose}>
      <div className="flex flex-col gap-18 px-20 pb-4">
        <fieldset>
          <legend className="text-[14px] font-medium">How did today feel?</legend>
          <div className="mt-10 grid grid-cols-5 gap-6">
            {FEELING_WORDS.map((word, idx) => {
              const active = feeling === idx + 1
              return (
                <button
                  key={word}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFeeling(idx + 1)}
                  className={`u-press h-38 rounded-12 text-[12px] font-medium transition-colors ${
                    active
                      ? dark
                        ? 'bg-[#F5B73B] text-[#1A1105]'
                        : 'bg-[#331B04] text-white'
                      : dark
                        ? 'border border-white/15 text-white/75'
                        : 'border border-[#E4DACB] bg-surface-default text-text-primary'
                  }`}
                >
                  {word}
                </button>
              )
            })}
          </div>
        </fieldset>

        {views.slice(0, 2).map((v) => (
          <div key={v.entry.flipId} className="flex items-center justify-between gap-10">
            <span className="truncate text-[14px]">Did {cleanTitle(v)} help?</span>
            <div className="flex shrink-0 gap-6">
              {[true, false].map((val) => {
                const on = helped[v.entry.flipId] === val
                return (
                  <button
                    key={String(val)}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setHelped({ ...helped, [v.entry.flipId]: val })}
                    className={`u-press h-32 rounded-full px-12 text-[12px] font-medium ${
                      on
                        ? dark
                          ? 'bg-[#F5B73B] text-[#1A1105]'
                          : 'bg-[#331B04] text-white'
                        : dark
                          ? 'border border-white/15 text-white/70'
                          : 'border border-[#E4DACB] text-text-primary'
                    }`}
                  >
                    {val ? 'Yes' : 'Not yet'}
                  </button>
                )
              })}
            </div>
          </div>
        ))}

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note…"
          aria-label="Optional check-in note"
          className={`h-42 rounded-14 border px-14 text-[14px] outline-none ${
            dark ? 'border-white/15 bg-white/6 text-[#F7F2EA]' : 'border-[#E4DACB] bg-surface-default text-text-primary'
          }`}
        />

        <button
          type="button"
          disabled={feeling === null}
          onClick={() => feeling && onSave(feeling, helped, note.trim())}
          className={`u-press h-44 rounded-full text-[14px] font-semibold disabled:opacity-40 ${
            dark ? 'bg-[#F5B73B] text-[#1A1105]' : 'bg-[#331B04] text-white'
          }`}
        >
          Save check-in
        </button>
      </div>
    </ModalSheet>
  )
}
