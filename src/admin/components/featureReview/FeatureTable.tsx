import { APPROVAL, chanceText, impactOf, pctText, ptsText, ranked, weeksText, type AppFeature } from '../../data/featureReviewV2'
import { METRIC_LABEL } from '../../data/productGoals'

/**
 * Feature review v2: every app feature with its simulated impact, ranked by
 * mean uplift. A table on desktop and in print, one card per feature on a
 * phone. Rows open the feature's drawer when onOpen is given.
 */

const cell = 'px-8 py-6 text-[13px] leading-[1.35] tabular-nums text-adm-ink-2 align-top'

export function FeatureTable({ onOpen, print }: { onOpen?: (id: string) => void; print?: boolean }) {
  const fs = ranked()
  const name = (f: AppFeature, i: number) => (
    <span className="flex flex-col">
      <span className="text-[14px] font-semibold text-adm-ink">{i + 1}. {f.name}</span>
      <span className="text-[13px] text-adm-muted">{f.status === 'new' ? 'New' : 'Existing'} · {f.priority}{f.approved ? ` · ${APPROVAL.label}` : ''}</span>
    </span>
  )
  return (
    <>
      <div className={`${print ? '' : 'hidden lg:block'} min-w-0 overflow-x-auto rounded-12 border border-adm-line bg-adm-surface`}>
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Every feature with its simulated impact</caption>
          <thead>
            <tr className="border-b border-adm-line text-[13px] font-semibold text-adm-ink">
              {['Feature', 'Goal', 'Today → expected (likely range)', 'Uplift', 'Effect', 'Chance of target', 'Agents', 'Confidence', 'Effort'].map((h) => <th key={h} scope="col" className="px-8 py-8 align-bottom">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {fs.map((f, idx) => {
              const i = impactOf(f)
              return (
                <tr key={f.id} data-feature-row={f.id} className="break-inside-avoid border-b border-adm-line last:border-0">
                  <th scope="row" className="px-8 py-6 text-left align-top font-normal">
                    {onOpen ? <button type="button" onClick={() => onOpen(f.id)} className="text-left hover:underline">{name(f, idx)}</button> : name(f, idx)}
                  </th>
                  <td className={cell}>{METRIC_LABEL[f.metric]}<br /><span className="text-adm-muted">target {pctText(i.target)}</span></td>
                  <td className={cell}>{pctText(i.baseline.p50)} → <span className="font-semibold text-adm-ink">{pctText(i.withFeature.p50)}</span><br /><span className="text-adm-muted">{pctText(i.withFeature.p10)}–{pctText(i.withFeature.p90)}</span></td>
                  <td className={cell}>{ptsText(i.meanLift)}</td>
                  <td className={cell}>{i.effectSize.toFixed(2)}</td>
                  <td className={cell}>{chanceText(i.chanceBase)} → {chanceText(i.chanceWith)}</td>
                  <td className={cell}>{i.agents}<br /><span className="text-adm-muted">{i.personas} of 6</span></td>
                  <td className={cell}>{i.confidence}</td>
                  <td className={cell}>{weeksText(f.effort)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {!print && (
        <ul aria-label="Features and their impact" className="flex min-w-0 flex-col gap-8 lg:hidden">
          {fs.map((f, idx) => {
            const i = impactOf(f)
            return (
              <li key={f.id} data-feature-card={f.id}>
                <button type="button" onClick={() => onOpen?.(f.id)} className="flex w-full min-w-0 flex-col gap-6 rounded-12 border border-adm-line bg-adm-surface p-12 text-left">
                  {name(f, idx)}
                  <span className="text-[13px] leading-[1.45] text-adm-ink-2">{METRIC_LABEL[f.metric]}: {pctText(i.baseline.p50)} → <span className="font-semibold text-adm-ink">{pctText(i.withFeature.p50)}</span> (likely {pctText(i.withFeature.p10)}–{pctText(i.withFeature.p90)})</span>
                  <span className="flex flex-wrap gap-x-12 gap-y-2 text-[13px] tabular-nums text-adm-muted">
                    <span>{ptsText(i.meanLift)}</span>
                    <span>Target chance {chanceText(i.chanceBase)} → {chanceText(i.chanceWith)}</span>
                    <span>{i.agents} agents</span>
                    <span>{i.confidence}</span>
                    <span>{weeksText(f.effort)}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
