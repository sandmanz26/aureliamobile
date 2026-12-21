p='src/admin/pages/SimulationTabs.tsx'; s=open(p).read()
a=s.index('export function RealtimeLog'); b=s.index('/** The graph: who hands off')
new='''export function RealtimeLog({ d, p, onChapter }: { d: SimData; p: Persona; onChapter: (ch: number) => void }) {
  const r = useLoop(d)
  const moments = useMemo(() => scoredMoments(r, p.id), [r, p.id])
  const rows = useMemo(() => logRows(p, moments), [p, moments])
  const costs = useMemo(() => new Map(personaCosts(p).map((c) => [c.ch, c])), [p])
  const bo = useMemo(() => new Map(d.coverage.map((c) => [c.id, c])), [d])
  const [shown, setShown] = useState(1)
  const [playing, setPlaying] = useState(!prefersReducedMotion())
  const [hi, setHi] = useState<number | null>(null)
  const box = useRef<HTMLOListElement>(null)
  const done = shown >= rows.length
  useEffect(() => {
    if (!playing || done) return
    const t = setTimeout(() => setShown((n) => n + 1), 700)
    return () => clearTimeout(t)
  }, [playing, shown, done])
  const cur = rows[Math.min(shown, rows.length) - 1]
  useEffect(() => { if (cur) onChapter(cur.chapter) }, [cur, onChapter])
  useEffect(() => { const el = box.current; if (el && hi === null) el.scrollTop = el.scrollHeight }, [shown, hi])
  useEffect(() => {
    if (hi === null) return
    box.current?.querySelector<HTMLElement>(`[data-row="${hi}"]`)?.scrollIntoView?.({ block: 'nearest' })
  }, [hi])
  const vis = rows.slice(0, shown)
  const users = vis.filter((x) => x.who === 'user')
  const hits = users.filter((x) => x.moment!.hit).length
  return (
    <section aria-label="Real-time log" className={`${CARD} min-w-0`} data-sim-log>
      <div className="flex flex-wrap items-center justify-between gap-8">
        <p className={HEAD}>
          <ScrollText size={12} aria-hidden="true" /> Real-time log · {p.name} · both ways
          <InfoTip label="Real-time log">Both sides, in order: what the AI did (insight made, uplift such as an AKP swapped, a reminder moved, a chapter shortened or a change sheet built, coach messages, builds), then what {p.name} did. Only {p.name}’s moments are scored, against the brain’s forecast: green +, red −. AI rows score 0 (grey): the reaction after them carries the score, and we do not credit the AI with it (that would claim cause).</InfoTip>
        </p>
        <div className="flex items-center gap-8 text-12 text-adm-ink-2">
          <span className="tabular-nums" data-sim-log-count>{shown}/{rows.length} · <b className="text-adm-ink">{users.length ? pct(hits / users.length) : '–'}</b> right</span>
          <button type="button" onClick={() => (done ? (setShown(1), setPlaying(true)) : setPlaying((x) => !x))} aria-label={playing && !done ? 'Pause log' : 'Play log'} className="inline-flex size-28 items-center justify-center rounded-8 border border-adm-line hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1">
            {playing && !done ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          </button>
          <button type="button" onClick={() => { setShown(rows.length); setPlaying(false) }} className="h-28 rounded-8 border border-adm-line px-8 text-11 font-medium hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1">All moments</button>
        </div>
      </div>
      <AgentDesk rows={rows} shown={shown} active={playing && !done ? cur?.agent : undefined} />
      <LiveScoreBar rows={rows} shown={shown} hi={hi} onHi={setHi} cost={cur ? costUpTo(p, cur.chapter) : 0} ch={cur?.chapter ?? 1} name={p.name} />
      <ol ref={box} className="mt-8 max-h-[320px] space-y-2 overflow-y-auto pr-4" aria-live="polite">
        {vis.map((x, i) => {
          const A = AGENT_ICONS[x.agent] ?? MessageCircle
          const m = x.moment
          const row = m ? bo.get(String(m.ref?.action ?? '')) : undefined
          const cc = i === 0 || vis[i - 1].chapter !== x.chapter ? costs.get(x.chapter) : undefined
          const live = i === vis.length - 1 && playing
          return (
            <li key={i} className="contents">
            {cc && (
              <p className="mt-4 flex items-center gap-8 rounded-8 bg-adm-hover px-8 py-2 text-11 font-semibold text-adm-ink-2" data-sim-log-chapter>
                <span>Chapter {cc.ch}</span>
                <span className="font-normal text-adm-muted">{cc.minutes} min{cc.builds > 1 ? ` · ${cc.builds} builds` : ''}{cc.played ? '' : ' · not played'}</span>
                <span className="ml-auto tabular-nums" data-sim-chapter-cost>{usd(cc.usd)}</span>
              </p>
            )}
            <div
              data-row={i}
              onClick={() => setHi(hi === i ? null : i)}
              className={`grid cursor-pointer grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-8 rounded-8 px-8 py-4 text-12 ${hi === i ? 'bg-adm-s1/20 ring-1 ring-adm-s1' : live ? 'bg-adm-s1/10' : 'hover:bg-adm-hover'}`}
              data-sim-log-row={x.who}
            >
              <span className="tabular-nums text-adm-muted">D{x.day} · ch{x.chapter}</span>
              <span className="flex min-w-0 items-center gap-6">
                <A size={13} className={`shrink-0 ${x.who === 'ai' ? 'text-adm-info-ink' : 'text-adm-muted'}`} aria-label={x.agent} />
                {x.who === 'ai' ? (
                  <>
                    <span className={`shrink-0 rounded-full px-6 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] ${x.mark === 'insight' ? 'bg-adm-gold/25 text-adm-ink' : x.mark === 'uplift' ? 'bg-adm-s1/15 text-adm-info-ink' : 'bg-adm-hover text-adm-muted'}`}>AI</span>
                    <span className="shrink-0 font-medium text-adm-ink">{x.label}</span>
                    <span className="truncate text-adm-ink-2">{x.why}</span>
                  </>
                ) : (
                  <>
                    <span className="shrink-0 rounded-full bg-adm-hover px-6 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-adm-ink-2">{p.name}</span>
                    <span className="truncate text-adm-ink">{KIND_LABEL[m!.kind]}</span>
                    <span className="shrink-0 tabular-nums text-adm-ink-2">{pct(m!.p)} → {kindVerb(m!)}{m!.moodDelta != null ? ` (${m!.moodDelta >= 0 ? '+' : ''}${m!.moodDelta})` : ''}</span>
                  </>
                )}
              </span>
              <span className="flex items-center gap-4">
                <span className={`min-w-[44px] rounded-full px-6 py-1 text-center text-11 font-semibold tabular-nums ${x.points > 0 ? 'bg-adm-good/20 text-adm-good-ink' : x.points < 0 ? 'bg-adm-critical/15 text-adm-critical-ink' : 'bg-adm-hover text-adm-muted'}`} title={x.why} data-sim-points>{x.who === 'ai' || x.points === 0 ? '0' : signed(x.points)}</span>
                {m ? (m.hit ? <Check size={14} className="text-adm-good-ink" aria-label="forecast right" /> : <X size={14} className="text-adm-critical-ink" aria-label="forecast wrong" />) : <span className="inline-block w-14" aria-hidden="true" />}
                <InfoTip label={`row ${i + 1}`}>
                  {m ? (
                    <>
                      <span className="block font-semibold">{WHY_SHORT[m.kind]}</span>
                      {row && <span className="mt-4 block text-adm-ink-2">Playbook {row.id}: {row.rationale}</span>}
                      <span className="mt-4 block text-adm-ink-2">{m.agent} · day {m.day}, chapter {m.chapter}. Guess {pct(m.p)} from a starting {pct(PRIORS[m.kind])} and {p.name}’s past {KIND_LABEL[m.kind].toLowerCase()} moments. Error {m.brier}.{m.moodP !== undefined ? ` Mood change guessed ${m.moodP >= 0 ? '+' : ''}${m.moodP}, off by ${m.moodErr}.` : ''}</span>
                      <span className="mt-4 block"><b>Goal score {signed(m.s.points)}:</b> {m.s.why}. {m.s.detail} Running {signed(m.running)}.</span>
                    </>
                  ) : (
                    <>
                      <span className="block font-semibold">{x.agent} · {x.label}</span>
                      <span className="mt-4 block text-adm-ink-2">{x.detail}</span>
                      <span className="mt-4 block">Scores 0: an AI action is not scored; {p.name}’s next moment is.</span>
                    </>
                  )}
                </InfoTip>
              </span>
            </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/** The coach and the agents, each with the running score of the moments they asked for; the one acting now is lit. */
function AgentDesk({ rows, shown, active }: { rows: LogRow[]; shown: number; active?: string }) {
  const t = deskTotals(rows, shown)
  return (
    <ul className="mt-8 flex flex-wrap gap-6" aria-label="Agent desk" data-sim-desk>
      {DESK.map((a) => {
        const A = AGENT_ICONS[a] ?? MessageCircle
        const on = a === active
        const v = t[a] ?? 0
        return (
          <li key={a} className={`flex items-center gap-6 rounded-full border px-6 py-2 text-11 ${on ? 'border-adm-s1 bg-adm-s1/15' : 'border-adm-line'}`} data-sim-desk-agent={on ? 'active' : 'idle'} title={`${a}: running score of the moments it asked for`}>
            <span className={`inline-flex size-22 items-center justify-center rounded-full ${on ? 'bg-adm-s1-solid text-adm-on-solid' : a === 'Front coach' ? 'bg-adm-s1/15 text-adm-info-ink' : 'bg-adm-hover text-adm-ink-2'}`}><A size={12} aria-hidden="true" /></span>
            <span className="font-medium text-adm-ink">{a}</span>
            <span className={`tabular-nums font-semibold ${v > 0 ? 'text-adm-good-ink' : v < 0 ? 'text-adm-critical-ink' : 'text-adm-muted'}`}>{v === 0 ? '0' : signed(v)}</span>
          </li>
        )
      })}
    </ul>
  )
}

'''
s=s[:a]+new+s[b:]
s=s.replace("import { costUpTo, personaCosts, scoredMoments, signed, usd } from '../data/simulation/sessionScore'","import { DESK, costUpTo, deskTotals, logRows, personaCosts, scoredMoments, signed, usd, type LogRow } from '../data/simulation/sessionScore'")
open(p,'w').write(s)

