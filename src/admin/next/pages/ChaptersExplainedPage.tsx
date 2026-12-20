import { ArrowRight, CalendarDays, ClipboardCheck, Clock, FilePlus, FileText, Image, Mic, Music, Repeat, Sparkles } from 'lucide-react'
import { useMemo } from 'react'
import type { TimeDay } from '../../data/chapters'
import type { DriverRole } from '../../data/sleepChapterPlan'
import type { Layer } from '../../data/stateFlipSleep'
import { Panel } from '../../components/ui'
import { BAD_SCORE, chapterAnatomy, compareModels, DEFAULT_MINUTES_PER_DAY, flipTable, GOOD_SCORE, PHASE_WORD, phaseChain, REP_RULES, type ModelSide } from '../chapters/chapterModel'
import { PreparedHeader } from '../PreparedHeader'

const PHASE_BG: Record<Layer, string> = { mood: 'bg-adm-s3', habit: 'bg-adm-s4', skill: 'bg-adm-s1' }
const PHASE_BORDER: Record<Layer, string> = { mood: 'border-adm-s3', habit: 'border-adm-s4', skill: 'border-adm-s1' }
const PHASE_NAME: Record<Layer, string> = { mood: 'Mood', habit: 'Habit', skill: 'Skill' }
const SLOT_ICON: Record<DriverRole, typeof FileText> = { Leads: FileText, Supports: FilePlus, Voice: Mic, Music, Image }
const weeks = (d: number) => (d / 7).toFixed(1)

function PhaseChip({ phase }: { phase: Layer }) {
  return (
    <span className="inline-flex items-center gap-4 rounded-full bg-adm-hover px-8 py-2 text-11 font-medium text-adm-ink">
      <span className={`size-8 rounded-full ${PHASE_BG[phase]}`} aria-hidden />
      {PHASE_NAME[phase]} {PHASE_WORD.toLowerCase()}
    </span>
  )
}

function ProposedWord() {
  return <span className="rounded-full border border-dashed border-adm-line px-6 py-2 text-11 text-adm-muted">“{PHASE_WORD}” is the proposed word, not yet agreed</span>
}

/* ----------------------------------------------------------- 1 · One chapter */

