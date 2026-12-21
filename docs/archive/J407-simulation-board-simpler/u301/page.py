p='src/admin/pages/SimulationBoardPage.tsx'
s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:90]
    s=s.replace(a,b,1)
rep("  Archive,\n","")
rep("  NEXT_ITERATION,\n  iterationGroups,\n","")
rep("  loadIteration,\n","")
rep("  findings,\n","")
rep("import { attribution, compareRows, findingsVs, fmtCounts, slotOneRates, type Effect } from '../data/simulation/compare'\n","")
rep("import { DECISION_LABEL, dataEffect, decisionTally, findingsB, typedRate } from '../data/simulation/seriesB'","import { DECISION_LABEL, dataEffect, decisionTally, findingsB, fmtCounts, typedRate } from '../data/simulation/seriesB'")
rep("the persona's timeline (40 chapters in iteration 1, the bad state's own plan from iteration 2), a phone","the persona's timeline (the bad state's own plan), a phone")
a=s.index("function Learnt(")
b=s.index("/* ------------------------------------------------- Series B: data sources */")
s=s[:a]+open('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/u301/learnt.tsx').read()+s[b:]
a=s.index("/** Series B summary: typed answer rate")
b=s.index("/** Behind the scenes, Series B:")
s=s[:a]+open('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/u301/summary.tsx').read()+s[b:]
rep('''        <b className="text-adm-ink">Brain · data sources</b>
        <span className="text-adm-muted">day {data.day} ({data.date}) · used {data.used.length ? data.used.map(sourceName).join(', ') : 'nothing'}{data.ignored.length ? ` · ignored (consent) ${data.ignored.map(sourceName).join(', ')}` : ''}</span>''','''        <b className="text-adm-ink">Brain · data sources</b>
        <span className="text-adm-muted">{data.used.length ? `${data.used.length} used` : 'no data'} · {data.decisions.length} decision{data.decisions.length === 1 ? '' : 's'}</span>
        <InfoTip label="Brain · data sources">Day {data.day} ({data.date}) · used {data.used.length ? data.used.map(sourceName).join(', ') : 'nothing'}{data.ignored.length ? ` · ignored (consent) ${data.ignored.map(sourceName).join(', ')}` : ''}.</InfoTip>''')
rep('''          {!x.shown && <span className="ml-6 text-[10px] text-adm-muted">not shown this chapter</span>}
          <span className="block">{x.text}</span>
          <span className="block text-adm-ink">Effect: {x.effect}</span>''','''          {!x.shown && <span className="ml-6 text-[10px] text-adm-muted">not shown</span>}
          <span className="block truncate">{x.effect}</span>''')
rep('''        <div className="mt-4 text-11">
          <p className="text-adm-muted">{x.label}''','''        <div className="mt-4 text-11">
          <p className="text-adm-ink">{x.text}</p>
          <p className="text-adm-ink">Effect: {x.effect}</p>
          <p className="text-adm-muted">{x.label}''')
rep('''              <span className="block text-[10px] text-adm-muted">Derived: {b.reason === 'tweak' ? 'a tweak with a swap rebuilds' : b.reason === 'create' ? 'chapter 1 is created from the first brief' : 'each next chapter is prepared before it is offered'}</span>''','''              <InfoTip label={BUILD_LABEL[b.reason]}>Derived: {b.reason === 'tweak' ? 'a tweak with a swap rebuilds' : b.reason === 'create' ? 'chapter 1 is created from the first brief' : 'each next chapter is prepared before it is offered'}.</InfoTip>''')
rep('''          <span><b className="text-adm-ink">Player</b> · play chance {chapter.play.p}, {chapter.play.attempts.map((a) => `day ${a.day}: roll ${a.roll} ${a.ok ? '✓' : '✗'}`).join(', ')}</span>''','''          <span className="inline-flex items-center gap-4"><b className="text-adm-ink">Player</b> · {chapter.play.ok ? 'played' : 'not played'}
            <InfoTip label="Player">Play chance {chapter.play.p}, {chapter.play.attempts.map((a) => `day ${a.day}: roll ${a.roll} ${a.ok ? '✓' : '✗'}`).join(', ')}.</InfoTip>
          </span>''')
rep('''            <span><b className="text-adm-ink">Brain steer()</b> · {chapter.steer.change}{chapter.steer.why ? ` · ${chapter.steer.why}` : ''}</span>''','''            <span className="inline-flex items-center gap-4"><b className="text-adm-ink">Brain steer()</b> · {chapter.steer.change}
              {chapter.steer.why && <InfoTip label="Brain steer()">{chapter.steer.why}</InfoTip>}
            </span>''')
