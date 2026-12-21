import sys,re
EDITS = [
 ('src/versions/releases.ts',
  "  bigPicture: BUILD.environment !== 'production',\n",
  "  bigPicture: BUILD.environment !== 'production',\n  /** Admin → Reports → Competitors (U195, J265; A13): Calm, Headspace and Waking Up against Aurelia, with a Google Analytics note (A14). Staging only until asked. */\n  competitorsReport: BUILD.environment !== 'production',\n"),
 ('src/App.tsx',
  "const CombinationReportPage = lazy(",
  "const CompetitorsReportPage = lazy(() => import('./admin/pages/reports/CompetitorsReportPage').then((m) => ({ default: m.CompetitorsReportPage })))\nconst CombinationReportPage = lazy("),
 ('src/App.tsx',
  "                {/* U135 (J186): staging only (RELEASES). */}\n                {RELEASES.reportMetrics && (",
  "                {/* U195 (J265, A13): staging only (RELEASES). */}\n                {RELEASES.competitorsReport && (\n                  <Route path=\"reports/competitors\" element={\n                    <ModuleGuard module=\"adminReportCompetitors\">\n                      <CompetitorsReportPage />\n                    </ModuleGuard>\n                  } />\n                )}\n                {/* U135 (J186): staging only (RELEASES). */}\n                {RELEASES.reportMetrics && ("),
 ('src/admin/AdminLayout.tsx',
  "          { to: '/admin/reports/b2b2c', label: 'B2B2C report', flag: 'adminReportB2b2c' },\n",
  "          { to: '/admin/reports/b2b2c', label: 'B2B2C report', flag: 'adminReportB2b2c' },\n          // U195 (J265, A13): staging only (RELEASES).\n          ...(RELEASES.competitorsReport ? [{ to: '/admin/reports/competitors', label: 'Competitors', flag: 'adminReportCompetitors' }] : []),\n"),
 ('src/admin/AdminLayout.tsx',
  "  '/admin/reports/b2b2c': Handshake,\n",
  "  '/admin/reports/b2b2c': Handshake,\n  '/admin/reports/competitors': Swords,\n"),
 ('src/admin/AdminLayout.tsx',
  "import { GitCompareArrows } from 'lucide-react'\n",
  "import { GitCompareArrows, Swords } from 'lucide-react'\n"),
 ('src/demo/modules.ts',
  "  { id: 'adminReportMetrics',",
  "  { id: 'adminReportCompetitors', kind: 'admin', label: 'Competitors report', description: 'Calm, Headspace and Waking Up against Aurelia: summary, side-by-side table, a card per competitor and what it means for Aurelia, with a Google Analytics note. Staging only.', route: '/admin/reports/competitors', built: true },\n  { id: 'adminReportMetrics',"),
 ('src/admin/data/pageHelp.ts',
  "  '/admin/reports/metrics': {",
  "  '/admin/reports/competitors': { what: 'Calm, Headspace and Waking Up compared with Aurelia: where we differ, where we are behind, what to borrow.', how: ['Read the summary first; scroll the table sideways on a phone.'], note: 'Public information; company figures are their own claims or estimates.' },\n  '/admin/reports/metrics': {"),
 ('src/admin/data/reportSources.ts',
  "  | 'sleep-scales'\n",
  "  | 'sleep-scales'\n  | 'competitors'\n"),
 ('src/admin/data/reportSources.ts',
  "  'sleep-scales': 'Real people',\n",
  "  'sleep-scales': 'Real people',\n  competitors: 'Product',\n"),
 ('src/admin/data/dataSources.ts',
  "  'sleep-scales': { type: 'research',",
  "  competitors: { type: 'research', file: 'docs/research/competitors-calm-headspace-wakingup.md', date: '4 Dec 2026' },\n  'sleep-scales': { type: 'research',"),
 ('src/admin/data/dataSources.ts',
  "  '/admin/reports/metrics': {\n",
  "  '/admin/reports/competitors': {\n    title: 'Competitors report',\n    uses: [{ id: 'competitors', feeds: 'Every competitor fact, price and figure, and the comparison.' }],\n  },\n  '/admin/reports/metrics': {\n"),
]
src = open('src/admin/data/reportSources.ts').read()
i = src.index("  'sleep-scales': {\n")
EDITS.append(('src/admin/data/reportSources.ts', "  'sleep-scales': {\n", "  competitors: {\n    id: 'competitors',\n    name: 'Competitor research',\n    what: 'Calm, Headspace and Waking Up from public 2025–2026 sources: product, price, onboarding, B2B, evidence, scale and reviews.',\n    version: 'A13, read 4 Dec 2026',\n    taken: 'The comparison, the cards and what it means for Aurelia.',\n    link: '/admin/reports/competitors',\n    label: 'third-party',\n  },\n  'sleep-scales': {\n"))
import json
if __name__=='__main__':
    base = sys.argv[1] if len(sys.argv)>1 else None
    for f,o,n in EDITS:
        s=open(f).read()
        assert s.count(o)==1,(f,o)
        open(f,'w').write(s.replace(o,n))
    json.dump(EDITS,open(sys.argv[0]+'.json','w'))
