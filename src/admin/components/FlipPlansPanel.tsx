import { useMemo, useState } from 'react'
import { CURATED_FLIP_IDS, flipChapterPlan, PLAN_TEMPLATES, PLANNED_FLIP_IDS, planSummaries } from '../data/flipPlans'
import { stateFlipById } from '../data/stateFlips'
import { flipProfile } from '../data/badStates'
import type { Layer } from '../data/stateFlipSleep'
import { Badge } from './ui'

const LAYER_BG: Record<Layer, string> = { mood: 'bg-adm-s1/20', habit: 'bg-adm-s2/20', skill: 'bg-adm-s3/20' }
const LABEL: Record<string, string> = { stress: 'Stress', anxiety: 'Anxiety', 'low-mood': 'Low mood', loneliness: 'Loneliness', recovery: 'Slow recovery after illness', 'body-stress': 'Stress in the body' }

/** Hand-curated chapter plans beyond sleep (flipPlans.ts), plus summary of all 125 planned StateFlips. */
export function FlipPlansPanel() {
  const sums = useMemo(() => planSummaries(), [])
  const [flip, setFlip] = useState(PLAN_TEMPLATES[1].flip)
  const s = sums.find((x) => x.flip === flip)!
  const rows = flipChapterPlan(flip)
  const f = stateFlipById(flip)!
  return (
    <div className="flex min-w-0 flex-col gap-12">
      <p className="text-13 text-adm-ink-2">
        All <strong className="text-adm-ink">{PLANNED_FLIP_IDS.length} StateFlips</strong> now have chapter plans: 42 chapters at sleep’s speed, fewer for the StateFlips calibrated to move faster (U296, see Bad states below) ({CURATED_FLIP_IDS.length} hand-curated priority plans + {PLANNED_FLIP_IDS.length - CURATED_FLIP_IDS.length} deterministic safety-filtered model-composed drafts awaiting wellness review). Curated plans beyond sleep:
      </p>
      <div role="tablist" aria-label="StateFlip" className="flex flex-wrap gap-6">
        {sums.map((x) => (
          <button key={x.flip} role="tab" aria-selected={x.flip === flip} onClick={() => setFlip(x.flip)} className={`rounded-full border px-12 py-4 text-13 ${x.flip === flip ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line text-adm-ink'}`}>{LABEL[x.goal]} · {x.flip}</button>
        ))}
      </div>
      <p className="text-13 text-adm-ink-2"><strong className="text-adm-ink">{f.title}</strong> · {s.chapters} chapters from 25 to 85 at speed {flipProfile(flip).speed}, {s.minutes} listening minutes, {s.revisits} spaced revisits, {s.core.core} of {s.core.all} leads and supports AKP 3.0 core. <Badge tone="warning">Draft for the wellness reviewer</Badge></p>
      <div className="rounded-8 border border-adm-line p-10">
        <p className="text-13 font-semibold text-adm-ink">Chapter 1 opens on {s.first.name} ({s.first.id})</p>
        <ul className="mt-4 list-disc pl-18 text-12 text-adm-ink-2">{s.first.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
      </div>
      <div className="grid min-w-0 gap-8 lg:grid-cols-3">
        {s.phases.map((p) => (
          <div key={p.layer} className={`rounded-8 p-10 ${LAYER_BG[p.layer]}`}>
            <p className="text-12 font-semibold uppercase tracking-wider text-adm-ink">{p.layer} · {p.chapters} chapters</p>
            <p className="mt-4 text-13 text-adm-ink-2">Leads: {p.leads.join(' → ')}</p>
          </div>
        ))}
      </div>
      <ol aria-label="Chapters" className="flex flex-wrap gap-4">
        {rows.map((r) => (
          <li key={r.chapter} title={`Chapter ${r.chapter}: ${r.drivers.map((d) => `${d.role} ${d.name}`).join(', ')} · ${r.before} → ${r.after}`} className={`flex size-28 items-center justify-center rounded-4 text-11 tabular-nums text-adm-ink ${LAYER_BG[r.layer]}`}>{r.chapter}</li>
        ))}
      </ol>
    </div>
  )
}
