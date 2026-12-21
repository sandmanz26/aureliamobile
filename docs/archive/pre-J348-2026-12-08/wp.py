import sys
p = sys.argv[1]
s = open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a
    s = s.replace(a, b)
rep('''const CoachPlannerV7 = lazy(() => import('../components/wellness/CoachPlannerV7'))
''', '''const CoachPlannerV7 = lazy(() => import('../components/wellness/CoachPlannerV7'))

// v8 (U222): the "Your journey" story and the recommended-needs deck, read from the same model, so it loads only in v8.
const JourneyV8 = lazy(() => import('../components/wellness/JourneyV8'))
''')
rep('''  const [tab, setTab] = useState<WellnessTab>(v7 ? 'Plan' : 'Analytics')''', '''  // v8 (U222, staging only): a card-based, simple Progress. It opens on the story, not the planner.
  const v8 = useUiVersion() >= 8 && RELEASES.uiV8
  const [tab, setTab] = useState<WellnessTab>(v7 && !v8 ? 'Plan' : 'Analytics')''')
rep('''          {v7 && (
            <WellnessTabButton
              active={tab === 'Plan'}''', '''          {v8 && (
            <WellnessTabButton
              active={tab === 'Analytics'}
              icon={<ChartPie size={16} />}
              label="Journey"
              onClick={() => setTab('Analytics')}
            />
          )}
          {v7 && (
            <WellnessTabButton
              active={tab === 'Plan'}''')
rep('''          <WellnessTabButton
            active={tab === 'Analytics'}
            icon={<ChartPie size={16} />}
            label={v4 ? 'Your goals' : 'Analytics'}
            onClick={() => setTab('Analytics')}
          />''', '''          {!v8 && (
            <WellnessTabButton
              active={tab === 'Analytics'}
              icon={<ChartPie size={16} />}
              label={v4 ? 'Your goals' : 'Analytics'}
              onClick={() => setTab('Analytics')}
            />
          )}''')
rep('''            <CoachPlannerV7 />''', '''            <CoachPlannerV7 simple={v8} />''')
rep('''        {tab === 'Analytics' && v6 && (
          <Suspense''', '''        {tab === 'Analytics' && v8 && (
          <Suspense fallback={<div className="mt-24 h-[300px] rounded-32 bg-surface-default" />}>
            <JourneyV8 />
          </Suspense>
        )}
        {tab === 'Analytics' && v6 && !v8 && (
          <Suspense''')
rep('''{tab === 'Analytics' && v6 && <h2''', '''{tab === 'Analytics' && v6 && !v8 && <h2''')
rep('''{tab === 'Analytics' && v5 && <FeelingProgress />}''', '''{tab === 'Analytics' && v5 && !v8 && <FeelingProgress />}''')
rep('''<DataSourcesV6 onRequest={() => setRequestOpen(true)} />''', '''<DataSourcesV6 simple={v8} onRequest={() => setRequestOpen(true)} />''')
open(p, 'w').write(s)
