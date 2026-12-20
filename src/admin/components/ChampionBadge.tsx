import { Trophy } from 'lucide-react'
import { useState } from 'react'
import { DetailDrawer, DetailList } from './read'
import { EVIDENCE_LABEL, TIER_LABEL } from '../data/akp3/akp3'
import { SLOT_NAME, type Champion } from '../data/champions'

const pct = (x: number) => `${Math.round(x * 100)}%`
const pts = (x: number) => x.toFixed(2)

/** Why an AKP won its slot, and who it beat (A50). */
export function ChampionWhy({ c }: { c: Champion }) {
  return (
    <div className="flex flex-col gap-16">
      <DetailList
        rows={[
          { label: 'Effectiveness', value: c.contested ? `Beats its closest challenger in ${pct(c.headToHead)} of simulated sessions; tops the whole field in ${pct(c.winRate)}.` : 'Uncontested: the only AKP that qualifies for this slot.' },
          { label: 'Simulated uplift', value: `${pts(c.uplift)} points a chapter, ${pts(c.score)} after evidence weighting${c.contested ? `, ${pts(c.margin)} ahead of the runner-up` : ''}` },
          { label: 'Why it won', value: `${TIER_LABEL[c.tier]} AKP, ${EVIDENCE_LABEL[c.evidence].toLowerCase()} evidence.` },
          { label: 'AKP', value: c.id },
        ]}
      />
      {c.challengers.length > 0 && (
        <div className="flex flex-col gap-6">
          <span className="text-[13px] font-semibold uppercase tracking-[0.06em] text-adm-muted">Challengers ({c.challengers.length})</span>
          <ol className="flex flex-col">
            {c.challengers.slice(0, 8).map((x) => (
              <li key={x.legacyId} className="flex items-baseline justify-between gap-12 border-b border-adm-line py-6 text-[14px] last:border-0">
                <span className="min-w-0 text-adm-ink">{x.name} <span className="text-[13px] text-adm-muted">· {TIER_LABEL[x.tier]} · {EVIDENCE_LABEL[x.evidence]}</span></span>
                <span className="shrink-0 tabular-nums text-adm-ink-2">{pts(x.score)}</span>
              </li>
            ))}
          </ol>
          {c.challengers.length > 8 && <span className="text-[13px] text-adm-muted">and {c.challengers.length - 8} more</span>}
        </div>
      )}
      <span className="text-[13px] leading-[1.45] text-adm-muted">Simulated: the AKP tournament on the model, not on people.</span>
    </div>
  )
}

/** A small "Champion" badge that opens why it won. */
export function ChampionBadge({ c }: { c: Champion }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen(true) }}
        title={`${SLOT_NAME[c.slot]} champion: ${c.contested ? `beats its closest challenger in ${pct(c.headToHead)} of simulated sessions` : 'uncontested'}`}
        aria-label={`${c.name}: ${SLOT_NAME[c.slot].toLowerCase()} champion, why it won`}
        className="ml-4 inline-flex items-center gap-4 whitespace-nowrap rounded-full border border-adm-s4/50 bg-adm-s4/10 px-8 text-[13px] font-medium leading-[20px] text-adm-ink hover:bg-adm-s4/20"
      >
        <Trophy size={13} aria-hidden="true" />Champion
      </button>
      <DetailDrawer open={open} onClose={() => setOpen(false)} title={c.name} kicker={`${SLOT_NAME[c.slot]} champion · ${c.flipTitle}`}>
        <ChampionWhy c={c} />
      </DetailDrawer>
    </>
  )
}