rep('''          <span className="block text-adm-ink-2">{e.brain ? (e.brain === 'missing' ? 'Added by the brain: no usable reading for 3 days, so it asks instead of assuming.' : 'Added by the brain: the person’s own “ok” compared with their signals.') : bo?.rationale ?? ''}</span>''','''          <span className="block truncate text-adm-ink-2">{e.brain ? (e.brain === 'missing' ? 'Brain asks: no data for 3 days' : 'Brain checks the “I’m ok”') : bo?.action ?? ''}</span>''')
rep('''          <dt className="text-adm-muted">Action</dt><dd className="text-adm-ink">{bo?.action ?? '—'}</dd>''','''          <dt className="text-adm-muted">Action</dt><dd className="text-adm-ink">{bo?.action ?? '—'}</dd>
          <dt className="text-adm-muted">Why</dt><dd>{e.brain ? (e.brain === 'missing' ? 'Added by the brain: no usable reading for 3 days, so it asks instead of assuming.' : 'Added by the brain: the person’s own “ok” compared with their signals.') : bo?.rationale ?? '—'}</dd>''')
rep('''  const [base, setBase] = useState<SimData | null>(null)
  useEffect(() => {
    if (!d.control || d.series) return
    let live = true
    loadIteration('iteration-1').then((b) => { if (live) setBase(b) }, () => {})
    return () => { live = false }
  }, [d])
''','')
rep("<Learnt d={d} base={base} onCite","<Learnt d={d} onCite")
rep('''      {!d.series && d.control && base && <CompareRow base={base} d={d} onPick={(id) => pick(id)} />}\n''','')
rep('''              {iterationGroups().map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.items.map((x) => <option key={x.id} value={x.id}>{x.label} · {x.ran}</option>)}
                </optgroup>
              ))}''','''              {ITERATIONS.map((x) => <option key={x.id} value={x.id}>{x.label} · {x.ran}</option>)}''')
a=s.index("          {it.archived && (")
b=s.index("          <Board d={data.d}")
s=s[:a]+'''          {it.model && (
            <p data-sim-model className="mt-12 flex items-center gap-4 text-12 text-adm-ink-2">
              {it.model}
              {it.detail && <InfoTip label="this run">{it.detail}</InfoTip>}
            </p>
          )}
'''+s[b:]
rep('''description="10 made-up people run through every chapter of the AI brain’s plan with the business owner’s 100 actions: what Aurelia said, what they replied, and why."''','''description="10 made-up people use Aurelia, chapter by chapter. Tap anyone to see their chat."''')
# phone scale
rep("const FRAME_W = 402\n","const FRAME_W = 402\n/** The phone is drawn at this share of its real size so the whole device fits a laptop screen (U301). */\nconst PHONE_SCALE = 0.7\n/** The column the scaled phone sits in: the scaled frame plus the 7px bezel on each side. */\nconst PHONE_COL = Math.round(FRAME_W * PHONE_SCALE) + 14\n")
rep("const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / FRAME_W)))","const ro = new ResizeObserver(() => setScale(Math.min(PHONE_SCALE, el.clientWidth / FRAME_W)))")
rep("const [scale, setScale] = useState(1)","const [scale, setScale] = useState(PHONE_SCALE)")
rep('''<div className="mx-auto w-full max-w-[416px] rounded-[40px] border-[7px] border-[#1B1611] bg-[#1B1611] shadow-xl" style={{ colorScheme: 'light' }}>''','''<div className="mx-auto w-full rounded-[30px] border-[7px] border-[#1B1611] bg-[#1B1611] shadow-xl" style={{ colorScheme: 'light', maxWidth: PHONE_COL }}>''')
rep('''className="relative overflow-hidden rounded-[33px] bg-[#FFFDF8]"''','''className="relative overflow-hidden rounded-[23px] bg-[#FFFDF8]"''')
rep("transform: scale < 1 ? `scale(${scale})` : undefined","transform: `scale(${scale})`")
s=s.replace('<div className="grid gap-12 lg:grid-cols-[416px_minmax(0,1fr)]">','<div className="grid gap-12 lg:grid-cols-[var(--sim-phone)_minmax(0,1fr)]" style={{ [\'--sim-phone\' as string]: `${PHONE_COL}px` }}>')
rep("lg:max-h-[620px] lg:overflow-y-auto","lg:max-h-[560px] lg:overflow-y-auto")
open(p,'w').write(s)
