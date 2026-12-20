import {
  ArrowRightLeft, Bot, CalendarDays, Check, CircleDashed, Database, Gauge, Leaf, MountainSnow, Scale, Sprout, Target, Users, X, Zap, type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { InfoTip } from './SimulationInfoTip'
import { SIM_CARD, SIM_H3, SIM_LABEL, SIM_TILE, VERDICT_PILL } from './simulationUi'
import { VERDICT_TEXT } from '../data/simulation/verdict'
import { REPORT, pctText, reportOf, type CoachRow, type HeadroomMetric, type ReportRun } from '../data/simulation/libraryReport'

/**
 * Simulation Board → Results (J444, the product owner): Coverage, Why and Headroom for the open run, read from the one
 * export the simulation library writes (seriesB-report.json). Few words, icons, the detail behind ⓘ, small bars.
 */

const NAMES: Record<string, string> = { maya: 'Maya', tomas: 'Tomás', siti: 'Siti', ken: 'Ken', lina: 'Lina', arjun: 'Arjun', sofia: 'Sofia', budi: 'Budi', grace: 'Grace', hana: 'Hana' }
const num = (x: number) => x.toLocaleString('en-US')

/** A thin share bar (0–100). */
function Bar({ pct, tone = 'brand', label }: { pct: number | null; tone?: 'brand' | 'good' | 'muted'; label: string }) {
  const w = Math.max(0, Math.min(100, pct ?? 0))
  const fill = tone === 'good' ? 'bg-adm-good' : tone === 'muted' ? 'bg-adm-muted' : 'bg-adm-gold'
  return (
    <span className="block h-6 w-full overflow-hidden rounded-full bg-adm-hover" role="img" aria-label={`${label}: ${pctText(pct)}`}>
      <span className={`block h-full rounded-full ${fill}`} style={{ width: `${w > 0 && w < 1.5 ? 1.5 : w}%` }} />
    </span>
  )
}

function Tile({ id, icon: I, label, value, sub, tip, children }: { id: string; icon: LucideIcon; label: string; value: ReactNode; sub?: ReactNode; tip?: ReactNode; children?: ReactNode }) {
  return (
    <div className={`${SIM_TILE} flex min-w-0 flex-col gap-6`} data-sim-coverage={id}>
      <p className={SIM_LABEL}><I size={12} aria-hidden="true" /> {label}{tip && <InfoTip label={label}>{tip}</InfoTip>}</p>
      <p className="text-[22px] font-semibold leading-none tabular-nums tracking-[-0.02em] text-adm-ink">{value}</p>
      {sub && <p className="text-12 leading-[1.4] text-adm-muted">{sub}</p>}
      {children}
    </div>
  )
}

function CoachChip({ c }: { c: CoachRow }) {
  const state = !c.on ? 'off' : c.fired > 0 ? 'fired' : 'silent'
  const cls = state === 'off' ? 'text-adm-muted ring-adm-line bg-adm-surface' : state === 'fired' ? 'text-adm-good-ink ring-adm-good/40 bg-adm-good/10' : 'text-adm-critical-ink ring-adm-critical/40 bg-adm-critical/10'
  const Icon = state === 'off' ? CircleDashed : state === 'fired' ? Check : X
  const word = state === 'off' ? 'not tested' : state === 'fired' ? `${num(c.fired)} ${c.label}` : `on, never acted (${c.label})`
  return (
    <li className={`inline-flex min-w-0 max-w-full items-center gap-4 rounded-full px-8 py-2 text-11 ring-1 ring-inset ${cls} ${c.changed ? 'outline-2 outline-offset-1 outline-adm-gold' : ''}`} data-sim-coach={c.id} data-state={state} title={`${c.title}: ${word}`}>
      <Icon size={11} aria-hidden="true" className="shrink-0" />
      <span className="truncate">{c.title.split(':')[0]}</span>
      <span className="sr-only">{`: ${word}${c.changed ? ' (this run’s change)' : ''}`}</span>
    </li>
  )
}

export function CoverageCard({ r }: { r: ReportRun }) {
  const c = r.coverage
  return (
    <div className={`${SIM_CARD} flex min-w-0 flex-col gap-14`} data-sim-coverage-card={r.key}>
      <h3 className={SIM_H3}><Target size={16} aria-hidden="true" /> Coverage <InfoTip label="Coverage">What this run actually covered, counted from its own file: the people the board shows (seed iter1) and its seed rows. Grey = not tested in this run. Denominators are named on each tile. {r.different}</InfoTip></h3>
      <p className="text-13 leading-[1.45] text-adm-ink-2" data-sim-coverage-different>{r.different}</p>
      <div className="grid min-w-0 grid-cols-2 gap-12 lg:grid-cols-4">
        <Tile id="personas" icon={Users} label="Personas" value={`${c.personas.n}/${c.personas.of}`} sub={`${pctText(c.personas.pctLibrary)} of ${num(c.personas.library)}`} tip={`The ten named personas, each in every seed. Against ${c.personas.libraryLabel}: ${pctText(c.personas.pctLibrary)}.`}>
          <Bar pct={c.personas.pct} label="Personas" />
        </Tile>
        <Tile id="needs" icon={Target} label="Needs" value={`${c.needs.goals}/${c.needs.goalsOf}`} sub={`StateFlips ${c.needs.stateflips}/${c.needs.stateflipsOf} · ${pctText(c.needs.pctStateflips)}`} tip={`Needs of the AI brain’s bad states (sleep, stress, anxiety, low mood, foggy head): ${c.needs.goals} of ${c.needs.goalsOf}${c.needs.missing.length ? `; not yet: ${c.needs.missing.join(', ')}` : ''}. Need × severity: ${c.needs.cells} of ${c.needs.cellsOf}. ${c.needs.shapes} need shapes (bad state × severity × trigger). StateFlips aimed for: ${c.needs.stateflips} of the catalogue’s ${c.needs.stateflipsOf}.`}>
          <Bar pct={c.needs.pctStateflips} label="StateFlips covered" />
        </Tile>
        <Tile id="akps" icon={Leaf} label="Practices" value={`${c.akps.inRun}`} sub={`${pctText(c.akps.pctInRun)} of ${num(c.akps.ofWellness)} · ${c.akps.used} used · ${c.akps.leadingWellness} led`} tip={`Wellness strategies the run’s file names (plans, kits, pools, chapters): ${c.akps.inRun} of ${num(c.akps.ofWellness)} (${pctText(c.akps.pctInRun)}); in a chapter (any role): ${c.akps.used}. Offered to the coach (its candidate pools and the plans’ leads): ${c.akps.offeredWellness} of ${num(c.akps.ofWellness)} (${pctText(c.akps.pctOfferedWellness)}); ever leading a played chapter: ${c.akps.leadingWellness} (${pctText(c.akps.pctLeadingWellness)}), ${pctText(c.akps.pctLeadingCatalogue)} of all ${num(c.akps.ofCatalogue)} catalogue AKPs.${c.akps.perSeedLeading ? ` Per seed: ${c.akps.perSeedLeading.min}–${c.akps.perSeedLeading.max} practices led (${c.akps.perSeedLeading.seeds} seeds).` : ''}`}>
          <Bar pct={c.akps.pctInRun} label="Practices in the run, of the wellness strategies" />
        </Tile>
        <Tile id="coach" icon={Bot} label="Coach behaviours" value={`${c.coach.on}/${c.coach.of}`} sub={`${c.coach.firedOn} acted · ${pctText(c.coach.pct)} on`} tip="Behaviours in the coach registry switched on in this run’s product; ✓ acted (with how often on the board’s seed), ✗ on but never acted, grey not tested. The run’s own change is outlined.">
          <Bar pct={c.coach.pct} label="Coach behaviours on" />
        </Tile>
        <Tile id="sources" icon={Database} label="Data sources" value={`${c.sources.used}/${c.sources.registry}`} sub={`${c.sources.of} can be simulated`} tip={`Sources whose example readings the brain used: ${c.sources.ids.join(', ') || 'none'}, of the ${c.sources.registry} in the app’s source registry (${c.sources.of} of them the simulator can produce readings for).`}>
          <Bar pct={c.sources.pctRegistry} label="Data sources used" />
        </Tile>
        <Tile id="life" icon={CalendarDays} label="Life" value={c.life.tested ? num(c.life.events) : <span className="text-adm-muted">–</span>} sub={c.life.tested ? `${pctText(c.life.pctWeeksWithEvent)} of weeks · ${c.life.missedDays} missed days` : `not tested · ${c.life.missedDays} missed days`} tip={`Life events (A-life) ${c.life.tested ? c.life.events : 'not in this run'}; person-weeks with an event ${c.life.tested ? `${c.life.weeksWithEvent} of ${c.life.weeks}` : '–'}; missed days ${c.life.missedDays} (${c.life.missedPerWeek ?? '–'} a person-week); chapters offered in a night-shift week ${c.life.nightShiftChapters}.`}>
          <Bar pct={c.life.pctWeeksWithEvent} tone={c.life.tested ? 'brand' : 'muted'} label="Person-weeks with a life event" />
        </Tile>
        <Tile id="seeds" icon={Sprout} label="Seeds" value={c.seeds.confirmation ? `${c.seeds.discovery}+${c.seeds.confirmation}` : num(c.seeds.discovery || 1)} sub={c.seeds.reality === 'assumed' ? 'under A-resp' : c.seeds.reality === 'asIs' ? 'our rules' : 'the board’s seed'} tip={`Discovery ${c.seeds.discovery}, confirmation ${c.seeds.confirmation}; the board shows seed ${c.seeds.board}. World: ${c.seeds.world.join(', ') || 'our rules'}.${c.seeds.sensitivity ? ` Sensitivity: ${c.seeds.sensitivity}.` : ''}`} />
      </div>
      <ul aria-label="Coach behaviours" className="flex min-w-0 flex-wrap gap-6" data-sim-coach-list>
        {c.coach.rows.map((x) => <CoachChip key={x.id} c={x} />)}
      </ul>
    </div>
  )
}

function Reading({ id, icon: I, label, children, tip }: { id: string; icon: LucideIcon; label: string; children: ReactNode; tip?: ReactNode }) {
  return (
    <div className={`${SIM_TILE} flex min-w-0 flex-col gap-4`} data-sim-why-reading={id}>
      <p className={SIM_LABEL}><I size={12} aria-hidden="true" /> {label}{tip && <InfoTip label={label}>{tip}</InfoTip>}</p>
      <p className="text-13 leading-[1.45] text-adm-ink">{children}</p>
    </div>
  )
}

export function WhyCard({ r }: { r: ReportRun }) {
  const w = r.why
  const x = w.readings
  return (
    <div className={`${SIM_CARD} flex min-w-0 flex-col gap-12`} data-sim-why-card={r.key}>
      <h3 className={SIM_H3}>
        <Scale size={16} aria-hidden="true" /> Why
        {w.verdict && <span className={`rounded-full px-8 py-1 text-11 font-semibold ${VERDICT_PILL[w.verdict]}`}>{VERDICT_TEXT[w.verdict]}</span>}
        <InfoTip label="Why">Computed from the run, never typed: did the change act, can it move mood in this world, was the run powered, and where its effect went. Every number is rebuilt from the run files by a test.</InfoTip>
      </h3>
      <p className="text-14 font-medium leading-[1.5] text-adm-ink" data-sim-why-sentence>{w.sentence}</p>
      {!w.baseline && (
        <div className="grid min-w-0 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <Reading id="fired" icon={Zap} label="Did it act" tip="How often each changed coach behaviour acted: on the board’s seed, per person, and on the run’s seeds where a seed measure counts it.">
            {(x.fired ?? []).length ? (x.fired ?? []).map((f) => (
              <span key={f.id} className="block">
                {f.title.split(':')[0]}: <b className="tabular-nums">{num(f.total)}</b> {f.label}{f.seeds ? `, ${f.seeds.fired}/${f.seeds.n} seeds` : ''}
                {f.acted ? `; ${f.acted.label} ${f.acted.total}${f.acted.seeds !== null ? `, ${f.acted.seeds}/${x.mood?.n ?? 0} seeds` : ''}${f.acted.per.siti === 0 && f.zeroFor.includes('siti') ? ', 0 on Siti' : ''}` : ''}
                {f.zeroFor.length > 0 && f.zeroFor.length < 10 && !f.acted ? <span className="text-adm-muted"> · 0 for {f.zeroFor.map((p) => NAMES[p] ?? p).join(', ')}</span> : null}
              </span>
            )) : 'No coach change in this step.'}
          </Reading>
          <Reading id="canMove" icon={Scale} label="Can it move mood" tip="The null check: in the verdict’s reality, seeds where both arms ended with the same mood, chapters and end; and the same in the other reality. Under our rules no rule reads which practice leads, so a coach choice cannot move mood there.">
            {x.canMove ? <>{x.canMove.reality === 'asIs' ? 'Our rules' : 'A-resp'}: identical on <b className="tabular-nums">{x.canMove.identical}/{x.canMove.n}</b> seeds{x.canMove.otherIdentical !== null ? <>; {x.canMove.otherReality === 'asIs' ? 'our rules' : 'A-resp'} {x.canMove.otherIdentical}/{x.canMove.otherN}</> : null}</> : '–'}
          </Reading>
          <Reading id="power" icon={Gauge} label="Power" tip="Seeds the run used against what its own power check adopted; underpowered = the check’s bars were not met at any count it tried.">
            {x.power ? <><b className="tabular-nums">{x.power.used}</b> used · {x.power.adopted} adopted{x.power.underpowered ? <span className="text-adm-critical-ink"> · underpowered</span> : ''}</> : 'No power check'}
          </Reading>
          <Reading id="went" icon={ArrowRightLeft} label="Where it went" tip={`The clearest paired move among the measures that are not mood (smallest sign-test p). ${x.perPractice ? `Learner’s information: ${x.perPractice.now} ${x.perPractice.note}.` : ''}`}>
            {x.went ? <>{x.went.label}: up in <b className="tabular-nums">{x.went.better}</b>, down in {x.went.worse} of {x.went.n} · p {x.went.p}</> : 'Nowhere clear'}
            {x.perPractice ? <span className="block text-adm-muted">{x.perPractice.now} check-ins per practice</span> : null}
          </Reading>
        </div>
      )}
      {x.sensitivity && <p className="text-12 text-adm-muted" data-sim-why-sensitivity>Sensitivity · {x.sensitivity.assumption} at zero: <b className="text-adm-ink-2">{VERDICT_TEXT[x.sensitivity.verdict]}</b>{x.sensitivity.mood ? ` (mood ${x.sensitivity.mood.better}/${x.sensitivity.mood.worse}, median ${x.sensitivity.mood.median})` : ''}</p>}
    </div>
  )
}

const fmt = (m: HeadroomMetric, v: number | null) => (v === null ? '–' : m.id === 'costFlip' ? `$${v.toFixed(2)}` : m.id === 'retention' ? v.toFixed(1) : v.toFixed(3))

export function HeadroomCard({ r }: { r: ReportRun }) {
  const h = r.headroom
  return (
    <div className={`${SIM_CARD} flex min-w-0 flex-col gap-12`} data-sim-headroom-card={r.key}>
      <h3 className={SIM_H3}><MountainSnow size={16} aria-hidden="true" /> Headroom to the ceiling <InfoTip label="Headroom to the ceiling">{h.note} Ceilings are computed in the reality the verdict used: an oracle coach that always picks each person’s truly best practice{h.seeds ? ` (${h.seeds.n} seeds: ${h.seeds.which})` : ''}; it never changes a verdict.</InfoTip></h3>
      {h.baseline ? <p className="text-13 text-adm-muted">Baseline: no ceiling read.</p> : (
        <ul className="flex min-w-0 flex-col gap-10" aria-label="Headroom per metric">
          {h.metrics.map((m) => (
            <li key={m.id} className="grid min-w-0 grid-cols-[minmax(0,110px)_minmax(0,1fr)] items-center gap-x-10 gap-y-2 sm:grid-cols-[150px_minmax(0,1fr)_auto]" data-sim-headroom={m.id} data-remaining={m.remainingPct ?? ''}>
              <span className="inline-flex items-center gap-4 text-12 font-semibold text-adm-ink-2">{m.label}{(m.how || m.notMeasured) && <InfoTip label={m.label}>{m.notMeasured ?? m.how}</InfoTip>}</span>
              {m.ceiling === null ? (
                <span className="col-span-1 text-12 text-adm-muted sm:col-span-2"><CircleDashed size={11} aria-hidden="true" className="mr-4 inline" />{m.now === null ? 'not measured' : 'not measurable yet'}</span>
              ) : (
                <>
                  <span className="flex min-w-0 flex-col gap-2">
                    <Bar pct={m.reachedPct ?? null} tone={(m.remainingPct ?? 0) < 5 ? 'good' : 'brand'} label={`${m.label}: reached of the ceiling`} />
                    <span className="text-11 tabular-nums text-adm-muted">now {fmt(m, m.now)} · {m.lowerIsBetter ? 'floor' : 'ceiling'} {fmt(m, m.ceiling)}</span>
                  </span>
                  <span className="col-start-2 text-12 font-semibold tabular-nums text-adm-ink sm:col-start-auto">{(m.remainingPct ?? 0) <= 0.05 ? '0% left' : `${pctText(m.remainingPct)} left`}</span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="text-11 leading-[1.45] text-adm-muted">The simulation’s ceiling, not the product’s real limit.</p>
    </div>
  )
}

/** Results → Coverage, Why and Headroom for the open run (nothing for a run the export does not hold). */
export function LibraryPanels({ id }: { id: string }) {
  const r = reportOf(id)
  if (!r) return <p className="text-13 text-adm-muted">Not in the library export ({REPORT.runs.length} runs).</p>
  return (
    <div className="flex min-w-0 flex-col gap-16" data-sim-library={r.key}>
      <WhyCard r={r} />
      <CoverageCard r={r} />
      <HeadroomCard r={r} />
    </div>
  )
}
