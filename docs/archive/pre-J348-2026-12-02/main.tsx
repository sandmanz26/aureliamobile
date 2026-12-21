/* ------------------------------------------------- Before | After frame */

function Compare({ id, title, before, after, children }: { id: string; title: string; before: [string, string, ReactNode]; after: [string, string, ReactNode]; children?: ReactNode }) {
  const side = (tag: string, [big, small, body]: [string, string, ReactNode], accent: boolean) => (
    <div className={`flex min-w-0 flex-col gap-16 rounded-16 border p-20 ${accent ? 'border-adm-ink-2 bg-adm-surface' : 'border-adm-line bg-adm-hover'}`}>
      <div className="flex flex-col gap-4">
        <span className="text-11 font-semibold uppercase tracking-wider text-adm-muted">{tag}</span>
        <span className="flex flex-wrap items-baseline gap-8">
          <span className="text-32 leading-none font-semibold tabular-nums text-adm-ink">{big}</span>
          <span className="text-14 text-adm-ink-2">{small}</span>
        </span>
      </div>
      {body}
    </div>
  )
  return (
    <section id={id} aria-label={title} className="flex min-w-0 flex-col gap-12">
      <h2 className="text-17 font-semibold text-adm-ink">{title}</h2>
      <div className="grid min-w-0 items-stretch gap-12 lg:grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)]">
        {side('Before', before, false)}
        <ArrowRight className="mx-auto hidden self-center text-adm-muted lg:block" aria-hidden="true" />
        <ArrowDown className="mx-auto text-adm-muted lg:hidden" size={20} aria-hidden="true" />
        {side('After', after, true)}
      </div>
      {children}
    </section>
  )
}

/** "10, 11 … 16" → "10–16"; anything not contiguous stays a list. */
function span(ns: number[]) {
  if (ns.length > 2 && ns.every((x, i) => i === 0 || x === ns[i - 1] + 1)) return `${ns[0]}–${ns[ns.length - 1]}`
  return ns.join(', ')
}

const STATE_DOT: Record<string, string> = { exists: 'var(--color-adm-good-ink)', partial: 'var(--color-adm-gold)', missing: 'var(--color-adm-axis)' }

function Field({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="grid min-w-0 grid-cols-[96px_minmax(0,1fr)] gap-8 border-b border-adm-line py-6 text-12 last:border-b-0">
      <span className="font-mono text-adm-muted">{k}</span>
      <span className="min-w-0 break-words text-adm-ink">{v}</span>
    </div>
  )
}

const DECISIONS: { q: string; ours: string }[] = [
  { q: 'Four functions + Analysis as the shared maths', ours: 'Yes' },
  { q: 'Marketing inside Brand, not a fifth function', ours: 'Yes for now; your call' },
  { q: 'One 8-field AKP shape for every function', ours: 'Yes' },
  { q: 'Script, voice, music, image, video as a tag', ours: 'Yes' },
  { q: 'Identity as person context, not AKPs', ours: 'Yes' },
  { q: '16 build steps merged into 8', ours: 'Yes' },
  { q: 'Add columns beside today’s data, delete nothing', ours: 'Yes' },
]

const PLAN: { step: string; hours: string }[] = [
  { step: 'Write your decisions into the brief and the AKP contract', hours: '0.5' },
  { step: 'Map all AKPs to function, layer, media and legacy_id (the extract script, deterministic, reviewable as a sheet)', hours: '2–3' },
  { step: 'AKPs page: a view in the universal shape beside the current one', hours: '2' },
  { step: 'How a session is built: the 8-step view, with the old 16 shown under each', hours: '2' },
  { step: 'Chapters and the API contract (FOR-BACKEND) on the 8 steps and the one shape', hours: '1–2' },
  { step: 'Brand and Marketing from your marketing sheet, when it arrives', hours: '2' },
]

const EXAMPLE_ID = 'WS-C1-01'

