import re
R='/home/user/aureliamobile/.claude/worktrees/agent-a06cd73ce0f8c80d4/src/admin/'
def ed(f, pairs):
    p=R+f; s=open(p).read()
    for a,b,*n in pairs:
        c=n[0] if n else 1
        assert s.count(a)==c,(f,a[:70],s.count(a))
        s=s.replace(a,b)
    open(p,'w').write(s)

ed('pages/CausalAiPage.tsx',[
 ("import { DEFAULT_ITERATION, type SimData } from '../data/simulation/simulation'","import { DEFAULT_ITERATION, ITERATIONS, type SimData } from '../data/simulation/simulation'"),
 ("  const it = DEFAULT_ITERATION\n","  // J431: the newest iteration that ran a learned-weights variant (5th on run none: their change does not touch the lead).\n  const it = ITERATIONS.find((x) => x.variant) ?? DEFAULT_ITERATION\n"),
])
ed('pages/SimulationBoardPage.test.tsx',[
 ("""  it('shows velocity and density on Results, and the Learning and Loop & math tabs (U308)', { timeout: 20000 }, async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)""","""  it('shows velocity and density on Results, and the Learning and Loop & math tabs (U308)', { timeout: 20000 }, async () => {
    // J431: Iteration 5th on run no learned-weights variant; 4th is the newest with a Learning tab.
    render(<MemoryRouter initialEntries={['/admin/simulation?it=series-b-iteration-4']}><SimulationBoardPage /></MemoryRouter>)"""),
 ("""    render(<MemoryRouter initialEntries={['/admin/simulation?tab=learning']}><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Many seeds' }""","""    render(<MemoryRouter initialEntries={['/admin/simulation?it=series-b-iteration-4&tab=learning']}><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Many seeds' }"""),
 ("""  it('Feature needs on Results from Iteration 4th: summary, top 5 cards, see all, the top need beside the verdict, proposals on Next (U314)', { timeout: 20000 }, async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)""","""  it('Feature needs on Results from Iteration 4th: summary, top 5 cards, see all, the top need beside the verdict, proposals on Next (U314)', { timeout: 20000 }, async () => {
    render(<MemoryRouter initialEntries={['/admin/simulation?it=series-b-iteration-4']}><SimulationBoardPage /></MemoryRouter>)"""),
])
ed('data/simulation/iteration4.test.ts',[
 ("expect(ITERATIONS.slice(0, 2).map((x) => x.id)).toEqual(['series-b-iteration-4', 'series-b-iteration-3'])","// J431: 5th (and later) sit above it, newest first.\n    expect(ITERATIONS.map((x) => x.id).filter((id) => /-(3|4)$/.test(id))).toEqual(['series-b-iteration-4', 'series-b-iteration-3'])"),
])
ed('data/simulation/iterationRegistry.test.ts',[
 ("    const NEW4 = ['improvement', 'poolDiagnosis', 'featureNeeds', 'uiNeeds']\n","    const NEW4 = ['improvement', 'poolDiagnosis', 'featureNeeds', 'uiNeeds']\n    // J431 (U324): the way-back section is 5th's own; 1st to 4th read “not measured”.\n    const NEW5 = ['wayBack']\n"),
 ("toEqual(['vsBaseline', 'expectedActual', ...NEW3, ...NEW4])","toEqual(['vsBaseline', 'expectedActual', ...NEW3, ...NEW4, ...NEW5])"),
 ("toEqual([...NEW3, ...NEW4])","toEqual([...NEW3, ...NEW4, ...NEW5])"),
 ("toEqual(NEW4)","toEqual([...NEW4, ...NEW5])"),
 ("toEqual(['safety', 'replyVariety', 'ablations', 'insightAgent'])","toEqual(['safety', 'replyVariety', 'ablations', 'insightAgent', ...NEW5])"),
 ("    const later: IterationEntry = { ...ITERATIONS[0], id: 'new', values: [...ITERATIONS[0].values, 'goal-score'] }","    const full = ITERATIONS.find((x) => x.id === 'series-b-iteration-4')!\n    const later: IterationEntry = { ...full, id: 'new', values: [...full.values, 'goal-score'] }"),
])
print('ok')
