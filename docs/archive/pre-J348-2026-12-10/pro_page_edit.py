import sys
root = sys.argv[1]
def load(p):
    return open(root + '/' + p).read()
S = {}
def rep(p, a, b):
    s = S.setdefault(p, load(p))
    assert s.count(a) == 1, (p, a[:80])
    S[p] = s.replace(a, b)

R = 'src/admin/data/roadmap.ts'
rep(R, "'Employer activation of 30% or more of invited seats (employee assistance programmes see about 5% a year)'", "`Employer activation of ${pct(targetOf('pro-activation'))} or more of invited seats (employee assistance programmes see about 5% a year)`")
rep(R, "hypotheses: ['Payback under 12 months as spend grows', 'Employer renewals of 70% or more'],", "hypotheses: ['Payback under 12 months as spend grows', `Employer renewals of ${pct(targetOf('pro-renewal'))} or more`],")
rep(R, "{ kpi: 'Employer renewal', target: '70% or more', branchBelow: 'Under 50%: rework the employer offer' },", "{ kpi: 'Employer renewal', target: `${pct(targetOf('pro-renewal'))} or more`, branchBelow: `Under ${pct(goal('pro-renewal').guardrail)}: rework the employer offer` },")

P = 'src/admin/pages/RoadmapPage.tsx'
rep(P, "import { CalendarRange, ChartNoAxesColumn, GitFork, Layers, ListChecks, Map as MapIcon, Megaphone } from 'lucide-react'", "import { Briefcase, CalendarRange, ChartNoAxesColumn, GitFork, Layers, LayoutDashboard, ListChecks, Map as MapIcon, Megaphone } from 'lucide-react'")
rep(P, "  POSITIONING,\n", "  POSITIONING,\n  PRO_BRANCHES,\n  PRO_COMPETITORS,\n  PRO_GTM,\n  PRO_METRICS,\n  PRO_TRACK,\n")
rep(P, "  type Phase,\n} from '../data/roadmap'", "  type Phase,\n  type ProPhase,\n} from '../data/roadmap'\nimport { ProDashboardWireframe } from '../components/ProDashboardWireframe'")
rep(P, "  growth: 'var(--color-adm-s2)',\n}", "  growth: 'var(--color-adm-s2)',\n  pro: 'var(--color-adm-s6)',\n}")
rep(P, "const LANE_H = 84\n", "const LANE_H = 84\n/** The Pro lane carries a third row for its own gates. */\nconst PRO_GATE_ROW = 30\nconst laneH = (id: LaneId) => (id === 'pro' ? LANE_H + PRO_GATE_ROW : LANE_H)\n")
rep(P, "function Gantt({ onBranch, onPhase }: { onBranch: (id: string) => void; onPhase: (id: string) => void }) {", "function Gantt({ onBranch, onPhase, onPro }: { onBranch: (id: string) => void; onPhase: (id: string) => void; onPro: (id: string) => void }) {")
rep(P, "  const lanesBottom = lanesTop + LANES.length * LANE_H\n", "  const laneTop = (li: number) => lanesTop + LANES.slice(0, li).reduce((t, l) => t + laneH(l.id), 0)\n  const lanesBottom = laneTop(LANES.length)\n")
rep(P, "const barY = (b: (typeof BARS)[number]) => lanesTop + LANES.findIndex((l) => l.id === b.lane) * LANE_H + 10 + b.track * 34", "const barY = (b: (typeof BARS)[number]) => laneTop(LANES.findIndex((l) => l.id === b.lane)) + 10 + b.track * 34")
rep(P, "Roadmap timeline: four swimlanes over four phases", "Roadmap timeline: five swimlanes over four phases, including the Aurelia Pro corporate track with its own gates")
rep(P, "{LANES.map((l, li) => <rect key={l.id} x={0} y={lanesTop + li * LANE_H} width={W} height={LANE_H} fill={li % 2 ? 'transparent' : 'var(--color-adm-bg)'} opacity={0.6} />)}", "{LANES.map((l, li) => <rect key={l.id} x={0} y={laneTop(li)} width={W} height={laneH(l.id)} fill={li % 2 ? 'transparent' : 'var(--color-adm-bg)'} opacity={0.6} />)}")
rep(P, """          const y0 = lanesTop + li * LANE_H
          return (
            <g key={l.id}>
              <rect x={12} y={y0 + 14} width={4} height={LANE_H - 28} rx={2} fill={LANE_COLOR[l.id]} />""", """          const y0 = laneTop(li)
          return (
            <g key={l.id}>
              <rect x={12} y={y0 + 14} width={4} height={laneH(l.id) - 28} rx={2} fill={LANE_COLOR[l.id]} />""")
