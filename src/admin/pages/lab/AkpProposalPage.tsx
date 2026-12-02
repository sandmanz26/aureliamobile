import { ArrowDown, ArrowRight, Check, ChevronRight, Database, ShieldCheck, Square, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Badge, PageHeader, Panel } from '../../components/ui'
import {
  EXAMPLES,
  familyRows,
  MEDIA_TAGS,
  NEW_STEPS,
  OPTIONAL_FIELDS,
  PROPOSED_FUNCTIONS,
  PROPOSED_LAYERS,
  today,
  UNIVERSAL_FIELDS,
  type FamilyRow,
  type ProposedFunction,
} from '../../data/akpProposal'
import { baseAkpById } from '../../data/akps'
import { CASCADE, STATE_TEXT } from '../../data/sessionBuilder'

/*
 * Admin → AI brain → AKP proposal (U174, J232). A proposal for the business
 * owner to approve; it changes nothing in the AKPs or the session builder.
 * Every count is read from akps.ts and sessionBuilder.ts (data/akpProposal.ts).
 */

const n = (x: number) => x.toLocaleString('en-US')
const link = 'underline underline-offset-2'

type Group = FamilyRow['group']
/** The business owner's colours on the AKPs screenshot: wellness red, product blue. */
const GROUP_FILL: Record<Group, string> = {
  wellness: 'var(--color-adm-critical)',
  product: 'var(--color-adm-s1)',
  business: 'var(--color-adm-s4)',
  brand: 'var(--color-adm-s3)',
  analysis: 'var(--color-adm-gold)',
}
const GROUP_NAME: Record<Group, string> = { wellness: 'Wellness', product: 'Product', business: 'Business', brand: 'Brand', analysis: 'Analysis' }

function Dot({ group }: { group: Group }) {
  return <span className="inline-block size-10 shrink-0 rounded-full" style={{ background: GROUP_FILL[group] }} aria-hidden="true" />
}

/* ------------------------------------------------------- Hub diagram */

function AnalysisHub() {
  const fns: { g: Group; x: number; y: number }[] = [
    { g: 'wellness', x: 90, y: 50 },
    { g: 'product', x: 470, y: 50 },
    { g: 'business', x: 90, y: 230 },
    { g: 'brand', x: 470, y: 230 },
  ]
  return (
    <svg viewBox="0 0 560 280" className="h-auto w-full max-w-[560px]" role="img" aria-label="Four functions, Wellness, Product, Business and Brand, each send check-ins and results to Analysis in the middle and get back cost, chance and uplift">
      {fns.map((f) => (
        <g key={f.g}>
          <line x1={f.x} y1={f.y} x2={280} y2={140} stroke="var(--color-adm-axis)" strokeWidth="1.5" strokeDasharray="4 4" />
        </g>
      ))}
      <circle cx="280" cy="140" r="62" fill="var(--color-adm-surface)" stroke={GROUP_FILL.analysis} strokeWidth="3" />
      <text x="280" y="134" textAnchor="middle" fontSize="15" fontWeight="600" fill="var(--color-adm-ink)">Analysis</text>
      <text x="280" y="154" textAnchor="middle" fontSize="11" fill="var(--color-adm-ink-2)">one engine</text>
      {fns.map((f) => (
        <g key={`b-${f.g}`}>
          <rect x={f.x - 72} y={f.y - 22} width="144" height="44" rx="10" fill="var(--color-adm-surface)" stroke={GROUP_FILL[f.g]} strokeWidth="2.5" />
          <text x={f.x} y={f.y + 5} textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--color-adm-ink)">{GROUP_NAME[f.g]}</text>
        </g>
      ))}
      <text x="280" y="20" textAnchor="middle" fontSize="11" fill="var(--color-adm-ink-2)">results and check-ins go in · cost, chance and uplift come out</text>
    </svg>
  )
}

/* ------------------------------------------------------ Retrieval flow */

