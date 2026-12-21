p='/home/user/aureliamobile/src/admin/pages/lab/StateFlipsCatalogue.tsx'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:70]
    s=s.replace(a,b,1)
rep("import { FAMILY_LOOK, GOAL_LOOK, MODALITY_LOOK } from './akpStyle'","import { FAMILY_LOOK, FUNCTION_FAMILY, GOAL_LOOK, MODALITY_LOOK, lookForLabel, universalGroup } from './akpStyle'\nimport { FUNCTION_CODE, FUNCTION_PLAIN, MEDIA, UNIVERSAL_FUNCTIONS, UNIVERSAL_LAYERS, type UniversalFunction } from '../../data/akpUniversal'")
rep("group: `${FAMILY[a.family].label} · ${a.layer || 'no layer'}`","group: universalGroup(a)")
rep("modalities.map((m) => ({ label: m, look: FAMILY_LOOK[FAMILIES.find((f) => FAMILY[f].label === m) ?? 'script'] }))","modalities.map((m) => ({ label: m, look: lookForLabel(m) }))")
rep("<span className=\"text-11 font-medium text-adm-muted\">{isChapter ? 'Modality' : 'Family'}</span>","<span className=\"text-11 font-medium text-adm-muted\">{isChapter ? 'Modality' : 'Dimension'}</span>")
rep("""    kicker: `${a.id} · ${FAMILY[a.family].label} · ${a.kind === 'goal' ? 'Goal AKP' : a.kind === 'measure' ? 'Measure AKP' : 'Strategy / tactic AKP'}${a.deleted ? ' · deleted' : ''}`,
    title: a.name,
    numbers: [
      { label: 'Layer', value: a.layer || '–' },
      { label: 'Modality', value: a.modality },
      { label: 'Function', value: a.fn },
      { label: 'Source', value: a.added ? 'Added in the admin' : a.fromFile ? 'From file' : 'Drafted' },
    ],""","""    kicker: `${a.uId ?? a.id} · was ${a.legacyId ?? a.id} · ${a.uFunction ?? FAMILY[a.family].label} · ${a.uDimension ?? ''}${a.deleted ? ' · deleted' : ''}`,
    title: a.name,
    numbers: [
      { label: 'Layer', value: a.uLayer ?? (a.layer || '–') },
      { label: 'Media', value: a.media ? cap(a.media) : '–' },
      { label: 'Dimension', value: a.uDimension ?? '–' },
      { label: 'Source', value: a.added ? 'Added in the admin' : a.fromFile ? 'From file' : 'Drafted' },
      { label: 'Old names', value: `${FAMILY[a.family].label} · ${a.layer || '–'}` },
    ],""")
rep("""  const [layer, setLayer] = useState('all')
  const [modality, setModality] = useState('all')
  const [src, setSrc] = useState('all')
  // U162""","""  const [layer, setLayer] = useState('all')
  const [modality, setModality] = useState('all')
  const [src, setSrc] = useState('all')
  // U181: the universal names are the default filters; the old family / layer / modality ones sit under "Old names".
  const [fns, setFns] = useState<UniversalFunction[]>([])
  const [dim, setDim] = useState('all')
  const [uLayer, setULayer] = useState('all')
  const [media, setMedia] = useState('all')
  const [oldNames, setOldNames] = useState(() => families.length > 0)
  // U162""")
rep("""  const layers = useMemo(() => [...new Set(all.filter((a) => !families.length""","""  const dims = useMemo(() => [...new Set(all.filter((a) => !fns.length || fns.includes(a.uFunction!)).map((a) => a.uDimension ?? ''))].filter(Boolean).sort(), [all, fns])
  const layers = useMemo(() => [...new Set(all.filter((a) => !families.length""")
rep("""  const topLayers = useMemo(() => {
    const m = new Map<string, number>()
    for (const a of all) if (a.kind === 'strategy') m.set(a.layer, (m.get(a.layer) ?? 0) + 1)
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)
  }, [all])""","""  const topLayers = useMemo(() => UNIVERSAL_LAYERS.map((l) => [l, all.filter((a) => a.uLayer === l).length] as [string, number]).filter(([, n]) => n > 0), [all])
  const topMax = Math.max(1, ...topLayers.map(([, n]) => n))""")
rep("""      (!families.length || families.includes(a.family)) && (layer === 'all' || a.layer === layer) && (modality === 'all' || a.modality === modality) &&""","""      (!fns.length || fns.includes(a.uFunction!)) && (dim === 'all' || a.uDimension === dim) && (uLayer === 'all' || a.uLayer === uLayer) && (media === 'all' || (media === 'none' ? !a.media : a.media === media)) &&
      (!families.length || families.includes(a.family)) && (layer === 'all' || a.layer === layer) && (modality === 'all' || a.modality === modality) &&""")
rep("""  const toggleFamily = (f: AkpFamily) => {""","""  const toggleFn = (f: UniversalFunction) => {
    setFns(fns.includes(f) ? fns.filter((x) => x !== f) : [...fns, f])
    setDim('all')
    setLimit(PAGE)
  }
  const toggleFamily = (f: AkpFamily) => {""")
