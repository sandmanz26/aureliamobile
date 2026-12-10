import { useMemo, useState } from 'react'
import {
  BELTS, DEFAULT_REP_MINUTES, DEFAULT_SESSIONS_PER_WEEK, DELOAD_AFTER, flipComparison, INTERVALS, MAX_DAYS, MIN_DAYS_IN_STAGE, minimumEffectiveDose,
  REP_CONSTANTS, repetitionGoalNumbers, sleepComparison, sleepRepetition, STAGE_NAME, TOLERANCE_DAYS, applyMissedDays, type Comparison, type RepPlan,
} from '../../data/chapterRepetition'
import { CHAPTER_REPETITION_GOAL, goal } from '../../data/productGoals'
import { SLEEP_FLIP_ID } from '../../data/chapters'
import { flipNumbers, stateFlipById, type StateFlip } from '../../data/stateFlips'
import type { Layer } from '../../data/stateFlipSleep'

/*
 * Admin → Chapters → Repetition (A76). Every number is read from
 * data/chapterRepetition.ts; nothing is typed in here. Text is 13px or more.
 */

const pct = (x: number) => `${Math.round(x * 100)}%`
const signed = (n: number, unit = '') => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${Math.abs(n)}${unit}`
const weeks = (d: number) => `${(d / 7).toFixed(1)} weeks`

const LAYER_FILL: Record<Layer, string> = { mood: 'var(--color-adm-s3)', habit: 'var(--color-adm-s4)', skill: 'var(--color-adm-s1)' }
const BELT_FILL: Record<string, string> = { White: '#ffffff', Yellow: '#f2c14e', Green: '#1baf7a', Blue: '#2a78d6', Black: '#1c1a17' }
const EXAMPLES = ['SF-MEN-01', 'SF-EMO-12', 'SF-REL-11', 'SF-SPI-10']

function Slider({ label, value, min, max, step = 1, suffix, onChange }: { label: string; value: number; min: number; max: number; step?: number; suffix: string; onChange: (v: number) => void }) {
  return (
    <label className="flex min-w-0 flex-col gap-4">
      <span className="flex justify-between text-13 font-medium text-adm-ink-2">
        {label} <b className="tabular-nums text-adm-ink">{value}{suffix}</b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-adm-ink" />
    </label>
  )
}

function Tile({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-12">
      <span className="text-13 font-medium text-adm-muted">{label}</span>
      <span className="text-22 font-semibold tabular-nums leading-tight text-adm-ink">{value}</span>
      <span className="text-13 text-adm-ink-2">{sub}</span>
    </div>
  )
}

/* ------------------------------------------------------------ Heatmap */

function Heatmap({ plan }: { plan: RepPlan }) {
  const akps = plan.revisits
  const cols = plan.chapters
  const maxOver = 2
  return (
    <div className="flex min-w-0 flex-col gap-8">
      <div className="overflow-x-auto" data-rep-heatmap>
        <table className="border-separate border-spacing-[2px] text-13" aria-label="Practices by chapter: introduced, revisited, deload">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 min-w-[180px] bg-adm-surface pr-8 text-left font-medium text-adm-muted">Overload</th>
              {cols.map((c) => (
                <th key={c.chapter} className="h-28 w-16 min-w-16 p-0 align-bottom" title={`Chapter ${c.chapter}: ${c.minutes} min, ${c.reps} rep${c.reps > 1 ? 's' : ''}, difficulty ${c.difficulty}${c.kind === 'deload' ? ', deload' : ''}`}>
                  <div className="mx-auto w-full rounded-t-2" style={{ height: `${c.kind === 'deload' ? 6 : 8 + (c.overload / maxOver) * 18}px`, background: c.kind === 'deload' ? 'var(--color-adm-line)' : LAYER_FILL[c.layer] }} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {akps.map((r) => (
              <tr key={r.akp}>
                <th scope="row" className="sticky left-0 z-10 max-w-[220px] truncate bg-adm-surface pr-8 text-left font-normal text-adm-ink" title={r.name}>
                  {r.name}
                  <span className="ml-6 tabular-nums text-adm-muted">×{r.gaps.length}</span>
                </th>
                {cols.map((c) => {
                  const lead = c.lead.id === r.akp
                  const intro = r.chapters[0] === c.chapter
                  const rev = c.revisits.includes(r.akp)
                  const deload = c.kind === 'deload'
                  const bg = intro ? 'var(--color-adm-ink)' : rev ? 'var(--color-adm-s5)' : lead ? 'var(--color-adm-ink-2)' : deload ? 'var(--color-adm-hover)' : 'transparent'
                  return (
                    <td
                      key={c.chapter}
                      className="h-20 w-16 min-w-16 rounded-2 p-0"
                      style={{ background: bg, opacity: lead && !intro ? 0.45 : 1, outline: deload ? '1px dashed var(--color-adm-line)' : undefined }}
                      title={intro ? `Introduced in chapter ${c.chapter} (day ${c.day})` : rev ? `Revisited in chapter ${c.chapter} (day ${c.day})` : lead ? `Leads chapter ${c.chapter}` : undefined}
                    />
                  )
                })}
              </tr>
            ))}
            <tr>
              <th scope="row" className="sticky left-0 z-10 bg-adm-surface pr-8 text-left font-medium text-adm-muted">Chapter</th>
              {cols.map((c) => (
                <td key={c.chapter} className={`w-16 min-w-16 p-0 text-center tabular-nums ${c.kind === 'deload' ? 'font-semibold text-adm-ink' : 'text-adm-muted'}`}>
                  {c.kind === 'deload' ? 'D' : c.chapter % 5 === 0 ? c.chapter : ''}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <ul className="flex flex-wrap gap-x-16 gap-y-4 text-13 text-adm-ink-2">
        <li className="flex items-center gap-6"><span className="inline-block size-12 rounded-2 bg-adm-ink" />First time (introduced)</li>
        <li className="flex items-center gap-6"><span className="inline-block size-12 rounded-2 bg-adm-ink-2 opacity-45" />Leads again</li>
        <li className="flex items-center gap-6"><span className="inline-block size-12 rounded-2 bg-adm-s5" />Spaced revisit</li>
        <li className="flex items-center gap-6"><span className="inline-block size-12 rounded-2 border border-dashed border-adm-line bg-adm-hover" />Deload chapter (D)</li>
        <li className="flex items-center gap-6"><span className="inline-block h-12 w-6 rounded-t-2 bg-adm-s1" />Bar height: overload step</li>
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------ Calendar */

function Calendar({ plan }: { plan: RepPlan }) {
  const deloadDays = new Set(plan.chapters.filter((c) => c.kind === 'deload').map((c) => c.day))
  const max = Math.max(...plan.days.map((d) => d.cap))
  const rows: (typeof plan.days)[] = []
  for (let i = 0; i < plan.days.length; i += 7) rows.push(plan.days.slice(i, i + 7))
  return (
    <div className="flex min-w-0 flex-col gap-6" data-rep-calendar>
      <div className="grid grid-cols-[48px_repeat(7,minmax(0,1fr))] gap-2 text-13 text-adm-muted">
        <span />
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d} className="text-center">{d}</span>)}
        {rows.map((w, i) => (
          <div key={i} className="contents">
            <span className="tabular-nums">Wk {i + 1}</span>
            {w.map((d) => (
              <span
                key={d.day}
                className="flex h-20 items-center justify-center rounded-2 text-13 tabular-nums"
                title={`Day ${d.day}: ${d.rest ? 'rest' : `${d.minutes} of ${d.cap} min, ${d.sittings.length} sitting${d.sittings.length === 1 ? '' : 's'}`}${deloadDays.has(d.day) ? ', deload' : ''}`}
                style={{
                  background: d.rest ? 'var(--color-adm-hover)' : `color-mix(in srgb, var(--color-adm-s1) ${Math.round(20 + (d.minutes / max) * 70)}%, transparent)`,
                  color: d.rest ? undefined : 'var(--color-adm-ink)',
                  outline: deloadDays.has(d.day) ? '2px solid var(--color-adm-s5)' : undefined,
                }}
              >
                {d.rest || !d.minutes ? '' : d.minutes}
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="text-13 text-adm-muted">Minutes per day; grey = rest day; a purple outline = a day with a deload chapter. Week 1 runs at two thirds of the minutes.</p>
    </div>
  )
}

/* ------------------------------------------------------------ Belts */

function Ladder({ plan }: { plan: RepPlan }) {
  const reached = new Map(plan.belts.map((b) => [b.belt, b]))
  const minFor: Record<string, number | undefined> = { Yellow: MIN_DAYS_IN_STAGE.mood, Green: MIN_DAYS_IN_STAGE.habit, Blue: MIN_DAYS_IN_STAGE.skill }
  return (
    <ol className="flex min-w-0 flex-col gap-6" data-rep-ladder>
      {[...BELTS].reverse().map((b) => {
        const r = reached.get(b.belt)
        const stage = b.stage === 'start' || b.stage === 'flip' ? null : STAGE_NAME[b.stage]
        return (
          <li key={b.belt} className="flex min-w-0 items-start gap-10 rounded-8 border border-adm-line p-10">
            <span className="mt-2 inline-block h-12 w-32 shrink-0 rounded-2 border border-adm-line" style={{ background: BELT_FILL[b.belt] }} aria-hidden="true" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <span className="text-13 font-semibold text-adm-ink">{b.belt}{stage ? ` · ${stage}` : ''}</span>
              <span className="text-13 text-adm-ink-2">{b.means}</span>
            </div>
            <span className="shrink-0 text-right text-13 tabular-nums text-adm-ink-2">
              {r ? (r.belt === 'White' ? 'Day 1' : `Day ${r.day} · ch. ${r.chapter}`) : 'After the flip'}
              {r && minFor[r.belt] !== undefined && <span className="block text-adm-muted">{r.daysInStage} days in grade (min {minFor[r.belt]})</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/* ------------------------------------------------------------ Comparison */

function CompareTable({ rows }: { rows: { name: string; c: Comparison; plan: boolean }[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-left text-13" data-rep-compare>
        <thead className="text-adm-muted">
          <tr className="border-b border-adm-line">
            <th className="py-6 pr-10 font-medium">StateFlip</th>
            <th className="py-6 pr-10 text-right font-medium">Chapters</th>
            <th className="py-6 pr-10 text-right font-medium">Days, linear</th>
            <th className="py-6 pr-10 text-right font-medium">Days, repetition</th>
            <th className="py-6 pr-10 text-right font-medium">Chance, linear</th>
            <th className="py-6 text-right font-medium">Chance, repetition</th>
          </tr>
        </thead>
        <tbody className="text-adm-ink">
          {rows.map(({ name, c, plan }) => (
            <tr key={name} className="border-b border-adm-line last:border-0">
              <td className="py-6 pr-10">{name}{!plan && <span className="ml-6 text-adm-muted">(default)</span>}</td>
              <td className="py-6 pr-10 text-right tabular-nums">{c.linear.chapters} → {c.repetition.chapters}</td>
              <td className="py-6 pr-10 text-right tabular-nums">{c.linear.days}</td>
              <td className="py-6 pr-10 text-right font-semibold tabular-nums">{c.repetition.days} <span className="font-normal text-adm-muted">({signed(c.daysDelta)})</span></td>
              <td className="py-6 pr-10 text-right tabular-nums">{pct(c.linear.chance)}</td>
              <td className="py-6 text-right font-semibold tabular-nums">{pct(c.repetition.chance)} <span className="font-normal text-adm-muted">({signed(Math.round(c.chanceDelta * 100), ' pts')})</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ------------------------------------------------------------ Section */

export function RepetitionSection() {
  const [mins, setMins] = useState(DEFAULT_REP_MINUTES)
  const [perWeek, setPerWeek] = useState(DEFAULT_SESSIONS_PER_WEEK)
  const plan = useMemo(() => sleepRepetition(mins, perWeek), [mins, perWeek])
  const cmp = useMemo(() => sleepComparison(mins, perWeek), [mins, perWeek])
  const others = useMemo(
    () =>
      EXAMPLES.map((id) => stateFlipById(id))
        .filter((f): f is StateFlip => f != null)
        .map((f) => {
          const n = flipNumbers(f)
          return { name: f.title, c: flipComparison(n.medianChapters, n.meanChance, mins, perWeek), plan: false }
        }),
    [mins, perWeek],
  )
  const med = useMemo(() => minimumEffectiveDose(), [])
  const goals = useMemo(() => repetitionGoalNumbers(mins, perWeek), [mins, perWeek])
  const missedOne = applyMissedDays(plan, [10])
  const sleepName = stateFlipById(SLEEP_FLIP_ID)?.title ?? 'Sleep'
  const revisitCount = plan.chapters.reduce((t, c) => t + c.revisits.length, 0)
  return (
    <div className="flex min-w-0 flex-col gap-20" data-rep-section>
      <div className="grid min-w-0 gap-16 lg:max-w-[640px] lg:grid-cols-2">
        <Slider label="Listening a day" value={mins} min={5} max={45} step={5} suffix=" min" onChange={setMins} />
        <Slider label="Practice days a week" value={perWeek} min={1} max={7} suffix="" onChange={setPerWeek} />
      </div>

      <div className="grid min-w-0 grid-cols-2 gap-12 lg:grid-cols-4">
        <Tile label="Days to flip" value={`${cmp.repetition.days}`} sub={`linear ${cmp.linear.days} (${signed(cmp.daysDelta)}), ${weeks(cmp.repetition.days)}`} />
        <Tile label="Chance it works" value={pct(cmp.repetition.chance)} sub={`linear ${pct(cmp.linear.chance)} (${signed(Math.round(cmp.chanceDelta * 100), ' pts')})`} />
        <Tile label="Chapters made" value={`${cmp.repetition.chapters}`} sub={`linear ${cmp.linear.chapters}; ${plan.deloads.length} deloads`} />
        <Tile label="Listening minutes" value={`${cmp.repetition.listenMinutes}`} sub={`linear ${cmp.linear.listenMinutes}; ${revisitCount} spaced revisits`} />
      </div>

      <div className="flex min-w-0 flex-col gap-8">
        <h3 className="text-15 font-semibold text-adm-ink">Training calendar: practices × chapters, {sleepName.toLowerCase()}</h3>
        <p className="text-13 text-adm-ink-2">
          Each row is a practice (the lead technique of a chapter); each column a chapter. A practice is revisited inside later chapters at growing gaps ({INTERVALS.join(', ')} days), never inside a chapter it leads. Length and difficulty step up inside each stage; after {DELOAD_AFTER} build chapters comes a lighter deload chapter that consolidates.
        </p>
        <Heatmap plan={plan} />
      </div>

      <div className="grid min-w-0 gap-20 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-8">
          <h3 className="text-15 font-semibold text-adm-ink">Stage ladder</h3>
          <p className="text-13 text-adm-ink-2">Learn, practise, automate: like belts, each with a minimum time in grade, so a step is earned over days, not in one evening.</p>
          <Ladder plan={plan} />
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <h3 className="text-15 font-semibold text-adm-ink">Day by day</h3>
          <Calendar plan={plan} />
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-8">
        <h3 className="text-15 font-semibold text-adm-ink">Linear vs repetition, like for like</h3>
        <p className="text-13 text-adm-ink-2">
          Both at {mins} minutes a day and {perWeek} practice {perWeek === 1 ? 'day' : 'days'} a week, on the same scheduler and the same score model. Linear is today’s chapter time model; repetition adds the mechanics below. Sleep has its own practice plan; the others use the default (practice slots per stage), from their chapters to flip.
        </p>
        <CompareTable rows={[{ name: sleepName, c: cmp, plan: true }, ...others]} />
      </div>

      <div className="flex min-w-0 flex-col gap-6 rounded-12 border border-adm-line bg-adm-bg p-14" data-rep-goal>
        <h3 className="text-15 font-semibold text-adm-ink">Goals it moves</h3>
        <p className="text-13 text-adm-ink">
          <b>{goal('stateflip').label}</b>: {pct(goals.stateflip.baseline)} with the linear model → {pct(goals.stateflip.expected)} with repetition. <b>{goal('d30').label}</b> (modelled as still practising on day 30, of those who start): {pct(goals.d30.baseline)} → {pct(goals.d30.expected)}. Sleep at {mins} min, {perWeek} days a week.
        </p>
        <p className="text-13 text-adm-ink-2">Done when: {CHAPTER_REPETITION_GOAL.doneWhen}</p>
      </div>

      <div className="grid min-w-0 gap-12 lg:grid-cols-3">
        <Tile label="Minimum effective dose" value={med ? `${med.minutesPerWeek} min a week` : '–'} sub={med ? `${med.minutesPerDay} min × ${med.sessionsPerWeek} days still flips sleep in ${med.days} days (limit ${MAX_DAYS})` : 'No dose flips within the limit'} />
        <Tile label="Plateaus in this plan" value={String(plan.plateaus.length)} sub="A plateau (under 2 points over 4 chapters) triggers a change of practice in the live plan" />
        <Tile label="A missed day" value={missedOne.score === missedOne.planned ? 'No reset' : `−${(missedOne.planned - missedOne.score).toFixed(1)}`} sub={`Up to ${TOLERANCE_DAYS} missed days in a row cost nothing; the plan moves by a day. A streak that resets would go back to ${missedOne.resetScore}.`} />
      </div>

      <div className="flex min-w-0 flex-col gap-8">
        <h3 className="text-15 font-semibold text-adm-ink">The mechanics and their basis</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-13" data-rep-rules>
            <thead className="text-adm-muted">
              <tr className="border-b border-adm-line">
                <th className="py-6 pr-10 font-medium">Mechanic</th>
                <th className="py-6 pr-10 font-medium">Value</th>
                <th className="py-6 pr-10 font-medium">Label</th>
                <th className="py-6 font-medium">Basis</th>
              </tr>
            </thead>
            <tbody>
              {REP_CONSTANTS.map((r) => (
                <tr key={r.id} className="border-b border-adm-line align-top last:border-0">
                  <td className="py-6 pr-10 font-medium text-adm-ink">{r.name}</td>
                  <td className="py-6 pr-10 text-adm-ink">{r.value}</td>
                  <td className="py-6 pr-10">
                    <span className={`inline-block rounded-full px-8 py-2 text-13 ${r.label === 'research' ? 'bg-adm-good/15 text-adm-good-ink' : 'bg-adm-hover text-adm-ink-2'}`}>{r.label === 'research' ? 'Research' : 'Assumption'}</span>
                  </td>
                  <td className="py-6 text-adm-ink-2">{r.basis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-13 text-adm-muted">Simulated with the one model; not measured on real people. The live plan re-plans from check-ins, which is how these numbers will be corrected.</p>
      </div>
    </div>
  )
}