rep(P, "        {/* Critical-path arrows */}", """        {/* Aurelia Pro gates, on the Pro lane's third row */}
        {PRO_TRACK.map((t, i) => {
          const at = sched[i].end
          if (at > HORIZON_WEEKS) return null
          const gy = laneTop(LANES.findIndex((l) => l.id === 'pro')) + 10 + 2 * 34 + 12
          const gx = x(at) - 12
          return (
            <g key={t.phase} role="button" tabIndex={0} aria-label={`${t.gate.name}, details`} onClick={() => onPro(t.phase)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPro(t.phase)} className="cursor-pointer focus:outline-none" data-tl-pro-gate={t.phase}>
              <rect x={gx - 6} y={gy - 6} width={12} height={12} transform={`rotate(45 ${gx} ${gy})`} fill="var(--color-adm-surface)" stroke={LANE_COLOR.pro} strokeWidth={2} />
              <text x={gx - 14} y={gy + 5} fontSize={13} fontWeight={600} textAnchor="end" fill="var(--color-adm-ink)">{t.gate.name}</text>
            </g>
          )
        })}

        {/* Critical-path arrows */}""")
rep(P, """        Gate, earliest to latest week
      </span>""", """        Gate, earliest to latest week
      </span>
      <span className="inline-flex items-center gap-6">
        <span aria-hidden="true" className="size-10 rotate-45 border-2 border-adm-s6 bg-adm-surface" />
        Aurelia Pro gate
      </span>""")
rep(P, "function VerticalTimeline({ onBranch, onPhase }: { onBranch: (id: string) => void; onPhase: (id: string) => void }) {", "function VerticalTimeline({ onBranch, onPhase, onPro }: { onBranch: (id: string) => void; onPhase: (id: string) => void; onPro: (id: string) => void }) {")
rep(P, """            {branches.length > 0 && (
              <ul className="ml-12""", """            <button type="button" onClick={() => onPro(p.id)} className="flex min-w-0 items-start gap-8 rounded-12 border border-adm-s6/60 bg-adm-surface p-12 text-left" data-vt-pro-gate={p.id} aria-label={`${proOf(p.id).gate.name}, details`}>
              <span aria-hidden="true" className="mt-4 size-10 shrink-0 rotate-45 border-2 border-adm-s6 bg-adm-surface" />
              <span className="flex min-w-0 flex-col gap-2">
                <span className="text-[15px] font-semibold text-adm-ink">{proOf(p.id).gate.name}</span>
                <span className="text-[13px] leading-[1.45] text-adm-muted">{`Aurelia Pro · ${proOf(p.id).motion}`}</span>
              </span>
            </button>
            {branches.length > 0 && (
              <ul className="ml-12""")
rep(P, "function TimelineView({ onBranch, onPhase }: { onBranch: (id: string) => void; onPhase: (id: string) => void }) {", "function TimelineView({ onBranch, onPhase, onPro }: { onBranch: (id: string) => void; onPhase: (id: string) => void; onPro: (id: string) => void }) {")
rep(P, "Tap a phase or a branch for the detail.`}>", "The Aurelia Pro lane runs beside the consumer plan with its own gate at each phase end. Tap a phase, a Pro gate or a branch for the detail.`}>")
rep(P, """        <div className="hidden lg:block"><Gantt onBranch={onBranch} onPhase={onPhase} /></div>
        <VerticalTimeline onBranch={onBranch} onPhase={onPhase} />""", """        <div className="hidden lg:block"><Gantt onBranch={onBranch} onPhase={onPhase} onPro={onPro} /></div>
        <VerticalTimeline onBranch={onBranch} onPhase={onPhase} onPro={onPro} />""")
