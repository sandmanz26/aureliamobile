/* ------------------------------------------------------------------ page */

/** One persona: header, timeline, and the replay (per chapter, autoplaying) or the whole history. */
function PersonaDetail({ p, startCh, view, setView }: { p: Persona; startCh: number; view: 'one' | 'all'; setView: (v: 'one' | 'all') => void }) {
  const chapters = useMemo(() => p.chapters.map((c) => stepsOf(p, c)), [p])
  const startIdx = Math.max(0, p.chapters.findIndex((c) => c.n === startCh))
  const { s, act } = useAutoplay(chapters, startIdx, view === 'one')
  const c = p.chapters[s.idx] ?? p.chapters[0]
  const max = p.chapters.length

  useEffect(() => {
    if (view !== 'one') return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
      if (e.key === 'ArrowLeft') act({ t: 'go', idx: s.idx - 1 })
      if (e.key === 'ArrowRight') act({ t: 'go', idx: s.idx + 1 })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, s.idx, act])

  /** Picking a chapter by hand is an interaction: the replay pauses and shows that chapter whole. */
  const openChapter = (n: number) => {
    act({ t: 'pause' })
    act({ t: 'go', idx: p.chapters.findIndex((x) => x.n === n) })
    setView('one')
  }

  return (
    <>
      <PersonaHeader p={p} />
      <Timeline p={p} current={view === 'one' ? c.n : 0} onPick={openChapter} />
      <div className="flex flex-wrap items-center justify-between gap-8 border-t border-adm-line pt-10">
        <Seg
          label="View"
          value={view}
          onChange={(v) => { if (v === 'all') act({ t: 'pause' }); setView(v) }}
          options={[
            { id: 'one', label: 'Per chapter', icon: SquareStack },
            { id: 'all', label: 'All chapters · show all', icon: LayoutList },
          ]}
        />
      </div>
      {view === 'one' ? (
        <>
          <ChapterLine p={p} c={c} />
          <Controls s={s} act={act} c={c} max={max} total={chapters[s.idx]?.length ?? 0} persona={p.name} />
          <ChapterSim p={p} c={c} s={s} act={act} steps={chapters[s.idx] ?? []} next={p.chapters[s.idx + 1]} max={max} />
        </>
      ) : (
        <AllChapters p={p} onOpen={openChapter} />
      )}
    </>
  )
}

function Board({ d, iterationLabel }: { d: SimData; iterationLabel: string }) {
  const [sel, setSel] = useState({ pid: d.personas[0].id, ch: 1, nonce: 0 })
  const p = d.personas.find((x) => x.id === sel.pid) ?? d.personas[0]
  const [view, setView] = useState<'one' | 'all'>('one')
  const detailRef = useRef<HTMLDivElement>(null)
  const byId = useMemo(() => new Map(d.coverage.map((c) => [c.id, c])), [d])

  const pick = (id: string, ch = 1) => {
    setSel((x) => ({ pid: id, ch, nonce: x.nonce + 1 }))
    setView('one')
    detailRef.current?.scrollIntoView?.({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <BoContext.Provider value={byId}>
    <style>{SIM_CSS}</style>
    <div className="mt-16 space-y-16">
      <section aria-label="Iteration summary" className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div>
          <h2 className="mb-6 text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted">{iterationLabel} · outcome of 10 people</h2>
          <OutcomeBar d={d} onPick={(id) => pick(id)} />
        </div>
        <div>
          <h2 className="mb-6 text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted">What we learnt</h2>
          <Learnt d={d} onCite={(id, ch) => pick(id, ch)} />
        </div>
      </section>

      <section aria-label="Personas and their chats" className="grid gap-16 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-[calc(var(--staging-bar,0px)+16px)] lg:self-start">
          <PersonaList d={d} selected={p.id} onSelect={(id) => pick(id)} />
        </aside>
        <div ref={detailRef} className="min-w-0 scroll-mt-[calc(var(--staging-bar,0px)+16px)] space-y-12 rounded-12 border border-adm-line bg-adm-surface p-14">
          <PersonaDetail key={`${p.id}-${sel.nonce}`} p={p} startCh={sel.ch} view={view} setView={setView} />
        </div>
      </section>

      <HowBuilt d={d} p={p} />
    </div>
    </BoContext.Provider>
  )
}
