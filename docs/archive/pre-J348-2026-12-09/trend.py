p='src/admin/pages/BrainDashboardPage.tsx'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:60]
    s=s.replace(a,b)
rep("""          <path d={line('built')} fill="none" stroke="var(--color-adm-s1)" strokeWidth={2} />""","""          <path d={line('built')} fill="none" stroke="var(--color-adm-axis)" strokeWidth={2} strokeDasharray="4 3" />
          {tp.length > 0 && <path d={tp.map((p, n) => `${n ? 'L' : 'M'}${x(p.i)},${y(p.v)}`).join(' ')} fill="none" stroke="var(--color-adm-s1)" strokeWidth={2} />}""")
rep("""              <circle cx={x(i)} cy={y(p.built)} r={5} fill="var(--color-adm-s1)" />""","""              <circle cx={x(i)} cy={y(p.built)} r={4} fill="var(--color-adm-axis)" />
              {p.thinking !== undefined && <circle cx={x(i)} cy={y(p.thinking)} r={5} fill="var(--color-adm-s1)" />}""")
rep("""  const last = pts.at(-1)!
  return (
    <section aria-labelledby="trend-h\"""","""  const last = pts.at(-1)!
  const tp = pts.flatMap((p, i) => (p.thinking === undefined ? [] : [{ i, v: p.thinking }]))
  return (
    <section aria-labelledby="trend-h\"""")
rep("""`${p.version}, ${shortDate(p.date)}: real ${p.real}, design ${p.built}`""","""`${p.version}, ${shortDate(p.date)}: production ${p.real}, design ${p.built}${p.thinking === undefined ? '' : `, thinking ${p.thinking}`}`""")
rep("""          <div className="flex flex-col gap-2">
            <dt className={`flex items-center gap-6 ${label12} text-adm-muted`}><span aria-hidden="true" className="size-8 rounded-full bg-adm-s1" />Design</dt>""","""          {last.thinking !== undefined && (
            <div className="flex flex-col gap-2">
              <dt className={`flex items-center gap-6 ${label12} text-adm-muted`}><span aria-hidden="true" className="size-8 rounded-full bg-adm-s1" />Thinking</dt>
              <dd className="text-24 font-semibold leading-none tabular-nums text-adm-ink">{last.thinking}</dd>
            </div>
          )}
          <div className="flex flex-col gap-2">
            <dt className={`flex items-center gap-6 ${label12} text-adm-muted`}><span aria-hidden="true" className="size-8 rounded-full bg-adm-axis" />Design</dt>""")
open(p,'w').write(s)
