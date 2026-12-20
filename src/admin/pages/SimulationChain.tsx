import { CalendarClock, CircleAlert, CircleCheck, Footprints, Gauge } from 'lucide-react'
import { SIM_CARD, SIM_H3, SIM_LABEL, SIM_TILE } from './simulationUi'
import { InfoTip } from './SimulationInfoTip'
import { MECHANISM_POWER, plantArms, type MechanismPower as MP } from '../data/simulation/mechanismPower'
import { powerPct } from '../data/simulation/power'
import type { SimData } from '../data/simulation/simulation'

/**
 * Simulation Board (J431): the sections Iteration 5th adds. Results → the way back after missed days (what it did over
 * every seed and at the run shown); Loop & math → the power check for an iteration's own mechanism.
 */

const sumOf = (d: SimData, k: 'thirdDays' | 'thirdPlayed' | 'wayBacks' | 'wayBackPlayed' | 'drop' | 'played' | 'toldEvents' | 'keptChapters' | 'keptPlayed' | 'endAsked' | 'endAnswered', arm: 'first' | 'second') =>
  (d.iteration?.seeds.rows ?? []).reduce((t, r) => t + ((r.asIs[arm][k] as number | undefined) ?? 0), 0)

/** Results → what the way back did: third days played before → after, stops, and every way back of the run shown. */
export function WayBackCard({ d }: { d: SimData }) {
  const w = d.iteration?.wayBack
  if (!w) return null
  const seeds = d.iteration!.seeds.rows.length
  const t0 = sumOf(d, 'thirdPlayed', 'first'), n0 = sumOf(d, 'thirdDays', 'first')
  const t1 = sumOf(d, 'wayBackPlayed', 'second'), n1 = sumOf(d, 'wayBacks', 'second')
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '–')
  return (
    <section aria-label="Way back after missed days" className="flex min-w-0 flex-col gap-16" data-sim-wayback={n1}>
      <h3 className={SIM_H3}><Footprints size={15} aria-hidden="true" /> Way back after missed days
        <InfoTip label="The way back">{w.rule} Over {seeds} seeds, as our rules are. The control sends a second reminder instead. Third day = a chapter not played on the two days before.</InfoTip>
      </h3>
      <div className="grid min-w-0 gap-16 sm:grid-cols-3">
        <div className={SIM_TILE}>
          <p className={SIM_LABEL}>Third days played</p>
          <p className="mt-6 text-[26px] font-semibold leading-none tabular-nums text-adm-ink" data-sim-wayback-share>{pct(t1, n1)}</p>
          <p className="mt-4 text-12 text-adm-ink-2">{t1} of {n1} way backs · control {pct(t0, n0)} ({t0} of {n0} second reminders)</p>
        </div>
        <div className={SIM_TILE}>
          <p className={SIM_LABEL}>Stopped after missed days</p>
          <p className="mt-6 text-[26px] font-semibold leading-none tabular-nums text-adm-ink">{sumOf(d, 'drop', 'first')} → {sumOf(d, 'drop', 'second')}</p>
          <p className="mt-4 text-12 text-adm-ink-2">people, summed over {seeds} seeds of 10</p>
        </div>
        <div className={SIM_TILE}>
          <p className={SIM_LABEL}>Chapters played</p>
          <p className="mt-6 text-[26px] font-semibold leading-none tabular-nums text-adm-ink">{sumOf(d, 'played', 'first').toLocaleString('en')} → {sumOf(d, 'played', 'second').toLocaleString('en')}</p>
          <p className="mt-4 text-12 text-adm-ink-2">summed over {seeds} seeds</p>
        </div>
      </div>
      <div className={`${SIM_CARD} min-w-0 overflow-x-auto`}>
        <table className="w-full min-w-[520px] text-12" aria-label="Every way back of the run shown">
          <thead>
            <tr className="text-left text-11 uppercase tracking-[0.06em] text-adm-muted">
              <th className="py-2 font-semibold">Who</th><th className="font-semibold">Chapter</th><th className="font-semibold">What the coach said</th><th className="font-semibold">Chance that day</th><th className="font-semibold">Played</th>
            </tr>
          </thead>
          <tbody>
            {w.rows.map((r) => (
              <tr key={`${r.id}-${r.ch}`} className="border-t border-adm-line align-top" data-sim-wayback-row={`${r.id}:${r.ch}`}>
                <td className="py-4 pr-8 font-medium text-adm-ink">{r.name}</td>
                <td className="pr-8 tabular-nums text-adm-ink-2">{r.ch} · day {r.day}{r.minutes < r.from ? ` · ${r.from} → ${r.minutes} min` : ''}</td>
                <td className="pr-8 text-adm-ink">{r.text.replace(/\s*\((?:sent at [\d:]+, )?day \d+\)$/, '')}</td>
                <td className="pr-8 tabular-nums text-adm-ink-2">{r.was.toFixed(2)} → {r.p.toFixed(2)}</td>
                <td className="tabular-nums text-adm-ink-2">{r.played ? 'yes' : 'no'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6 text-11 text-adm-muted">Seed iter1, as our rules are. Chance that day: what the second reminder would have had → with the way back (no question before it, a length within the person’s limit). Simulated people.</p>
      </div>
    </section>
  )
}

/** Results → what keeping a told life event in view did: over every seed, and every told event of the run shown. */
export function LifeViewCard({ d }: { d: SimData }) {
  const l = d.iteration?.lifeView
  if (!l) return null
  const seeds = d.iteration!.seeds.rows.length
  return (
    <section aria-label="A known life event in view" className="flex min-w-0 flex-col gap-16" data-sim-lifeview={sumOf(d, 'keptChapters', 'second')}>
      <h3 className={SIM_H3}><CalendarClock size={15} aria-hidden="true" /> A known life event in view
        <InfoTip label="A known life event in view">{l.rule} Over {seeds} seeds, as our rules are. The control is Iteration 5th, which adapts only the chapter on the day an event is told.</InfoTip>
      </h3>
      <div className="grid min-w-0 gap-16 sm:grid-cols-3">
        <div className={SIM_TILE}>
          <p className={SIM_LABEL}>Told events</p>
          <p className="mt-6 text-[26px] font-semibold leading-none tabular-nums text-adm-ink">{sumOf(d, 'toldEvents', 'second')}</p>
          <p className="mt-4 text-12 text-adm-ink-2">over {seeds} seeds of 10 people · control {sumOf(d, 'toldEvents', 'first')}</p>
        </div>
        <div className={SIM_TILE}>
          <p className={SIM_LABEL}>Chapters kept in view</p>
          <p className="mt-6 text-[26px] font-semibold leading-none tabular-nums text-adm-ink" data-sim-lifeview-kept>{sumOf(d, 'keptChapters', 'second')}</p>
          <p className="mt-4 text-12 text-adm-ink-2">{sumOf(d, 'keptPlayed', 'second')} played · offered while a told event was still on</p>
        </div>
        <div className={SIM_TILE}>
          <p className={SIM_LABEL}>Asked how it went</p>
          <p className="mt-6 text-[26px] font-semibold leading-none tabular-nums text-adm-ink">{sumOf(d, 'endAsked', 'second')}</p>
          <p className="mt-4 text-12 text-adm-ink-2">{sumOf(d, 'endAnswered', 'second')} answered · once each, after it ended</p>
        </div>
      </div>
      <div className={`${SIM_CARD} min-w-0 overflow-x-auto`}>
        <table className="w-full min-w-[560px] text-12" aria-label="Every told life event of the run shown">
          <thead>
            <tr className="text-left text-11 uppercase tracking-[0.06em] text-adm-muted">
              <th className="py-2 font-semibold">Who</th><th className="font-semibold">Event</th><th className="font-semibold">While it lasted</th><th className="font-semibold">After it ended</th>
            </tr>
          </thead>
          <tbody>
            {l.rows.map((r) => (
              <tr key={`${r.id}-${r.type}-${r.from}`} className="border-t border-adm-line align-top" data-sim-lifeview-row={`${r.id}:${r.type}`}>
                <td className="py-4 pr-8 font-medium text-adm-ink">{r.name}</td>
                <td className="pr-8 text-adm-ink-2"><span className="block text-adm-ink">{r.label}, days {r.from}–{r.to}</span><span className="block">told in chapter {r.told}: “{r.said.length > 70 ? `${r.said.slice(0, 70)}…` : r.said}”</span></td>
                <td className="pr-8 text-adm-ink-2">{r.on.length ? r.on.map((x) => <span key={x.ch} className="block">ch {x.ch} · {x.minutes} min{x.played ? '' : ' · not played'}{x.line ? ` · “${x.line}”` : ''}</span>) : 'no later chapter while it was on'}</td>
                <td className="pr-8 text-adm-ink-2">{r.ask ? <><span className="block">ch {r.ask.ch} · “{r.ask.q.split(/(?<=[.!?])\s+/).filter((x) => x.includes('?')).at(-1) ?? r.ask.q}”</span><span className="block text-adm-ink">{r.ask.a ? `“${r.ask.a}”` : 'no reply'}</span></> : 'not reached'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6 text-11 text-adm-muted">Seed iter1, as our rules are. “While it lasted”: later chapters offered on a day the event was still on and the line the coach said (the chapter’s length after the change). Simulated people.</p>
      </div>
    </section>
  )
}

function MechanismTable({ m }: { m: MP }) {
  const f = m.file
  const ns = f.ns.filter((n) => n <= 100)
  const arms = plantArms(f)
  const at = f.corrected[String(f.adopted)]
  return (
    <div className={`${SIM_CARD} flex min-w-0 flex-col gap-12`} data-sim-mechanism-power={m.it}>
      <p className={SIM_LABEL}>{m.label}
        <InfoTip label="This mechanism’s power check">Pre-registered ({f.preregistered}). Base: {f.base}. Plants of a known size at {m.moment}, each paired with the base on the same seed ({f.paired} paired runs); {f.seedsTotal} fresh seeds ({f.seeds}), resampled {f.resamples.toLocaleString('en')} times. Adoption: {f.adoption}. {f.mechanism.note}</InfoTip>
      </p>
      <p className="flex items-start gap-4 text-12 text-adm-ink">{f.underpowered ? <CircleAlert size={13} aria-hidden="true" className="mt-2 shrink-0 text-adm-critical-ink" /> : <CircleCheck size={13} aria-hidden="true" className="mt-2 shrink-0 text-adm-good-ink" />}
        <span>Seeds kept at <b className="font-semibold">{f.adopted}</b>{f.underpowered ? ' (underpowered: no count up to 100 met the bar)' : ''}: chapters played sees +{f.target} in {powerPct(at[`plant${f.target}`].up.played)} of resamples. The verdict calls it better in {powerPct(at[`plant${f.target}`].improved)}: mood per person decides, and this mechanism does not reach it. {m.size} {f.mechanism.mean > 0 ? '+' : ''}{f.mechanism.mean} on average ({powerPct(f.mechanism.withLift)} of them lifted).</span>
      </p>
      <div className="min-w-0 overflow-x-auto">
        <table className="w-full min-w-[460px] text-12" aria-label={`How often each check moves: ${m.label}`}>
          <thead>
            <tr className="text-left text-11 uppercase tracking-[0.06em] text-adm-muted">
              <th className="py-2 font-semibold">Planted</th>
              {ns.map((n) => <th key={n} className="font-semibold">{n}</th>)}
            </tr>
          </thead>
          <tbody>
            {arms.map((k) => (
              <tr key={k} className="border-t border-adm-line" data-sim-mechanism-row={`${m.it}:${k}`}>
                <td className="py-4 pr-8"><span className="block font-medium text-adm-ink">{k === 'null' ? 'No change' : `+${k.replace('plant', '')}`}</span><span className="text-11 text-adm-muted">{f.arms[k]}</span></td>
                {ns.map((n) => {
                  const x = f.corrected[String(n)][k]
                  return <td key={n} className="pr-8 tabular-nums text-adm-ink-2"><span className="block">played {powerPct(x.up.played)}</span><span className="block">end {powerPct(x.up.end)} · mood {powerPct(x.up.mood)}</span><span className="block text-adm-muted">better {powerPct(x.improved)} · worse {powerPct(x.flaggedWorse)}</span></td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-11 text-adm-muted">Columns are seed counts. Each cell: how often chapters played, the end outcome and mood per person move the right way (more seeds better, p &lt; 0.05), then how often the verdict says better and flags worse.</p>
    </div>
  )
}

/** Loop & math → the power check for each iteration's own mechanism (from Iteration 5th on). */
export function MechanismPower() {
  return (
    <section aria-label="Power for each iteration’s mechanism" className="flex min-w-0 flex-col gap-16" data-sim-mechanism>
      <h3 className={SIM_H3}><Gauge size={15} aria-hidden="true" /> Power for each iteration’s own mechanism
        <InfoTip label="Mechanism power">From Iteration 5th on, an iteration whose change does not move mood gets its own power check before it runs, on fresh seeds, with plants of a known size where the change acts. It sets the seed count and says what the rule can and cannot see.</InfoTip>
      </h3>
      {MECHANISM_POWER.map((m) => <MechanismTable key={m.it} m={m} />)}
    </section>
  )
}
