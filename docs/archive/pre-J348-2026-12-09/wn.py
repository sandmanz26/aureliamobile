import sys
root = sys.argv[1]
p = root + '/src/admin/pages/WhatsNextPage.tsx'
s = open(p).read()
s = s.replace("import { READ, type ChipTone } from '../components/read/type'\n", "import { READ, type ChipTone } from '../components/read/type'\nimport { FeatureLoopReport } from '../components/FeatureLoopReport'\nimport { RELEASES } from '../../versions/releases'\nimport { goal } from '../data/productGoals'\n", 1)
a = '      <Section id="scripts"'
assert a in s
s = s.replace(a, '''      {RELEASES.productGoals && (
        <Section id="loop" eyebrow="Feature improvement report" title="Every feature against its goal" summary="Each feature names the goal it moves, the baseline today, the target and when it is done. When it meets the target we iterate again; when it does not, the next step is already written. Computed where the simulation can run the change, assumed otherwise.">
          <FeatureLoopReport />
        </Section>
      )}

''' + a, 1)
a = '<Chip tone="info">{METRIC_LABEL[f.metric]} {pts(f.uplift)}</Chip>'
assert a in s
s = s.replace(a, "<Chip tone=\"info\">{METRIC_LABEL[f.metric]}{goal(f.metric).unit === 'share' ? ` ${pts(f.uplift)}` : ''}</Chip>")
a = "{ label: 'Metric', value: `${METRIC_LABEL[f.metric]} (target ${pct(targetOf(f.metric))}): ${pts(f.uplift)}, an assumption. Raises simulation quality through ${f.qualityLever.toLowerCase()}.` },"
assert a in s
s = s.replace(a, "{ label: 'Metric', value: `${f.loop.metrics.map((m) => METRIC_LABEL[m]).join(', ')}. Done when: ${f.loop.doneWhen}. Raises simulation quality through ${f.qualityLever.toLowerCase()}.` },")
open(p, 'w').write(s)

p = root + '/src/admin/pages/BrainDashboardPage.tsx'
s = open(p).read()
if 'GoalsStrip' not in s:
    s = s.replace("import { RouteVersionTag } from '../components/VersionTag'\n", "import { RouteVersionTag } from '../components/VersionTag'\nimport { GoalsStrip } from '../components/GoalsStrip'\nimport { RELEASES } from '../../versions/releases'\n", 1)
    a = "      <Hero r={r} q={q} onExplain={(k) => setOpen(k)} />\n"
    assert a in s
    s = s.replace(a, a + "\n      {RELEASES.productGoals && <GoalsStrip />}\n", 1)
    open(p, 'w').write(s)
print('ok')
