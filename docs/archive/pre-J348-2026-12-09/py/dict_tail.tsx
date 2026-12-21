type Order = 'topic' | 'az'

interface Found extends Word {
  group: string
  groupIcon: LucideIcon
}

const chipCls = (on: boolean) =>
  `inline-flex h-36 shrink-0 items-center gap-6 rounded-full border px-12 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adm-accent ${
    on ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line bg-adm-surface text-adm-ink-2 hover:bg-adm-hover'
  }`

function WordIcon({ Icon }: { Icon: LucideIcon }) {
  return (
    <span aria-hidden="true" className="flex size-40 shrink-0 items-center justify-center rounded-12 border border-adm-line bg-adm-hover text-adm-ink">
      <Icon size={20} strokeWidth={2} />
    </span>
  )
}

function WordCard({ w, showGroup, onOpen }: { w: Found; showGroup: boolean; onOpen: () => void }) {
  const e = GLOSSARY[w.key]
  const GroupIcon = w.groupIcon
  return (
    <li data-scan-row={w.key} className="flex min-w-0">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${e.term}, details`}
        className="group flex w-full min-w-0 flex-col gap-12 rounded-16 border border-adm-line bg-adm-surface p-16 text-left transition-colors hover:border-adm-axis hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adm-accent lg:p-20"
      >
        <span className="flex items-start gap-12">
          <WordIcon Icon={w.icon} />
          <span className="flex min-w-0 flex-1 flex-col gap-2 pt-6">
            <span className="text-[18px] font-semibold leading-[1.3] text-adm-ink">{e.term}</span>
            {showGroup && (
              <span className="flex items-center gap-6 text-[13px] text-adm-muted">
                <GroupIcon size={14} aria-hidden="true" />
                {w.group}
              </span>
            )}
          </span>
          <ArrowRight size={18} aria-hidden="true" className="mt-10 shrink-0 text-adm-muted transition-transform group-hover:translate-x-2" />
        </span>
        <span className="text-[16px] leading-[1.6] text-adm-ink-2">{firstSentence(e.plain)}</span>
        <span className="block border-l-2 border-adm-axis pl-12 text-[15px] italic leading-[1.55] text-adm-muted">
          <span className="sr-only">Example: </span>
          {w.example}
        </span>
      </button>
    </li>
  )
}

export function DictionaryPage() {
  const [q, setQ] = useState('')
  const [order, setOrder] = useState<Order>('topic')
  const [topic, setTopic] = useState<string | null>(null)
  const [openKey, setOpenKey] = useState<Key | null>(null)
  const query = q.trim().toLowerCase()
  const all: Found[] = useMemo(() => GROUPS.flatMap((g) => g.words.map((w) => ({ ...w, group: g.title, groupIcon: g.icon }))), [])
  const groups = useMemo(() => {
    const match = (w: Found) => {
      if (topic && w.group !== topic) return false
      if (!query) return true
      const e = GLOSSARY[w.key]
      return `${e.term} ${e.plain} ${w.example}`.toLowerCase().includes(query)
    }
    if (order === 'topic') {
      return GROUPS.map((g) => ({ title: g.title, intro: g.intro, icon: g.icon as LucideIcon | null, words: all.filter((w) => w.group === g.title && match(w)) })).filter((g) => g.words.length > 0)
    }
    const byLetter = new Map<string, Found[]>()
    for (const w of [...all].sort((a, b) => GLOSSARY[a.key].term.localeCompare(GLOSSARY[b.key].term))) {
      if (!match(w)) continue
      const l = GLOSSARY[w.key].term.charAt(0).toUpperCase()
      byLetter.set(l, [...(byLetter.get(l) ?? []), w])
    }
    return [...byLetter.entries()].map(([l, words]) => ({ title: l, intro: '', icon: null as LucideIcon | null, words }))
  }, [query, order, topic, all])
  const open = all.find((w) => w.key === openKey) ?? null
  const related = open ? all.filter((w) => w.group === open.group && w.key !== open.key) : []
  const count = groups.reduce((n, g) => n + g.words.length, 0)
  const filtered = !!query || !!topic
  return (
    <ReadPage>
      <ReadHeader
        title="Dictionary"
        meta={<RouteVersionTag />}
        purpose={`${all.length} words used across the AI brain and the reports, in plain language. Each has one sentence and an everyday example; tap a word for the full meaning, where it is used and related words.`}
      />

      <div data-dictionary-bar="" className="sticky top-[var(--staging-bar,0px)] z-10 -mx-16 -my-16 flex flex-col gap-12 border-b border-adm-line bg-adm-bg/95 px-16 py-16 backdrop-blur lg:-mx-24 lg:px-24">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-center">
          <label className="flex h-48 min-w-0 flex-1 items-center gap-10 rounded-12 border border-adm-line bg-adm-surface px-14 text-adm-muted focus-within:border-adm-ink">
            <Search size={20} aria-hidden="true" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Find a word, like AKP, Phase or StateFlip"
              aria-label="Find a word"
              className="min-w-0 flex-1 bg-transparent text-[16px] text-adm-ink outline-none placeholder:text-adm-muted [&::-webkit-search-cancel-button]:hidden"
            />
            {q && (
              <button type="button" aria-label="Clear the search" onClick={() => setQ('')} className="flex size-28 items-center justify-center rounded-full text-adm-muted hover:bg-adm-hover hover:text-adm-ink">
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </label>
          <div role="group" aria-label="Order" className="flex w-fit shrink-0 gap-4 rounded-12 border border-adm-line bg-adm-surface p-4">
            {(['topic', 'az'] as const).map((o) => (
              <button key={o} type="button" aria-pressed={order === o} onClick={() => setOrder(o)} className={`h-38 rounded-8 px-14 text-[15px] font-medium ${order === o ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}>
                {o === 'topic' ? 'By topic' : 'A–Z'}
              </button>
            ))}
          </div>
        </div>
        <div role="group" aria-label="Topics" className="-mx-16 flex gap-8 overflow-x-auto px-16 pb-2 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
          <button type="button" aria-pressed={!topic} onClick={() => setTopic(null)} className={chipCls(!topic)}>
            All <span className="tabular-nums opacity-70">{all.length}</span>
          </button>
          {GROUPS.map(({ title, icon: Icon, words }) => (
            <button key={title} type="button" data-topic-chip={title} aria-pressed={topic === title} onClick={() => setTopic(topic === title ? null : title)} className={chipCls(topic === title)}>
              <Icon size={16} aria-hidden="true" />
              {title}
              <span className="tabular-nums opacity-70">{words.length}</span>
            </button>
          ))}
        </div>
        {filtered && <p className={READ.caption} aria-live="polite">{count} of {all.length} words</p>}
      </div>

      {groups.length === 0 && <p className={READ.body}>No word matches “{q.trim()}”{topic ? ` in ${topic}` : ''}.</p>}
      {groups.map(({ title, intro, icon: GroupIcon, words }) => (
        <section key={title} aria-label={title} className="flex min-w-0 flex-col gap-16">
          <div className="flex items-center gap-14 border-b border-adm-line pb-12">
            {GroupIcon ? (
              <WordIcon Icon={GroupIcon} />
            ) : (
              <span aria-hidden="true" className="flex size-40 shrink-0 items-center justify-center rounded-12 bg-adm-ink text-[20px] font-semibold text-adm-surface">{title}</span>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <h2 className={READ.h2}>{GroupIcon ? title : `Letter ${title}`}</h2>
              {intro && <p className="text-[15px] leading-[1.5] text-adm-ink-2">{intro}</p>}
            </div>
            <span className="shrink-0 text-[14px] tabular-nums text-adm-muted">{words.length} {words.length === 1 ? 'word' : 'words'}</span>
          </div>
          <ul aria-label={title} className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
            {words.map((w) => <WordCard key={w.key} w={w} showGroup={order === 'az'} onOpen={() => setOpenKey(w.key)} />)}
          </ul>
        </section>
      ))}

      <DetailDrawer open={!!open} kicker={open?.group} title={open ? GLOSSARY[open.key].term : ''} icon={open ? <WordIcon Icon={open.icon} /> : null} onClose={() => setOpenKey(null)}>
        {open && (
          <div id={`word-${open.key}`} className="flex flex-col gap-24">
            <div className="flex flex-col gap-8">
              <h3 className={READ.eyebrow}>Meaning</h3>
              <p className="text-[17px] leading-[1.6] text-adm-ink">{GLOSSARY[open.key].plain}</p>
            </div>
            <div className="flex flex-col gap-8">
              <h3 className={READ.eyebrow}>Example</h3>
              <div className="flex gap-10 rounded-12 bg-adm-hover p-16">
                <Quote size={18} aria-hidden="true" className="mt-2 shrink-0 text-adm-muted" />
                <p className="text-[16px] italic leading-[1.6] text-adm-ink-2">{open.example}</p>
              </div>
            </div>
            {open.where && (
              <div className="flex flex-col gap-8">
                <h3 className={READ.eyebrow}>Where it is used</h3>
                <Link to={open.where.to} className="inline-flex w-fit items-center gap-8 rounded-full border border-adm-line bg-adm-surface px-16 py-10 text-[15px] font-semibold text-adm-ink hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adm-accent">
                  Open {open.where.label} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            )}
            {related.length > 0 && (
              <div className="flex flex-col gap-8">
                <h3 className={READ.eyebrow}>Related words</h3>
                <ul className="flex flex-wrap gap-8">
                  {related.map((w) => {
                    const Icon = w.icon
                    return (
                      <li key={w.key}>
                        <button type="button" data-related={w.key} onClick={() => setOpenKey(w.key)} className={chipCls(false)}>
                          <Icon size={16} aria-hidden="true" />
                          {GLOSSARY[w.key].term}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>
    </ReadPage>
  )
}