rep(P, "{`${DEPENDENCIES.length} dependencies link the four workstreams;", "{`${DEPENDENCIES.length} dependencies link the ${LANES.length} workstreams;")
rep(P, "const planOf = (id: Phase['id']) => PHASE_PLANS.find((x) => x.phase === id)!", "const planOf = (id: Phase['id']) => PHASE_PLANS.find((x) => x.phase === id)!\nconst proOf = (id: Phase['id']) => PRO_TRACK.find((x) => x.phase === id)!")
rep(P, "function PhasesView() {", "function PhasesView({ onPro, onWireframe }: { onPro: (id: string) => void; onWireframe: () => void }) {")
rep(P, """    <Block id="phases" eyebrow="Phased roadmap" title="Four phases, four gates\"""", """    <>
    <Block id="phases" eyebrow="Phased roadmap" title="Four phases, four gates\"""")
rep(P, """      <div className="flex min-w-0 flex-col gap-12">{PHASES.map((p) => <PhaseCard key={p.id} p={p} />)}</div>
    </Block>
  )
}""", """      <div className="flex min-w-0 flex-col gap-12">{PHASES.map((p) => <PhaseCard key={p.id} p={p} />)}</div>
    </Block>
    <ProTrackBlock onPro={onPro} onWireframe={onWireframe} />
    </>
  )
}""")
# marketing B2B
rep(P, """      </Block>
    </>
  )
}

/* ------------------------------------------------------------ Risks view */""", """      </Block>

      <ProGtmBlock />
    </>
  )
}

/* ------------------------------------------------------------ Risks view */""")
# risks
rep(P, """      <Block id="register" eyebrow="Risk register\"""", """      <ProRisksBlock />

      <Block id="register" eyebrow="Risk register\"""")
# metrics
rep(P, """      </div>
    </Block>
  )
}

/* ------------------------------------------------------------ Drawers */""", """      </div>
      <ProMetrics />
    </Block>
  )
}

/* ------------------------------------------------------------ Drawers */""")
# page wiring
rep(P, """  const [branch, setBranch] = useState<string | null>(null)
""", """  const [branch, setBranch] = useState<string | null>(null)
  const [pro, setPro] = useState<string | null>(null)
  const [wire, setWire] = useState(false)
  const pp = PRO_TRACK.find((x) => x.phase === pro)
""")
rep(P, "{view === 'timeline' && <TimelineView onBranch={setBranch} onPhase={setPhase} />}", "{view === 'timeline' && <TimelineView onBranch={setBranch} onPhase={setPhase} onPro={setPro} />}")
rep(P, "{view === 'phases' && <PhasesView />}", "{view === 'phases' && <PhasesView onPro={setPro} onWireframe={() => setWire(true)} />}")
rep(P, """        {b && <BranchBody b={b} />}
      </DetailDrawer>""", """        {b && <BranchBody b={b} />}
      </DetailDrawer>
      <DetailDrawer open={!!pp} title={pp ? `Aurelia Pro · Phase ${PHASES.find((x) => x.id === pp.phase)!.n}` : ''} kicker="Corporate wellness track" icon={<Briefcase size={18} />} onClose={() => setPro(null)}>
        {pp && <ProBody t={pp} onWireframe={() => { setPro(null); setWire(true) }} />}
      </DetailDrawer>
      <DetailDrawer open={wire} title="HR admin dashboard" kicker="Aurelia Pro · mock plan" icon={<LayoutDashboard size={18} />} onClose={() => setWire(false)}>
        {wire && <ProDashboardWireframe />}
      </DetailDrawer>""")
rep(P, "purpose=\"From a designed prototype to a product real people use and pay for: four phases, each ending in a go / no-go gate, with a worst-case branch at every gate.", "purpose=\"From a designed prototype to a product real people use and pay for: four phases, each ending in a go / no-go gate, with a worst-case branch at every gate, and Aurelia Pro, the corporate wellness track, planned beside them.")
for p, s in S.items():
    open(root + '/' + p, 'w').write(s)
print('ok')
