import { BadgeCheck, Boxes, Database, Fingerprint, Gauge, Layers, ListChecks, Target } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { Panel } from '../../components/ui'
import { featureAkps, FEATURE_NEEDS, featureCost } from '../../data/commandCenter'
import { ApprovalLine, CompareGrid, PairBar, SideLegend } from '../Compare'
import { BUDGET, compareFeatures, featureAkps21, type LiftKind } from '../features/featuresV21'
import { PreparedHeader } from '../PreparedHeader'

const fmt = (n: number) => n.toLocaleString('en-GB')
const pct = (x: number) => `${Math.round(x * 100)}%`
const ord = (n: number) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`
const pts = (x: number) => `+${+(x * 100).toFixed(1)} pts`

const METRIC_LABEL: Record<string, string> = {
  'f-activation': 'activation',
  'f-plus': 'chooses Plus',
  'b-paid': 'would pay',
  'f-d7': 'day 7',
  'f-d30': 'day 30',
  'w-chance': 'chance it works',
  'f-felt': 'felt better',
}

const KIND_STYLE: Record<LiftKind, string> = {
  evidence: 'bg-adm-good/12 text-adm-good-ink',
  assumption: 'bg-adm-hover text-adm-ink-2',
}

function Chip({ children, tone }: { children: ReactNode; tone: string }) {
  return <span className={`inline-flex items-center gap-4 rounded-full px-8 py-2 text-11 font-medium ${tone}`}>{children}</span>
}

export function FeaturesV21Page() {
  const c = useMemo(() => compareFeatures(), [])
  const L = c.live
  const P = c.prepared
  const name = (id: string) => c.features.find((f) => f.id === id)?.name ?? id
  const sameSet = !c.added.length && !c.dropped.length
  const bahasaLive = c.rankLive.indexOf('bahasa') + 1
  const bahasaPrep = c.rankPrepared.indexOf('bahasa') + 1
  const rows = useMemo(() => c.features.map((f) => ({ f, live: featureAkps(f.id), prep: featureAkps21(f.id) })).sort((a, b) => c.rankPrepared.indexOf(a.f.id) - c.rankPrepared.indexOf(b.f.id)), [c])
  const chosenPrep = new Set(P.selection.chosen.map((f) => f.id))

  return (
    <div className="flex flex-col gap-24">
      <PreparedHeader
        title="Feature analysis on AKP 2.1"
        description="The minimum viable feature set and its AKP readiness, redone under the 2.1 structure, with buyer agent v2’s evidence fed in. Set beside the live analysis, same budget, same weights, same targets."
      />
      <ApprovalLine>the Command Center reads AKP readiness under 2.1 (Business dimensions and 2.1 ids) and uses these lifts to pick the set.</ApprovalLine>

      <Panel id="summary" title="Live today vs prepared" description={`Effort budget ${BUDGET} (S 1 · M 2 · L 4), all three functions weighted equally, 12 MVP targets.`} actions={<SideLegend live="Live (2.0)" prepared="Prepared (2.1)" />}>
        <CompareGrid
          items={[
            { icon: ListChecks, label: 'Chosen set', live: `${L.selection.chosen.length} features`, prepared: `${P.selection.chosen.length} features`, note: sameSet ? `Same set, effort ${P.selection.cost} of ${BUDGET}.` : `${c.added.length} in, ${c.dropped.length} out.`, changed: !sameSet },
            { icon: Gauge, label: 'Share of targets reached', live: pct(L.selection.after), prepared: pct(P.selection.after), note: `From ${pct(P.selection.before)} today, weighted over the three functions.` },
            { icon: Target, label: 'Targets reached', live: `${L.reached} of ${L.targets}`, prepared: `${P.reached} of ${P.targets}`, note: 'With the chosen set shipped.' },
            { icon: Layers, label: 'AKP slots needed', live: fmt(L.readiness.slots), prepared: fmt(P.readiness.slots), note: `+${P.readiness.businessSlots} Business slots, one per dimension a feature acts on.`, changed: true },
            { icon: Boxes, label: 'AKPs that exist', live: fmt(L.readiness.exist), prepared: fmt(P.readiness.exist), note: 'Distinct AKPs behind the set, now with the Business AKPs of those dimensions.', changed: true },
            { icon: Database, label: 'In the Foundation 1,000', live: fmt(L.readiness.foundation), prepared: fmt(P.readiness.foundation), note: `${pct(P.readiness.foundation / Math.max(1, P.readiness.exist))} of the prepared set’s AKPs (live ${pct(L.readiness.foundation / Math.max(1, L.readiness.exist))}).`, changed: true },
            { icon: BadgeCheck, label: 'Reviewed', live: fmt(L.readiness.reviewed), prepared: fmt(P.readiness.reviewed), note: `${fmt(P.readiness.catalogueReviewed)} of ${fmt(P.readiness.catalogue)} reviewed in the whole catalogue: review is still the blocker.` },
            { icon: Fingerprint, label: 'Ids that change', live: '0', prepared: fmt(P.readiness.idsChanged), note: `Of the ${fmt(P.readiness.exist)} AKPs, under naming v2.`, changed: true },
          ]}
        />
      </Panel>

      <Panel id="why" title="What changes and why">
        <ul className="flex flex-col gap-8 text-13 text-adm-ink">
          <li><span className="font-semibold">The set holds.</span> {sameSet ? `The same ${P.selection.chosen.length} features win: ${P.selection.chosen.map((f) => name(f.id).split(',')[0]).join('; ')}.` : `In: ${c.added.map(name).join('; ')}. Out: ${c.dropped.map(name).join('; ')}.`}</li>
          <li><span className="font-semibold">Bahasa Indonesia and a rupiah price rises from {ord(bahasaLive)} to {ord(bahasaPrep)}.</span> “{c.evidence.topObjection}” is buyer agent v2’s top objection ({fmt(c.evidence.language.objectors)} of {fmt(c.evidence.n)}); fixing it adds {pts(c.evidence.language.lift)} on “chooses Plus”. It still costs L (4), so it does not fit a budget of {BUDGET}.</li>
          <li><span className="font-semibold">The creator’s voice gains little evidence.</span> “I don’t trust it yet” stops {fmt(c.evidence.trust.objectors)}; one state warmer adds {pts(c.evidence.trust.lift)}. Its activation lift stays an assumption.</li>
          <li><span className="font-semibold">More AKPs, same review gap.</span> Under 2.1 each feature also needs the Business AKPs of the dimensions it acts on: {fmt(P.readiness.exist - L.readiness.exist)} more AKPs, every Business slot filled ({P.readiness.businessFilled} of {P.readiness.businessSlots}), none reviewed.</li>
        </ul>
      </Panel>

      <Panel id="share" title="Share of targets reached and readiness" description="Live over prepared, on one scale per metric." actions={<SideLegend live="Live (2.0)" prepared="Prepared (2.1)" />}>
        <div className="grid min-w-0 grid-cols-1 gap-16 lg:grid-cols-2">
          <PairBar label="Share of targets reached" live={L.selection.after} prepared={P.selection.after} max={1} format={pct} />
          <PairBar label="AKP slots filled" live={L.readiness.filled} prepared={P.readiness.filled} max={Math.max(L.readiness.slots, P.readiness.slots)} format={fmt} />
          <PairBar label="AKPs that exist" live={L.readiness.exist} prepared={P.readiness.exist} max={Math.max(L.readiness.exist, P.readiness.exist)} format={fmt} />
          <PairBar label="In the Foundation 1,000" live={L.readiness.foundation} prepared={P.readiness.foundation} max={Math.max(L.readiness.exist, P.readiness.exist)} format={fmt} />
        </div>
      </Panel>

      <Panel id="features" title="The 13 features under 2.1" description="Prepared ranking. Each lift says whether it is evidence (a buyer agent run) or an assumption. AKPs needed: live → 2.1.">
        <ul className="flex min-w-0 flex-col gap-8">
          {rows.map(({ f, live, prep }, i) => (
            <li key={f.id} className={`flex min-w-0 flex-col gap-8 rounded-12 border p-12 ${chosenPrep.has(f.id) ? 'border-adm-s1 bg-adm-s1/6' : 'border-adm-line bg-adm-surface'}`} data-feature={f.id}>
              <div className="flex min-w-0 items-start gap-8">
                <span className="w-24 shrink-0 text-13 font-semibold tabular-nums text-adm-muted">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-13 font-semibold text-adm-ink">{f.name}</p>
                  <div className="mt-6 flex flex-wrap gap-6">
                    {chosenPrep.has(f.id) && <Chip tone="bg-adm-s1 text-adm-on-solid">In the set</Chip>}
                    <Chip tone="bg-adm-hover text-adm-ink-2">Effort {f.effort} ({featureCost(f)})</Chip>
                    {FEATURE_NEEDS[f.id]?.required && <Chip tone="bg-adm-hover text-adm-ink-2">Safety floor</Chip>}
                    {c.rankLive.indexOf(f.id) !== i && <Chip tone="bg-adm-s1/12 text-adm-info-ink">Was {c.rankLive.indexOf(f.id) + 1}</Chip>}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-6 pl-32">
                {f.labelled.length === 0 && <span className="text-12 text-adm-muted">Moves no target.</span>}
                {f.labelled.map((l) => (
                  <Chip key={`${l.metric}-${l.kind}`} tone={KIND_STYLE[l.kind]}>
                    {pts(l.by)} {METRIC_LABEL[l.metric] ?? l.metric} · {l.kind}
                  </Chip>
                ))}
              </div>
              {f.labelled.some((l) => l.kind === 'evidence' && (f.id === 'bahasa' || f.id === 'creator-voice')) && (
                <p className="pl-32 text-12 text-adm-ink-2">{f.labelled.find((l) => l.kind === 'evidence')!.why}</p>
              )}
              <div className="grid grid-cols-3 gap-8 pl-32 text-12">
                <span className="text-adm-muted">Slots <span className="tabular-nums text-adm-ink">{fmt(live.slots)} → {fmt(prep.slots)}</span></span>
                <span className="text-adm-muted">AKPs <span className="tabular-nums text-adm-ink">{fmt(live.akpIds.length)} → {fmt(prep.akpIds.length)}</span></span>
                <span className="text-adm-muted">Foundation <span className="tabular-nums text-adm-ink">{fmt(live.foundation)} → {fmt(prep.foundation)}</span></span>
              </div>
              {prep.business.length > 0 && (
                <p className="pl-32 text-12 text-adm-muted">Business: {prep.business.map((b) => `${b.name} (${b.akps})`).join(' · ')}</p>
              )}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}