rep("""        <h3 className="text-12 font-semibold text-adm-ink">By family</h3>
        <dl className="grid grid-cols-2 gap-8 lg:grid-cols-6">
          {FAMILIES.map((f) => (
            <StatCard key={f} dot={<Mark look={FAMILY_LOOK[f]} />} label={`${FAMILY[f].label} (${FAMILY[f].prefix}-)`} value={s.byFamily[f]} sub={FAMILY[f].kind} />
          ))}
        </dl>""","""        <h3 className="text-12 font-semibold text-adm-ink">By function</h3>
        <dl className="grid grid-cols-2 gap-8 lg:grid-cols-5">
          {UNIVERSAL_FUNCTIONS.map((f) => (
            <StatCard key={f} dot={<Mark look={FAMILY_LOOK[FUNCTION_FAMILY[f]]} />} label={`${f} (${FUNCTION_CODE[f]}-)`} value={all.filter((a) => a.uFunction === f).length} sub={FUNCTION_PLAIN[f]} />
          ))}
        </dl>""")
rep("""            <h3 className="text-12 font-semibold text-adm-ink">By modality (strategy AKPs)</h3>
            <dl className="grid grid-cols-2 gap-8 lg:grid-cols-5">
              {(['Script', 'Voice', 'Music', 'Image', 'Video'] as const).map((m) => (
                <StatCard key={m} label={m} value={all.filter((a) => a.modality === m).length} />
              ))}""","""            <h3 className="text-12 font-semibold text-adm-ink">By media</h3>
            <dl className="grid grid-cols-2 gap-8 lg:grid-cols-5">
              {MEDIA.map((m) => (
                <StatCard key={m} label={cap(m)} value={all.filter((a) => a.media === m).length} />
              ))}""")
rep("""            <h3 className="text-12 font-semibold text-adm-ink">Biggest strategy layers</h3>""","""            <h3 className="text-12 font-semibold text-adm-ink">By layer</h3>""")
rep("""style={{ width: `${(n / topLayers[0][1]) * 100}%` }}""","""style={{ width: `${(n / topMax) * 100}%` }}""")
rep("""      <Panel id="akp-all" title="All AKPs" description="Search, or narrow by family, layer, modality, source and set (the Foundation 1,000). Open one for its definition, links, the StateFlips it serves and its source.">""","""      <Panel id="akp-all" title="All AKPs" description="Search by name or by either id (the universal one, like WL-MET-012, or the old one, like WS-HB1), or narrow by function, dimension, layer, media, source, set and status. Open one for its definition, links, the StateFlips it serves and its source.">""")
rep("""          <input value={q} onChange={(e) => reset(setQ)(e.target.value)} placeholder="e.g. breath, rain, calm" className={inputClass} />""","""          <input value={q} onChange={(e) => reset(setQ)(e.target.value)} placeholder="e.g. breath, rain, WL-MET-012" className={inputClass} />""")
a=s.index("""        <div className="flex flex-wrap items-center gap-6" role="group" aria-label="Family">""")
b=s.index("""        <p className="text-12 text-adm-muted" aria-live="polite">""", a)
s=s[:a]+open('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/naming/filters.tsx').read()+s[b:]
rep("""                  <span className="inline-flex min-w-0 items-center gap-6 text-13 font-semibold text-adm-ink">
                    <Mark look={FAMILY_LOOK[a.family]} size={12} />
                    <span className="min-w-0 truncate">{a.name}</span>
                  </span>
                  <span className="text-12 text-adm-ink-2" data-used-for>""","""                  <span className="inline-flex min-w-0 flex-wrap items-baseline gap-x-6 gap-y-2">
                    <span className="font-mono text-12 font-semibold text-adm-ink" data-akp-uid>{a.uId ?? a.id}</span>
                    <span className="text-11 text-adm-muted">was {a.legacyId ?? a.id}</span>
                  </span>
                  <span className="inline-flex min-w-0 items-center gap-6 text-13 font-semibold text-adm-ink">
                    <Mark look={FAMILY_LOOK[a.family]} size={12} />
                    <span className="min-w-0 truncate">{a.name}</span>
                  </span>
                  <span className="text-12 text-adm-ink-2" data-used-for>""")
rep("""                    {a.id} · {a.description}""","""                    {a.description}""")
rep("""                  <span className="rounded-full bg-adm-hover px-8 py-2 text-11 text-adm-ink-2">{FAMILY[a.family].label}</span>
                  <span className="max-w-[200px] truncate rounded-full bg-adm-hover px-8 py-2 text-11 text-adm-ink-2" title={a.layer}>
                    {a.layer}
                  </span>
                  {a.modality !== '—' && <span className="rounded-full bg-adm-hover px-8 py-2 text-11 text-adm-ink-2">{a.modality}</span>}""","""                  <span className="rounded-full bg-adm-hover px-8 py-2 text-11 text-adm-ink-2" title={`Old family: ${FAMILY[a.family].label}`}>
                    {a.uFunction} · {a.uDimension}
                  </span>
                  <span className="max-w-[200px] truncate rounded-full bg-adm-hover px-8 py-2 text-11 text-adm-ink-2" title={`Old layer: ${a.layer}`}>
                    {a.uLayer}
                  </span>
                  {a.media && <span className="rounded-full bg-adm-hover px-8 py-2 text-11 text-adm-ink-2">{cap(a.media)}</span>}""")
rep("const PAGE = 40\n","const PAGE = 40\nconst cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)\n")
open(p,'w').write(s)
