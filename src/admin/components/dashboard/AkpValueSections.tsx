import { ChevronRight, Coins, Fingerprint, Flag, Layers, ShieldAlert, type LucideIcon } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Chip, DetailDrawer } from '../read'
import type { ChipTone } from '../read/type'
import {
  akpUnitEconomics,
  akpWatchlist,
  identityAkpCoverage,
  pilotGateTracker,
  type AkpUnitEconomics,
  type AkpWatchlist,
  type IdentityAkpCoverage,
  type IdentityWiringStatus,
  type PilotGateRow,
  type PilotGateTracker,
} from '../../data/akpDashboardValue'

const focusCls = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adm-accent'
const eyebrowCls = 'text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-adm-muted'
const cardCls = 'flex min-w-0 flex-col justify-between gap-12 rounded-16 border border-adm-line bg-adm-surface p-16'
const bodyCls = 'text-[14px] leading-[1.5] text-adm-ink-2'
const smallCls = 'text-[13px] leading-[1.45] text-adm-muted'

const pct = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`
const usd = (x: number, d = 3) => `$${x.toFixed(d)}`

const STATUS_TONE: Record<IdentityWiringStatus, ChipTone> = {
  active: 'good',
  'modelled-only': 'warning',
  unwired: 'neutral',
}
const STATUS_LABEL: Record<IdentityWiringStatus, string> = {
  active: 'Active',
  'modelled-only': 'Modelled',
  unwired: 'Unwired',
}

function fmtGateValue(g: PilotGateRow, value: number) {
  if (g.unit === 'count') return String(Math.round(value))
  return pct(value, 1)
}
function fmtGateTarget(g: PilotGateRow) {
  if (g.unit === 'count') return String(g.target)
  return `${g.better === 'up' ? '≥' : '≤'} ${pct(g.target, 0)}`
}

function CardHead({ icon: Icon, kicker, title, badge }: { icon: LucideIcon; kicker: string; title: string; badge?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-8">
      <div className="flex min-w-0 items-start gap-10">
        <span aria-hidden="true" className="flex size-32 shrink-0 items-center justify-center rounded-12 bg-adm-hover text-adm-ink-2">
          <Icon size={16} />
        </span>
        <div className="flex min-w-0 flex-col">
          <span className={eyebrowCls}>{kicker}</span>
          <h3 className="text-[16px] font-semibold leading-[1.35] text-adm-ink">{title}</h3>
        </div>
      </div>
      {badge}
    </div>
  )
}

function ActionBtn({ label, onClick, id }: { label: string; onClick: () => void; id: string }) {
  return (
    <button
      type="button"
      data-akp-value-open={id}
      onClick={onClick}
      className={`inline-flex items-center gap-6 self-start rounded-full border border-adm-line px-12 py-6 text-[14px] font-semibold text-adm-ink hover:bg-adm-hover ${focusCls}`}
    >
      {label} <ChevronRight size={15} aria-hidden="true" />
    </button>
  )
}

/* ========================================================= Drawer Views */

function WatchlistDrawer({ w }: { w: AkpWatchlist }) {
  return (
    <div className="flex flex-col gap-20">
      <section className="flex flex-col gap-8">
        <h3 className="text-[16px] font-semibold text-adm-ink">Top 10 model-composed plans by persona demand</h3>
        <p className={bodyCls}>
          All {w.plans.total} StateFlips now carry 42-chapter plans ({w.plans.curated} hand-curated, {w.plans.modelComposed} safety-filtered model-composed drafts). Review these ten first: they cover the highest demand among the 1,000 simulated personas.
        </p>
        <div className="min-w-0 overflow-x-auto rounded-12 border border-adm-line">
          <table className="w-full min-w-[460px] border-collapse text-left text-[14px]">
            <thead className="bg-adm-hover text-adm-ink-2">
              <tr>
                <th scope="col" className="px-10 py-8 font-semibold">StateFlip</th>
                <th scope="col" className="px-10 py-8 text-right font-semibold">Demand</th>
                <th scope="col" className="px-10 py-8 font-semibold">Opening lead</th>
              </tr>
            </thead>
            <tbody>
              {w.plans.topReviewQueue.map((item) => (
                <tr key={item.flip} className="border-t border-adm-line text-adm-ink">
                  <td className="px-10 py-8">
                    <span className="font-semibold">{item.title}</span>
                    <span className="block text-[13px] text-adm-muted">{item.flip} · {item.dimension}</span>
                  </td>
                  <td className="px-10 py-8 text-right font-semibold tabular-nums">{item.demandAgents}</td>
                  <td className="px-10 py-8 text-adm-ink-2">{item.firstLeadName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-8">
        <h3 className="text-[16px] font-semibold text-adm-ink">Tightest draft-won contested champion slots</h3>
        <p className={bodyCls}>
          Of {w.champions.totalSlots} champion slots, {w.champions.practiceBasedWon} are won by practice-based AKPs and {w.champions.draftWon} by drafts ({w.champions.contestedDraftWon} contested). Adding published citations or practitioner review to these tightest slots lifts therapeutic confidence fastest.
        </p>
        <div className="min-w-0 overflow-x-auto rounded-12 border border-adm-line">
          <table className="w-full min-w-[480px] border-collapse text-left text-[14px]">
            <thead className="bg-adm-hover text-adm-ink-2">
              <tr>
                <th scope="col" className="px-10 py-8 font-semibold">StateFlip · slot</th>
                <th scope="col" className="px-10 py-8 font-semibold">Draft champion</th>
                <th scope="col" className="px-10 py-8 text-right font-semibold">Win rate</th>
                <th scope="col" className="px-10 py-8 font-semibold">Runner-up</th>
              </tr>
            </thead>
            <tbody>
              {w.champions.tightestDraftSlots.map((c) => (
                <tr key={`${c.flip}-${c.slot}`} className="border-t border-adm-line text-adm-ink">
                  <td className="px-10 py-8">
                    <span className="font-semibold">{c.flipTitle}</span>
                    <span className="block text-[13px] text-adm-muted">{c.flip} · {c.slot}</span>
                  </td>
                  <td className="px-10 py-8 text-adm-ink">{c.championName}</td>
                  <td className="px-10 py-8 text-right font-semibold tabular-nums">{pct(c.headToHead, 1)}</td>
                  <td className="px-10 py-8 text-adm-ink-2">{c.runnerUpName} ({c.runnerUpEvidence})</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

function EconomicsDrawer({ e }: { e: AkpUnitEconomics }) {
  return (
    <div className="flex flex-col gap-20">
      <p className={bodyCls}>{e.note}</p>
      <section className="flex flex-col gap-8">
        <h3 className="text-[16px] font-semibold text-adm-ink">Slot uplift share vs generation cost</h3>
        <div className="min-w-0 overflow-x-auto rounded-12 border border-adm-line">
          <table className="w-full min-w-[500px] border-collapse text-left text-[14px]">
            <thead className="bg-adm-hover text-adm-ink-2">
              <tr>
                <th scope="col" className="px-10 py-8 font-semibold">Media slot</th>
                <th scope="col" className="px-10 py-8 text-right font-semibold">Uplift share</th>
                <th scope="col" className="px-10 py-8 text-right font-semibold">Mood / Habit / Skill</th>
                <th scope="col" className="px-10 py-8 text-right font-semibold">Fast fresh</th>
                <th scope="col" className="px-10 py-8 text-right font-semibold">Balanced avg</th>
              </tr>
            </thead>
            <tbody>
              {e.slots.map((s) => (
                <tr key={s.slot} className="border-t border-adm-line text-adm-ink">
                  <td className="px-10 py-8 font-semibold">{s.label}</td>
                  <td className="px-10 py-8 text-right font-semibold tabular-nums">{pct(s.upliftShare, 1)}</td>
                  <td className="px-10 py-8 text-right tabular-nums text-adm-ink-2">
                    {pct(s.upliftByPhase.mood)} / {pct(s.upliftByPhase.habit)} / {pct(s.upliftByPhase.skill)}
                  </td>
                  <td className="px-10 py-8 text-right tabular-nums">{usd(s.fastCostUsd)} ({pct(s.fastCostShare)})</td>
                  <td className="px-10 py-8 text-right tabular-nums">{usd(s.balancedCostUsd)} ({pct(s.balancedCostShare)})</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-8">
        <h3 className="text-[16px] font-semibold text-adm-ink">Modelled caching & unit-cost optimisations</h3>
        <ul className="flex flex-col gap-10">
          {e.scenarios.map((sc) => (
            <li key={sc.id} className="flex flex-col gap-6 rounded-12 border border-adm-line p-12">
              <div className="flex flex-wrap items-center justify-between gap-8">
                <span className="text-[15px] font-semibold text-adm-ink">{sc.title}</span>
                <Chip tone="warning">{sc.label}</Chip>
              </div>
              <p className={bodyCls}>{sc.detail}</p>
              <div className="flex flex-wrap gap-x-16 gap-y-4 text-[14px] tabular-nums text-adm-ink">
                <span>Session cost: <b>{usd(sc.beforeCostUsd, 3)} → {usd(sc.afterCostUsd, 3)}</b></span>
                <span>Savings: <b>{pct(sc.savingsPct, 1)}</b> (${sc.savingsPer1000SessionsUsd.toFixed(1)} / 1,000 sessions)</span>
                <span>Therapeutic uplift preserved: <b>{pct(sc.upliftPreservedPct)}</b></span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function IdentityDrawer({ id }: { id: IdentityAkpCoverage }) {
  return (
    <div className="flex flex-col gap-20">
      <p className={bodyCls}>
        Audit of all {id.total} Wellness Identity Grand dimensions: {id.active} actively steer the consumer experience today, {id.modelledOnly} are modelled in Admin and staging, and {id.unwired} are defined in the taxonomy awaiting wiring.
      </p>
      <div className="min-w-0 overflow-x-auto rounded-12 border border-adm-line">
        <table className="w-full min-w-[520px] border-collapse text-left text-[14px]">
          <thead className="bg-adm-hover text-adm-ink-2">
            <tr>
              <th scope="col" className="px-10 py-8 font-semibold">Dimension</th>
              <th scope="col" className="px-10 py-8 font-semibold">Status</th>
              <th scope="col" className="px-10 py-8 font-semibold">Current role & next wire step</th>
            </tr>
          </thead>
          <tbody>
            {id.dimensions.map((d) => (
              <tr key={d.key} className="border-t border-adm-line align-top text-adm-ink">
                <td className="px-10 py-8">
                  <span className="font-semibold">{d.name}</span>
                  <span className="block text-[13px] text-adm-muted">{d.akp}{d.wirePriority ? ` · Wire #${d.wirePriority}` : ''}</span>
                </td>
                <td className="px-10 py-8"><Chip tone={STATUS_TONE[d.status]}>{STATUS_LABEL[d.status]}</Chip></td>
                <td className="px-10 py-8">
                  <span className="block text-adm-ink-2">{d.whereUsed}</span>
                  <span className="mt-2 block text-[13px] text-adm-muted">Next: {d.nextStep}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function PilotDrawer({ p }: { p: PilotGateTracker }) {
  return (
    <div className="flex flex-col gap-20">
      <section className="flex flex-col gap-8">
        <h3 className="text-[16px] font-semibold text-adm-ink">Six launch validation gates</h3>
        <p className={bodyCls}>
          Every target is read directly from the canonical product goals registry. Simulated medians come from the calibrated 30-day multi-seed run on the current staging design; live pilot columns stay honestly empty until backend accounts and pilot telemetry go live.
        </p>
        <div className="min-w-0 overflow-x-auto rounded-12 border border-adm-line">
          <table className="w-full min-w-[480px] border-collapse text-left text-[14px]">
            <thead className="bg-adm-hover text-adm-ink-2">
              <tr>
                <th scope="col" className="px-10 py-8 font-semibold">Launch gate</th>
                <th scope="col" className="px-10 py-8 text-right font-semibold">Target</th>
                <th scope="col" className="px-10 py-8 text-right font-semibold">Simulated P50</th>
                <th scope="col" className="px-10 py-8 font-semibold">Live pilot</th>
              </tr>
            </thead>
            <tbody>
              {p.gates.map((g) => (
                <tr key={g.id} className="border-t border-adm-line text-adm-ink">
                  <td className="px-10 py-8 font-semibold">{g.label}</td>
                  <td className="px-10 py-8 text-right tabular-nums text-adm-ink-2">{fmtGateTarget(g)}</td>
                  <td className="px-10 py-8 text-right font-semibold tabular-nums">{fmtGateValue(g, g.simulatedP50)}</td>
                  <td className="px-10 py-8 text-[13px] text-adm-muted">{g.pilotStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-8">
        <h3 className="text-[16px] font-semibold text-adm-ink">3-layer outcome verification blueprint</h3>
        <p className={bodyCls}>
          Designed so the AI Judge verifies genuine therapeutic progress rather than streaks or vanity engagement once pilot users begin checking in.
        </p>
        <ol className="flex flex-col gap-10">
          {p.outcomeLayers.map((l) => (
            <li key={l.id} className="flex flex-col gap-4 rounded-12 border border-adm-line p-12">
              <div className="flex flex-wrap items-center justify-between gap-8">
                <span className="text-[15px] font-semibold text-adm-ink">Layer {l.layer} · {l.title}</span>
                <Chip tone={l.status === 'specified' ? 'info' : 'warning'}>{l.status === 'specified' ? 'Specified in code' : 'Awaiting pilot'}</Chip>
              </div>
              <span className="text-[13px] font-semibold text-adm-muted">{l.cadence}</span>
              <p className={bodyCls}><b className="text-adm-ink">Instruments:</b> {l.instruments}</p>
              <p className={smallCls}><b className="text-adm-ink-2">AI Judge role:</b> {l.roleInJudge}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

/* ========================================================= Main Section */

export function AkpValueSections() {
  const w = useMemo(() => akpWatchlist(), [])
  const e = useMemo(() => akpUnitEconomics(), [])
  const id = useMemo(() => identityAkpCoverage(), [])
  const p = useMemo(() => pilotGateTracker(), [])
  const [drawer, setDrawer] = useState<'watchlist' | 'economics' | 'identity' | 'pilot' | null>(null)

  const fastSave = e.scenarios[0]

  return (
    <section aria-labelledby="akp-value-h" data-dash-section="akp-value" className="flex min-w-0 flex-col gap-12">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4 border-b border-adm-line pb-6">
        <div className="flex min-w-0 flex-col">
          <span className={eyebrowCls}>AKP strategic intelligence</span>
          <h2 id="akp-value-h" className="text-[18px] font-semibold leading-[26px] text-adm-ink">
            Where curation, unit economics, identity and pilot gates stand
          </h2>
        </div>
        <span className="text-[13px] text-adm-muted">Live from the 4,058-AKP, 125-plan and 500-champion models</span>
      </div>

      <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
        {/* 1. Bottleneck & Quality Watchlist */}
        <article data-akp-card="watchlist" className={cardCls}>
          <div className="flex min-w-0 flex-col gap-12">
            <CardHead
              icon={ShieldAlert}
              kicker="Quality & curation queue"
              title="AKP bottleneck watchlist"
              badge={<Chip tone="info">{w.plans.total} / {w.plans.total} plans</Chip>}
            />
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
              <div className="rounded-12 border border-adm-line p-10">
                <span className="block text-[22px] font-semibold tabular-nums text-adm-ink">{w.plans.curated} · {w.plans.modelComposed}</span>
                <span className={smallCls}>Curated · model drafts</span>
              </div>
              <div className="rounded-12 border border-adm-line p-10">
                <span className="block text-[22px] font-semibold tabular-nums text-adm-ink">{w.champions.draftWon}</span>
                <span className={smallCls}>Draft-won slots / {w.champions.totalSlots}</span>
              </div>
              <div className="col-span-2 rounded-12 border border-adm-line p-10 sm:col-span-1">
                <span className="block text-[22px] font-semibold tabular-nums text-adm-ink">{w.champions.contestedDraftWon}</span>
                <span className={smallCls}>Contested draft wins</span>
              </div>
            </div>
            <div className="flex flex-col gap-6">
              <span className={eyebrowCls}>Next plans to review (highest persona demand)</span>
              <ul className="flex flex-col divide-y divide-adm-line rounded-12 border border-adm-line">
                {w.plans.topReviewQueue.slice(0, 4).map((item) => (
                  <li key={item.flip} className="flex items-center justify-between gap-10 px-10 py-8 text-[14px]">
                    <span className="min-w-0 truncate text-adm-ink">{item.title}</span>
                    <span className="shrink-0 tabular-nums text-adm-muted">{item.demandAgents} agents</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <ActionBtn id="watchlist" label="Open curation & champion watchlist" onClick={() => setDrawer('watchlist')} />
        </article>

        {/* 2. Attribution × Unit Economics */}
        <article data-akp-card="economics" className={cardCls}>
          <div className="flex min-w-0 flex-col gap-12">
            <CardHead
              icon={Coins}
              kicker="Attribution × cost"
              title="AKP unit economics"
              badge={<Chip tone="warning">Modelled</Chip>}
            />
            <p className={bodyCls}>
              Fast preset runs at <b className="font-semibold tabular-nums text-adm-ink">{usd(e.fastEffectiveCostUsd, 2)}</b>/session. Script drives <b className="font-semibold tabular-nums text-adm-ink">{pct(e.slots[0].upliftShare)}</b> of modelled uplift for under 1% of render cost, while voice is <b className="font-semibold tabular-nums text-adm-ink">{pct(e.slots[1].fastCostShare)}</b> of fresh spend and cover art is <b className="font-semibold tabular-nums text-adm-ink">{pct(e.slots[3].fastCostShare)}</b>.
            </p>
            <ul className="flex flex-col gap-8">
              {e.slots.map((s) => (
                <li key={s.slot} className="flex flex-col gap-4">
                  <div className="flex items-baseline justify-between gap-8 text-[14px]">
                    <span className="font-semibold text-adm-ink">{s.label}</span>
                    <span className="shrink-0 tabular-nums text-adm-ink-2">
                      Uplift {pct(s.upliftShare)} · Cost {pct(s.fastCostShare)} ({usd(s.fastCostUsd)})
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-6" aria-hidden="true">
                    <span className="h-6 overflow-hidden rounded-full bg-adm-line">
                      <span className="block h-full rounded-full bg-adm-s3" style={{ width: `${Math.max(3, Math.round(s.upliftShare * 100))}%` }} />
                    </span>
                    <span className="h-6 overflow-hidden rounded-full bg-adm-line">
                      <span className="block h-full rounded-full bg-adm-s4" style={{ width: `${s.fastCostShare > 0 ? Math.max(3, Math.round(s.fastCostShare * 100)) : 0}%` }} />
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="rounded-12 border border-adm-line bg-adm-hover/50 p-10 text-[14px] text-adm-ink-2">
              <b className="text-adm-ink">Phase cover caching (Modelled):</b> cuts Fast session cost by <b className="tabular-nums text-adm-ink">{pct(fastSave.savingsPct, 1)}</b> (${fastSave.savingsPer1000SessionsUsd.toFixed(1)} saved / 1,000 sessions) while preserving 100% of script, voice and music uplift.
            </div>
          </div>
          <ActionBtn id="economics" label="Open phase & caching breakdown" onClick={() => setDrawer('economics')} />
        </article>

        {/* 3. Identity AKP Coverage */}
        <article data-akp-card="identity" className={cardCls}>
          <div className="flex min-w-0 flex-col gap-12">
            <CardHead
              icon={Fingerprint}
              kicker="12 Wellness Identity dimensions"
              title="Identity AKP active coverage"
              badge={<Chip tone="info">{id.active} / {id.total} active</Chip>}
            />
            <div className="flex flex-wrap gap-8 text-[14px]">
              <Chip tone="good">{id.active} Active ({id.activePct}%)</Chip>
              <Chip tone="warning">{id.modelledOnly} Modelled only</Chip>
              <Chip tone="neutral">{id.unwired} Unwired</Chip>
            </div>
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {id.dimensions.slice(0, 8).map((d) => (
                <li key={d.key} className="flex items-center justify-between gap-8 rounded-8 border border-adm-line px-10 py-6 text-[13px]">
                  <span className="min-w-0 truncate text-adm-ink">{d.name}</span>
                  <Chip tone={STATUS_TONE[d.status]}>{STATUS_LABEL[d.status]}</Chip>
                </li>
              ))}
            </ul>
            <p className={smallCls}>
              <b className="text-adm-ink-2">Next to wire:</b> {id.nextWireOrder.slice(0, 3).map((d, i) => `${i + 1}. ${d.name}`).join(' · ')}.
            </p>
          </div>
          <ActionBtn id="identity" label="Open 12-dimension audit" onClick={() => setDrawer('identity')} />
        </article>

        {/* 4. Pilot Launch Gate & 3-Layer Outcome Tracker */}
        <article data-akp-card="pilot" className={cardCls}>
          <div className="flex min-w-0 flex-col gap-12">
            <CardHead
              icon={Flag}
              kicker="Launch readiness & outcome verification"
              title="Pilot gate & 3-layer tracker"
              badge={<Chip tone="warning">{p.pilotUsersLive} / {p.pilotUsersTarget} live users</Chip>}
            />
            <div className="min-w-0 overflow-x-auto rounded-12 border border-adm-line">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead className="bg-adm-hover text-adm-ink-2">
                  <tr>
                    <th scope="col" className="px-8 py-6 font-semibold">Gate</th>
                    <th scope="col" className="px-8 py-6 text-right font-semibold">Target</th>
                    <th scope="col" className="px-8 py-6 text-right font-semibold">Sim P50</th>
                    <th scope="col" className="px-8 py-6 text-right font-semibold">Pilot</th>
                  </tr>
                </thead>
                <tbody>
                  {p.gates.map((g) => (
                    <tr key={g.id} className="border-t border-adm-line text-adm-ink">
                      <td className="px-8 py-6 font-medium">{g.label}</td>
                      <td className="px-8 py-6 text-right tabular-nums text-adm-ink-2">{fmtGateTarget(g)}</td>
                      <td className="px-8 py-6 text-right font-semibold tabular-nums">{fmtGateValue(g, g.simulatedP50)}</td>
                      <td className="px-8 py-6 text-right text-adm-muted">0 / {p.pilotUsersTarget}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-[13px] text-adm-ink-2">
              <Layers size={15} aria-hidden="true" className="shrink-0 text-adm-muted" />
              <span><b>3-layer verification:</b> Daily Pre→Post · 14-day ISI-2 / PHQ-4 / GAD-2 · 7-day wearable trend</span>
            </div>
          </div>
          <ActionBtn id="pilot" label="Open 3-layer verification blueprint" onClick={() => setDrawer('pilot')} />
        </article>
      </div>

      <DetailDrawer open={drawer === 'watchlist'} kicker="125 chapter plans · 500 champion slots" title="AKP bottleneck & quality watchlist" icon={<ShieldAlert size={18} aria-hidden="true" />} onClose={() => setDrawer(null)}>
        <WatchlistDrawer w={w} />
      </DetailDrawer>
      <DetailDrawer open={drawer === 'economics'} kicker="Modelled attribution × supplier pricing" title="AKP attribution & unit economics" icon={<Coins size={18} aria-hidden="true" />} onClose={() => setDrawer(null)}>
        <EconomicsDrawer e={e} />
      </DetailDrawer>
      <DetailDrawer open={drawer === 'identity'} kicker="12 Wellness Identity Grand dimensions" title="Identity AKP coverage audit" icon={<Fingerprint size={18} aria-hidden="true" />} onClose={() => setDrawer(null)}>
        <IdentityDrawer id={id} />
      </DetailDrawer>
      <DetailDrawer open={drawer === 'pilot'} kicker="Canonical product goals · 0 live users" title="Pilot launch gate & 3-layer outcome tracker" icon={<Flag size={18} aria-hidden="true" />} onClose={() => setDrawer(null)}>
        <PilotDrawer p={p} />
      </DetailDrawer>
    </section>
  )
}
