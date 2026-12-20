import { useMemo, useState } from 'react'
import { planForBadState } from '../data/badStatePlan'
import { badStateProfile, CALIBRATED_IDS, DIFFICULTY_TEXT, flipProfile } from '../data/badStates'
import { stateFlipById } from '../data/stateFlips'
import type { Severity } from '../data/stateFlipSleep'
import { Badge } from './ui'

const SEVERITIES: Severity[] = ['severe', 'moderate', 'mild']
const SHORT: Record<string, string> = { 'SF-PHY-01': 'Sleep', 'SF-EMO-11': 'Stress', 'SF-EMO-02': 'Anxiety', 'SF-EMO-01': 'Low mood', 'SF-MEN-04': 'Foggy head' }

/** Option B (U296): per StateFlip, difficulty and speed, the chapters range, severity bands, triggers and what needs sign-off. */
export function BadStatesPanel() {
  const rows = useMemo(() => CALIBRATED_IDS.map((id) => ({ id, p: flipProfile(id), b: badStateProfile(id), plans: SEVERITIES.map((s) => planForBadState({ flipId: id, severity: s })) })), [])
  const [flip, setFlip] = useState<string>(CALIBRATED_IDS[0])
  const sel = rows.find((r) => r.id === flip)!
  return (
    <div data-bad-states className="flex min-w-0 flex-col gap-12">
      <div className="min-w-0 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-12">
          <thead className="text-adm-ink-2">
            <tr>
              <th className="py-4 pr-8 font-medium">StateFlip</th>
              <th className="py-4 pr-8 font-medium">Difficulty</th>
              <th className="py-4 pr-8 font-medium">Speed</th>
              <th className="py-4 pr-8 font-medium">Cohort chapters (p25 · median · p75)</th>
              <th className="py-4 pr-8 font-medium">Plan: severe · moderate · mild</th>
              <th className="py-4 pr-8 font-medium">Days: severe · mild</th>
              <th className="py-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ id, p, b, plans }) => (
              <tr key={id} className="border-t border-adm-line text-adm-ink">
                <td className="py-6 pr-8"><strong>{SHORT[id]}</strong> <span className="text-adm-muted">{id}</span></td>
                <td className="py-6 pr-8">{DIFFICULTY_TEXT[p.difficulty]}</td>
                <td className="py-6 pr-8 tabular-nums">×{p.speed}</td>
                <td className="py-6 pr-8 tabular-nums">{p.chaptersRange ? `${p.chaptersRange.p25} · ${p.chaptersRange.median} · ${p.chaptersRange.p75}` : '—'}</td>
                <td className="py-6 pr-8 tabular-nums">{plans.map((x) => x.chapters).join(' · ')}</td>
                <td className="py-6 pr-8 tabular-nums">{p.daysRange.severe} · {p.daysRange.mild}</td>
                <td className="py-6">{b.needsReview || p.source.includes('assumption') ? <Badge tone="warning">Needs review</Badge> : <Badge tone="good">Repo data</Badge>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-12 text-adm-muted">Speed is calibrated, not typed: the plan aims at the cohort median × (sleep’s 42 ÷ sleep’s median 34), so sleep stays at speed 1. Labelled “persona-cohort (assumption)” until signed off. Other StateFlips keep speed 1.</p>

      <div role="tablist" aria-label="StateFlip" className="flex flex-wrap gap-6">
        {rows.map((r) => (
          <button key={r.id} type="button" role="tab" aria-selected={r.id === flip} onClick={() => setFlip(r.id)} className={`rounded-full border px-12 py-4 text-13 ${r.id === flip ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line text-adm-ink'}`}>{SHORT[r.id]}</button>
        ))}
      </div>
      <p className="text-13 text-adm-ink-2"><strong className="text-adm-ink">{stateFlipById(flip)?.title}</strong> · {sel.p.source}</p>

      <div className="grid min-w-0 gap-8 lg:grid-cols-3">
        {SEVERITIES.map((s, i) => {
          const band = sel.b.bands[s]
          const plan = sel.plans[i]
          return (
            <div key={s} className="flex min-w-0 flex-col gap-4 rounded-8 border border-adm-line p-10">
              <p className="text-12 font-semibold uppercase tracking-wider text-adm-ink">{s} · start {band.start}</p>
              <p className="text-12 text-adm-ink-2">{band.label}</p>
              <p className="text-13 tabular-nums text-adm-ink">{plan.chapters} chapters · flip at {plan.flipChapter} · {plan.days} days</p>
              <p className="text-12 tabular-nums text-adm-ink-2">Mood {plan.stages.mood} · habit {plan.stages.habit} · skill {plan.stages.skill} · deloads {plan.deloads.join(', ') || '—'}</p>
            </div>
          )
        })}
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <h3 className="text-13 font-semibold text-adm-ink">Triggers: which practice leads</h3>
        {sel.b.triggers.length ? (
          <ul className="flex flex-col gap-4">
            {sel.b.triggers.map((t) => {
              const lead = planForBadState({ flipId: flip, trigger: t.id }).leads[t.layer][0]
              return (
                <li key={t.id} className="flex min-w-0 flex-wrap items-baseline gap-x-8 gap-y-2 text-13 text-adm-ink">
                  <strong>{t.label}</strong>
                  <span className="text-adm-ink-2">{t.layer} leads with {lead?.name ?? t.lead} ({t.lead})</span>
                  <span className="text-12 text-adm-muted">{t.why}</span>
                  {sel.b.needsReview && <Badge tone="warning">Needs review</Badge>}
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-12 text-adm-muted">No triggers yet: a reference StateFlip for difficulty only.</p>
        )}
        {sel.b.scale && <p className="text-12 text-adm-ink-2">Scale: {sel.b.scale}</p>}
      </div>
    </div>
  )
}
