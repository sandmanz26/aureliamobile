/** The first sentence of a meaning: the one line a row shows (U224). */
export function firstSentence(s: string): string {
  const m = s.match(/^.+?[.!?](?=\s|$)/)
  return m ? m[0] : s
}

type Order = 'topic' | 'az'

interface Found extends Word {
  group: string
}

export function DictionaryPage() {
  const [q, setQ] = useState('')
  const [order, setOrder] = useState<Order>('topic')
  const [openKey, setOpenKey] = useState<Key | null>(null)
  const query = q.trim().toLowerCase()
  const all: Found[] = useMemo(() => GROUPS.flatMap((g) => g.words.map((w) => ({ ...w, group: g.title }))), [])
  const match = (w: Word) => {
    if (!query) return true
    const e = GLOSSARY[w.key]
    return `${e.term} ${e.plain} ${w.example}`.toLowerCase().includes(query)
  }
  const groups = useMemo(() => {
    if (order === 'topic') {
      return GROUPS.map((g) => ({ title: g.title, intro: g.intro, icon: g.icon as LucideIcon | null, words: g.words.filter(match) })).filter((g) => g.words.length > 0)
    }
    const byLetter = new Map<string, Word[]>()
    for (const w of [...all].sort((a, b) => GLOSSARY[a.key].term.localeCompare(GLOSSARY[b.key].term))) {
      if (!match(w)) continue
      const l = GLOSSARY[w.key].term.charAt(0).toUpperCase()
      byLetter.set(l, [...(byLetter.get(l) ?? []), w])
    }
    return [...byLetter.entries()].map(([l, words]) => ({ title: l, intro: '', icon: null as LucideIcon | null, words }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, order, all])
  const open = all.find((w) => w.key === openKey) ?? null
  const count = groups.reduce((n, g) => n + g.words.length, 0)
  return (
    <ReadPage>
      <ReadHeader
        title="Dictionary"
        meta={<RouteVersionTag />}
        purpose="The words used across the AI brain and the reports, in plain language. Each has one line, an everyday example, and a tap for where you will meet it."
      />

      <KeyFacts>
        <KeyFact value={all.length} label="words" />
        <KeyFact value={GROUPS.length} label="topics" />
        <KeyFact value={all.filter((w) => w.where).length} label="link to the page that uses them" />
        <KeyFact value={GROUPS.find((g) => g.title === 'How sure a number is')?.words.length ?? 0} label="labels every number carries" />
      </KeyFacts>

      <div className="sticky top-[var(--staging-bar,0px)] z-10 -mx-16 flex flex-col gap-12 bg-adm-bg/95 px-16 py-12 backdrop-blur lg:mx-0 lg:flex-row lg:items-center lg:px-0">
        <label className="flex h-44 min-w-0 flex-1 items-center gap-8 rounded-12 border border-adm-line bg-adm-surface px-14 text-adm-ink-2 focus-within:ring-2 focus-within:ring-adm-accent lg:max-w-[480px]">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Find a word, like AKP or StateFlip"
            aria-label="Find a word"
            className="min-w-0 flex-1 bg-transparent text-15 text-adm-ink outline-none placeholder:text-adm-muted"
          />
        </label>
        <div role="group" aria-label="Order" className="flex w-fit gap-4 rounded-12 border border-adm-line bg-adm-surface p-4">
          {(['topic', 'az'] as const).map((o) => (
            <button key={o} type="button" aria-pressed={order === o} onClick={() => setOrder(o)} className={`h-34 rounded-8 px-12 text-14 font-medium ${order === o ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}>
              {o === 'topic' ? 'By topic' : 'A–Z'}
            </button>
          ))}
        </div>
        {query && <p className={READ.caption}>{count} of {all.length} words</p>}
      </div>

      {groups.length === 0 && <p className={READ.body}>No word matches “{q.trim()}”.</p>}
      {groups.map(({ title, intro, icon: GroupIcon, words }) => (
        <Section key={title} title={title} summary={intro || undefined} eyebrow={GroupIcon ? undefined : 'Letter'}>
          <ScanList
            label={title}
            onOpen={(k) => setOpenKey(k as Key)}
            items={words.map(({ key, icon: Icon, example }) => {
              const e = GLOSSARY[key]
              return {
                id: key,
                title: e.term,
                lead: <Lead><Icon size={18} /></Lead>,
                line: (
                  <>
                    <span className="block text-adm-ink">{firstSentence(e.plain)}</span>
                    <span className="mt-2 block text-adm-muted">e.g. {example}</span>
                  </>
                ),
              }
            })}
          />
        </Section>
      ))}

      <DetailDrawer open={!!open} kicker={open?.group} title={open ? GLOSSARY[open.key].term : ''} onClose={() => setOpenKey(null)}>
        {open && (
          <div id={`word-${open.key}`} className="flex flex-col gap-20">
            <DetailList
              rows={[
                { label: 'Meaning', value: GLOSSARY[open.key].plain },
                { label: 'Example', value: open.example },
                ...(open.where
                  ? [{ label: 'Where it is used', value: <Link to={open.where.to} className="font-semibold text-adm-ink underline decoration-adm-line underline-offset-4 hover:decoration-adm-ink">See it in {open.where.label} →</Link> }]
                  : []),
              ]}
            />
          </div>
        )}
      </DetailDrawer>
    </ReadPage>
  )
}