export function AkpProposalPage() {
  const rows = familyRows()
  const t = today()
  const groups: Group[] = ['wellness', 'product', 'business', 'brand']
  const ana = rows.filter((r) => r.group === 'analysis')
  const a = baseAkpById(EXAMPLE_ID)
  const ex = EXAMPLES.find((e) => e.legacyId === EXAMPLE_ID)!
  const newId = `WL-${ex.layer.slice(0, 3).toUpperCase()}-001`

  return (
    <div className="flex flex-col gap-40">
      <PageHeader
        title="AKP proposal"
        description="A simpler AKP system: same knowledge, fewer boxes. Nothing changes until you approve."
        actions={<Badge tone="warning">Proposal · not built</Badge>}
      />

      <Compare
        id="pr-structure"
        title="1 · Structure"
        before={[String(t.families), 'families', (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
            {rows.map((r) => (
              <div key={r.family} className="flex min-w-0 items-center gap-6 rounded-8 border-l-4 bg-adm-surface px-8 py-6 text-12" style={{ borderLeftColor: GROUP_FILL[r.group] }}>
                <span className="min-w-0 truncate text-adm-ink">{r.label}</span>
                <span className="ml-auto tabular-nums text-adm-ink-2">{n(r.count)}</span>
              </div>
            ))}
          </div>
        )]}
        after={['4', 'functions + Analysis', (
          <div className="flex flex-col gap-8">
            <div className="grid grid-cols-2 gap-8">
              {groups.map((g) => {
                const mine = rows.filter((r) => r.group === g)
                return (
                  <div key={g} className="flex min-w-0 flex-col gap-4 rounded-12 border-t-4 bg-adm-hover p-12" style={{ borderTopColor: GROUP_FILL[g] }}>
                    <span className="text-14 font-semibold text-adm-ink">{GROUP_NAME[g]}</span>
                    <span className="text-24 leading-none font-semibold tabular-nums text-adm-ink">{n(mine.reduce((s, r) => s + r.count, 0))}</span>
                    <span className="text-11 text-adm-ink-2">← {mine.map((r) => r.label).join(', ')}</span>
                  </div>
                )
              })}
            </div>
            <div className="flex min-w-0 flex-wrap items-center gap-8 rounded-12 border-l-4 bg-adm-hover px-12 py-10 text-12" style={{ borderLeftColor: GROUP_FILL.analysis }}>
              <strong className="font-semibold text-adm-ink">Analysis</strong>
              <span className="text-adm-ink-2">math for all four · ← {ana.map((r) => `${r.label} ${n(r.count)}`).join(', ')}</span>
            </div>
          </div>
        )]}
      >
        <p className="text-12 text-adm-ink-2">Colours match: each old family moves into the block of its colour. All {n(t.total)} AKPs are kept.</p>
      </Compare>

      <Compare
        id="pr-steps"
        title="2 · Build steps"
        before={[String(t.steps), 'steps', (
          <ol className="grid grid-cols-1 gap-x-12 gap-y-4 sm:grid-cols-2">
            {CASCADE.map((c) => (
              <li key={c.n} className="flex min-w-0 items-center gap-8 text-12 text-adm-ink-2">
                <span className="w-16 shrink-0 text-right tabular-nums text-adm-muted">{c.n}</span>
                <span className="size-6 shrink-0 rounded-full" style={{ background: STATE_DOT[c.state] }} title={STATE_TEXT[c.state]} aria-label={STATE_TEXT[c.state]} />
                <span className="min-w-0 truncate">{c.name}</span>
              </li>
            ))}
          </ol>
        )]}
        after={[String(NEW_STEPS.length), 'steps', (
          <ol className="flex flex-col gap-6">
            {NEW_STEPS.map((s) => (
              <li key={s.n} className="flex min-w-0 items-center gap-10 rounded-8 bg-adm-hover px-10 py-8 text-13">
                <span className="w-16 shrink-0 text-right font-semibold tabular-nums text-adm-ink">{s.n}</span>
                <span className="min-w-0 flex-1 font-medium text-adm-ink">{s.name}</span>
                <span className="shrink-0 text-12 tabular-nums text-adm-ink-2">{s.from.length ? `← ${span(s.from)}` : 'new'}</span>
              </li>
            ))}
          </ol>
        )]}
      />

      <Compare
        id="pr-one"
        title="3 · One AKP"
        before={[String(a ? 13 : 0), 'fields', a && (
          <div className="flex flex-col rounded-12 bg-adm-surface px-12 py-4">
            <Field k="id" v={a.id} />
            <Field k="name" v={a.name} />
            <Field k="family" v={a.family} />
            <Field k="function" v={a.fn} />
            <Field k="kind" v={a.kind} />
            <Field k="layer" v={a.layer} />
            <Field k="modality" v={a.modality} />
            <Field k="description" v={a.description} />
            <Field k="causal role" v={a.causalRole} />
            <Field k="flips" v={a.flips.join(', ')} />
            <Field k="links" v={a.links.map((l) => `${l.type} ${l.to}`).join(', ')} />
            <Field k="source" v={a.source} />
            <Field k="status" v={a.status} />
          </div>
        )]}
        after={[String(UNIVERSAL_FIELDS.length), 'fields, same for every function', (
          <div className="flex flex-col gap-10">
            <div className="flex flex-col rounded-12 bg-adm-hover px-12 py-4">
              <Field k="id" v={newId} />
              <Field k="function" v="Wellness" />
              <Field k="layer" v={ex.layer} />
              <Field k="name" v={a?.name ?? EXAMPLE_ID} />
              <Field k="role" v={a?.causalRole ?? ''} />
              <Field k="transition" v={ex.transition} />
              <Field k="signal" v={a?.signal ?? 'Next check-in: steadier or not'} />
              <Field k="example" v={ex.example} />
            </div>
            <div className="flex flex-wrap gap-6"><Badge tone="info">media: {ex.media}</Badge><Badge>legacy_id: {EXAMPLE_ID}</Badge></div>
          </div>
        )]}
      >
        <p className="text-12 text-adm-ink-2">A real AKP from the catalogue; the new wording is our draft.</p>
      </Compare>

      <p className="flex items-start gap-8 rounded-12 border border-adm-line bg-adm-surface p-16 text-14 text-adm-ink">
        <ShieldCheck size={18} className="mt-2 shrink-0 text-adm-good-ink" aria-hidden="true" />
        <span><strong className="font-semibold">What stays:</strong> nothing is deleted. Every AKP keeps its old id, and today’s <Link className={link} to="/admin/akps">AKPs</Link> and <Link className={link} to="/admin/session-builder">How a session is built</Link> pages stay until you approve.</span>
      </p>

      <section id="pr-decisions" aria-label="Decisions" className="flex min-w-0 flex-col gap-12">
        <h2 className="text-17 font-semibold text-adm-ink">Your decisions</h2>
        <ul className="flex flex-col divide-y divide-adm-line rounded-12 border border-adm-line bg-adm-surface">
          {DECISIONS.map((d, i) => (
            <li key={d.q} className="flex min-w-0 flex-wrap items-center gap-x-12 gap-y-2 px-16 py-10 text-13">
              <Square size={16} className="shrink-0 text-adm-muted" aria-hidden="true" />
              <span className="w-24 shrink-0 font-semibold tabular-nums text-adm-ink">D{i + 1}</span>
              <span className="min-w-0 flex-1 text-adm-ink">{d.q}</span>
              <span className="text-12 text-adm-ink-2">Our view: {d.ours}</span>
            </li>
          ))}
        </ul>
        <p className="text-13 text-adm-ink-2">After your yes: about 10–12 Claude hours in six steps (mapping, the new AKP view, the 8-step view, the API contract, Brand and Marketing). Nothing starts before.</p>
      </section>

      <details className="group min-w-0 rounded-12 border border-adm-line bg-adm-surface">
        <summary className="flex cursor-pointer list-none items-center gap-8 p-16 text-14 font-semibold text-adm-ink">
          <ChevronRight size={16} className="shrink-0 transition-transform group-open:rotate-90" aria-hidden="true" />
          Details: why, the Analysis engine, each function’s knowledge base, gain and risk, the plan
        </summary>
        <div className="flex min-w-0 flex-col gap-20 border-t border-adm-line p-16">
          @@ANSWER@@
          <Panel id="pr-families" title="Where each family goes">
            @@TABLE@@
          </Panel>
          @@SHAPE@@
          @@ANALYSIS@@
          @@PLAN@@
        </div>
      </details>
    </div>
  )
}

