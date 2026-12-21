function Learnt({ d, onCite }: { d: SimData; onCite: (persona: string, ch: number) => void }) {
  const v = useMemo(() => findingsB(d), [d])
  return (
    <div>
      <ul className="grid gap-8 sm:grid-cols-3">
        {v.findings.map((f) => (
          <li key={f.value + f.short} data-sim-finding className="rounded-8 border border-adm-line bg-adm-surface px-12 py-10">
            <p className="text-[22px] font-semibold leading-none tracking-[-0.02em] text-adm-ink tabular-nums">{f.value}</p>
            <p className="mt-4 flex items-center gap-4 text-12 text-adm-ink-2">
              {f.short}
              <InfoTip label={f.short}>{f.line}</InfoTip>
            </p>
            <p className="mt-6 flex flex-wrap gap-4">
              {f.cites.map((c) => (
                <button
                  key={c.persona + c.ch}
                  type="button"
                  onClick={() => onCite(c.persona, c.ch)}
                  className="rounded-full bg-adm-hover px-8 py-2 text-11 font-medium text-adm-info-ink hover:bg-adm-s1/15 focus-visible:outline-2 focus-visible:outline-adm-s1"
                >
                  {c.name} · ch {c.ch}
                </button>
              ))}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-8 flex items-center gap-6 text-12 text-adm-ink">
        <SkipForward size={14} className="shrink-0 text-adm-brand-ink" aria-hidden="true" />
        <span data-sim-next>{v.nextShort}</span>
        <InfoTip label="the next change">{v.next}</InfoTip>
      </p>
    </div>
  )
}

