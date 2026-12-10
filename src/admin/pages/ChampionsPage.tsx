import { useMemo, useState } from 'react'
import { Chip, DetailDrawer, Disclosure, KeyFact, KeyFacts, ReadHeader, ReadPage, Section } from '../components/read'
import { READ } from '../components/read/type'
import { CHAMPIONS_GOAL, goal } from '../data/productGoals'
import { EVIDENCE_LABEL } from '../data/akp3/akp3'
import { CHAMPION_RULE, PROTOTYPE_CHAMPIONS, SLOT_NAME, championSummary, champions, type Champion } from '../data/champions'
import { ChampionWhy } from '../components/ChampionBadge'

const pct = (x: number) => `${Math.round(x * 100)}%`

export function ChampionsPage() {
  const list = useMemo(() => champions(), [])
  const s = useMemo(() => championSummary(list), [list])
  const [open, setOpen] = useState<Champion | null>(null)
  const [slot, setSlot] = useState<Champion['slot'] | 'all'>('all')
  const rows = list.filter((c) => slot === 'all' || c.slot === slot)

  return (
    <ReadPage>
      <ReadHeader
        title="Champions"
        purpose="A champion is the AKP that wins its slot in the AKP tournament: the best evidence-weighted simulated uplift for one slot (practice, voice, music, image) of a StateFlip’s chapters. These are our computed numbers, simulated until pilot check-ins exist."
        meta={<Chip tone="warning">Simulated</Chip>}
      />
      <KeyFacts>
        <KeyFact value={s.champions} label="Champions" note={`One per slot: ${s.flipsWithChampion} StateFlips × 4 slots; ${s.distinctAkps} different AKPs`} />
        <KeyFact value={pct(s.avgEffectiveness)} label="Average effectiveness" note={`Beats its closest challenger, ${s.contested} contested slots`} />
        <KeyFact value={pct(s.avgWinVsField)} label="Wins against the whole field" note="Same contested slots" />
        <KeyFact value={s.uncontested} label="Uncontested slots" note="Only one AKP qualifies: a win by default" />
      </KeyFacts>
      <p className={READ.caption}>
        The prototype showed {PROTOTYPE_CHAMPIONS.champions} champions at {pct(PROTOTYPE_CHAMPIONS.effectiveness)} effectiveness on {PROTOTYPE_CHAMPIONS.akps.toLocaleString('en-US')} AKPs; those were illustrative values with no calculation behind them. Our {s.champions} come from the catalogue and the model, and {s.byEvidence.draft} of them still rest on draft evidence.
      </p>

      <Section title="Top champions per slot" summary="The five clearest wins in each slot, by how often the champion beats its runner-up in simulated sessions.">
        <div className="grid min-w-0 gap-12 lg:grid-cols-2">
          {s.bySlot.map((b) => (
            <div key={b.slot} className={`${READ.card} flex min-w-0 flex-col gap-8`}>
              <div className="flex flex-wrap items-baseline justify-between gap-8">
                <h3 className={READ.h2Compact}>{SLOT_NAME[b.slot]}</h3>
                <span className="text-[13px] text-adm-muted">{b.contested} of {b.champions} contested · {b.contested ? pct(b.avgEffectiveness) : '—'} effectiveness</span>
              </div>
              {b.top.length ? (
                <ul className="flex flex-col">
                  {b.top.map((c) => (
                    <li key={`${c.flip}:${c.slot}`} className="border-b border-adm-line last:border-0">
                      <button type="button" onClick={() => setOpen(c)} className="flex w-full min-w-0 items-baseline justify-between gap-12 py-6 text-left hover:bg-adm-hover">
                        <span className="min-w-0"><span className="block text-[14px] font-semibold text-adm-ink">{c.name}</span><span className="block text-[13px] text-adm-muted">{c.flipTitle}</span></span>
                        <span className="shrink-0 text-[14px] tabular-nums text-adm-ink">{pct(c.headToHead)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <span className="text-[14px] text-adm-muted">No contested slot.</span>}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Every champion" summary="Tap a row for why it won and its challengers.">
        <div role="radiogroup" aria-label="Slot" className="flex flex-wrap gap-6">
          {(['all', 'practice', 'voice', 'music', 'image'] as const).map((x) => (
            <button key={x} type="button" role="radio" aria-checked={slot === x} onClick={() => setSlot(x)} className={`h-36 rounded-8 border px-12 text-[14px] font-medium ${slot === x ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line bg-adm-surface text-adm-ink hover:bg-adm-hover'}`}>
              {x === 'all' ? 'All' : SLOT_NAME[x]}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto rounded-12 border border-adm-line bg-adm-surface">
          <table className="w-full min-w-[620px] text-left text-[14px]">
            <thead className="text-adm-muted"><tr className="border-b border-adm-line"><th className="px-12 py-6 font-semibold">StateFlip</th><th className="py-6 pr-12 font-semibold">Slot</th><th className="py-6 pr-12 font-semibold">Champion</th><th className="py-6 pr-12 font-semibold">Effectiveness</th><th className="py-6 pr-12 font-semibold">Challengers</th></tr></thead>
            <tbody>
              {rows.slice(0, 200).map((c) => (
                <tr key={`${c.flip}:${c.slot}`} onClick={() => setOpen(c)} className="cursor-pointer border-b border-adm-line last:border-0 hover:bg-adm-hover">
                  <td className="px-12 py-6 text-adm-ink-2">{c.flipTitle}</td>
                  <td className="py-6 pr-12">{SLOT_NAME[c.slot]}</td>
                  <td className="py-6 pr-12"><button type="button" className="text-left font-semibold text-adm-ink" onClick={(e) => { e.stopPropagation(); setOpen(c) }}>{c.name}</button></td>
                  <td className="py-6 pr-12 tabular-nums">{c.contested ? pct(c.headToHead) : 'uncontested'}</td>
                  <td className="py-6 pr-12 tabular-nums">{c.challengers.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length > 200 && <p className={READ.caption}>First 200 of {rows.length}; pick a slot to see the rest.</p>}
        <Disclosure label="How a champion is chosen">
          <p className="text-[14px] leading-[1.6] text-adm-ink-2">{CHAMPION_RULE}</p>
          <p className="text-[14px] leading-[1.6] text-adm-ink-2">Evidence of the champions: {Object.entries(s.byEvidence).map(([k, v]) => `${EVIDENCE_LABEL[k as keyof typeof EVIDENCE_LABEL]} ${v}`).join(' · ')}.</p>
        </Disclosure>
      </Section>

      <Section title="The goal it moves">
        <div className={`${READ.card} flex flex-col gap-6`}>
          <span className="flex flex-wrap gap-6">{CHAMPIONS_GOAL.metrics.map((m, i) => <Chip key={m} tone={i === 0 ? 'info' : 'neutral'}>{goal(m).label}</Chip>)}</span>
          <p className="text-[14px] leading-[1.6] text-adm-ink-2"><span className="font-semibold text-adm-ink">Baseline: </span>{CHAMPIONS_GOAL.baseline}</p>
          <p className="text-[14px] leading-[1.6] text-adm-ink-2"><span className="font-semibold text-adm-ink">Done when: </span>{CHAMPIONS_GOAL.doneWhen}</p>
        </div>
      </Section>
      <DetailDrawer open={!!open} onClose={() => setOpen(null)} title={open?.name ?? ''} kicker={open ? `${SLOT_NAME[open.slot]} champion · ${open.flipTitle}` : undefined}>
        {open && <ChampionWhy c={open} />}
      </DetailDrawer>
    </ReadPage>
  )
}
