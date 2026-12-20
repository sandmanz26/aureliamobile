// The reports registry (J444): what is written after a run, each with the command that writes it and the test that
// rebuilds it from the run files. ONE export, src/admin/data/simulation/seriesB-report.json (../snapshot.mjs), is what the
// board's Coverage, Why and Headroom, the progress summary's new column and the PDF report read: no number is computed
// in two places (the product owner, J444: one data source, no bias).
import { registry } from '../registry.mjs'

const EXPORT = 'src/admin/data/simulation/seriesB-report.json'
const TEST = 'src/admin/data/simulation/library.test.ts'
export const REPORTS = registry('reports', [
  { id: 'verdict', title: 'Verdict against the baseline (rule in the run), Results opens with it', since: '4th (J420)', request: 'J420', writes: 'the run file (iteration.improvement, discovery, confirmation)', test: 'src/admin/data/simulation/verdict.test.ts' },
  { id: 'trend', title: 'Header trend: each step’s paired change (copied into the export)', since: '6th (J433)', request: 'J433', command: 'TREND_WRITE=1 npx vitest run src/admin/data/simulation/trend.test.ts', writes: 'src/admin/data/simulation/seriesB-trend.json', test: 'src/admin/data/simulation/trend.test.ts' },
  { id: 'summary', title: 'Progress summary rows, findings and the post-hoc snapshot', since: '6th (J437)', request: 'J437', writes: 'src/admin/data/simulation/seriesB-summary.json', test: 'src/admin/data/simulation/progressSummary.test.ts' },
  { id: 'owner', title: 'The business owner’s four cost metrics and the cost ticker', since: '8th (J443)', request: 'J443', aRow: 'A172', writes: 'the trend snapshot’s owner blocks (ownerMetrics.ts ownerBlock), copied into the export', test: 'src/admin/data/simulation/ownerMetrics.test.ts' },
  { id: 'coverage', title: 'Coverage: personas, needs, practices, coach behaviours, sources, life, seeds', since: '8th (J444)', request: 'J444', command: 'node docs/simulation/board/series-b/lib/snapshot.mjs --write', writes: EXPORT, test: TEST },
  { id: 'why', title: 'Why: did it fire, can it move mood here, power, where the effect went', since: '8th (J444)', request: 'J444', command: 'node docs/simulation/board/series-b/lib/snapshot.mjs --write', writes: EXPORT, test: TEST },
  { id: 'headroom', title: 'Headroom to the simulation’s ceiling, per metric (oracle arm, never a verdict)', since: '8th (J444)', request: 'J444', command: 'node docs/simulation/board/series-b/lib/oracle.mjs --write, then snapshot.mjs --write', writes: EXPORT, test: TEST },
  { id: 'pdf', title: 'The business owner’s PDF report, built only from the export', since: '8th (J445)', request: 'J445', command: 'node docs/reports/simulation-iterations/build.mjs', writes: 'docs/reports/simulation-iterations/', test: TEST },
])
