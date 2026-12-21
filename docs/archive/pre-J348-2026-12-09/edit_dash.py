p='/home/user/aureliamobile/.claude/worktrees/agent-a6df32b7145b50ae1/src/admin/pages/BrainDashboardPage.tsx'
add=open('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/quality_block.tsx').read()
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep("""  Info,
  RefreshCw,""","""  Info,
  RefreshCw,
  Users,""")
rep("""} from '../data/brainReadiness'
""","""} from '../data/brainReadiness'
import { simulationQuality, type CriterionId, type SimulationQuality } from '../data/simulationQuality'
""")
rep(""" * thinking readiness and production readiness, each with its own breakdown.
 */""",""" * thinking readiness and production readiness, each with its own breakdown.
 *
 * U237, v5: a third headline number, simulation quality: how satisfied the
 * 1,000 simulated persona agents are (data/simulationQuality.ts), with its own
 * drawer. It reads no readiness score and neither readiness number reads it.
 */""")
rep("""function HeadlineCard({ kind, value, label, line, color, onExplain, children }: { kind: 'thinking' | 'production'; ""","""function HeadlineCard({ kind, value, label, line, color, onExplain, children }: { kind: 'thinking' | 'production' | 'quality'; """)
rep("""function Hero({ r, onExplain }: { r: Readiness; onExplain: (k: 'thinking' | 'real') => void }) {""","""function Hero({ r, q, onExplain }: { r: Readiness; q: SimulationQuality; onExplain: (k: 'thinking' | 'real' | 'quality') => void }) {""")
rep("""<span className="text-[13px] text-adm-muted">Two numbers that share no part</span>""","""<span className="text-[13px] text-adm-muted">Three numbers that share no part</span>""")
rep("""      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">""","""      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 xl:grid-cols-3">""")
rep("""          <span className="text-[13px] font-semibold text-adm-serious-ink" data-real-score="">{r.stage.label} · {r.stage.line}</span>
        </HeadlineCard>""","""          <span className="text-[13px] font-semibold text-adm-serious-ink" data-real-score="">{r.stage.label} · {r.stage.line}</span>
        </HeadlineCard>
        <HeadlineCard kind="quality" value={q.score} label="Simulation quality" line={`How satisfied ${fmt(q.agents)} simulated persona agents are with their StateFlip and chapters.`} color="var(--color-adm-s5)" onExplain={() => onExplain('quality')}>
          <span className="text-[13px] font-semibold text-adm-ink-2">Simulated agents, not real users</span>
        </HeadlineCard>""")
rep("""          <p><b className="text-adm-ink">Two headline numbers</b> share no part: model thinking readiness weighs the reasoning side; production readiness is the real side of every dimension except the knowledge base, which counts in thinking.</p>""","""          <p><b className="text-adm-ink">Three headline numbers</b> share no part: model thinking readiness weighs the reasoning side; production readiness is the real side of every dimension except the knowledge base, which counts in thinking; simulation quality is how satisfied the simulated persona agents are, and feeds neither.</p>""")
rep("""  const akp = useMemo(() => akpReadiness(), [])
  const [open, setOpen] = useState<DimensionId | 'akp' | 'real' | 'thinking' | null>(null)""","""  const akp = useMemo(() => akpReadiness(), [])
  const q = useMemo(() => simulationQuality(), [])
  const [open, setOpen] = useState<DimensionId | 'akp' | 'real' | 'thinking' | 'quality' | null>(null)""")
rep("""      <Hero r={r} onExplain={(k) => setOpen(k)} />""","""      <Hero r={r} q={q} onExplain={(k) => setOpen(k)} />""")
rep("""        <ThinkingBreakdown r={r} />
      </DetailDrawer>""","""        <ThinkingBreakdown r={r} />
      </DetailDrawer>
      <DetailDrawer open={open === 'quality'} kicker="Simulation quality · simulated agents, not real users" title={`How ${q.score} is reached`} icon={<QualityMark />} onClose={() => setOpen(null)}>
        <QualityBreakdown q={q} />
      </DetailDrawer>""")
rep("""/* --------------------------------------------------------- AKP readiness */""", add + """
/* --------------------------------------------------------- AKP readiness */""")
open(p,'w').write(s)
print('done')
