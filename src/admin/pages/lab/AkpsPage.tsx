import { PageHeader } from '../../components/ui'
import { DetailDrawerProvider } from '../reports/DetailDrawer'
import { AkpCatalogue } from './StateFlipsCatalogue'

/**
 * AKPs (U159, J215): the AKP catalogue on its own page. It used to sit as
 * the third inner tab of StateFlips, where the product owner could not find
 * it; AKPs are the main item of the AI brain, so they get their own rail
 * entry. The same component, so StateFlips' tab and this page never differ.
 */
export function AkpsPage() {
  return (
    <DetailDrawerProvider>
      <div className="flex flex-col gap-20">
        <PageHeader
          title="AKPs"
          description="The building blocks sessions are made from (atomic knowledge points): about 3,100 draft AKPs across wellness, product, business, brand and analysis. Read one, edit it, link it, see how they relate in the graph, and download the catalogue as xlsx or CSV."
        />
        <AkpCatalogue />
      </div>
    </DetailDrawerProvider>
  )
}
