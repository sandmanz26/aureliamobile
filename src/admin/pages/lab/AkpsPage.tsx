import { useMemo } from 'react'
import { PageHeader } from '../../components/ui'
import { FAMILIES, FAMILY, akpSummary } from '../../data/akps'
import { DetailDrawerProvider } from '../reports/DetailDrawer'
import { Mark } from './AkpGraph'
import { FAMILY_ICON, FAMILY_LOOK } from './akpStyle'
import { AkpCatalogue } from './StateFlipsCatalogue'

/**
 * AKPs (U159, J215): the AKP catalogue on its own page. It used to sit as
 * the third inner tab of StateFlips, where the product owner could not find
 * it; AKPs are the main item of the AI brain, so they get their own rail
 * entry. The same component, so StateFlips' tab and this page never differ.
 *
 * U161 (J216): opens on one plain sentence and the families as icon tiles,
 * the same icons, colours and shapes as the graph legend below.
 */
export function AkpsPage() {
  const s = useMemo(() => akpSummary(), [])
  const families = FAMILIES.filter((f) => s.byFamily[f] > 0)
  const about = Math.round(s.total / 100) * 100
  return (
    <DetailDrawerProvider>
      <div className="flex flex-col gap-20">
        <PageHeader
          title="AKPs"
          description="The building blocks sessions are made from (atomic knowledge points): about 3,100 draft AKPs across wellness, product, business, brand and analysis. Read one, edit it, link it, see how they relate in the graph, and download the catalogue as xlsx or CSV."
        />
        <section aria-label="The AKP families" className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-16 lg:px-20" data-akp-intro>
          <p className="max-w-[920px] text-19 font-semibold leading-snug text-adm-ink lg:text-[22px] lg:leading-[30px]">
            Every session is built from about {about.toLocaleString('en-US')} small building blocks, in {families.length} families.
          </p>
          <ul className="grid min-w-0 grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-6">
            {families.map((f) => {
              const Icon = FAMILY_ICON[f]
              return (
                <li key={f} className="flex min-w-0 items-center gap-10 rounded-8 border border-adm-line bg-adm-bg p-10" data-family={f}>
                  <span className="flex size-32 shrink-0 items-center justify-center rounded-full border border-adm-line bg-adm-surface text-adm-ink" aria-hidden="true">
                    <Icon size={16} strokeWidth={1.75} />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="flex items-center gap-4 text-13 font-semibold text-adm-ink">
                      <Mark look={FAMILY_LOOK[f]} size={10} />
                      {FAMILY[f].label}
                    </span>
                    <span className="text-12 tabular-nums text-adm-ink-2">{s.byFamily[f].toLocaleString('en-US')}</span>
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="text-13 text-adm-ink-2">Goal blocks say what to reach. The others say how: the words, music, pictures and voice. Open any block below to read, edit or link it.</p>
        </section>
        <AkpCatalogue />
      </div>
    </DetailDrawerProvider>
  )
}