function Flow() {
  const steps = ['StateFlip + person', 'Find the top AKPs', 'Compose one plan', 'Check it', 'Check-in', 'Analysis learns']
  return (
    <ol className="flex flex-wrap items-center gap-6 text-12">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-6">
          <span className="rounded-full border border-adm-line bg-adm-hover px-10 py-4 text-adm-ink">{s}</span>
          {i < steps.length - 1 && <ArrowRight size={14} className="text-adm-muted" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  )
}

/* ------------------------------------------------- Before | After frame */

type Side = { big: string; small: string; body: ReactNode }

function Compare({ id, title, before, after, children }: { id: string; title: string; before: Side; after: Side; children?: ReactNode }) {
  const side = (tag: string, { big, small, body }: Side, accent: boolean) => (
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
      <h2 className="text-19 font-semibold text-adm-ink">{title}</h2>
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
  const wellness = rows.filter((r) => r.group === 'wellness')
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
        before={{ big: String(t.families), small: 'families', body: (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
            {rows.map((r) => (
              <div key={r.family} className="flex min-w-0 items-center gap-6 rounded-8 border-l-4 bg-adm-surface px-8 py-6 text-12" style={{ borderLeftColor: GROUP_FILL[r.group] }}>
                <span className="min-w-0 truncate text-adm-ink">{r.label}</span>
                <span className="ml-auto tabular-nums text-adm-ink-2">{n(r.count)}</span>
              </div>
            ))}
          </div>
        )}}
        after={{ big: '4', small: 'functions + Analysis', body: (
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
        )}}
      >
        <p className="text-12 text-adm-ink-2">Colours match: each old family moves into the block of its colour. All {n(t.total)} AKPs are kept.</p>
      </Compare>

      <Compare
        id="pr-steps"
        title="2 · Build steps"
        before={{ big: String(t.steps), small: 'steps', body: (
          <ol className="grid grid-cols-1 gap-x-12 gap-y-4 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-8">
            {CASCADE.map((c) => (
              <li key={c.n} className="flex min-w-0 items-center gap-8 text-12 text-adm-ink-2">
                <span className="w-16 shrink-0 text-right tabular-nums text-adm-muted">{c.n}</span>
                <span className="size-6 shrink-0 rounded-full" style={{ background: STATE_DOT[c.state] }} title={STATE_TEXT[c.state]} aria-label={STATE_TEXT[c.state]} />
                <span className="min-w-0 truncate">{c.name}</span>
              </li>
            ))}
          </ol>
        )}}
        after={{ big: String(NEW_STEPS.length), small: 'steps', body: (
          <ol className="flex flex-col gap-6">
            {NEW_STEPS.map((s) => (
              <li key={s.n} className="flex min-w-0 items-center gap-10 rounded-8 bg-adm-hover px-10 py-8 text-13">
                <span className="w-16 shrink-0 text-right font-semibold tabular-nums text-adm-ink">{s.n}</span>
                <span className="min-w-0 flex-1 font-medium text-adm-ink">{s.name}</span>
                <span className="shrink-0 text-12 tabular-nums text-adm-ink-2">{s.from.length ? `← ${span(s.from)}` : 'new'}</span>
              </li>
            ))}
          </ol>
        )}}
      />

      <Compare
        id="pr-one"
        title="3 · One AKP"
        before={{ big: String(a ? 13 : 0), small: 'fields', body: a && (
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
        )}}
        after={{ big: String(UNIVERSAL_FIELDS.length), small: 'fields, same for every function', body: (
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
        )}}
      >
        <p className="text-12 text-adm-ink-2">A real AKP from the catalogue; the new wording is our draft.</p>
      </Compare>

      <p className="flex items-start gap-8 rounded-12 border border-adm-line bg-adm-surface p-16 text-14 text-adm-ink">
        <ShieldCheck size={18} className="mt-2 shrink-0 text-adm-good-ink" aria-hidden="true" />
        <span><strong className="font-semibold">What stays:</strong> nothing is deleted. Every AKP keeps its old id, and today’s <Link className={link} to="/admin/akps">AKPs</Link> and <Link className={link} to="/admin/session-builder">How a session is built</Link> pages stay until you approve.</span>
      </p>

      <section id="pr-decisions" aria-label="Decisions" className="flex min-w-0 flex-col gap-12">
        <h2 className="text-19 font-semibold text-adm-ink">Your decisions</h2>
        <ul className="flex flex-col divide-y divide-adm-line rounded-12 border border-adm-line bg-adm-surface">
          {DECISIONS.map((d, i) => (
            <li key={d.q} className="flex min-w-0 items-start gap-12 px-16 py-10 text-13">
              <Square size={16} className="shrink-0 text-adm-muted" aria-hidden="true" />
              <span className="w-24 shrink-0 font-semibold tabular-nums text-adm-ink">D{i + 1}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-12">
                <span className="min-w-0 flex-1 text-adm-ink">{d.q}</span>
                <span className="text-12 text-adm-ink-2">Our view: {d.ours}</span>
              </span>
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
          <Panel id="pr-answer" title="1 · The short answer: yes, simplify">
            <p className="text-13 leading-relaxed text-adm-ink">
              The AKP system was designed a year ago, when a model had to be told almost everything: which dimension, which sub-type, which frame, in which order. Today’s models plan, write and judge well on their own if we give them four things: <strong>a clear goal</strong> (the StateFlip), <strong>limits</strong> (safety, length, cost), <strong>a few good examples</strong> (the right AKPs, found by search), and <strong>feedback</strong> (the check-in). Searching a library for the best matches, asking for answers in a fixed format, and scoring the result automatically now do much of the work the extra dimensions did by hand. So we keep the knowledge, flatten the structure, and let Analysis tell us what works.
            </p>
          </Panel>
          <Panel id="pr-families" title="Where each family goes">
            <div className="min-w-0 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-12">
                <thead className="text-adm-muted">
                  <tr className="border-b border-adm-line">
                    <th className="py-6 pr-12 font-medium">Family today</th>
                    <th className="py-6 pr-12 text-right font-medium">AKPs</th>
                    <th className="py-6 pr-12 text-right font-medium">Layers</th>
                    <th className="py-6 pr-12 font-medium">New home</th>
                    <th className="py-6 font-medium">How</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.family} className="border-b border-adm-line align-top">
                      <td className="py-6 pr-12 text-adm-ink"><span className="inline-flex items-center gap-6"><Dot group={r.group} />{r.label}</span></td>
                      <td className="py-6 pr-12 text-right tabular-nums text-adm-ink">{n(r.count)}</td>
                      <td className="py-6 pr-12 text-right tabular-nums text-adm-ink-2">{r.layers}</td>
                      <td className="py-6 pr-12 font-medium text-adm-ink">{r.home}</td>
                      <td className="py-6 text-adm-ink-2">{r.how}</td>
                    </tr>
                  ))}
                  <tr className="font-semibold text-adm-ink">
                    <td className="py-6 pr-12">All</td>
                    <td className="py-6 pr-12 text-right tabular-nums">{n(t.total)}</td>
                    <td className="py-6 pr-12 text-right tabular-nums">{t.layers}</td>
                    <td className="py-6 pr-12" colSpan={2}>4 functions × 5 layers, plus a media tag and person context</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-12 text-adm-ink-2">
              Wellness alone today: {wellness.length} families, {n(wellness.reduce((s, r) => s + r.count, 0))} AKPs and {wellness.reduce((s, r) => s + r.layers, 0)} layers, because music, image and video each repeat their own outcomes, mechanisms and methods. In the proposal they share one Wellness tree and differ only by the media tag.
            </p>
          </Panel>
          <Panel id="pr-shape" title="3 · One AKP shape for every function" description="Eight fields, the same meaning everywhere. Your agreed naming from 1 Dec: Function → Layer → AKP, ids FUNCTION-LAYER-NUMBER with the old id kept.">
            <div className="grid min-w-0 gap-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <div className="min-w-0 overflow-x-auto">
                <table className="w-full min-w-[420px] text-left text-12">
                  <thead className="text-adm-muted">
                    <tr className="border-b border-adm-line"><th className="py-6 pr-12 font-medium">Field</th><th className="py-6 pr-12 font-medium">Means</th><th className="py-6 font-medium">Example</th></tr>
                  </thead>
                  <tbody>
                    {UNIVERSAL_FIELDS.map((f) => (
                      <tr key={f.field} className="border-b border-adm-line align-top">
                        <td className="py-6 pr-12 font-mono text-adm-ink">{f.field}</td>
                        <td className="py-6 pr-12 text-adm-ink-2">{f.plain}</td>
                        <td className="py-6 text-adm-ink">{f.example}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex min-w-0 flex-col gap-12">
                <div className="flex flex-col gap-6">
                  <h3 className="text-13 font-semibold text-adm-ink">Five layers, the same in every function</h3>
                  <ol className="flex flex-col gap-4 text-12">
                    {PROPOSED_LAYERS.map((l, i) => (
                      <li key={l.id} className="flex gap-8"><span className="w-16 shrink-0 tabular-nums text-adm-muted">{i + 1}</span><span><strong className="font-semibold text-adm-ink">{l.id}</strong> <span className="text-adm-ink-2">· {l.plain}</span></span></li>
                    ))}
                  </ol>
                </div>
                <div className="flex flex-col gap-6">
                  <h3 className="text-13 font-semibold text-adm-ink">Optional, never required</h3>
                  <ul className="flex flex-col gap-4 text-12 text-adm-ink-2">
                    {OPTIONAL_FIELDS.map((f) => <li key={f.field}><span className="font-mono text-adm-ink">{f.field}</span>: {f.plain}</li>)}
                  </ul>
                  <div className="flex flex-wrap gap-6">{MEDIA_TAGS.map((m) => <Badge key={m}>{m}</Badge>)}</div>
                </div>
              </div>
            </div>
          </Panel>
          <Panel id="pr-analysis" title="5 · Analysis: one engine for all four" description="Analysis is not a family of AKPs. It is the maths every function uses the same way.">
            <div className="grid min-w-0 items-center gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <AnalysisHub />
              <ul className="flex flex-col gap-6 text-13 text-adm-ink">
                <li><strong className="font-semibold">Cost per chapter</strong> and per StateFlip, for every media.</li>
                <li><strong className="font-semibold">Chance it works</strong> for this person and this StateFlip.</li>
                <li><strong className="font-semibold">Uplift per AKP</strong>: how much each one moves the check-in.</li>
                <li><strong className="font-semibold">Tournaments</strong>: two versions side by side, the better one wins.</li>
                <li><strong className="font-semibold">Buyer StateFlips</strong>: the same maths for sceptical → paying (Business, Brand).</li>
                <li><strong className="font-semibold">Per 1,000</strong>: every key operation priced per thousand, like CPM.</li>
              </ul>
            </div>
            <p className="text-12 text-adm-ink-2">
              Today these live on <Link className={link} to="/admin/stateflips">StateFlips</Link>, <Link className={link} to="/admin/reports/cost">Cost</Link> and the <Link className={link} to="/admin/ai-brain">Overview</Link>, all reading the one model. The proposal changes only what feeds them: every function sends the same fields (transition, signal), so the engine never needs a special case.
            </p>
          </Panel>

          <Panel id="pr-kb" title="6 · The knowledge base of each function" description="Same shape in all four. Real AKPs from the catalogue, re-expressed; the new wording is our draft.">
            <Flow />
            <p className="text-12 text-adm-ink-2">
              How the AI uses it: take the StateFlip and the person, find the handful of AKPs that fit best (by transition and signal, not by walking a tree), compose one plan from them, check it, and learn from the check-in.
            </p>
            <div className="grid min-w-0 gap-12 lg:grid-cols-2">
              {PROPOSED_FUNCTIONS.map((f) => (
                <FunctionCard key={f.id} id={f.id} name={f.name} holds={f.holds} />
              ))}
            </div>
          </Panel>

          <Panel id="pr-gain-risk" title="7 · What we gain, what we risk, what stays">
            <div className="grid min-w-0 gap-16 lg:grid-cols-3">
              <div className="flex min-w-0 flex-col gap-6">
                <h3 className="flex items-center gap-6 text-13 font-semibold text-adm-ink"><Check size={16} className="text-adm-good-ink" aria-hidden="true" />We gain</h3>
                <ul className="flex list-disc flex-col gap-4 pl-16 text-12 text-adm-ink">
                  <li>One shape: one editor, one export, one API for all four functions.</li>
                  <li>Media no longer multiply the tree: a new media is a new tag, not a new family.</li>
                  <li>Fewer hand-offs in a build: faster, cheaper, fewer places to break.</li>
                  <li>Analysis measures every AKP the same way, so uplift is comparable.</li>
                  <li>Your new sheets (Brand, Marketing) fit without a new structure.</li>
                </ul>
              </div>
              <div className="flex min-w-0 flex-col gap-6">
                <h3 className="flex items-center gap-6 text-13 font-semibold text-adm-ink"><TriangleAlert size={16} className="text-adm-serious-ink" aria-hidden="true" />We risk</h3>
                <ul className="flex list-disc flex-col gap-4 pl-16 text-12 text-adm-ink">
                  <li>Some fine distinctions in the workbooks (sonic archetypes, visual symbolism) become wording inside an AKP rather than their own level.</li>
                  <li>Mapping 3,106 AKPs to five layers takes judgement; some will be wrong at first and need your review.</li>
                  <li>Less control means we must trust the check, so step 7 has to be real before real users.</li>
                  <li>None of this is measured yet: the gains are expected, not proven.</li>
                </ul>
              </div>
              <div className="flex min-w-0 flex-col gap-6">
                <h3 className="flex items-center gap-6 text-13 font-semibold text-adm-ink"><Database size={16} className="text-adm-ink-2" aria-hidden="true" />What stays</h3>
                <ul className="flex list-disc flex-col gap-4 pl-16 text-12 text-adm-ink">
                  <li>Every AKP, with its old id as legacy_id. Nothing deleted.</li>
                  <li>The 125 StateFlips, the Foundation 1,000 and the one model.</li>
                  <li>Today’s <Link className={link} to="/admin/akps">AKPs</Link> and <Link className={link} to="/admin/session-builder">How a session is built</Link> pages, until the new view is approved.</li>
                  <li>Your workbooks as the source; the mapping is added beside them.</li>
                </ul>
              </div>
            </div>
          </Panel>
          <Panel id="pr-plan" title="9 · Plan after your yes" description="Claude hours of work, honest and small; your review time is extra. Nothing starts before you approve.">
            <div className="min-w-0 overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-12">
                <thead className="text-adm-muted"><tr className="border-b border-adm-line"><th className="py-6 pr-12 font-medium">Step</th><th className="py-6 text-right font-medium">Claude hours</th></tr></thead>
                <tbody>
                  {PLAN.map((p, i) => (
                    <tr key={p.step} className="border-b border-adm-line"><td className="py-6 pr-12 text-adm-ink">{i + 1}. {p.step}</td><td className="py-6 text-right tabular-nums text-adm-ink">{p.hours}</td></tr>
                  ))}
                  <tr className="font-semibold text-adm-ink"><td className="py-6 pr-12">In all</td><td className="py-6 text-right tabular-nums">about 10–12</td></tr>
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      </details>
    </div>
  )
}

function FunctionCard({ id, name, holds }: { id: ProposedFunction; name: string; holds: string }) {
  const ex = EXAMPLES.filter((e) => e.fn === id)
  return (
    <div className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line p-12">
      <h3 className="flex items-center gap-6 text-14 font-semibold text-adm-ink"><Dot group={id} />{name}</h3>
      <p className="text-12 text-adm-ink-2">{holds}</p>
      <ul className="flex flex-col gap-6">
        {ex.map((e) => {
          const a = baseAkpById(e.legacyId)
          return (
            <li key={e.legacyId} className="flex min-w-0 flex-col gap-2 rounded-8 bg-adm-hover px-10 py-8 text-12">
              <span className="flex flex-wrap items-center gap-6">
                <strong className="font-semibold text-adm-ink">{a?.name ?? e.legacyId}</strong>
                <Badge>{e.layer}</Badge>
                {e.media && <Badge tone="info">{e.media}</Badge>}
                <span className="font-mono text-11 text-adm-ink-2">legacy {e.legacyId}</span>
              </span>
              <span className="text-adm-ink">{e.transition}</span>
              <span className="text-adm-ink-2">e.g. {e.example}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