p='src/admin/pages/SimulationScore.tsx'; s=open(p).read()
a=s.index('/** The two live numbers above'); b=s.index('/* ------------------------------------------------------------ Results: score and cost overall */')
new='''/** The headline goal score with its line (dots = AI insights and uplifts, linked to the log rows) and the AI cost so far. */
export function LiveScoreBar({ rows, shown, hi, onHi, cost, ch, name }: { rows: LogRow[]; shown: number; hi: number | null; onHi: (i: number | null) => void; cost: number; ch: number; name: string }) {
  const line = useMemo(() => rows.map((m) => m.running), [rows])
  const now = line[Math.min(shown, line.length) - 1] ?? 0
  const last = [...rows.slice(0, shown)].reverse().find((r) => r.who === 'user')
  const marks = rows.map((r, i) => (r.mark && i < shown ? { i, kind: r.mark, title: `${r.label}: ${r.why}` } : null)).filter((x): x is { i: number; kind: 'insight' | 'uplift'; title: string } => !!x)
  return (
    <div className="mt-8 grid gap-8 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" data-sim-live>
      <div className="rounded-8 border border-adm-line px-10 py-8">
        <p className={HEAD}><TrendingUp size={12} aria-hidden="true" /> Goal score<InfoTip label="Goal score">{WEIGHTS_TIP} Dots on the line: gold = an insight the AI made, blue = an uplift (AKP swapped, reminder moved, chapter shortened, change sheet built). Hover a dot or click a log row to link the two.</InfoTip></p>
        <p className="mt-2 flex flex-wrap items-baseline gap-8">
          <span className={`text-[28px] font-semibold leading-none tabular-nums ${tone(now)}`} data-sim-goal-now>{now === 0 ? '0' : signed(now)}</span>
          <span className="text-12 text-adm-muted">{now > 0 ? '↑' : now < 0 ? '↓' : '·'} from 0</span>
          {last && <span className={`text-12 tabular-nums ${tone(last.points)}`}>{last.points > 0 ? <ArrowUpRight size={12} className="inline" aria-hidden="true" /> : last.points < 0 ? <ArrowDownRight size={12} className="inline" aria-hidden="true" /> : null} {signed(last.points)} · {last.why}</span>}
        </p>
        <div className="mt-6"><GoalScoreChart line={line} upTo={shown} label={`${name} goal score`} marks={marks} hi={hi} onHi={onHi} /></div>
      </div>
      <div className="rounded-8 border border-adm-line px-10 py-8" data-sim-cost>
        <p className={HEAD}><Coins size={12} aria-hidden="true" /> AI cost so far<InfoTip label="AI cost so far">The cost model’s price per chapter (Admin → Cost: Balanced preset, stage 1, priced at the chapter’s own minutes; ${MODEL_PER_CHAPTER.toFixed(2)} at 10 minutes). Estimate. A chapter is counted when it is built (offered), a swap tweak builds it again. Chat turns are not priced (no price in the model).</InfoTip></p>
        <p className="mt-2 text-[28px] font-semibold leading-none tabular-nums text-adm-ink" data-sim-cost-now>{usd(cost)}</p>
        <p className="mt-4 text-12 text-adm-ink-2">to chapter {ch} · <span className="rounded-full bg-adm-warning/18 px-6 py-1 text-11">Estimate</span></p>
      </div>
    </div>
  )
}

'''
s=s[:a]+new+s[b:]
s=s.replace("export function GoalScoreChart({ line, upTo = line.length, w = 360, h = 96, label }: { line: number[]; upTo?: number; w?: number; h?: number; label: string }) {",
"export function GoalScoreChart({ line, upTo = line.length, w = 360, h = 96, label, marks = [], hi = null, onHi }: { line: number[]; upTo?: number; w?: number; h?: number; label: string; marks?: { i: number; kind: 'insight' | 'uplift'; title: string }[]; hi?: number | null; onHi?: (i: number | null) => void }) {")
s=s.replace("""      {last !== undefined && <circle cx={x(pts.length - 1)}""","""      {marks.map((m) => (
        <circle key={m.i} cx={x(m.i)} cy={y(line[m.i])} r={hi === m.i ? 5.5 : 3.5} strokeWidth={hi === m.i ? 2 : 1} className={`${m.kind === 'insight' ? 'fill-adm-gold' : 'fill-adm-s1'} cursor-pointer stroke-adm-surface`} onMouseEnter={() => onHi?.(m.i)} onClick={() => onHi?.(m.i)} data-sim-mark={m.kind}>
          <title>{m.title}</title>
        </circle>
      ))}
      {hi !== null && hi < pts.length && <line x1={x(hi)} x2={x(hi)} y1={0} y2={h} className="stroke-adm-s1" strokeWidth={1} opacity={0.5} />}
      {last !== undefined && <circle cx={x(pts.length - 1)}""",1)
s=s.replace("costSummary, goalByPerson, sessionMap, signed, usd, type ScoredMoment }","costSummary, goalByPerson, sessionMap, signed, usd, type LogRow, type ScoredMoment }")
open(p,'w').write(s)