function OneChapter() {
  const a = useMemo(() => chapterAnatomy(7), [])
  const pct = (v: number) => `${((v - BAD_SCORE) / (GOOD_SCORE - BAD_SCORE)) * 100}%`
  return (
    <Panel id="one-chapter" title="1 · What one chapter is" description={`A short audio sitting that moves one person a few points towards their StateFlip. This is sleep chapter ${a.number} of ${a.of}, read from the live plan.`}>
      <div className="grid min-w-0 grid-cols-2 gap-8 lg:grid-cols-4">
        <Fact icon={Clock} label="Length" value={`${a.minutes} min`} />
        <Fact icon={Repeat} label="Listens" value={`${a.listens}×`} />
        <Fact icon={Sparkles} label="Moves the score" value={`+${a.uplift.toFixed(1)}`} />
        <Fact icon={CalendarDays} label={PHASE_WORD} value={PHASE_NAME[a.phase]} />
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex items-center justify-between text-12 text-adm-muted">
          <span>Sleep score {BAD_SCORE} (poor)</span>
          <span>{GOOD_SCORE} (good)</span>
        </div>
        <div className="relative h-12 rounded-full bg-adm-hover" role="img" aria-label={`Score before ${a.scoreBefore.toFixed(1)}, after ${a.scoreAfter.toFixed(1)}`}>
          <div className={`absolute inset-y-0 left-0 rounded-full ${PHASE_BG[a.phase]} opacity-40`} style={{ width: pct(a.scoreBefore) }} />
          <div className={`absolute inset-y-0 rounded-r-full ${PHASE_BG[a.phase]}`} style={{ left: pct(a.scoreBefore), width: `calc(${pct(a.scoreAfter)} - ${pct(a.scoreBefore)})` }} />
        </div>
        <p className="text-12 text-adm-ink-2">Before {a.scoreBefore.toFixed(1)} → after {a.scoreAfter.toFixed(1)}.</p>
      </div>

      <div>
        <h3 className="text-13 font-semibold text-adm-ink">The five AKP slots</h3>
        <p className="mt-2 text-12 text-adm-muted">Every chapter fills the same five slots; the AI writes the script from the first two and dresses it with the other three. Video is not made in the first release (audio first).</p>
        <ul className="mt-8 grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-5">
          {a.slots.map((s) => {
            const Icon = SLOT_ICON[s.role]
            return (
              <li key={s.role} className="flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line p-12">
                <span className="inline-flex items-center gap-6 text-12 font-semibold text-adm-ink">
                  <Icon size={14} aria-hidden /> {s.role === 'Leads' ? 'Lead technique' : s.role === 'Supports' ? 'Support technique' : s.role}
                </span>
                <span className="text-11 text-adm-muted">{s.what}</span>
                <span className="text-13 text-adm-ink">{s.akps.map((x) => x.name).join(', ') || '—'}</span>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="flex min-w-0 gap-12 rounded-12 bg-adm-hover p-12">
        <ClipboardCheck size={18} className="mt-2 shrink-0 text-adm-ink-2" aria-hidden />
        <div className="min-w-0">
          <h3 className="text-13 font-semibold text-adm-ink">Then a check-in</h3>
          <p className="mt-2 text-12 text-adm-ink-2">{a.checkIn.when}</p>
          <ul className="mt-6 flex list-disc flex-col gap-2 pl-16 text-12 text-adm-ink">
            {a.checkIn.questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
          <p className="mt-6 text-12 text-adm-muted">{a.checkIn.signal}</p>
        </div>
      </div>
    </Panel>
  )
}

function Fact({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line p-12">
      <span className="inline-flex items-center gap-4 text-11 font-medium uppercase tracking-wider text-adm-muted">
        <Icon size={12} aria-hidden /> {label}
      </span>
      <span className="text-19 font-semibold tabular-nums text-adm-ink">{value}</span>
    </div>
  )
}

/* -------------------------------------------------------------- 2 · Phases */

function Phases() {
  const rows = useMemo(() => phaseChain(), [])
  const total = rows.reduce((s, r) => s + r.chapters, 0)
  return (
    <Panel id="phases" title="2 · How chapters add up to a StateFlip" description={`Sleep in full: ${total} chapters from a score of ${BAD_SCORE} to ${GOOD_SCORE}, in three ${PHASE_WORD.toLowerCase()}s. Each ${PHASE_WORD.toLowerCase()} ends at a step the person can feel.`} actions={<ProposedWord />}>
      <div className="flex h-24 min-w-0 gap-2" role="img" aria-label={rows.map((r) => `${r.name}: chapters ${r.firstChapter} to ${r.lastChapter}`).join('; ')}>
        {rows.map((r) => (
          <div key={r.phase} className={`flex min-w-0 items-center justify-center rounded-4 ${PHASE_BG[r.phase]} text-11 font-semibold text-adm-on-solid`} style={{ flex: r.chapters }}>
            {r.chapters}
          </div>
        ))}
      </div>
      <ol className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-stretch">
        {rows.map((r, i) => (
          <li key={r.phase} className="contents">
            {i > 0 && (
              <span className="flex items-center justify-center text-adm-muted" aria-hidden>
                <ArrowRight size={16} className="rotate-90 lg:rotate-0" />
              </span>
            )}
            <div className={`flex min-w-0 flex-col gap-8 rounded-12 border-l-4 ${PHASE_BORDER[r.phase]} bg-adm-surface p-12 ring-1 ring-adm-line`}>
              <div className="flex flex-wrap items-center justify-between gap-6">
                <PhaseChip phase={r.phase} />
                <span className="text-11 text-adm-muted">moves in {r.pace}</span>
              </div>
              <p className="text-12 text-adm-ink-2">{r.plain}</p>
              <dl className="grid grid-cols-2 gap-x-8 gap-y-4 text-12">
                <dt className="text-adm-muted">Score</dt>
                <dd className="text-right tabular-nums text-adm-ink">{r.from.toFixed(0)} → {r.to.toFixed(0)}</dd>
                <dt className="text-adm-muted">Chapters</dt>
                <dd className="text-right tabular-nums text-adm-ink">{r.chapters} (no. {r.firstChapter}–{r.lastChapter})</dd>
                <dt className="text-adm-muted">Length each</dt>
                <dd className="text-right tabular-nums text-adm-ink">{r.minutesEach} min</dd>
                <dt className="text-adm-muted">Listens each</dt>
                <dd className="text-right tabular-nums text-adm-ink">{r.listensEach}</dd>
                <dt className="text-adm-muted">Listening</dt>
                <dd className="text-right tabular-nums font-semibold text-adm-ink">{r.listeningMinutes} min</dd>
              </dl>
            </div>
          </li>
        ))}
      </ol>
      <p className="text-12 text-adm-muted">Chapter 1 is 3 minutes, a first taste; the rest follow their {PHASE_WORD.toLowerCase()}’s length. A re-listen makes no new content: it costs listening time, not AI time.</p>
    </Panel>
  )
}

/* ------------------------------------------------------- 3 · Repeats, compared */

function SideCard({ m, tone }: { m: ModelSide; tone: 'today' | 'proposal' }) {
  const rows: [string, string][] = [
    ['Chapters', String(m.chapters)],
    ['AI-made minutes', String(m.aiMinutes)],
    ['Listens', String(m.listens)],
    ['Listening minutes', String(m.listeningMinutes)],
    ['Rest days', String(m.restDays)],
    ['Days to flip', `${m.days} (${weeks(m.days)} weeks)`],
  ]
  return (
    <div className={`flex min-w-0 flex-col gap-8 rounded-12 p-12 ${tone === 'today' ? 'border border-adm-line' : 'border border-dashed border-adm-s1 bg-adm-s1/6'}`}>
      <div className="flex flex-wrap items-center justify-between gap-6">
        <h3 className="text-13 font-semibold text-adm-ink">{m.label}</h3>
        <span className={`rounded-full px-8 py-2 text-11 font-medium ${tone === 'today' ? 'bg-adm-good/12 text-adm-good-ink' : 'bg-adm-s1/12 text-adm-info-ink'}`}>{tone === 'today' ? 'Live model' : 'Proposal · not applied'}</span>
      </div>
      <dl className="grid grid-cols-[1fr_auto] gap-x-8 gap-y-6 text-13">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-adm-ink-2">{k}</dt>
            <dd className={`text-right tabular-nums ${k === 'Days to flip' ? 'font-semibold text-adm-ink' : 'text-adm-ink'}`}>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Repeats({ today, proposal }: { today: ModelSide; proposal: ModelSide }) {
  return (
    <Panel id="repeats" title="3 · Repeats and spacing: today and the proposal" description={`Training models (fitness, martial arts, sport, habit and sleep research) dose practice by repeats, gaps, rest and step-ups. Same sleep plan, same ${DEFAULT_MINUTES_PER_DAY} minutes a day on both sides: only the days change.`}>
      <div className="grid min-w-0 grid-cols-1 gap-12 lg:grid-cols-2">
        <SideCard m={today} tone="today" />
        <SideCard m={proposal} tone="proposal" />
      </div>
      <p className="text-13 text-adm-ink">
        The proposal adds <span className="font-semibold">{proposal.days - today.days} days</span> ({today.days} → {proposal.days}) for the same {today.chapters} chapters and {today.listeningMinutes} listening minutes: {proposal.restDays} rest days, an easier first week, a lighter fourth week and spaced re-listens.
      </p>
      <div className="min-w-0 overflow-x-auto">
        <table className="w-full min-w-[320px] text-left text-12">
          <thead className="text-11 uppercase tracking-wider text-adm-muted">
            <tr className="border-b border-adm-line">
              <th className="py-6 pr-8 font-medium">Rule</th>
              <th className="py-6 pr-8 font-medium">Proposal</th>
              <th className="hidden py-6 pr-8 font-medium lg:table-cell">Evidence</th>
              <th className="py-6 font-medium">Today</th>
            </tr>
          </thead>
          <tbody>
            {REP_RULES.map((r) => (
              <tr key={r.id} className="border-b border-adm-line align-top last:border-0">
                <td className="py-6 pr-8 font-mono text-adm-muted">{r.id}</td>
                <td className="py-6 pr-8 text-adm-ink">{r.rule}</td>
                <td className="hidden py-6 pr-8 text-adm-ink-2 lg:table-cell">{r.source}</td>
                <td className="py-6 text-adm-ink-2">{r.today}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

/* ------------------------------------------------------- 4 · Sleep timeline */

function Calendar({ m }: { m: ModelSide }) {
  const max = Math.max(...m.schedule.map((d) => d.minutes), 1)
  const weeksOf: TimeDay[][] = []
  for (let i = 0; i < m.schedule.length; i += 7) weeksOf.push(m.schedule.slice(i, i + 7))
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <h3 className="text-13 font-semibold text-adm-ink">
        {m.label} · {m.days} days
      </h3>
      <div className="grid grid-cols-[28px_repeat(7,1fr)] gap-2 text-11 text-adm-muted">
        <span />
        {[1, 2, 3, 4, 5, 6, 7].map((d) => (
          <span key={d} className="text-center">D{d}</span>
        ))}
      </div>
      {weeksOf.map((w, wi) => (
        <div key={wi} className="grid grid-cols-[28px_repeat(7,1fr)] gap-2">
          <span className="self-center text-11 text-adm-muted">W{wi + 1}</span>
          {w.map((d) => (
            <div
              key={d.day}
              title={d.sittings.length ? `Day ${d.day}: ${d.sittings.map((s) => `chapter ${s.chapter}${s.listen > 1 ? ` (listen ${s.listen})` : ''}`).join(', ')} · ${d.minutes} min` : `Day ${d.day}: rest`}
              className={`flex h-32 flex-col-reverse gap-1 overflow-hidden rounded-4 p-1 ${d.sittings.length ? 'bg-adm-hover' : 'bg-[repeating-linear-gradient(45deg,var(--color-adm-hover)_0_4px,transparent_4px_8px)] ring-1 ring-adm-line'}`}
            >
              {d.sittings.map((s, i) => (
                <span key={i} className={`block shrink-0 rounded-2 ${PHASE_BG[s.layer]} ${s.listen > 1 ? 'opacity-55' : ''}`} style={{ height: `${(s.minutes / max) * 100}%` }} />
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

function Timeline({ today, proposal }: { today: ModelSide; proposal: ModelSide }) {
  return (
    <Panel id="timeline" title={`4 · Sleep, day by day: ${today.chapters} chapters`} description="Each square is a day; its bars are that day’s sittings, as tall as their minutes. Solid = a first listen, faded = a re-listen, striped = a rest day.">
      <div className="flex flex-wrap gap-12 text-12 text-adm-ink-2">
        {(['mood', 'habit', 'skill'] as Layer[]).map((p) => (
          <span key={p} className="inline-flex items-center gap-4">
            <span className={`size-10 rounded-2 ${PHASE_BG[p]}`} aria-hidden /> {PHASE_NAME[p]}
          </span>
        ))}
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-24 lg:grid-cols-2">
        <Calendar m={today} />
        <Calendar m={proposal} />
      </div>
    </Panel>
  )
}

/* ------------------------------------------------------- 5 · Per StateFlip */

function PerFlip() {
  const rows = useMemo(() => flipTable(), [])
  return (
    <Panel id="per-stateflip" title="5 · Per StateFlip" description={`Chapters from the one model (the middle person of each group; sleep also in full), ${DEFAULT_MINUTES_PER_DAY} minutes a day, split by ${PHASE_WORD.toLowerCase()}.`}>
      <ul className="flex min-w-0 flex-col gap-8">
        {rows.map((r, i) => (
          <li key={`${r.id}-${i}`} className="grid min-w-0 grid-cols-1 gap-8 rounded-12 border border-adm-line p-12 lg:grid-cols-[1.4fr_1fr_repeat(3,96px)] lg:items-center">
            <div className="min-w-0">
              <p className="text-13 font-semibold text-adm-ink">{r.title}</p>
              <p className="text-11 text-adm-muted">{r.who}</p>
            </div>
            <div className="flex min-w-0 flex-col gap-4">
              <div className="flex h-10 min-w-0 gap-1 overflow-hidden rounded-full" role="img" aria-label={`${r.byPhase.mood} mood, ${r.byPhase.habit} habit, ${r.byPhase.skill} skill chapters`}>
                {(['mood', 'habit', 'skill'] as Layer[]).map((p) => (r.byPhase[p] ? <span key={p} className={PHASE_BG[p]} style={{ flex: r.byPhase[p] }} /> : null))}
              </div>
              <span className="text-11 tabular-nums text-adm-muted">{r.byPhase.mood} · {r.byPhase.habit} · {r.byPhase.skill}</span>
            </div>
            <div className="grid grid-cols-3 gap-8 lg:contents">
              <Num label="Chapters" value={r.chapters} sub={`${r.listeningMinutes} min`} />
              <Num label="Days today" value={r.daysToday} />
              <Num label="Days, proposal" value={r.daysProposal} accent />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function Num({ label, value, sub, accent }: { label: string; value: number; sub?: string; accent?: boolean }) {
  return (
    <div className="flex flex-col lg:items-end">
      <span className="text-11 text-adm-muted">{label}</span>
      <span className={`text-15 font-semibold tabular-nums ${accent ? 'text-adm-info-ink' : 'text-adm-ink'}`}>{value}</span>
      {sub && <span className="text-11 tabular-nums text-adm-muted">{sub} listening</span>}
    </div>
  )
}

export function ChaptersExplainedPage() {
  const { today, proposal } = useMemo(() => compareModels(), [])
  return (
    <div className="flex flex-col gap-24">
      <PreparedHeader
        title="The chapter model, explained"
        description="What a chapter is, how chapters add up to a StateFlip, and the repetitions proposal beside today’s model. Every number is read from the live chapter model; the proposal is computed here and not applied."
      />
      <OneChapter />
      <Phases />
      <Repeats today={today} proposal={proposal} />
      <Timeline today={today} proposal={proposal} />
      <PerFlip />
      <p className="text-12 text-adm-muted">Lengths, listens and pace are assumptions until real listening and check-in data; the live plan re-plans from each check-in. The proposal’s rules come from the repetitions research (fitness periodisation, spaced repetition, habit formation, MBSR, CBT-I).</p>
    </div>
  )
}
